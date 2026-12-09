<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicClass;
use App\Models\AcademicSubject;
use App\Models\Exam;
use App\Models\ExamAdmitCard;
use App\Models\ExamConnection;
use App\Models\ExamDivision;
use App\Models\ExamGrade;
use App\Models\ExamGroup;
use App\Models\ExamMark;
use App\Models\ExamMarksheet;
use App\Models\ExamStudent;
use App\Models\ExamSubject;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ExaminationController extends Controller
{
    public const EXAM_TYPES = [
        'General Purpose (Pass/Fail)',
        'School Based Grading System',
        'College Based Grading System',
        'GPA Grading System',
        'Average Passing',
    ];

    public function bootstrap(): JsonResponse
    {
        return response()->json([
            'examTypes' => self::EXAM_TYPES,
            'examGroups' => ExamGroup::withCount('exams')->orderBy('id')->get(),
            'exams' => Exam::withCount(['subjects', 'examStudents'])->orderBy('id')->get(),
            'connections' => ExamConnection::orderBy('id')->get(),
            'classes' => AcademicClass::orderBy('id')->get(['id', 'name', 'sections']),
            'subjects' => AcademicSubject::orderBy('id')->get(['id', 'name', 'code', 'type']),
            'students' => Student::where('status', '!=', 'disabled')
                ->orderBy('id')
                ->get(['id', 'admission_no', 'roll_no', 'first_name', 'last_name', 'father_name', 'mother_name', 'dob', 'gender', 'category', 'mobile_no', 'current_address', 'photo', 'class_name', 'section']),
            'grades' => ExamGrade::orderBy('exam_type')->orderBy('percent_from')->get(),
            'divisions' => ExamDivision::orderByDesc('percent_from')->get(),
            'admitCards' => ExamAdmitCard::orderBy('id')->get(),
            'marksheets' => ExamMarksheet::orderBy('id')->get(),
        ]);
    }

    public function upload(Request $request): JsonResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        $file = $data['file'];
        $ext = strtolower($file->getClientOriginalExtension() ?: 'png');
        $filename = Str::random(16).'.'.$ext;
        $dir = public_path('uploads/examinations');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        file_put_contents($dir.DIRECTORY_SEPARATOR.$filename, $file->get());

        return response()->json([
            'url' => 'uploads/examinations/'.$filename,
            'name' => $file->getClientOriginalName(),
        ]);
    }

    // --- Exam Groups ---

    public function storeGroup(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'exam_type' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string'],
        ]);

        $item = ExamGroup::create($data);
        $item->exams_count = 0;

        return response()->json(['item' => $item], 201);
    }

    public function updateGroup(Request $request, ExamGroup $group): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'exam_type' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string'],
        ]);

        $group->update($data);
        $group->loadCount('exams');

        return response()->json(['item' => $group]);
    }

    public function destroyGroup(ExamGroup $group): JsonResponse
    {
        $group->delete();

        return response()->json(['ok' => true]);
    }

    // --- Exams ---

    public function storeExam(Request $request): JsonResponse
    {
        $data = $request->validate([
            'exam_group_id' => ['required', 'exists:exam_groups,id'],
            'name' => ['required', 'string', 'max:160'],
            'session' => ['required', 'string', 'max:30'],
            'is_publish' => ['boolean'],
            'is_publish_result' => ['boolean'],
            'use_exam_roll_no' => ['boolean'],
            'marksheet_template_id' => ['nullable', 'integer'],
            'passing_percentage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'description' => ['nullable', 'string'],
        ]);

        $item = Exam::create($data);
        $item->subjects_count = 0;
        $item->exam_students_count = 0;

        return response()->json(['item' => $item], 201);
    }

    public function updateExam(Request $request, Exam $exam): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'session' => ['required', 'string', 'max:30'],
            'is_publish' => ['boolean'],
            'is_publish_result' => ['boolean'],
            'use_exam_roll_no' => ['boolean'],
            'marksheet_template_id' => ['nullable', 'integer'],
            'passing_percentage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'description' => ['nullable', 'string'],
        ]);

        $exam->update($data);
        $exam->loadCount(['subjects', 'examStudents']);

        return response()->json(['item' => $exam]);
    }

    public function destroyExam(Exam $exam): JsonResponse
    {
        $exam->delete();

        return response()->json(['ok' => true]);
    }

    // --- Link Exams ---

    public function saveConnections(Request $request, ExamGroup $group): JsonResponse
    {
        $data = $request->validate([
            'items' => ['present', 'array'],
            'items.*.exam_id' => ['required', 'exists:exams,id'],
            'items.*.weightage' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        DB::transaction(function () use ($group, $data) {
            ExamConnection::where('exam_group_id', $group->id)->delete();
            $validExamIds = Exam::where('exam_group_id', $group->id)->pluck('id')->all();
            foreach ($data['items'] as $row) {
                if (! in_array((int) $row['exam_id'], $validExamIds, true)) {
                    continue;
                }
                ExamConnection::create([
                    'exam_group_id' => $group->id,
                    'exam_id' => $row['exam_id'],
                    'weightage' => $row['weightage'],
                ]);
            }
        });

        return response()->json([
            'connections' => ExamConnection::where('exam_group_id', $group->id)->orderBy('id')->get(),
        ]);
    }

    // --- Exam Subjects / Schedule ---

    public function subjectsIndex(Exam $exam): JsonResponse
    {
        return response()->json([
            'items' => ExamSubject::where('exam_id', $exam->id)->orderBy('date_from')->orderBy('id')->get(),
        ]);
    }

    public function saveSubjects(Request $request, Exam $exam): JsonResponse
    {
        $data = $request->validate([
            'subjects' => ['present', 'array'],
            'subjects.*.id' => ['nullable', 'integer'],
            'subjects.*.subject_name' => ['required', 'string', 'max:120'],
            'subjects.*.subject_code' => ['nullable', 'string', 'max:40'],
            'subjects.*.date_from' => ['nullable', 'date'],
            'subjects.*.time_from' => ['nullable', 'string', 'max:20'],
            'subjects.*.duration' => ['nullable', 'integer', 'min:1'],
            'subjects.*.room_no' => ['nullable', 'string', 'max:40'],
            'subjects.*.max_marks' => ['required', 'numeric', 'min:1'],
            'subjects.*.min_marks' => ['required', 'numeric', 'min:0'],
            'subjects.*.credit_hours' => ['nullable', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($exam, $data) {
            $keepIds = [];
            foreach ($data['subjects'] as $row) {
                $payload = [
                    'exam_id' => $exam->id,
                    'subject_name' => $row['subject_name'],
                    'subject_code' => $row['subject_code'] ?? null,
                    'date_from' => ! empty($row['date_from']) ? $row['date_from'] : null,
                    'time_from' => $row['time_from'] ?? null,
                    'duration' => $row['duration'] ?? 120,
                    'room_no' => $row['room_no'] ?? null,
                    'max_marks' => $row['max_marks'],
                    'min_marks' => $row['min_marks'],
                    'credit_hours' => $row['credit_hours'] ?? null,
                ];
                if (! empty($row['id'])) {
                    $sub = ExamSubject::where('exam_id', $exam->id)->find($row['id']);
                    if ($sub) {
                        $sub->update($payload);
                        $keepIds[] = $sub->id;
                        continue;
                    }
                }
                $created = ExamSubject::create($payload);
                $keepIds[] = $created->id;
            }
            ExamSubject::where('exam_id', $exam->id)->whereNotIn('id', $keepIds)->delete();
        });

        $items = ExamSubject::where('exam_id', $exam->id)->orderBy('date_from')->orderBy('id')->get();

        return response()->json(['items' => $items, 'subjects_count' => $items->count()]);
    }

    // --- Exam Students (Assign / View) ---

    public function studentsIndex(Request $request, Exam $exam): JsonResponse
    {
        $query = ExamStudent::with('student:id,admission_no,roll_no,first_name,last_name,father_name,class_name,section,gender')
            ->where('exam_id', $exam->id);

        if ($request->filled('class_name')) {
            $query->whereHas('student', fn ($q) => $q->where('class_name', $request->string('class_name')));
        }
        if ($request->filled('section')) {
            $query->whereHas('student', fn ($q) => $q->where('section', $request->string('section')));
        }

        return response()->json(['items' => $query->orderBy('id')->get()]);
    }

    public function saveStudents(Request $request, Exam $exam): JsonResponse
    {
        $data = $request->validate([
            'class_name' => ['nullable', 'string', 'max:60'],
            'section' => ['nullable', 'string', 'max:40'],
            'students' => ['present', 'array'],
            'students.*.student_id' => ['required', 'exists:students,id'],
            'students.*.exam_roll_no' => ['nullable', 'string', 'max:40'],
        ]);

        DB::transaction(function () use ($exam, $data) {
            $selectedIds = collect($data['students'])->pluck('student_id')->all();

            // Remove only students from the filtered class/section that were unchecked
            $removeQuery = ExamStudent::where('exam_id', $exam->id);
            if (! empty($data['class_name'])) {
                $removeQuery->whereHas('student', function ($q) use ($data) {
                    $q->where('class_name', $data['class_name']);
                    if (! empty($data['section'])) {
                        $q->where('section', $data['section']);
                    }
                });
            }
            if ($selectedIds) {
                $removeQuery->whereNotIn('student_id', $selectedIds);
            }
            $removeQuery->delete();

            foreach ($data['students'] as $row) {
                ExamStudent::updateOrCreate(
                    ['exam_id' => $exam->id, 'student_id' => $row['student_id']],
                    ['exam_roll_no' => $row['exam_roll_no'] ?? null]
                );
            }
        });

        $count = ExamStudent::where('exam_id', $exam->id)->count();

        return response()->json(['exam_students_count' => $count]);
    }

    // --- Exam Marks & Teacher Remarks ---

    public function marksIndex(Request $request, Exam $exam): JsonResponse
    {
        $subjectId = $request->integer('exam_subject_id');
        $students = ExamStudent::with('student:id,admission_no,roll_no,first_name,last_name,father_name,class_name,section')
            ->where('exam_id', $exam->id)
            ->when($request->filled('class_name'), fn ($q) => $q->whereHas('student', fn ($sq) => $sq->where('class_name', $request->string('class_name'))))
            ->when($request->filled('section'), fn ($q) => $q->whereHas('student', fn ($sq) => $sq->where('section', $request->string('section'))))
            ->orderBy('id')
            ->get();

        $marks = $subjectId
            ? ExamMark::where('exam_subject_id', $subjectId)->get()->keyBy('exam_student_id')
            : collect();

        $rows = $students->map(function ($es) use ($marks) {
            $m = $marks->get($es->id);
            return [
                'exam_student_id' => $es->id,
                'student_id' => $es->student_id,
                'admission_no' => $es->student?->admission_no,
                'roll_no' => $es->exam_roll_no ?: $es->student?->roll_no,
                'student_name' => trim(($es->student?->first_name ?? '').' '.($es->student?->last_name ?? '')),
                'class_name' => $es->student?->class_name,
                'section' => $es->student?->section,
                'teacher_remark' => $es->teacher_remark ?? '',
                'is_absent' => (bool) ($m?->is_absent ?? false),
                'marks' => $m?->marks,
                'note' => $m?->note ?? '',
            ];
        })->values();

        return response()->json(['rows' => $rows]);
    }

    public function saveMarks(Request $request, Exam $exam): JsonResponse
    {
        $data = $request->validate([
            'exam_subject_id' => ['required', 'exists:exam_subjects,id'],
            'rows' => ['present', 'array'],
            'rows.*.exam_student_id' => ['required', 'exists:exam_students,id'],
            'rows.*.is_absent' => ['boolean'],
            'rows.*.marks' => ['nullable', 'numeric', 'min:0'],
            'rows.*.note' => ['nullable', 'string', 'max:255'],
        ]);

        ExamSubject::where('exam_id', $exam->id)->findOrFail($data['exam_subject_id']);
        $validStudentIds = ExamStudent::where('exam_id', $exam->id)->pluck('id')->all();

        DB::transaction(function () use ($data, $validStudentIds) {
            foreach ($data['rows'] as $row) {
                if (! in_array((int) $row['exam_student_id'], $validStudentIds, true)) {
                    continue;
                }
                $absent = (bool) ($row['is_absent'] ?? false);
                ExamMark::updateOrCreate(
                    [
                        'exam_subject_id' => $data['exam_subject_id'],
                        'exam_student_id' => $row['exam_student_id'],
                    ],
                    [
                        'is_absent' => $absent,
                        'marks' => $absent ? 0 : ($row['marks'] ?? null),
                        'note' => $row['note'] ?? null,
                    ]
                );
            }
        });

        return response()->json(['ok' => true]);
    }

    public function saveRemarks(Request $request, Exam $exam): JsonResponse
    {
        $data = $request->validate([
            'rows' => ['present', 'array'],
            'rows.*.exam_student_id' => ['required', 'exists:exam_students,id'],
            'rows.*.teacher_remark' => ['nullable', 'string', 'max:500'],
        ]);

        DB::transaction(function () use ($exam, $data) {
            foreach ($data['rows'] as $row) {
                ExamStudent::where('exam_id', $exam->id)
                    ->where('id', $row['exam_student_id'])
                    ->update(['teacher_remark' => $row['teacher_remark'] ?? null]);
            }
        });

        return response()->json(['ok' => true]);
    }

    public function generateRank(Exam $exam): JsonResponse
    {
        $subjects = ExamSubject::where('exam_id', $exam->id)->get();
        $examStudents = ExamStudent::with('marks')->where('exam_id', $exam->id)->get();

        $scored = $examStudents->map(function ($es) use ($subjects) {
            $total = 0.0;
            $max = 0.0;
            foreach ($subjects as $sub) {
                $max += (float) $sub->max_marks;
                $m = $es->marks->firstWhere('exam_subject_id', $sub->id);
                if ($m && ! $m->is_absent && $m->marks !== null) {
                    $total += (float) $m->marks;
                }
            }
            $pct = $max > 0 ? ($total / $max) * 100 : 0;
            return ['es' => $es, 'total' => $total, 'pct' => $pct];
        })->sortByDesc('total')->values();

        DB::transaction(function () use ($scored) {
            $pos = 0;
            $rank = 0;
            $prevTotal = null;
            foreach ($scored as $row) {
                $pos++;
                if ($prevTotal === null || $row['total'] < $prevTotal) {
                    $rank = $pos;
                    $prevTotal = $row['total'];
                }
                $row['es']->update(['rank' => $rank]);
            }
        });

        return response()->json(['ok' => true, 'ranked' => $scored->count()]);
    }

    // --- Exam Results ---

    public function resultsIndex(Request $request): JsonResponse
    {
        $examId = $request->integer('exam_id');
        if (! $examId) {
            return response()->json(['subjects' => [], 'rows' => []]);
        }

        $exam = Exam::with('group')->findOrFail($examId);
        $examType = $exam->group?->exam_type ?? 'General Purpose (Pass/Fail)';
        $isGpa = $examType === 'GPA Grading System';
        $subjects = ExamSubject::where('exam_id', $exam->id)->orderBy('date_from')->orderBy('id')->get();
        $grades = ExamGrade::where('exam_type', $examType)->orderByDesc('percent_from')->get();
        $divisions = ExamDivision::orderByDesc('percent_from')->get();

        $examStudents = ExamStudent::with(['student', 'marks'])
            ->where('exam_id', $exam->id)
            ->when($request->filled('class_name'), fn ($q) => $q->whereHas('student', fn ($sq) => $sq->where('class_name', $request->string('class_name'))))
            ->when($request->filled('section'), fn ($q) => $q->whereHas('student', fn ($sq) => $sq->where('section', $request->string('section'))))
            ->orderBy('id')
            ->get();

        $rows = $examStudents->map(function ($es) use ($subjects, $grades, $divisions, $exam, $isGpa) {
            $computed = $this->computeStudentExamMetrics($es, $subjects, $grades, $exam, $isGpa);
            $pct = $computed['percent'];
            $grade = $grades->first(fn ($g) => $pct >= (float) $g->percent_from && $pct <= (float) $g->percent_upto);
            $division = $divisions->first(fn ($d) => $pct >= (float) $d->percent_upto && $pct <= (float) $d->percent_from);

            return [
                'exam_student_id' => $es->id,
                'student_id' => $es->student_id,
                'admission_no' => $es->student?->admission_no,
                'roll_no' => ($exam->use_exam_roll_no && $es->exam_roll_no) ? $es->exam_roll_no : ($es->student?->roll_no ?? $es->exam_roll_no),
                'student_name' => trim(($es->student?->first_name ?? '').' '.($es->student?->last_name ?? '')),
                'father_name' => $es->student?->father_name,
                'mother_name' => $es->student?->mother_name,
                'dob' => $es->student?->dob,
                'class_name' => $es->student?->class_name,
                'section' => $es->student?->section,
                'photo' => $es->student?->photo,
                'subject_marks' => $computed['subject_marks'],
                'total_obtained' => $computed['total_obtained'],
                'total_max' => $computed['total_max'],
                'percent' => $pct,
                'gpa' => $computed['gpa'],
                'total_credit_hours' => $computed['total_credit_hours'],
                'grade' => $grade?->name ?? '—',
                'grade_point' => $grade?->grade_point ?? 0,
                'division' => $division?->name ?? '—',
                'rank' => $es->rank,
                'result' => $computed['passed'] ? 'Pass' : 'Fail',
                'teacher_remark' => $es->teacher_remark ?? '',
            ];
        })->values();

        $consolidated = $this->buildConsolidatedResults($exam, $examStudents, $grades, $isGpa);

        return response()->json([
            'exam' => $exam,
            'is_gpa' => $isGpa,
            'subjects' => $subjects,
            'rows' => $rows,
            'consolidated' => $consolidated,
        ]);
    }

    private function computeStudentExamMetrics(ExamStudent $es, $subjects, $grades, Exam $exam, bool $isGpa): array
    {
        $totalObtained = 0.0;
        $totalMax = 0.0;
        $totalCreditHours = 0.0;
        $totalQualityPoints = 0.0;
        $allPassed = true;
        $subjectMarks = [];

        foreach ($subjects as $sub) {
            $m = $es->marks->firstWhere('exam_subject_id', $sub->id);
            $absent = (bool) ($m?->is_absent ?? false);
            $val = ($m && ! $absent && $m->marks !== null) ? (float) $m->marks : 0.0;
            $totalMax += (float) $sub->max_marks;
            $totalObtained += $val;
            if ($absent || $m === null || $val < (float) $sub->min_marks) {
                $allPassed = false;
            }

            $subPct = (float) $sub->max_marks > 0 ? ($val / (float) $sub->max_marks) * 100 : 0.0;
            $subGrade = $grades->first(fn ($g) => $subPct >= (float) $g->percent_from && $subPct <= (float) $g->percent_upto);
            $subPoint = (! $absent && $m !== null) ? (float) ($subGrade?->grade_point ?? 0.0) : 0.0;
            $creditHours = (float) ($sub->credit_hours ?? 0.0);
            $qualityPoint = round($subPoint * $creditHours, 2);

            if ($isGpa) {
                $totalCreditHours += $creditHours;
                $totalQualityPoints += $qualityPoint;
            }

            $subjectMarks[$sub->id] = [
                'marks' => $m?->marks,
                'is_absent' => $absent,
                'passed' => ! $absent && $m !== null && $val >= (float) $sub->min_marks,
                'grade' => $subGrade?->name ?? '—',
                'grade_point' => $subPoint,
                'credit_hours' => $creditHours,
                'quality_point' => $qualityPoint,
            ];
        }

        $pct = $totalMax > 0 ? round(($totalObtained / $totalMax) * 100, 2) : 0.0;
        if ($exam->group?->exam_type === 'Average Passing' && $exam->passing_percentage !== null) {
            $allPassed = $pct >= (float) $exam->passing_percentage;
        }

        $gpa = ($isGpa && $totalCreditHours > 0) ? round($totalQualityPoints / $totalCreditHours, 2) : 0.0;

        return [
            'subject_marks' => $subjectMarks,
            'total_obtained' => round($totalObtained, 2),
            'total_max' => round($totalMax, 2),
            'percent' => $pct,
            'gpa' => $gpa,
            'total_credit_hours' => round($totalCreditHours, 2),
            'passed' => $allPassed,
        ];
    }

    private function buildConsolidatedResults(Exam $exam, $examStudents, $grades, bool $isGpa): ?array
    {
        $connections = ExamConnection::where('exam_group_id', $exam->exam_group_id)
            ->with('exam.group')
            ->orderBy('id')
            ->get();

        if ($connections->count() < 2 || ! $connections->contains('exam_id', $exam->id)) {
            return null;
        }

        $studentIds = $examStudents->pluck('student_id')->all();
        if (empty($studentIds)) {
            return null;
        }

        $connExamIds = $connections->pluck('exam_id')->all();
        $subjectsByExam = ExamSubject::whereIn('exam_id', $connExamIds)->get()->groupBy('exam_id');
        $studentsByExam = ExamStudent::with('marks')
            ->whereIn('exam_id', $connExamIds)
            ->whereIn('student_id', $studentIds)
            ->get()
            ->groupBy('exam_id');

        $totalWeightage = (float) $connections->sum('weightage');
        $examsMeta = $connections->map(fn ($c) => [
            'exam_id' => $c->exam_id,
            'name' => $c->exam?->name ?? 'Exam #'.$c->exam_id,
            'weightage' => (float) $c->weightage,
        ])->values()->all();

        $rows = $examStudents->map(function ($es) use ($connections, $subjectsByExam, $studentsByExam, $grades, $isGpa, $totalWeightage, $exam) {
            $perExam = [];
            $combinedPercent = 0.0;
            $cgpaSum = 0.0;
            $allPassed = true;

            foreach ($connections as $conn) {
                $cExam = $conn->exam;
                $cSubjects = $subjectsByExam->get($conn->exam_id, collect());
                $cEs = $studentsByExam->get($conn->exam_id, collect())->firstWhere('student_id', $es->student_id);
                $weightage = (float) $conn->weightage;

                if ($cEs && $cExam && $cSubjects->isNotEmpty()) {
                    $metrics = $this->computeStudentExamMetrics($cEs, $cSubjects, $grades, $cExam, $isGpa);
                    $examPct = $metrics['percent'];
                    $examGpa = $metrics['gpa'];
                    if (! $metrics['passed']) {
                        $allPassed = false;
                    }
                    $weightedPct = $totalWeightage > 0 ? round(($examPct * $weightage) / 100, 2) : round($examPct / $connections->count(), 2);
                    $combinedPercent += $weightedPct;
                    $cgpaSum += $totalWeightage > 0 ? ($examGpa * $weightage) / 100 : $examGpa / $connections->count();

                    $perExam[$conn->exam_id] = [
                        'total_obtained' => $metrics['total_obtained'],
                        'total_max' => $metrics['total_max'],
                        'percent' => $examPct,
                        'weighted_percent' => $weightedPct,
                        'gpa' => $examGpa,
                    ];
                } else {
                    $allPassed = false;
                    $perExam[$conn->exam_id] = null;
                }
            }

            $combinedPercent = round($combinedPercent, 2);
            $cgpa = round($cgpaSum, 2);
            if ($exam->group?->exam_type === 'Average Passing' && $exam->passing_percentage !== null) {
                $allPassed = $combinedPercent >= (float) $exam->passing_percentage;
            }
            $combinedGrade = $grades->first(fn ($g) => $combinedPercent >= (float) $g->percent_from && $combinedPercent <= (float) $g->percent_upto);

            return [
                'student_id' => $es->student_id,
                'admission_no' => $es->student?->admission_no,
                'student_name' => trim(($es->student?->first_name ?? '').' '.($es->student?->last_name ?? '')),
                'per_exam' => $perExam,
                'combined_percent' => $combinedPercent,
                'cgpa' => $cgpa,
                'grade' => $combinedGrade?->name ?? '—',
                'result' => $allPassed ? 'Pass' : 'Fail',
            ];
        })->values();

        return [
            'exams' => $examsMeta,
            'rows' => $rows,
        ];
    }

    // --- Grades & Divisions ---

    public function storeGrade(Request $request): JsonResponse
    {
        $data = $request->validate([
            'exam_type' => ['required', 'string', 'max:80'],
            'name' => ['required', 'string', 'max:40'],
            'percent_from' => ['required', 'numeric', 'min:0', 'max:100'],
            'percent_upto' => ['required', 'numeric', 'min:0', 'max:100'],
            'grade_point' => ['required', 'numeric', 'min:0'],
            'description' => ['nullable', 'string'],
        ]);

        return response()->json(['item' => ExamGrade::create($data)], 201);
    }

    public function updateGrade(Request $request, ExamGrade $grade): JsonResponse
    {
        $data = $request->validate([
            'exam_type' => ['required', 'string', 'max:80'],
            'name' => ['required', 'string', 'max:40'],
            'percent_from' => ['required', 'numeric', 'min:0', 'max:100'],
            'percent_upto' => ['required', 'numeric', 'min:0', 'max:100'],
            'grade_point' => ['required', 'numeric', 'min:0'],
            'description' => ['nullable', 'string'],
        ]);

        $grade->update($data);

        return response()->json(['item' => $grade]);
    }

    public function destroyGrade(ExamGrade $grade): JsonResponse
    {
        $grade->delete();

        return response()->json(['ok' => true]);
    }

    public function storeDivision(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'percent_from' => ['required', 'numeric', 'min:0', 'max:100'],
            'percent_upto' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        return response()->json(['item' => ExamDivision::create($data)], 201);
    }

    public function updateDivision(Request $request, ExamDivision $division): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'percent_from' => ['required', 'numeric', 'min:0', 'max:100'],
            'percent_upto' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        $division->update($data);

        return response()->json(['item' => $division]);
    }

    public function destroyDivision(ExamDivision $division): JsonResponse
    {
        $division->delete();

        return response()->json(['ok' => true]);
    }

    // --- Admit Cards & Marksheets ---

    public function storeAdmitCard(Request $request): JsonResponse
    {
        $data = $this->validateAdmitCard($request);
        $item = ExamAdmitCard::create($data);

        return response()->json(['item' => $item], 201);
    }

    public function updateAdmitCard(Request $request, ExamAdmitCard $admitCard): JsonResponse
    {
        $admitCard->update($this->validateAdmitCard($request));

        return response()->json(['item' => $admitCard]);
    }

    public function activateAdmitCard(ExamAdmitCard $admitCard): JsonResponse
    {
        DB::transaction(function () use ($admitCard) {
            ExamAdmitCard::query()->update(['is_active' => false]);
            $admitCard->update(['is_active' => true]);
        });

        return response()->json(['ok' => true]);
    }

    public function destroyAdmitCard(ExamAdmitCard $admitCard): JsonResponse
    {
        $admitCard->delete();

        return response()->json(['ok' => true]);
    }

    public function storeMarksheet(Request $request): JsonResponse
    {
        $item = ExamMarksheet::create($this->validateMarksheet($request));

        return response()->json(['item' => $item], 201);
    }

    public function updateMarksheet(Request $request, ExamMarksheet $marksheet): JsonResponse
    {
        $marksheet->update($this->validateMarksheet($request));

        return response()->json(['item' => $marksheet]);
    }

    public function destroyMarksheet(ExamMarksheet $marksheet): JsonResponse
    {
        $marksheet->delete();

        return response()->json(['ok' => true]);
    }

    private function validateAdmitCard(Request $request): array
    {
        return $request->validate([
            'template' => ['required', 'string', 'max:140'],
            'heading' => ['nullable', 'string', 'max:180'],
            'title' => ['nullable', 'string', 'max:180'],
            'exam_name' => ['nullable', 'string', 'max:160'],
            'school_name' => ['nullable', 'string', 'max:180'],
            'exam_center' => ['nullable', 'string', 'max:180'],
            'footer_text' => ['nullable', 'string', 'max:255'],
            'left_logo' => ['nullable', 'string', 'max:255'],
            'right_logo' => ['nullable', 'string', 'max:255'],
            'sign' => ['nullable', 'string', 'max:255'],
            'background_img' => ['nullable', 'string', 'max:255'],
            'fields' => ['nullable', 'array'],
        ]);
    }

    private function validateMarksheet(Request $request): array
    {
        return $request->validate([
            'template' => ['required', 'string', 'max:140'],
            'heading' => ['nullable', 'string', 'max:180'],
            'title' => ['nullable', 'string', 'max:180'],
            'exam_name' => ['nullable', 'string', 'max:160'],
            'school_name' => ['nullable', 'string', 'max:180'],
            'exam_center' => ['nullable', 'string', 'max:180'],
            'body_text' => ['nullable', 'string', 'max:255'],
            'footer_text' => ['nullable', 'string', 'max:255'],
            'printing_date' => ['nullable', 'string', 'max:40'],
            'header_img' => ['nullable', 'string', 'max:255'],
            'left_logo' => ['nullable', 'string', 'max:255'],
            'right_logo' => ['nullable', 'string', 'max:255'],
            'left_sign' => ['nullable', 'string', 'max:255'],
            'middle_sign' => ['nullable', 'string', 'max:255'],
            'right_sign' => ['nullable', 'string', 'max:255'],
            'background_img' => ['nullable', 'string', 'max:255'],
            'fields' => ['nullable', 'array'],
        ]);
    }
}
