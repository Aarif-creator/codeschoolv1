<?php

namespace App\Services;

use App\Models\CommunicateLog;
use App\Models\Setting;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;

class NotificationDispatcher
{
    private const META_GRAPH_VERSION = 'v27.0';

    private const CHANNEL_MAP = [
        'email' => 'email',
        'sms' => 'sms',
        'app' => 'mobile_app',
        'whatsapp' => 'whatsapp',
    ];

    public static function dispatch(string $eventSubject, array $vars = [], array $recipients = []): void
    {
        $rules = Setting::where('group', 'notifications')->first()?->payload;
        if (! is_array($rules)) {
            return;
        }

        $rule = collect($rules)->first(fn ($r) => ($r['subject'] ?? '') === $eventSubject);
        if (! $rule) {
            return;
        }

        $dest = $rule['dest'] ?? [];
        $recCfg = $rule['rec'] ?? [];
        $activeRecipients = [];
        foreach (['student', 'guardian', 'staff'] as $role) {
            if (! empty($recCfg[$role]) && ! empty($recipients[$role])) {
                $activeRecipients[] = $recipients[$role];
            }
        }
        if (empty($activeRecipients)) {
            $activeRecipients = array_values(array_filter($recipients));
        }

        $rawTemplate = (string) ($rule['template'] ?? $eventSubject);
        $message = $rawTemplate;
        foreach ($vars as $k => $v) {
            $message = str_replace('{{'.$k.'}}', (string) $v, $message);
        }

        $waSetting = Setting::where('group', 'whatsappMessaging')->first()?->payload ?? [];
        $metaCfg = $waSetting['meta'] ?? [];
        $twilioCfg = $waSetting['twilio'] ?? [];
        $metaEnabled = ($metaCfg['status'] ?? '') === 'Enabled';
        $twilioEnabled = ($twilioCfg['status'] ?? '') === 'Enabled';
        $waActive = $metaEnabled || $twilioEnabled;

        foreach (self::CHANNEL_MAP as $destKey => $channel) {
            if (empty($dest[$destKey])) {
                continue;
            }
            if ($destKey === 'whatsapp' && ! $waActive) {
                continue;
            }

            $statusLabel = 'Sent';
            if ($destKey === 'email') {
                $email = self::firstEmail($activeRecipients);
                if ($email) {
                    $sent = self::sendEmail($email, (string) ($rule['event'] ?? $eventSubject), $message);
                    if ($sent !== null) {
                        $statusLabel = $sent ? 'Sent' : 'Failed';
                    }
                }
            } elseif ($destKey === 'sms') {
                $phone = self::firstPhone($activeRecipients);
                if ($phone) {
                    $sent = self::sendSms($phone, $message, $rule['smsId'] ?? null);
                    if ($sent !== null) {
                        $statusLabel = $sent ? 'Sent' : 'Failed';
                    }
                }
            } elseif ($destKey === 'whatsapp') {
                $tplId = trim((string) ($rule['waId'] ?? ''));
                $orderedParams = self::extractOrderedParams($rawTemplate, $vars);
                $phone = self::firstPhone($activeRecipients);
                if ($phone && $tplId !== '') {
                    if ($metaEnabled && ! empty($metaCfg['accessToken']) && ! empty($metaCfg['phone'])) {
                        $ok = self::sendMetaTemplate(
                            $metaCfg['accessToken'],
                            $metaCfg['phone'],
                            $phone,
                            $tplId,
                            $metaCfg['language'] ?? 'en',
                            $orderedParams
                        );
                        $statusLabel = $ok ? 'Sent' : 'Failed';
                    } elseif ($twilioEnabled && ! empty($twilioCfg['sid']) && ! empty($twilioCfg['token']) && ! empty($twilioCfg['phone'])) {
                        $ok = self::sendTwilioTemplate(
                            $twilioCfg['sid'],
                            $twilioCfg['token'],
                            $twilioCfg['phone'],
                            $phone,
                            $tplId,
                            $orderedParams
                        );
                        $statusLabel = $ok ? 'Sent' : 'Failed';
                    }
                }
            }

            CommunicateLog::create([
                'title' => '[Auto] '.($rule['event'] ?? $eventSubject),
                'message' => $message,
                'channel' => $channel,
                'send_mode' => 'now',
                'target_type' => 'group',
                'recipients' => $activeRecipients,
                'sms_template_id' => $destKey === 'whatsapp' ? ($rule['waId'] ?? null) : ($rule['smsId'] ?? null),
                'sent_at' => now()->format('Y-m-d H:i'),
                'status' => $statusLabel,
            ]);
        }
    }

    private static function extractOrderedParams(string $template, array $vars): array
    {
        preg_match_all('/\{\{(.*?)\}\}/', $template, $matches);
        $params = [];
        foreach ($matches[1] ?? [] as $key) {
            $key = trim($key);
            if (array_key_exists($key, $vars)) {
                $params[] = (string) $vars[$key];
            }
        }

        return $params;
    }

