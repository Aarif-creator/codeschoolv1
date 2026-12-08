<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HrLookup;
use App\Models\HrPayroll;
use App\Models\HrStaff;
use App\Models\HrStaffAttendance;
use App\Models\HrStaffLeave;
use App\Models\HrTeacherRating;
use App\Models\Role;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class HrController extends Controller
{
    private const LOOKUP_TYPES = ['department', 'designation', 'leave_type'];

    public function bootstrap(): JsonResponse
    {
        $lookups = HrLookup::orderBy('id')->get()->groupBy('type');
        $staff = HrStaff::orderBy('id')->get();
        $staffMap = $staff->keyBy('id');

        return response()->json([
            'lookups' => [
                'department' => $lookups->get('department', collect())->values(),
                'designation' => $lookups->get('designation', collect())->values(),
                'leave_type' => $lookups->get('leave_type', collect())->values(),
            ],
            'roles' => Role::orderBy('id')->pluck('name')->values(),
            'staff' => $staff,
            'leaves' => HrStaffLeave::orderByDesc('id')->get()->map(fn ($l) => $this->formatLeave($l, $staffMap->get($l->hr_staff_id))),
            'ratings' => HrTeacherRating::orderByDesc('id')->get()->map(function ($r) use ($staffMap) {
                $st = $staffMap->get($r->hr_staff_id);

                return [
                    'id' => $r->id,
                    'hr_staff_id' => $r->hr_staff_id,
                    'staff_id' => $st?->staff_id ?? '',
                    'staff_name' => $st ? trim($st->first_name.' '.$st->last_name)." ({$st->staff_id})" : 'Staff',
                    'rating' => $r->rating,
                    'comment' => $r->comment ?? '',
                    'student_name' => $r->student_name,
                    'status' => $r->status,
                ];
            }),
        ]);
    }

    public function upload(Request $request): JsonResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png,webp,doc,docx', 'max:4096'],
        ]);

        $file = $data['file'];
        $originalName = $file->getClientOriginalName();
        $ext = strtolower($file->getClientOriginalExtension() ?: 'bin');
        $filename = Str::random(16).'.'.$ext;
        $dir = public_path('uploads/hr');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        file_put_contents($dir.DIRECTORY_SEPARATOR.$filename, $file->get());

        return response()->json([
            'url' => '/uploads/hr/'.$filename,
            'name' => $originalName,
        ]);
    }

    // --- Lookups (Department, Designation, Leave Type) ---

    public function storeLookup(Request $request, string $type): JsonResponse
    {
        abort_unless(in_array($type, self::LOOKUP_TYPES, true), 404);
        $data = $request->validate(['name' => ['required', 'string', 'max:120']]);
        $item = HrLookup::create(['type' => $type, 'name' => $data['name']]);

        return response()->json(['item' => $item], 201);
    }

    public function updateLookup(Request $request, HrLookup $lookup): JsonResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:120']]);
        $lookup->update($data);

        return response()->json(['item' => $lookup->fresh()]);
    }

    public function destroyLookup(HrLookup $lookup): JsonResponse
    {
        $lookup->delete();

        return response()->json(['ok' => true]);
    }

    // --- Staff Directory & Disabled Staff ---

    public function storeStaff(Request $request): JsonResponse
    {
        $data = $this->validateStaff($request);
        $item = HrStaff::create($data + ['status' => 'active']);

        return response()->json(['item' => $item], 201);
    }

    public function updateStaff(Request $request, HrStaff $staff): JsonResponse
    {
        $staff->update($this->validateStaff($request, $staff->id));

        return response()->json(['item' => $staff->fresh()]);
    }

    public function toggleStaffStatus(Request $request, HrStaff $staff): JsonResponse
    {
        $data = $request->validate(['status' => ['required', 'in:active,disabled']]);
        $staff->update(['status' => $data['status']]);

        return response()->json(['item' => $staff->fresh()]);
    }

    public function destroyStaff(HrStaff $staff): JsonResponse
    {
        $staff->delete();

        return response()->json(['ok' => true]);
    }

    private function validateStaff(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'staff_id' => ['required', 'string', 'max:40', 'unique:hr_staff,staff_id'.($ignoreId ? ",{$ignoreId}" : '')],
            'role' => ['required', 'string', 'max:60'],
            'designation' => ['nullable', 'string', 'max:100'],
            'department' => ['nullable', 'string', 'max:100'],
            'first_name' => ['required', 'string', 'max:80'],
            'last_name' => ['nullable', 'string', 'max:80'],
            'father_name' => ['nullable', 'string', 'max:120'],
            'mother_name' => ['nullable', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:hr_staff,email'.($ignoreId ? ",{$ignoreId}" : '')],
            'gender' => ['required', 'string', 'max:20'],
            'dob' => ['required', 'string', 'max:20'],
            'date_of_joining' => ['nullable', 'string', 'max:20'],
            'phone' => ['nullable', 'string', 'max:40'],
            'emergency_phone' => ['nullable', 'string', 'max:40'],
            'marital_status' => ['nullable', 'string', 'max:30'],
            'photo_url' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'permanent_address' => ['nullable', 'string', 'max:255'],
            'qualification' => ['nullable', 'string', 'max:255'],
            'work_experience' => ['nullable', 'string', 'max:255'],
            'note' => ['nullable', 'string', 'max:1000'],
            'pan_number' => ['nullable', 'string', 'max:40'],
            'basic_salary' => ['nullable', 'numeric', 'min:0'],
            'contract_type' => ['nullable', 'string', 'max:40'],
            'work_shift' => ['nullable', 'string', 'max:60'],
            'work_location' => ['nullable', 'string', 'max:120'],
            'extra' => ['nullable', 'array'],
        ]);
    }

    // --- Staff Attendance ---

    public function attendanceIndex(Request $request): JsonResponse
    {
        $data = $request->validate([
            'role' => ['nullable', 'string', 'max:60'],
            'date' => ['required', 'string', 'max:20'],
        ]);

        $query = HrStaff::where('status', 'active')->orderBy('id');
        if (! empty($data['role'])) {
            $query->where('role', $data['role']);
        }
        $staff = $query->get();

        $existing = HrStaffAttendance::where('date', $data['date'])
            ->whereIn('hr_staff_id', $staff->pluck('id'))
            ->get()
            ->keyBy('hr_staff_id');

        $rows = $staff->map(function ($s) use ($existing) {
            $att = $existing->get($s->id);

            return [
                'hr_staff_id' => $s->id,
                'staff_id' => $s->staff_id,
                'name' => trim($s->first_name.' '.$s->last_name),
                'role' => $s->role,
                'status' => $att?->status ?? 'Present',
                'saved' => (bool) $att,
                'date' => $att?->date ?? '',
                'source' => $att?->source ?? 'N/A',
                'entry_time' => $att?->entry_time ?? '',
                'exit_time' => $att?->exit_time ?? '',
                'note' => $att?->note ?? '',
            ];
        });

        return response()->json(['rows' => $rows]);
    }

    public function saveAttendance(Request $request): JsonResponse
    {
        $data = $request->validate([
            'date' => ['required', 'string', 'max:20'],
            'records' => ['required', 'array', 'min:1'],
            'records.*.hr_staff_id' => ['required', 'integer', 'exists:hr_staff,id'],
            'records.*.status' => ['required', 'in:Present,Late,Absent,Half Day,Holiday,Half Day (Second Half)'],
            'records.*.entry_time' => ['nullable', 'string', 'max:20'],
            'records.*.exit_time' => ['nullable', 'string', 'max:20'],
            'records.*.note' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($data) {
            foreach ($data['records'] as $rec) {
                HrStaffAttendance::updateOrCreate(
                    ['hr_staff_id' => $rec['hr_staff_id'], 'date' => $data['date']],
                    [
                        'status' => $rec['status'],
                        'source' => 'Manual',
                        'entry_time' => $rec['entry_time'] ?? '',
                        'exit_time' => $rec['exit_time'] ?? '',
                        'note' => $rec['note'] ?? '',
                    ]
                );
            }
        });

        return response()->json(['ok' => true]);
    }

    // --- Payroll ---

    public function payrollIndex(Request $request): JsonResponse
    {
        $data = $request->validate([
            'role' => ['nullable', 'string', 'max:60'],
            'month' => ['required', 'string', 'max:20'],
            'year' => ['required', 'string', 'max:10'],
        ]);

        $query = HrStaff::where('status', 'active')->orderBy('id');
        if (! empty($data['role'])) {
            $query->where('role', $data['role']);
        }
        $staff = $query->get();

        $payrolls = HrPayroll::where('month', $data['month'])
            ->where('year', $data['year'])
            ->whereIn('hr_staff_id', $staff->pluck('id'))
            ->get()
            ->keyBy('hr_staff_id');

        $rows = $staff->map(function ($s) use ($payrolls) {
            $p = $payrolls->get($s->id);

            return [
                'hr_staff_id' => $s->id,
                'staff_id' => $s->staff_id,
                'name' => trim($s->first_name.' '.$s->last_name),
                'role' => $s->role,
                'department' => $s->department ?? '—',
                'designation' => $s->designation ?? '—',
                'phone' => $s->phone ?? '—',
                'basic_salary' => (float) $s->basic_salary,
                'payroll' => $p,
                'status' => $p?->status ?? 'Not Generated',
            ];
        });

        return response()->json(['rows' => $rows]);
    }

    public function generatePayroll(Request $request): JsonResponse
    {
        $data = $request->validate([
            'hr_staff_id' => ['required', 'integer', 'exists:hr_staff,id'],
            'month' => ['required', 'string', 'max:20'],
            'year' => ['required', 'string', 'max:10'],
            'basic' => ['required', 'numeric', 'min:0'],
            'total_allowance' => ['nullable', 'numeric', 'min:0'],
            'total_deduction' => ['nullable', 'numeric', 'min:0'],
            'tax' => ['nullable', 'numeric', 'min:0'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $allow = (float) ($data['total_allowance'] ?? 0);
        $deduct = (float) ($data['total_deduction'] ?? 0);
        $tax = (float) ($data['tax'] ?? 0);
        $net = max(0, (float) $data['basic'] + $allow - $deduct - $tax);

        $payroll = HrPayroll::updateOrCreate(
            ['hr_staff_id' => $data['hr_staff_id'], 'month' => $data['month'], 'year' => $data['year']],
            [
                'basic' => $data['basic'],
                'total_allowance' => $allow,
                'total_deduction' => $deduct,
                'tax' => $tax,
                'net_salary' => $net,
                'status' => 'Generated',
                'note' => $data['note'] ?? '',
            ]
        );

        return response()->json(['payroll' => $payroll]);
    }

    public function payPayroll(Request $request, HrPayroll $payroll): JsonResponse
    {
        $data = $request->validate([
            'payment_mode' => ['required', 'string', 'max:40'],
            'payment_date' => ['required', 'string', 'max:20'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $payroll->update([
            'status' => 'Paid',
            'payment_mode' => $data['payment_mode'],
            'payment_date' => $data['payment_date'],
            'note' => $data['note'] ?? $payroll->note,
        ]);

        return response()->json(['payroll' => $payroll->fresh()]);
    }

    public function revertPayroll(HrPayroll $payroll): JsonResponse
    {
        $payroll->delete();

        return response()->json(['ok' => true]);
    }

    // --- Staff Leave Requests & Apply Leave ---

    public function storeLeave(Request $request): JsonResponse
    {
        $attrs = $this->validateLeave($request);
        $leave = HrStaffLeave::create($attrs);

        return response()->json(['leave' => $this->formatLeave($leave, HrStaff::find($leave->hr_staff_id))], 201);
    }

    public function updateLeave(Request $request, HrStaffLeave $leave): JsonResponse
    {
        $leave->update($this->validateLeave($request));

        return response()->json(['leave' => $this->formatLeave($leave->fresh(), HrStaff::find($leave->hr_staff_id))]);
    }

    public function destroyLeave(HrStaffLeave $leave): JsonResponse
    {
        $leave->delete();

        return response()->json(['ok' => true]);
    }

    private function validateLeave(Request $request): array
    {
        $data = $request->validate([
            'hr_staff_id' => ['required', 'integer', 'exists:hr_staff,id'],
            'leave_type' => ['required', 'string', 'max:80'],
            'apply_date' => ['required', 'string', 'max:20'],
            'from_date' => ['required', 'string', 'max:20'],
            'to_date' => ['required', 'string', 'max:20'],
            'half_day' => ['nullable', 'string', 'max:40'],
            'reason' => ['nullable', 'string', 'max:1000'],
            'note' => ['nullable', 'string', 'max:1000'],
            'status' => ['nullable', 'in:Pending,Approved,Disapproved'],
            'doc_url' => ['nullable', 'string', 'max:255'],
            'doc_name' => ['nullable', 'string', 'max:255'],
        ]);

        $diff = (int) Carbon::parse($data['from_date'])->diffInDays(Carbon::parse($data['to_date'])) + 1;
        $days = (! empty($data['half_day']) && $diff === 1) ? 0.50 : (float) $diff;

        return [
            'hr_staff_id' => $data['hr_staff_id'],
            'leave_type' => $data['leave_type'],
            'apply_date' => $data['apply_date'],
            'from_date' => $data['from_date'],
            'to_date' => $data['to_date'],
            'half_day' => $data['half_day'] ?? '',
            'days' => $days,
            'reason' => $data['reason'] ?? '',
            'note' => $data['note'] ?? '',
            'status' => $data['status'] ?? 'Pending',
            'doc_url' => $data['doc_url'] ?? null,
            'doc_name' => $data['doc_name'] ?? null,
        ];
    }

    private function formatLeave(HrStaffLeave $l, ?HrStaff $staff): array
    {
        return [
            'id' => $l->id,
            'hr_staff_id' => $l->hr_staff_id,
            'staff_name' => $staff ? trim($staff->first_name.' '.$staff->last_name)." ({$staff->staff_id})" : "Staff #{$l->hr_staff_id}",
            'role' => $staff?->role ?? '',
            'leave_type' => $l->leave_type,
            'apply_date' => $l->apply_date,
            'from_date' => $l->from_date,
            'to_date' => $l->to_date,
            'half_day' => $l->half_day ?? '',
            'days' => (float) $l->days,
            'reason' => $l->reason ?? '',
            'note' => $l->note ?? '',
            'status' => $l->status,
            'doc_url' => $l->doc_url ?? '',
            'doc_name' => $l->doc_name ?? '',
        ];
    }

    // --- Teachers Rating (Admin can Approve / Reject / Delete) ---

    public function updateRatingStatus(Request $request, HrTeacherRating $rating): JsonResponse
    {
        $data = $request->validate(['status' => ['required', 'in:Approved,Rejected']]);
        $rating->update(['status' => $data['status']]);

        return response()->json(['status' => $rating->status]);
    }

    public function destroyRating(HrTeacherRating $rating): JsonResponse
    {
        $rating->delete();

        return response()->json(['ok' => true]);
    }
}
