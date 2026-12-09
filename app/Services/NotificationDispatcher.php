<?php

namespace App\Services;

use App\Models\CommunicateLog;
use App\Models\Setting;
use Illuminate\Support\Facades\Http;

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
            if ($destKey === 'whatsapp') {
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
