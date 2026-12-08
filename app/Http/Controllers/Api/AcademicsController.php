<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicClass;
use App\Models\AcademicClassTeacher;
use App\Models\AcademicSection;
use App\Models\AcademicSubject;
use App\Models\AcademicSubjectGroup;
use App\Models\AcademicTimetable;
use App\Models\HrStaff;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AcademicsController extends Controller
{
    private const DEFAULT_TEACHERS = [
        'Shivam Verma (9002)',
        'Jason Sharlton (90006)',
        'Nishant Khare (1002)',
        'Aman Verma (654)',
    ];

    public function bootstrap(): JsonResponse
    {
        $teachers = HrStaff::where('status', 'active')
            ->where('role', 'Teacher')
            ->orderBy('id')
            ->get()
            ->map(fn ($s) => trim($s->first_name.' '.$s->last_name)." ({$s->staff_id})")
            ->values()
            ->all();

        return response()->json([
            'sections' => AcademicSection::orderBy('name')->get(['id', 'name']),
            'classes' => AcademicClass::orderBy('id')->get(['id', 'name', 'sections']),
            'subjects' => AcademicSubject::orderBy('id')->get(['id', 'name', 'code', 'type']),
            'subjectGroups' => AcademicSubjectGroup::orderBy('id')->get(['id', 'name', 'class_name', 'sections', 'subjects', 'description']),
            'classTeachers' => AcademicClassTeacher::orderBy('id')->get(['id', 'class_name', 'section', 'teachers']),
            'timetables' => AcademicTimetable::orderBy('id')->get(),
            'teachers' => $teachers ?: self::DEFAULT_TEACHERS,
            'students' => Student::where('status', '!=', 'disabled')
                ->orderBy('id')
                ->get(['id', 'admission_no', 'roll_no', 'first_name', 'last_name', 'father_name', 'dob', 'class_name', 'section']),
        ]);
    }

    // --- Sections ---

    public function storeSection(Request $request): JsonResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:40', 'unique:academic_sections,name']]);
        $item = AcademicSection::create($data);

        return response()->json(['item' => $item], 201);
    }

    public function updateSection(Request $request, AcademicSection $section): JsonResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:40', 'unique:academic_sections,name,'.$section->id]]);
        $section->update($data);

        return response()->json(['item' => $section->fresh()]);
    }

    public function destroySection(AcademicSection $section): JsonResponse
    {
        $section->delete();

        return response()->json(['ok' => true]);
    }

    // --- Classes ---

    public function storeClass(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:60', 'unique:academic_classes,name'],
            'sections' => ['required', 'array', 'min:1'],
            'sections.*' => ['string', 'max:40'],
        ]);
        $item = AcademicClass::create($data);

        return response()->json(['item' => $item], 201);
    }

    public function updateClass(Request $request, AcademicClass $academicClass): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:60', 'unique:academic_classes,name,'.$academicClass->id],
            'sections' => ['required', 'array', 'min:1'],
            'sections.*' => ['string', 'max:40'],
        ]);
        $academicClass->update($data);

        return response()->json(['item' => $academicClass->fresh()]);
    }

    public function destroyClass(AcademicClass $academicClass): JsonResponse
    {
        $academicClass->delete();

        return response()->json(['ok' => true]);
    }

    // --- Subjects ---

    public function storeSubject(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['nullable', 'string', 'max:40'],
            'type' => ['required', 'in:Theory,Practical'],
        ]);
        $item = AcademicSubject::create($data);

        return response()->json(['item' => $item], 201);
    }

    public function updateSubject(Request $request, AcademicSubject $subject): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['nullable', 'string', 'max:40'],
            'type' => ['required', 'in:Theory,Practical'],
        ]);
        $subject->update($data);

        return response()->json(['item' => $subject->fresh()]);
    }

    public function destroySubject(AcademicSubject $subject): JsonResponse
    {
        $subject->delete();

        return response()->json(['ok' => true]);
    }

    // --- Subject Groups ---

    public function storeSubjectGroup(Request $request): JsonResponse
    {
        $data = $this->validateSubjectGroup($request);
        $item = AcademicSubjectGroup::create($data);

        return response()->json(['item' => $item], 201);
    }

    public function updateSubjectGroup(Request $request, AcademicSubjectGroup $subjectGroup): JsonResponse
    {
        $subjectGroup->update($this->validateSubjectGroup($request));

        return response()->json(['item' => $subjectGroup->fresh()]);
    }

    public function destroySubjectGroup(AcademicSubjectGroup $subjectGroup): JsonResponse
    {
        $subjectGroup->delete();

        return response()->json(['ok' => true]);
    }

    private function validateSubjectGroup(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'class_name' => ['required', 'string', 'max:60'],
            'sections' => ['required', 'array', 'min:1'],
            'sections.*' => ['string', 'max:40'],
            'subjects' => ['required', 'array', 'min:1'],
            'subjects.*' => ['string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
    }

    // --- Assign Class Teacher ---

    public function storeClassTeacher(Request $request): JsonResponse
    {
        $data = $request->validate([
            'class_name' => ['required', 'string', 'max:60'],
            'section' => ['required', 'string', 'max:40'],
            'teachers' => ['required', 'array', 'min:1'],
            'teachers.*' => ['string', 'max:120'],
        ]);

        $item = AcademicClassTeacher::updateOrCreate(
            ['class_name' => $data['class_name'], 'section' => $data['section']],
            ['teachers' => $data['teachers']]
        );

        return response()->json(['item' => $item]);
    }

    public function destroyClassTeacher(AcademicClassTeacher $classTeacher): JsonResponse
    {
        $classTeacher->delete();

        return response()->json(['ok' => true]);
    }

    // --- Timetable ---

    public function saveTimetable(Request $request): JsonResponse
    {
        $data = $request->validate([
            'class_name' => ['required', 'string', 'max:60'],
            'section' => ['required', 'string', 'max:40'],
            'subject_group' => ['nullable', 'string', 'max:120'],
            'day' => ['required', 'in:Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday'],
            'slots' => ['array'],
            'slots.*.subject' => ['required', 'string', 'max:120'],
            'slots.*.time_from' => ['required', 'string', 'max:20'],
            'slots.*.time_to' => ['required', 'string', 'max:20'],
            'slots.*.teacher' => ['nullable', 'string', 'max:120'],
            'slots.*.room_no' => ['nullable', 'string', 'max:40'],
        ]);

        DB::transaction(function () use ($data) {
            AcademicTimetable::where('class_name', $data['class_name'])
                ->where('section', $data['section'])
                ->where('day', $data['day'])
                ->delete();

            foreach ($data['slots'] ?? [] as $slot) {
                AcademicTimetable::create([
                    'class_name' => $data['class_name'],
                    'section' => $data['section'],
                    'subject_group' => $data['subject_group'] ?? '',
                    'day' => $data['day'],
                    'subject' => $slot['subject'],
                    'time_from' => $slot['time_from'],
                    'time_to' => $slot['time_to'],
                    'teacher' => $slot['teacher'] ?? '',
                    'room_no' => $slot['room_no'] ?? '',
                ]);
            }
        });

        return response()->json([
            'timetables' => AcademicTimetable::orderBy('id')->get(),
        ]);
    }

    // --- Promote Students ---

    public function promoteStudents(Request $request): JsonResponse
    {
        $data = $request->validate([
            'target_session' => ['required', 'string', 'max:30'],
            'target_class' => ['required', 'string', 'max:60'],
            'target_section' => ['required', 'string', 'max:40'],
            'students' => ['required', 'array', 'min:1'],
            'students.*.id' => ['required', 'integer', 'exists:students,id'],
            'students.*.result' => ['required', 'in:pass,fail'],
            'students.*.next_status' => ['required', 'in:continue,leave'],
        ]);

        $promoted = 0;
        $left = 0;

        DB::transaction(function () use ($data, &$promoted, &$left) {
            foreach ($data['students'] as $row) {
                $stu = Student::find($row['id']);
                if (! $stu) {
                    continue;
                }
                if ($row['next_status'] === 'leave') {
                    $stu->update(['status' => 'disabled', 'disable_reason' => 'Left / Graduated']);
                    $left++;
                } elseif ($row['result'] === 'pass') {
                    $stu->update(['class_name' => $data['target_class'], 'section' => $data['target_section']]);
                    $promoted++;
                }
            }
        });

        return response()->json([
            'promoted' => $promoted,
            'left' => $left,
            'students' => Student::where('status', '!=', 'disabled')
                ->orderBy('id')
                ->get(['id', 'admission_no', 'roll_no', 'first_name', 'last_name', 'father_name', 'dob', 'class_name', 'section']),
        ]);
    }
}
