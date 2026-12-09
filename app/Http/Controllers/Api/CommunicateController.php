<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicClass;
use App\Models\CommunicateLog;
use App\Models\CommunicateTemplate;
use App\Models\HrStaff;
use App\Models\Notice;
use App\Models\Role;
use App\Models\Setting;
use App\Models\Student;
use App\Services\NotificationDispatcher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommunicateController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        $this->seedIfEmpty();

        $waSetting = Setting::where('group', 'whatsappMessaging')->first()?->payload ?? [];
        $waActive = (($waSetting['meta']['status'] ?? '') === 'Enabled')
            || (($waSetting['twilio']['status'] ?? '') === 'Enabled');

        return response()->json([
            'notices' => Notice::orderByDesc('id')->get(),
            'emailTemplates' => CommunicateTemplate::where('channel', 'email')->orderByDesc('id')->get(),
            'smsTemplates' => CommunicateTemplate::where('channel', 'sms')->orderByDesc('id')->get(),
            'logs' => CommunicateLog::orderByDesc('id')->get(),
            'classes' => AcademicClass::orderBy('id')->get(['id', 'name', 'sections']),
            'roles' => Role::orderBy('id')->pluck('name'),
            'students' => Student::where('status', 'Active')
                ->orderBy('class_name')
                ->orderBy('first_name')
                ->get(['id', 'admission_no', 'first_name', 'last_name', 'class_name', 'section', 'dob', 'gender', 'mobile', 'email', 'guardian_name', 'guardian_phone', 'guardian_email']),
            'staff' => HrStaff::where('status', 'active')
                ->orderBy('first_name')
                ->get(['id', 'staff_id', 'first_name', 'last_name', 'role', 'email', 'phone']),
            'whatsappActive' => $waActive,
        ]);
    }

    public function upload(Request $request): JsonResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'max:5120', 'mimes:pdf,doc,docx,png,jpg,jpeg,webp,txt'],
        ]);
        $file = $data['file'];
        $name = $file->getClientOriginalName();
        $safe = time().'_'.preg_replace('/[^A-Za-z0-9._-]/', '_', $name);
        $dir = public_path('uploads/communicate');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        $file->move($dir, $safe);

        return response()->json([
            'url' => '/uploads/communicate/'.$safe,
            'name' => $name,
        ]);
    }

    public function storeNotice(Request $request): JsonResponse
    {
        $data = $this->validateNotice($request);
        $data['created_by'] = $request->user()?->name ?? 'Admin';
        $notice = Notice::create($data);

        return response()->json(['notice' => $notice], 201);
    }

    public function updateNotice(Request $request, Notice $notice): JsonResponse
    {
        $notice->update($this->validateNotice($request));

        return response()->json(['notice' => $notice->fresh()]);
    }

    public function destroyNotice(Notice $notice): JsonResponse
    {
        $notice->delete();

        return response()->json(['ok' => true]);
    }

    public function bulkDeleteNotices(Request $request): JsonResponse
    {
        $ids = $request->validate(['ids' => ['required', 'array'], 'ids.*' => ['integer']])['ids'];
        Notice::whereIn('id', $ids)->delete();

        return response()->json(['ok' => true]);
    }

    public function storeTemplate(Request $request, string $channel): JsonResponse
    {
        abort_unless(in_array($channel, ['email', 'sms'], true), 404);
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string'],
            'attachment_url' => ['nullable', 'string', 'max:500'],
            'attachment_name' => ['nullable', 'string', 'max:255'],
        ]);
        $data['channel'] = $channel;
        $tpl = CommunicateTemplate::create($data);

        return response()->json(['template' => $tpl], 201);
    }

    public function updateTemplate(Request $request, CommunicateTemplate $template): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string'],
            'attachment_url' => ['nullable', 'string', 'max:500'],
            'attachment_name' => ['nullable', 'string', 'max:255'],
        ]);
        $template->update($data);

        return response()->json(['template' => $template->fresh()]);
    }

    public function destroyTemplate(CommunicateTemplate $template): JsonResponse
    {
        $template->delete();

        return response()->json(['ok' => true]);
    }

    public function sendMessage(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string'],
            'channel' => ['required', 'in:email,sms,mobile_app,whatsapp'],
            'send_mode' => ['required', 'in:now,schedule'],
            'target_type' => ['required', 'in:group,individual,class,birthday'],
            'recipients' => ['nullable', 'array'],
            'sms_template_id' => ['nullable', 'string', 'max:100'],
            'attachment_url' => ['nullable', 'string', 'max:500'],
            'attachment_name' => ['nullable', 'string', 'max:255'],
            'schedule_date' => ['nullable', 'string', 'max:30'],
        ]);

        $isSched = $data['send_mode'] === 'schedule';
        $recipients = $data['recipients'] ?? [];
        $status = $isSched
            ? 'Scheduled'
            : $this->dispatchNow($data['channel'], $data['title'], $data['message'], $recipients, $data['sms_template_id'] ?? null);

        $log = CommunicateLog::create([
            'title' => $data['title'],
            'message' => $data['message'],
            'channel' => $data['channel'],
            'send_mode' => $data['send_mode'],
            'target_type' => $data['target_type'],
            'recipients' => $recipients,
            'sms_template_id' => $data['sms_template_id'] ?? null,
            'attachment_url' => $data['attachment_url'] ?? null,
            'attachment_name' => $data['attachment_name'] ?? null,
            'sent_at' => $isSched ? null : now()->format('Y-m-d H:i'),
            'schedule_date' => $isSched ? ($data['schedule_date'] ?: now()->addHour()->format('Y-m-d H:i')) : null,
            'status' => $status,
        ]);

        return response()->json(['log' => $log], 201);
    }

    public function triggerScheduled(CommunicateLog $log): JsonResponse
    {
        $status = $this->dispatchNow(
            $log->channel,
            $log->title,
            $log->message,
            is_array($log->recipients) ? $log->recipients : [],
            $log->sms_template_id
        );

        $log->update([
            'send_mode' => 'now',
            'status' => $status,
            'sent_at' => now()->format('Y-m-d H:i'),
        ]);

        return response()->json(['log' => $log->fresh()]);
    }

    private function dispatchNow(string $channel, string $title, string $message, array $recipients, ?string $templateId = null): string
    {
        if (! in_array($channel, ['email', 'sms'], true)) {
            return 'Sent';
        }

        $attempted = 0;
        $succeeded = 0;
        foreach ($recipients as $r) {
            $raw = is_array($r) ? ($r['email'] ?? $r['phone'] ?? $r['mobile'] ?? '') : (string) $r;
            $raw = trim($raw);
            if ($channel === 'email' && filter_var($raw, FILTER_VALIDATE_EMAIL)) {
                $res = NotificationDispatcher::sendEmail($raw, $title, $message);
                if ($res !== null) {
                    $attempted++;
                    if ($res) {
                        $succeeded++;
                    }
                }
            } elseif ($channel === 'sms' && ! str_contains($raw, '@')) {
                $phone = preg_replace('/[^0-9+]/', '', $raw);
                if (strlen($phone) >= 7) {
                    $res = NotificationDispatcher::sendSms($phone, $message, $templateId);
                    if ($res !== null) {
                        $attempted++;
                        if ($res) {
                            $succeeded++;
                        }
                    }
                }
            }
        }

        return ($attempted > 0 && $succeeded === 0) ? 'Failed' : 'Sent';
    }

    public function destroyLog(CommunicateLog $log): JsonResponse
    {
        $log->delete();

        return response()->json(['ok' => true]);
    }

    public function bulkDeleteLogs(Request $request): JsonResponse
    {
        $ids = $request->validate(['ids' => ['required', 'array'], 'ids.*' => ['integer']])['ids'];
        CommunicateLog::whereIn('id', $ids)->delete();

        return response()->json(['ok' => true]);
    }

    public function sendCredentials(Request $request): JsonResponse
    {
        $data = $request->validate([
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['integer'],
            'message_to' => ['required', 'in:student,parent,both'],
            'notification_type' => ['required', 'in:student_admission,login_credential,both'],
            'channel' => ['nullable', 'in:email,sms,whatsapp'],
        ]);

        $students = Student::whereIn('id', $data['student_ids'])->get();
        $channel = $data['channel'] ?? 'email';
        $typeLabel = match ($data['notification_type']) {
            'student_admission' => 'Student Admission Notice',
            'login_credential' => 'Student Login Credentials',
            default => 'Admission & Login Credentials',
        };

        $log = CommunicateLog::create([
            'title' => $typeLabel.' ('.$students->count().' students)',
            'message' => 'Sent '.$typeLabel.' to '.$data['message_to'].' for '.$students->pluck('admission_no')->implode(', '),
            'channel' => $channel,
            'send_mode' => 'now',
            'target_type' => 'credentials',
            'recipients' => $students->map(fn ($s) => [
                'id' => $s->id,
                'name' => trim($s->first_name.' '.$s->last_name),
                'admission_no' => $s->admission_no,
            ])->values()->all(),
            'sent_at' => now()->format('Y-m-d H:i'),
            'status' => 'Sent',
        ]);

        return response()->json(['log' => $log, 'count' => $students->count()], 201);
    }

    private function validateNotice(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'notice_date' => ['required', 'string', 'max:20'],
            'publish_on' => ['required', 'string', 'max:20'],
            'message' => ['required', 'string'],
            'message_to' => ['nullable', 'array'],
            'send_email' => ['boolean'],
            'send_sms' => ['boolean'],
            'attachment_url' => ['nullable', 'string', 'max:500'],
            'attachment_name' => ['nullable', 'string', 'max:255'],
        ]);
    }

    private function seedIfEmpty(): void
    {
        if (Notice::count() === 0) {
            Notice::insert([
                ['title' => 'Winter School Timing', 'notice_date' => date('Y-m-d'), 'publish_on' => date('Y-m-d'), 'message' => 'School timings from next Monday will be 08:30 AM to 02:30 PM.', 'message_to' => json_encode(['Student', 'Parent', 'Teacher']), 'send_email' => true, 'send_sms' => false, 'created_by' => 'Admin', 'created_at' => now(), 'updated_at' => now()],
                ['title' => 'Parent-Teacher Meeting - 12 December', 'notice_date' => date('Y-m-d'), 'publish_on' => date('Y-m-d'), 'message' => 'PTM for all classes will be held from 09:00 AM to 01:00 PM in respective classrooms.', 'message_to' => json_encode(['Student', 'Parent']), 'send_email' => true, 'send_sms' => true, 'created_by' => 'Admin', 'created_at' => now(), 'updated_at' => now()],
                ['title' => 'Annual Sports Day - December 2026', 'notice_date' => date('Y-m-d'), 'publish_on' => date('Y-m-d'), 'message' => 'Students participating in track and field events must report in house uniform at 08:00 AM.', 'message_to' => json_encode(['Student', 'Parent', 'Teacher']), 'send_email' => true, 'send_sms' => false, 'created_by' => 'Admin', 'created_at' => now(), 'updated_at' => now()],
                ['title' => 'Fee Submission Reminder', 'notice_date' => date('Y-m-d'), 'publish_on' => date('Y-m-d'), 'message' => 'Kindly clear Q4 tuition fees before the due date to avoid late fines.', 'message_to' => json_encode(['Parent']), 'send_email' => true, 'send_sms' => true, 'created_by' => 'Admin', 'created_at' => now(), 'updated_at' => now()],
            ]);
        }

        if (CommunicateTemplate::count() === 0) {
            CommunicateTemplate::insert([
                ['channel' => 'email', 'title' => 'Sports Day Events', 'message' => 'Games that are played on school sports days can be wide and varied, including sprints, relays, and team events.', 'created_at' => now(), 'updated_at' => now()],
                ['channel' => 'email', 'title' => 'Annual Day Celebration', 'message' => 'We cordially invite all parents and students to our Annual Day Celebration in the school auditorium.', 'created_at' => now(), 'updated_at' => now()],
                ['channel' => 'sms', 'title' => 'Online Classes', 'message' => 'Be punctual in log in time, keep notebooks ready, and ensure your device is charged before class begins.', 'created_at' => now(), 'updated_at' => now()],
                ['channel' => 'sms', 'title' => 'Fee Due Reminder', 'message' => 'Dear Parent, please clear pending school fees before the due date. Ignore if already paid.', 'created_at' => now(), 'updated_at' => now()],
            ]);
        }

        if (CommunicateLog::count() === 0) {
            CommunicateLog::insert([
                ['title' => 'Sports Day Events', 'message' => 'Games that are played on school sports days can be wide and varied.', 'channel' => 'email', 'send_mode' => 'now', 'target_type' => 'class', 'recipients' => json_encode(['Class 10 - A']), 'sent_at' => date('Y-m-d H:i'), 'status' => 'Sent', 'created_at' => now(), 'updated_at' => now()],
                ['title' => 'New Academic Admission Open', 'message' => 'Admissions for the upcoming session are now open for Nursery to Class X.', 'channel' => 'email', 'send_mode' => 'schedule', 'target_type' => 'group', 'recipients' => json_encode(['Students', 'Guardians']), 'schedule_date' => date('Y-m-d H:i', strtotime('+2 days')), 'status' => 'Scheduled', 'created_at' => now(), 'updated_at' => now()],
            ]);
        }
    }
}
