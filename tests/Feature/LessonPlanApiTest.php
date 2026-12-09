<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LessonPlanApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_lesson_plan_full_crud_copy_and_syllabus_comments(): void
    {
        $role = Role::firstOrCreate(['name' => 'Super Admin'], ['type' => 'System', 'locked' => true, 'perms' => []]);
        $user = User::factory()->create(['role_id' => $role->id]);

        $boot = $this->actingAs($user)->getJson('/api/lesson-plan/bootstrap')->assertOk()->json();
        $this->assertNotEmpty($boot['lessons']);

        $lessonsRes = $this->actingAs($user)->postJson('/api/lesson-plan/lessons', [
            'session' => '2026-27',
            'class_name' => 'Class 2',
            'section' => 'A',
            'subject_group' => 'Class 2 Subject',
            'subject' => 'Science',
            'names' => ['Light & Shadows'],
        ])->assertCreated()->json('lessons');
        $lessonId = $lessonsRes[0]['id'];

        $topicsRes = $this->actingAs($user)->postJson('/api/lesson-plan/topics', [
            'lesson_id' => $lessonId,
            'names' => ['Reflection'],
        ])->assertCreated()->json('topics');
        $topicId = $topicsRes[0]['id'];

        $this->actingAs($user)->postJson("/api/lesson-plan/topics/{$topicId}/status", [
            'status' => true,
            'complete_date' => '2026-12-09',
        ])->assertOk()->assertJsonPath('topic.status', true);

        $this->actingAs($user)->postJson('/api/lesson-plan/copy', [
            'topic_ids' => [$topicId],
            'session' => '2026-27',
            'class_name' => 'Class 3',
            'section' => 'B',
            'subject_group' => 'Class 3 Subject',
            'subject' => 'Science',
        ])->assertCreated()->assertJsonCount(1, 'lessons');

        $sylId = $this->actingAs($user)->postJson('/api/lesson-plan/syllabi', [
            'teacher' => 'Shivam Verma',
            'class_name' => 'Class 2',
            'section' => 'A',
            'subject' => 'Science',
            'date' => '2026-12-09',
            'lesson_id' => $lessonId,
            'topic_id' => $topicId,
            'sub_topic' => 'Plane Mirror',
        ])->assertCreated()->json('syllabus.id');

        $this->actingAs($user)->postJson("/api/lesson-plan/syllabi/{$sylId}/comments", [
            'message' => 'Approved for this week',
        ])->assertOk()->assertJsonCount(1, 'syllabus.comments');
    }
}
