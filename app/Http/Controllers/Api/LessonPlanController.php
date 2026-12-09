<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicClass;
use App\Models\AcademicSubject;
use App\Models\AcademicSubjectGroup;
use App\Models\AcademicTimetable;
use App\Models\HrStaff;
use App\Models\Lesson;
use App\Models\LessonSyllabus;
use App\Models\LessonTopic;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LessonPlanController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        $this->seedIfEmpty();

        $sessionsPayload = Setting::where('group', 'sessions')->first()?->payload;
        $sessions = is_array($sessionsPayload) && count($sessionsPayload)
            ? collect($sessionsPayload)->pluck('name')->filter()->values()->all()
            : ['2025-26', '2026-27'];
        $activeSession = is_array($sessionsPayload)
            ? (collect($sessionsPayload)->firstWhere('active', true)['name'] ?? ($sessions[0] ?? '2026-27'))
            : '2026-27';

        return response()->json([
            'lessons' => Lesson::with('topics')->orderByDesc('id')->get(),
            'syllabi' => LessonSyllabus::with(['lesson:id,name', 'topic:id,name'])->orderByDesc('id')->get(),
            'classes' => AcademicClass::orderBy('id')->get(['id', 'name', 'sections']),
            'subjectGroups' => AcademicSubjectGroup::orderBy('id')->get(['id', 'name', 'class_name', 'sections', 'subjects']),
            'subjects' => AcademicSubject::orderBy('id')->get(['id', 'name', 'code']),
            'timetables' => AcademicTimetable::orderBy('id')->get(),
            'teachers' => HrStaff::where('status', 'active')
                ->orderBy('first_name')
                ->get(['id', 'staff_id', 'first_name', 'last_name', 'role']),
            'sessions' => $sessions,
            'activeSession' => $activeSession,
        ]);
    }

    public function storeLessons(Request $request): JsonResponse
    {
        $data = $request->validate([
            'session' => ['nullable', 'string', 'max:30'],
            'class_name' => ['required', 'string', 'max:60'],
            'section' => ['required', 'string', 'max:40'],
            'subject_group' => ['required', 'string', 'max:120'],
            'subject' => ['required', 'string', 'max:120'],
            'names' => ['required', 'array', 'min:1'],
            'names.*' => ['required', 'string', 'max:200'],
        ]);

        $session = $data['session'] ?: $this->activeSession();
        $created = [];
        foreach ($data['names'] as $name) {
            $name = trim($name);
            if ($name === '') {
                continue;
            }
            $created[] = Lesson::create([
                'session' => $session,
                'class_name' => $data['class_name'],
                'section' => $data['section'],
                'subject_group' => $data['subject_group'],
                'subject' => $data['subject'],
                'name' => $name,
            ])->load('topics');
        }

        return response()->json(['lessons' => $created], 201);
    }

    public function updateLesson(Request $request, Lesson $lesson): JsonResponse
    {
        $data = $request->validate([
            'class_name' => ['sometimes', 'string', 'max:60'],
            'section' => ['sometimes', 'string', 'max:40'],
            'subject_group' => ['sometimes', 'string', 'max:120'],
            'subject' => ['sometimes', 'string', 'max:120'],
            'name' => ['required', 'string', 'max:200'],
        ]);
        $lesson->update($data);

        return response()->json(['lesson' => $lesson->fresh()->load('topics')]);
    }

    public function destroyLesson(Lesson $lesson): JsonResponse
    {
        $lesson->delete();

        return response()->json(['ok' => true]);
    }

    public function storeTopics(Request $request): JsonResponse
    {
        $data = $request->validate([
            'lesson_id' => ['required', 'integer', 'exists:lessons,id'],
            'names' => ['required', 'array', 'min:1'],
            'names.*' => ['required', 'string', 'max:200'],
        ]);

        $created = [];
        foreach ($data['names'] as $name) {
            $name = trim($name);
            if ($name === '') {
                continue;
            }
            $created[] = LessonTopic::create([
                'lesson_id' => $data['lesson_id'],
                'name' => $name,
                'status' => false,
            ]);
        }

        return response()->json(['topics' => $created], 201);
    }

    public function updateTopic(Request $request, LessonTopic $topic): JsonResponse
    {
        $data = $request->validate([
            'lesson_id' => ['sometimes', 'integer', 'exists:lessons,id'],
            'name' => ['required', 'string', 'max:200'],
        ]);
        $topic->update($data);

        return response()->json(['topic' => $topic->fresh()]);
    }

    public function toggleTopicStatus(Request $request, LessonTopic $topic): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'boolean'],
            'complete_date' => ['nullable', 'string', 'max:20'],
        ]);

        $done = (bool) $data['status'];
        $topic->update([
            'status' => $done,
            'complete_date' => $done ? ($data['complete_date'] ?: date('Y-m-d')) : null,
        ]);

        return response()->json(['topic' => $topic->fresh()]);
    }

    public function destroyTopic(LessonTopic $topic): JsonResponse
    {
        $topic->delete();

        return response()->json(['ok' => true]);
    }

    public function copyLessons(Request $request): JsonResponse
    {
        $data = $request->validate([
            'topic_ids' => ['required', 'array', 'min:1'],
            'topic_ids.*' => ['integer', 'exists:lesson_topics,id'],
            'session' => ['nullable', 'string', 'max:30'],
            'class_name' => ['required', 'string', 'max:60'],
            'section' => ['required', 'string', 'max:40'],
            'subject_group' => ['required', 'string', 'max:120'],
            'subject' => ['required', 'string', 'max:120'],
        ]);

        $targetSession = $data['session'] ?: $this->activeSession();
        $topics = LessonTopic::with('lesson')->whereIn('id', $data['topic_ids'])->get();
        $grouped = $topics->groupBy('lesson_id');

        $copiedLessons = [];
        foreach ($grouped as $group) {
            $sourceLesson = $group->first()->lesson;
            if (! $sourceLesson) {
                continue;
            }
            $targetLesson = Lesson::firstOrCreate([
                'session' => $targetSession,
                'class_name' => $data['class_name'],
                'section' => $data['section'],
                'subject_group' => $data['subject_group'],
                'subject' => $data['subject'],
                'name' => $sourceLesson->name,
            ]);
            foreach ($group as $topic) {
                LessonTopic::create([
                    'lesson_id' => $targetLesson->id,
                    'name' => $topic->name,
                    'status' => false,
                    'complete_date' => null,
                ]);
            }
            $copiedLessons[] = $targetLesson->fresh()->load('topics');
        }

        return response()->json(['lessons' => $copiedLessons], 201);
    }

    public function storeSyllabus(Request $request): JsonResponse
    {
        $data = $this->validateSyllabus($request);
        $data['session'] = $data['session'] ?? $this->activeSession();
        $syllabus = LessonSyllabus::create($data)->load(['lesson:id,name', 'topic:id,name']);

        return response()->json(['syllabus' => $syllabus], 201);
    }

    public function updateSyllabus(Request $request, LessonSyllabus $syllabus): JsonResponse
    {
        $syllabus->update($this->validateSyllabus($request));

        return response()->json(['syllabus' => $syllabus->fresh()->load(['lesson:id,name', 'topic:id,name'])]);
    }

    public function destroySyllabus(LessonSyllabus $syllabus): JsonResponse
    {
        $syllabus->delete();

        return response()->json(['ok' => true]);
    }

    public function addComment(Request $request, LessonSyllabus $syllabus): JsonResponse
    {
        $data = $request->validate([
            'message' => ['required', 'string', 'max:1000'],
        ]);

        $comments = is_array($syllabus->comments) ? $syllabus->comments : [];
        $comments[] = [
            'author' => $request->user()?->name ?? 'Admin',
            'message' => trim($data['message']),
            'created_at' => now()->format('Y-m-d H:i'),
        ];
        $syllabus->update(['comments' => $comments]);

        return response()->json(['syllabus' => $syllabus->fresh()->load(['lesson:id,name', 'topic:id,name'])]);
    }

    public function upload(Request $request): JsonResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'max:20480', 'mimes:pdf,doc,docx,ppt,pptx,png,jpg,jpeg,webp,mp4,webm,mov,txt'],
        ]);
        $file = $data['file'];
        $name = $file->getClientOriginalName();
        $safe = time().'_'.preg_replace('/[^A-Za-z0-9._-]/', '_', $name);
        $dir = public_path('uploads/lesson-plan');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        $file->move($dir, $safe);

        return response()->json([
            'url' => '/uploads/lesson-plan/'.$safe,
            'name' => $name,
        ]);
    }

    private function validateSyllabus(Request $request): array
    {
        return $request->validate([
            'session' => ['nullable', 'string', 'max:30'],
            'timetable_id' => ['nullable', 'integer'],
            'teacher' => ['required', 'string', 'max:120'],
            'class_name' => ['required', 'string', 'max:60'],
            'section' => ['required', 'string', 'max:40'],
            'subject' => ['required', 'string', 'max:120'],
            'date' => ['required', 'string', 'max:20'],
            'time_from' => ['nullable', 'string', 'max:20'],
            'time_to' => ['nullable', 'string', 'max:20'],
            'lesson_id' => ['required', 'integer', 'exists:lessons,id'],
            'topic_id' => ['required', 'integer', 'exists:lesson_topics,id'],
            'sub_topic' => ['nullable', 'string', 'max:200'],
            'teaching_method' => ['nullable', 'string', 'max:255'],
            'general_objectives' => ['nullable', 'string'],
            'previous_knowledge' => ['nullable', 'string'],
            'comprehensive_questions' => ['nullable', 'string'],
            'presentation' => ['nullable', 'string'],
            'lecture_youtube_url' => ['nullable', 'string', 'max:500'],
            'lecture_video_url' => ['nullable', 'string', 'max:500'],
            'lecture_video_name' => ['nullable', 'string', 'max:255'],
            'attachment_url' => ['nullable', 'string', 'max:500'],
            'attachment_name' => ['nullable', 'string', 'max:255'],
        ]);
    }

    private function activeSession(): string
    {
        $sessions = Setting::where('group', 'sessions')->first()?->payload;
        if (is_array($sessions)) {
            $active = collect($sessions)->firstWhere('active', true);
            if (! empty($active['name'])) {
                return (string) $active['name'];
            }
        }

        return '2026-27';
    }

    private function seedIfEmpty(): void
    {
        if (Lesson::count() > 0) {
            return;
        }

        $l1 = Lesson::create([
            'session' => '2026-27',
            'class_name' => 'Class 1',
            'section' => 'A',
            'subject_group' => 'Class 1 Subject',
            'subject' => 'English',
            'name' => 'Chapter 1: First Day at School',
        ]);
        $t1 = LessonTopic::create(['lesson_id' => $l1->id, 'name' => 'Noun & Naming Words', 'status' => true, 'complete_date' => date('Y-m-d')]);
        LessonTopic::create(['lesson_id' => $l1->id, 'name' => 'School Life Reading', 'status' => false]);

        $l2 = Lesson::create([
            'session' => '2026-27',
            'class_name' => 'Class 1',
            'section' => 'A',
            'subject_group' => 'Class 1 Subject',
            'subject' => 'Mathematics',
            'name' => 'Size and Shape',
        ]);
        LessonTopic::create(['lesson_id' => $l2->id, 'name' => '2D Shapes', 'status' => true, 'complete_date' => date('Y-m-d')]);
        LessonTopic::create(['lesson_id' => $l2->id, 'name' => 'Comparing Sizes', 'status' => false]);

        $teacher = HrStaff::where('status', 'active')->first();
        $teacherName = $teacher ? trim($teacher->first_name.' '.$teacher->last_name) : 'Shivam Verma';
        LessonSyllabus::create([
            'session' => '2026-27',
            'teacher' => $teacherName,
            'class_name' => 'Class 1',
            'section' => 'A',
            'subject' => 'English',
            'date' => date('Y-m-d'),
            'time_from' => '08:00 AM',
            'time_to' => '08:45 AM',
            'lesson_id' => $l1->id,
            'topic_id' => $t1->id,
            'sub_topic' => 'Common & Proper Nouns',
            'teaching_method' => 'Interactive Storytelling & Board Examples',
            'general_objectives' => 'Identify naming words in everyday sentences.',
            'previous_knowledge' => 'Basic alphabet & simple words.',
            'comprehensive_questions' => 'Name 5 objects you see in the classroom.',
            'presentation' => 'Warm-up activity followed by picture cards and guided practice.',
            'comments' => [],
        ]);
    }
}