    private static function firstPhone(array $recipients): ?string
    {
        foreach ($recipients as $r) {
            $clean = preg_replace('/[^0-9+]/', '', (string) $r);
            if (strlen($clean) >= 7 && ! str_contains((string) $r, '@')) {
                return $clean;
            }
        }

        return null;
    }

    private static function firstEmail(array $recipients): ?string
    {
        foreach ($recipients as $r) {
            $email = trim((string) $r);
            if (filter_var($email, FILTER_VALIDATE_EMAIL)) {
                return $email;
            }
        }

        return null;
    }

    public static function sendEmail(string $to, string $subject, string $body): ?bool
    {
        $cfg = Setting::where('group', 'emailSetting')->first()?->payload;
        if (! is_array($cfg) || empty($cfg['email_type'])) {
            return null;
        }

        $type = $cfg['email_type'];
        $schoolName = (string) (Setting::where('group', 'general')->first()?->payload['schoolName'] ?? config('app.name', 'CodeSchool'));
        $from = trim((string) ($cfg['smtp_email'] ?? $cfg['aws_email'] ?? $cfg['smtp_username'] ?? config('mail.from.address')));
        if (! filter_var($from, FILTER_VALIDATE_EMAIL)) {
            $from = (string) config('mail.from.address', 'noreply@example.com');
        }

        try {
            if ($type === 'smtp') {
                if (empty($cfg['smtp_server'])) {
                    return null;
                }
                $auth = ($cfg['smtp_auth'] ?? 'true') !== 'false' && ($cfg['smtp_auth'] ?? 'ON') !== 'OFF';
                $enc = strtolower((string) ($cfg['ssl_tls'] ?? ''));
                Config::set('mail.mailers.cs_dynamic', [
                    'transport' => 'smtp',
                    'host' => $cfg['smtp_server'],
                    'port' => (int) ($cfg['smtp_port'] ?: 587),
                    'encryption' => in_array($enc, ['tls', 'ssl'], true) ? $enc : null,
                    'username' => $auth ? ($cfg['smtp_username'] ?? null) : null,
                    'password' => $auth ? ($cfg['smtp_password'] ?? null) : null,
                    'timeout' => 10,
                ]);
            } elseif ($type === 'sendmail') {
                Config::set('mail.mailers.cs_dynamic', [
                    'transport' => 'sendmail',
                    'path' => '/usr/sbin/sendmail -bs -i',
                ]);
            } elseif ($type === 'aws_ses') {
                if (empty($cfg['access_key']) || empty($cfg['secret_access_key'])) {
                    return null;
                }
                Config::set('services.ses', [
                    'key' => $cfg['access_key'],
                    'secret' => $cfg['secret_access_key'],
                    'region' => $cfg['region'] ?? 'us-east-1',
                ]);
                Config::set('mail.mailers.cs_dynamic', ['transport' => 'ses']);
            } else {
                return null;
            }

            Mail::mailer('cs_dynamic')->raw($body, function ($m) use ($to, $from, $schoolName, $subject) {
                $m->to($to)->from($from, $schoolName)->subject($subject);
            });

            return true;
        } catch (\Throwable) {
            return false;
        }
    }

