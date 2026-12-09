<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicClass;
use App\Models\AcademicSection;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentLeave;
use App\Services\NotificationDispatcher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AttendanceController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        $students = Student::where('status', '!=', 'disabled')
            ->orderBy('id')
            ->get(['id', 'admission_no', 'roll_no', 'first_name', 'last_name', 'class_name', 'section']);

        $studentMap = $students->keyBy('id');
        $leaves = StudentLeave::orderByDesc('id')->get()->map(fn ($l) => $this->formatLeave($l, $studentMap->get($l->student_id)));

        return response()->json([
            'students' => $students,
            'leaves' => $leaves,
            'classes' => AcademicClass::orderBy('id')->pluck('name')->values(),
            'sections' => AcademicSection::orderBy('name')->pluck('name')->values(),
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'cls' => ['required', 'string', 'max:40'],
            'section' => ['required', 'string', 'max:20'],
            'date' => ['required', 'string', 'max:20'],
        ]);

        $students = Student::where('status', '!=', 'disabled')
            ->where('class_name', $data['cls'])
            ->where('section', $data['section'])
            ->orderBy('id')
            ->get(['id', 'admission_no', 'roll_no', 'first_name', 'last_name', 'class_name', 'section']);

        $existing = StudentAttendance::where('date', $data['date'])
            ->whereIn('student_id', $students->pluck('id'))
            ->get()
            ->keyBy('student_id');

        $rows = $students->map(function ($s) use ($existing) {
            $att = $existing->get($s->id);

            return [
                'student_id' => $s->id,
                'admission_no' => $s->admission_no,
                'roll_no' => $s->roll_no ?? '',
                'name' => trim($s->first_name.' '.$s->last_name),
                'status' => $att?->status ?? 'Present',
                'saved' => (bool) $att,
                'date' => $att?->date ?? '',
                'source' => $att?->source ?? 'Manual',
                'entry_time' => $att?->entry_time ?? '',
                'exit_time' => $att?->exit_time ?? '',
                'note' => $att?->note ?? '',
            ];
        });

        return response()->json(['rows' => $rows]);
    }

    public function saveBulk(Request $request): JsonResponse
    {
        $data = $request->validate([
            'date' => ['required', 'string', 'max:20'],
            'records' => ['required', 'array', 'min:1'],
            'records.*.student_id' => ['required', 'integer', 'exists:students,id'],
            'records.*.status' => ['required', 'in:Present,Late,Absent,Holiday,Half Day'],
            'records.*.entry_time' => ['nullable', 'string', 'max:20'],
            'records.*.exit_time' => ['nullable', 'string', 'max:20'],
            'records.*.note' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($data) {
            foreach ($data['records'] as $rec) {
                StudentAttendance::updateOrCreate(
                    ['student_id' => $rec['student_id'], 'date' => $data['date']],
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

        $students = Student::whereIn('id', collect($data['records'])->pluck('student_id'))->get()->keyBy('id');
        foreach ($data['records'] as $rec) {
            if (! in_array($rec['status'], ['Present', 'Absent'], true)) {
                continue;
            }
            $stu = $students->get($rec['student_id']);
            if (! $stu) {
                continue;
            }
            $event = $rec['status'] === 'Present' ? 'student_present_attendance' : 'student_absent_attendance';
            NotificationDispatcher::dispatch($event, [
                'student_name' => trim($stu->first_name.' '.$stu->last_name),
                'admission_no' => $stu->admission_no,
                'date' => $data['date'],
                'in_time' => $rec['entry_time'] ?? '',
                'subject_name' => 'Daily',
                'subject_code' => '',
                'subject_type' => '',
            ], [
                'student' => $stu->email ?: $stu->mobile ?: $stu->admission_no,
                'guardian' => $stu->guardian_email ?: $stu->guardian_phone ?: $stu->guardian_name,
            ]);
        }

        return response()->json(['ok' => true]);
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
        $dir = public_path('uploads/attendance');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        file_put_contents($dir.DIRECTORY_SEPARATOR.$filename, $file->get());

        return response()->json([
            'url' => '/uploads/attendance/'.$filename,
            'name' => $originalName,
        ]);
    }

    public function storeLeave(Request $request): JsonResponse
    {
        $attrs = $this->validateLeave($request);
        $leave = StudentLeave::create($attrs);

        return response()->json(['leave' => $this->formatLeave($leave, Student::find($leave->student_id))], 201);
    }

    public function updateLeave(Request $request, StudentLeave $leave): JsonResponse
    {
        $attrs = $this->validateLeave($request);
        $leave->update($attrs);

        return response()->json(['leave' => $this->formatLeave($leave->fresh(), Student::find($leave->student_id))]);
    }

    public function destroyLeave(StudentLeave $leave): JsonResponse
    {
        $leave->delete();

        return response()->json(['ok' => true]);
    }

    private function validateLeave(Request $request): array
    {
        $data = $request->validate([
            'student_id' => ['required', 'integer', 'exists:students,id'],
            'cls' => ['required', 'string', 'max:40'],
            'section' => ['required', 'string', 'max:20'],
            'apply_date' => ['required', 'string', 'max:20'],
            'from_date' => ['required', 'string', 'max:20'],
            'to_date' => ['required', 'string', 'max:20'],
            'reason' => ['nullable', 'string', 'max:1000'],
            'status' => ['required', 'in:Pending,Approve,Disapprove'],
            'doc_url' => ['nullable', 'string', 'max:255'],
            'doc_name' => ['nullable', 'string', 'max:255'],
        ]);

        if ($data['status'] === 'Pending') {
            $data['approved_by'] = null;
            $data['status_date'] = null;
        } else {
            $data['approved_by'] = $request->user()?->name ?? 'Admin';
            $data['status_date'] = now()->format('Y-m-d');
        }

        return $data;
    }

    private function formatLeave(StudentLeave $leave, ?Student $student): array
    {
        $name = $student ? trim($student->first_name.' '.$student->last_name)." ({$student->admission_no})" : "Student #{$leave->student_id}";

        return [
            'id' => $leave->id,
            'student_id' => $leave->student_id,
            'student_name' => $name,
            'cls' => $leave->cls,
            'section' => $leave->section,
            'apply_date' => $leave->apply_date,
            'from_date' => $leave->from_date,
            'to_date' => $leave->to_date,
            'reason' => $leave->reason ?? '',
            'status' => $leave->status,
            'approved_by' => $leave->approved_by ?? '',
            'status_date' => $leave->status_date ?? '',
            'doc_url' => $leave->doc_url ?? '',
            'doc_name' => $leave->doc_name ?? '',
        ];
    }
}
