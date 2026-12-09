<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicClass;
use App\Models\AcademicSubject;
use App\Models\AcademicSubjectGroup;
use App\Models\DailyAssignment;
use App\Models\Homework;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class HomeworkController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        return response()->json([
            'classes' => AcademicClass::orderBy('id')->get(['id', 'name', 'sections']),
            'subjectGroups' => AcademicSubjectGroup::orderBy('id')->get(['id', 'name', 'class_name', 'sections', 'subjects']),
            'subjects' => AcademicSubject::orderBy('id')->get(['id', 'name', 'code']),
            'students' => Student::where('status', '!=', 'disabled')
                ->orderBy('id')
                ->get(['id', 'admission_no', 'first_name', 'last_name', 'class_name', 'section']),
            'homeworks' => Homework::orderByDesc('homework_date')->orderByDesc('id')->get(),
            'assignments' => DailyAssignment::orderByDesc('submission_date')->orderByDesc('id')->get(),
        ]);
    }

    public function upload(Request $request): JsonResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'mimes:pdf,doc,docx,jpg,jpeg,png,webp,txt,zip', 'max:10240'],
        ]);

        $file = $data['file'];
        $ext = strtolower($file->getClientOriginalExtension() ?: 'bin');
        $filename = Str::random(16).'.'.$ext;
        $dir = public_path('uploads/homework');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        file_put_contents($dir.DIRECTORY_SEPARATOR.$filename, $file->get());

        return response()->json([
            'url' => 'uploads/homework/'.$filename,
            'name' => $file->getClientOriginalName(),
        ]);
    }

    public function storeHomework(Request $request): JsonResponse
    {
        $data = $request->validate([
            'session' => ['nullable', 'string', 'max:30'],
            'class_name' => ['required', 'string', 'max:80'],
            'section' => ['required', 'string', 'max:40'],
            'subject_group' => ['required', 'string', 'max:120'],
            'subject' => ['required', 'string', 'max:120'],
            'homework_date' => ['required', 'date'],
            'submit_date' => ['required', 'date'],
            'max_marks' => ['nullable', 'numeric', 'min:0'],
            'description' => ['required', 'string'],
            'attachment_url' => ['nullable', 'string', 'max:255'],
            'attachment_name' => ['nullable', 'string', 'max:255'],
        ]);

        $item = Homework::create([
            ...$data,
            'session' => $data['session'] ?? '2026-27',
            'created_by' => $request->user()?->name ?? 'Admin',
            'evaluations' => [],
        ]);

        return response()->json(['item' => $item], 201);
    }

    public function updateHomework(Request $request, Homework $homework): JsonResponse
    {
        $data = $request->validate([
            'class_name' => ['required', 'string', 'max:80'],
            'section' => ['required', 'string', 'max:40'],
            'subject_group' => ['required', 'string', 'max:120'],
            'subject' => ['required', 'string', 'max:120'],
            'homework_date' => ['required', 'date'],
            'submit_date' => ['required', 'date'],
            'max_marks' => ['nullable', 'numeric', 'min:0'],
            'description' => ['required', 'string'],
            'attachment_url' => ['nullable', 'string', 'max:255'],
            'attachment_name' => ['nullable', 'string', 'max:255'],
        ]);

        $homework->update($data);

        return response()->json(['item' => $homework]);
    }

    public function evaluateHomework(Request $request, Homework $homework): JsonResponse
    {
        $data = $request->validate([
            'evaluation_date' => ['required', 'date'],
            'evaluations' => ['present', 'array'],
            'evaluations.*.student_id' => ['required', 'integer'],
            'evaluations.*.status' => ['required', 'in:complete,incomplete'],
            'evaluations.*.marks' => ['nullable', 'numeric', 'min:0'],
            'evaluations.*.note' => ['nullable', 'string', 'max:255'],
        ]);

        $homework->update([
            'evaluation_date' => $data['evaluation_date'],
            'evaluations' => $data['evaluations'],
        ]);

        return response()->json(['item' => $homework]);
    }

    public function destroyHomework(Homework $homework): JsonResponse
    {
        $homework->delete();

        return response()->json(['ok' => true]);
    }

    public function storeAssignment(Request $request): JsonResponse
    {
        $data = $request->validate([
            'student_id' => ['nullable', 'exists:students,id'],
            'student_name' => ['nullable', 'string', 'max:140'],
            'class_name' => ['required', 'string', 'max:80'],
            'section' => ['required', 'string', 'max:40'],
            'subject_group' => ['nullable', 'string', 'max:120'],
            'subject' => ['required', 'string', 'max:120'],
            'title' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string'],
            'submission_date' => ['required', 'date'],
            'evaluation_date' => ['nullable', 'date'],
            'attachment_url' => ['nullable', 'string', 'max:255'],
            'attachment_name' => ['nullable', 'string', 'max:255'],
        ]);

        if (! empty($data['student_id']) && empty($data['student_name'])) {
            $stu = Student::find($data['student_id']);
            $data['student_name'] = $stu ? trim($stu->first_name.' '.$stu->last_name) : null;
        }

        $item = DailyAssignment::create([
            ...$data,
            'evaluated_by' => ! empty($data['evaluation_date']) ? ($request->user()?->name ?? 'Admin') : null,
        ]);

        return response()->json(['item' => $item], 201);
    }

    public function updateAssignment(Request $request, DailyAssignment $assignment): JsonResponse
    {
        $data = $request->validate([
            'evaluation_date' => ['nullable', 'date'],
            'title' => ['sometimes', 'required', 'string', 'max:180'],
            'description' => ['nullable', 'string'],
        ]);

        if (! empty($data['evaluation_date'])) {
            $data['evaluated_by'] = $request->user()?->name ?? 'Admin';
        }

        $assignment->update($data);

        return response()->json(['item' => $assignment]);
    }

    public function destroyAssignment(DailyAssignment $assignment): JsonResponse
    {
        $assignment->delete();

        return response()->json(['ok' => true]);
    }
}
