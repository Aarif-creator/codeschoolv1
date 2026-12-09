<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DisableReason;
use App\Models\OnlineAdmission;
use App\Models\Student;
use App\Models\StudentCategory;
use App\Models\StudentHouse;
use App\Services\NotificationDispatcher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudentController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        return response()->json([
            'students' => Student::orderBy('id')->get()->map->toFrontendArray(),
            'categories' => StudentCategory::orderBy('id')->get(['id', 'name']),
            'houses' => StudentHouse::orderBy('id')->get(['id', 'name', 'desc']),
            'reasons' => DisableReason::orderBy('id')->get(['id', 'name']),
            'onlineAdmissions' => OnlineAdmission::orderBy('id')->get()->map->toFrontendArray(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $attrs = $this->validateStudent($request);
        $student = Student::create($attrs);

        NotificationDispatcher::dispatch('student_admission', [
            'student_name' => trim($student->first_name.' '.$student->last_name),
            'class' => $student->class_name,
            'section' => $student->section,
            'admission_no' => $student->admission_no,
            'current_session_name' => date('Y').'-'.substr((string) (date('Y') + 1), -2),
        ], [
            'student' => $student->email ?: $student->mobile ?: $student->admission_no,
            'guardian' => $student->guardian_email ?: $student->guardian_phone ?: $student->guardian_name,
        ]);

        return response()->json(['student' => $student->toFrontendArray()], 201);
    }

    public function update(Request $request, Student $student): JsonResponse
    {
        $attrs = $this->validateStudent($request, $student->id, partial: true);
        $student->update($attrs);

        return response()->json(['student' => $student->fresh()->toFrontendArray()]);
    }

    public function bulkDelete(Request $request): JsonResponse
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        Student::whereIn('id', $data['ids'])->delete();

        return response()->json(['ok' => true]);
    }

    public function importSample(): StreamedResponse
    {
        $headers = [
            'admission_no', 'roll_no', 'first_name', 'last_name', 'gender', 'dob',
            'category', 'religion', 'caste', 'mobile', 'email', 'admission_date',
            'blood_group', 'house', 'height', 'weight', 'father_name', 'father_phone',
            'father_occupation', 'mother_name', 'mother_phone', 'mother_occupation',
            'guardian_type', 'guardian_name', 'guardian_relation', 'guardian_phone',
            'current_address', 'permanent_address',
        ];
        $sample = [
            'AD260101', '001', 'Aarav', 'Mehta', 'Male', '2018-05-14',
            'General', 'General', 'Mehta', '9810001122', 'aarav.mehta@school.edu', '2026-04-01',
            'O+', 'Blue', '4ft 2in', '28 kg', 'Vikram Mehta', '9810001122',
            'Engineer', 'Neha Mehta', '9810001123', 'Teacher',
            'Father', 'Vikram Mehta', 'Father', '9810001122',
            '12 Park Avenue', '12 Park Avenue',
        ];

        return response()->streamDownload(function () use ($headers, $sample) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, $headers);
            fputcsv($out, $sample);
            fclose($out);
        }, 'sample_students_import.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function importCsv(Request $request): JsonResponse
    {
        $data = $request->validate([
            'className' => ['required', 'string', 'max:40'],
            'section' => ['required', 'string', 'max:20'],
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:5120'],
        ]);

        $path = $data['file']->getRealPath();
        $handle = fopen($path, 'r');
        if (! $handle) {
            return response()->json(['message' => 'Could not read CSV file.'], 422);
        }

        $rawHeader = fgetcsv($handle);
        if (! $rawHeader) {
            fclose($handle);

            return response()->json(['message' => 'CSV file is empty.'], 422);
        }

        $header = array_map(fn ($h) => strtolower(trim(preg_replace('/^\xEF\xBB\xBF/', '', (string) $h))), $rawHeader);
        $allowedCols = [
            'admission_no', 'roll_no', 'first_name', 'last_name', 'gender', 'dob',
            'category', 'religion', 'caste', 'mobile', 'email', 'admission_date',
            'blood_group', 'house', 'height', 'weight', 'father_name', 'father_phone',
            'father_occupation', 'mother_name', 'mother_phone', 'mother_occupation',
            'guardian_type', 'guardian_name', 'guardian_relation', 'guardian_phone',
            'current_address', 'permanent_address',
        ];

        $existingAdm = Student::pluck('admission_no')->flip()->all();
        $created = [];
        $skipped = 0;

        DB::transaction(function () use ($handle, $header, $allowedCols, $data, &$existingAdm, &$created, &$skipped) {
            while (($row = fgetcsv($handle)) !== false) {
                if (count(array_filter($row, fn ($v) => trim((string) $v) !== '')) === 0) {
                    continue;
                }
                $assoc = [];
                foreach ($header as $i => $col) {
                    if (in_array($col, $allowedCols, true)) {
                        $assoc[$col] = trim((string) ($row[$i] ?? ''));
                    }
                }
                $admNo = $assoc['admission_no'] ?? '';
                $firstName = $assoc['first_name'] ?? '';
                if ($admNo === '' || $firstName === '' || isset($existingAdm[$admNo])) {
                    $skipped++;
                    continue;
                }
                $existingAdm[$admNo] = true;
                $assoc['class_name'] = $data['className'];
                $assoc['section'] = $data['section'];
                $assoc['gender'] = ($assoc['gender'] ?? '') !== '' ? $assoc['gender'] : 'Male';
                $assoc['guardian_type'] = ($assoc['guardian_type'] ?? '') !== '' ? $assoc['guardian_type'] : 'Father';
                $assoc['status'] = 'Active';
                $assoc['timeline'] = [[
                    'date' => now()->format('d M Y'),
                    'title' => 'Imported via CSV',
                    'note' => "Bulk imported into {$data['className']} ({$data['section']}).",
                ]];
                $created[] = Student::create($assoc)->toFrontendArray();
            }
        });
        fclose($handle);

        return response()->json([
            'imported' => count($created),
            'skipped' => $skipped,
            'students' => $created,
        ]);
    }

    public function enrollOnline(OnlineAdmission $onlineAdmission): JsonResponse
    {
        if (! $onlineAdmission->enrolled) {
            $onlineAdmission->update(['enrolled' => true, 'form_status' => 'Submitted']);
        }

        $seq = (int) Student::max('id') + 180100;
        while (Student::where('admission_no', 'AD'.$seq)->exists()) {
            $seq++;
        }
        $admNo = 'AD'.$seq;
        $student = Student::create([
            'admission_no' => $admNo,
            'roll_no' => str_pad((string) (Student::count() + 1), 3, '0', STR_PAD_LEFT),
            'class_name' => $onlineAdmission->class_name,
            'section' => $onlineAdmission->section,
            'first_name' => $onlineAdmission->first_name,
            'last_name' => $onlineAdmission->last_name,
            'gender' => $onlineAdmission->gender,
            'dob' => $onlineAdmission->dob,
            'category' => $onlineAdmission->category,
            'mobile' => $onlineAdmission->mobile,
            'father_name' => $onlineAdmission->father_name,
            'father_phone' => $onlineAdmission->mobile,
            'guardian_type' => 'Father',
            'guardian_name' => $onlineAdmission->father_name,
            'guardian_relation' => 'Father',
            'guardian_phone' => $onlineAdmission->mobile,
            'admission_date' => now()->format('Y-m-d'),
            'status' => 'Active',
            'timeline' => [[
                'date' => now()->format('d M Y'),
                'title' => 'Enrolled via Online Admission',
                'note' => "Reference {$onlineAdmission->ref_no}",
            ]],
        ]);

        return response()->json([
            'onlineAdmission' => $onlineAdmission->fresh()->toFrontendArray(),
            'student' => $student->toFrontendArray(),
        ]);
    }

    public function destroyOnline(OnlineAdmission $onlineAdmission): JsonResponse
    {
        $onlineAdmission->delete();

        return response()->json(['ok' => true]);
    }

    public function storeMeta(Request $request, string $type): JsonResponse
    {
        $model = $this->metaModel($type);
        $table = (new $model)->getTable();
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique($table, 'name')],
            'desc' => ['nullable', 'string', 'max:255'],
        ]);

        $row = $model::create($type === 'houses'
            ? ['name' => trim($data['name']), 'desc' => $data['desc'] ?? '']
            : ['name' => trim($data['name'])]);

        return response()->json(['item' => $row], 201);
    }

    public function updateMeta(Request $request, string $type, int $id): JsonResponse
    {
        $model = $this->metaModel($type);
        $row = $model::findOrFail($id);
        $table = $row->getTable();
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique($table, 'name')->ignore($row->id)],
            'desc' => ['nullable', 'string', 'max:255'],
        ]);

        $row->update($type === 'houses'
            ? ['name' => trim($data['name']), 'desc' => $data['desc'] ?? '']
            : ['name' => trim($data['name'])]);

        return response()->json(['item' => $row]);
    }

    public function destroyMeta(string $type, int $id): JsonResponse
    {
        $model = $this->metaModel($type);
        $model::findOrFail($id)->delete();

        return response()->json(['ok' => true]);
    }

    private function metaModel(string $type): string
    {
        return match ($type) {
            'categories' => StudentCategory::class,
            'houses' => StudentHouse::class,
            'reasons' => DisableReason::class,
            default => abort(404, 'Unknown metadata type.'),
        };
    }

    private function validateStudent(Request $request, ?int $ignoreId = null, bool $partial = false): array
    {
        $req = $partial ? 'sometimes' : 'required';
        $data = $request->validate([
            'admissionNo' => [$req, 'string', 'max:40', Rule::unique('students', 'admission_no')->ignore($ignoreId)],
            'rollNo' => ['nullable', 'string', 'max:30'],
            'className' => [$req, 'string', 'max:40'],
            'section' => [$req, 'string', 'max:20'],
            'firstName' => [$req, 'string', 'max:80'],
            'lastName' => ['nullable', 'string', 'max:80'],
            'gender' => ['sometimes', 'string', 'max:20'],
            'dob' => ['nullable', 'string', 'max:20'],
            'category' => ['nullable', 'string', 'max:60'],
            'religion' => ['nullable', 'string', 'max:60'],
            'caste' => ['nullable', 'string', 'max:60'],
            'mobile' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'string', 'max:120'],
            'admissionDate' => ['nullable', 'string', 'max:20'],
            'bloodGroup' => ['nullable', 'string', 'max:10'],
            'house' => ['nullable', 'string', 'max:60'],
            'height' => ['nullable', 'string', 'max:20'],
            'weight' => ['nullable', 'string', 'max:20'],
            'medicalHistory' => ['nullable', 'string', 'max:255'],
            'rte' => ['nullable', 'string', 'max:10'],
            'behaviourScore' => ['nullable', 'integer'],
            'fatherName' => ['nullable', 'string', 'max:100'],
            'fatherPhone' => ['nullable', 'string', 'max:40'],
            'fatherOccupation' => ['nullable', 'string', 'max:80'],
            'motherName' => ['nullable', 'string', 'max:100'],
            'motherPhone' => ['nullable', 'string', 'max:40'],
            'motherOccupation' => ['nullable', 'string', 'max:80'],
            'guardianType' => ['nullable', 'string', 'max:20'],
            'guardianName' => ['nullable', 'string', 'max:100'],
            'guardianRelation' => ['nullable', 'string', 'max:40'],
            'guardianPhone' => ['nullable', 'string', 'max:40'],
            'guardianEmail' => ['nullable', 'string', 'max:120'],
            'currentAddress' => ['nullable', 'string'],
            'permanentAddress' => ['nullable', 'string'],
            'status' => ['sometimes', 'in:Active,Disabled'],
            'disableReason' => ['nullable', 'string', 'max:120'],
            'extraClasses' => ['sometimes', 'array'],
            'feeGroups' => ['sometimes', 'array'],
            'feeDiscounts' => ['sometimes', 'array'],
            'timeline' => ['sometimes', 'array'],
        ]);

        $map = [
            'admissionNo' => 'admission_no', 'rollNo' => 'roll_no', 'className' => 'class_name',
            'firstName' => 'first_name', 'lastName' => 'last_name', 'admissionDate' => 'admission_date',
            'bloodGroup' => 'blood_group', 'medicalHistory' => 'medical_history', 'behaviourScore' => 'behaviour_score',
            'fatherName' => 'father_name', 'fatherPhone' => 'father_phone', 'fatherOccupation' => 'father_occupation',
            'motherName' => 'mother_name', 'motherPhone' => 'mother_phone', 'motherOccupation' => 'mother_occupation',
            'guardianType' => 'guardian_type', 'guardianName' => 'guardian_name', 'guardianRelation' => 'guardian_relation',
            'guardianPhone' => 'guardian_phone', 'guardianEmail' => 'guardian_email',
            'currentAddress' => 'current_address', 'permanentAddress' => 'permanent_address',
            'disableReason' => 'disable_reason', 'extraClasses' => 'extra_classes',
            'feeGroups' => 'fee_groups', 'feeDiscounts' => 'fee_discounts',
        ];

        $out = [];
        foreach ($data as $k => $v) {
            $out[$map[$k] ?? $k] = $v;
        }

        return $out;
    }
}