    public static function sendSms(string $to, string $message, ?string $templateId = null): ?bool
    {
        $cfg = Setting::where('group', 'smsSetting')->first()?->payload;
        if (! is_array($cfg)) {
            return null;
        }

        $gateways = $cfg['gateways'] ?? $cfg;
        $activeType = null;
        $g = [];
        foreach ($gateways as $type => $row) {
            if (is_array($row) && ($row['status'] ?? '') === 'Enabled') {
                $activeType = $type;
                $g = $row;
                break;
            }
        }
        if (! $activeType) {
            return null;
        }

        try {
            $res = match ($activeType) {
                'twilio' => Http::timeout(8)
                    ->withBasicAuth((string) ($g['account_sid'] ?? ''), (string) ($g['auth_token'] ?? ''))
                    ->asForm()
                    ->post('https://api.twilio.com/2010-04-01/Accounts/'.($g['account_sid'] ?? '').'/Messages.json', [
                        'To' => $to,
                        'From' => $g['phone'] ?? '',
                        'Body' => $message,
                    ]),
                'clickatell' => Http::timeout(8)
                    ->withHeaders(['Authorization' => (string) ($g['api_key'] ?? '')])
                    ->post('https://platform.clickatell.com/messages', [
                        'content' => $message,
                        'to' => [ltrim($to, '+')],
                    ]),
                'msg_nineone' => Http::timeout(8)
                    ->withHeaders(['authkey' => (string) ($g['authkey'] ?? '')])
                    ->post('https://api.msg91.com/api/v2/sendsms', [
                        'sender' => $g['senderid'] ?? '',
                        'route' => '4',
                        'sms' => [['message' => $message, 'to' => [ltrim($to, '+')]]],
                        'DLT_TE_ID' => $templateId ?: null,
                    ]),
                'nexmo' => Http::timeout(8)->asForm()->post('https://rest.nexmo.com/sms/json', [
                    'api_key' => $g['api_key'] ?? '',
                    'api_secret' => $g['api_secret'] ?? '',
                    'from' => $g['from'] ?? 'CodeSchool',
                    'to' => ltrim($to, '+'),
                    'text' => $message,
                ]),
                'africastalking' => Http::timeout(8)
                    ->withHeaders(['apiKey' => (string) ($g['api_key'] ?? ''), 'Accept' => 'application/json'])
                    ->asForm()
                    ->post('https://api.africastalking.com/version1/messaging', [
                        'username' => $g['username'] ?? '',
                        'to' => $to,
                        'message' => $message,
                        'from' => $g['short_code'] ?? null,
                    ]),
                'text_local' => Http::timeout(8)->asForm()->post('https://api.textlocal.in/send/', [
                    'username' => $g['username'] ?? '',
                    'hash' => $g['password'] ?? '',
                    'sender' => $g['senderid'] ?? '',
                    'numbers' => ltrim($to, '+'),
                    'message' => $message,
                ]),
                'bulk_sms' => Http::timeout(8)
                    ->withBasicAuth((string) ($g['username'] ?? ''), (string) ($g['password'] ?? ''))
                    ->post('https://api.bulksms.com/v1/messages', [
                        'to' => $to,
                        'body' => $message,
                    ]),
                'smscountry' => Http::timeout(8)->asForm()->post('https://api.smscountry.com/SMSCwebservice_bulk.aspx', [
                    'User' => $g['username'] ?? '',
                    'passwd' => $g['password'] ?? '',
                    'mobilenumber' => ltrim($to, '+'),
                    'message' => $message,
                    'sid' => $g['senderid'] ?? '',
                ]),
                'mobireach' => Http::timeout(8)->get('https://api.mobireach.com/send.php', [
                    'AUTH_KEY' => $g['authkey'] ?? '',
                    'senderId' => $g['senderid'] ?? '',
                    'routeId' => $g['route_id'] ?? '',
                    'mobileNos' => ltrim($to, '+'),
                    'message' => $message,
                ]),
                'smsgatewayhub' => Http::timeout(8)->get('https://www.smsgatewayhub.com/api/mt/SendSMS', [
                    'APIKey' => $g['authkey'] ?? '',
                    'senderid' => $g['senderid'] ?? '',
                    'EntityId' => $g['entity_id'] ?? '',
                    'number' => ltrim($to, '+'),
                    'text' => $message,
                    'channel' => '2',
                    'DCS' => '0',
                    'flashsms' => '0',
                ]),
                'smseg' => Http::timeout(8)->get('https://smssmartegypt.com/sms/api/', [
                    'username' => $g['username'] ?? '',
                    'password' => $g['password'] ?? '',
                    'sendername' => $g['senderid'] ?? '',
                    'mobiles' => ltrim($to, '+'),
                    'message' => $message,
                    'type' => $g['sms_type'] ?? 'sms',
                ]),
                'custom' => ! empty($g['url'])
                    ? Http::timeout(8)->post($g['url'], [
                        'to' => $to,
                        'message' => $message,
                        'gateway' => $g['name'] ?? 'custom',
                    ])
                    : null,
                default => null,
            };

            return $res ? $res->successful() : null;
        } catch (\Throwable) {
            return false;
        }
    }

    private static function sendMetaTemplate(
        string $accessToken,
        string $phoneNumberId,
        string $to,
        string $templateName,
        string $language,
        array $params
    ): bool {
        try {
            $template = [
                'name' => $templateName,
                'language' => ['code' => $language ?: 'en'],
            ];
            if (! empty($params)) {
                $template['components'] = [[
                    'type' => 'body',
                    'parameters' => array_map(fn ($v) => ['type' => 'text', 'text' => $v], $params),
                ]];
            }

            $res = Http::timeout(8)
                ->withToken($accessToken)
                ->post('https://graph.facebook.com/'.self::META_GRAPH_VERSION."/{$phoneNumberId}/messages", [
                    'messaging_product' => 'whatsapp',
                    'recipient_type' => 'individual',
                    'to' => ltrim($to, '+'),
                    'type' => 'template',
                    'template' => $template,
                ]);

            return $res->successful();
        } catch (\Throwable) {
            return false;
        }
    }

    private static function sendTwilioTemplate(
        string $sid,
        string $token,
        string $from,
        string $to,
        string $contentSid,
        array $params
    ): bool {
        try {
            $numbered = [];
            foreach (array_values($params) as $i => $val) {
                $numbered[(string) ($i + 1)] = trim((string) $val);
            }

            $res = Http::timeout(8)
                ->withBasicAuth($sid, $token)
                ->asForm()
                ->post("https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json", [
                    'To' => 'whatsapp:'.$to,
                    'From' => 'whatsapp:'.$from,
                    'ContentSid' => $contentSid,
                    'ContentVariables' => json_encode($numbered),
                ]);

            return $res->successful();
        } catch (\Throwable) {
            return false;
        }
    }
}
