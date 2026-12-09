<?php

namespace Tests\Feature;

use App\Models\HolidayType;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CalendarHomeworkDownloadTest extends TestCase
{
    use RefreshDatabase;

    public function test_calendar_annual_calendar_homework_and_download_center_crud(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertStatus(200);

        // 1) Calendar & To Do List
        $calBoot = $this->getJson('/api/calendar/bootstrap')->assertStatus(200)->json();
        $this->assertNotEmpty($calBoot['events']);
        $this->assertNotEmpty($calBoot['todos']);

        $ev = $this->postJson('/api/calendar/events', [
            'title' => 'Science Fair',
            'start_at' => '2026-12-20 09:00:00',
            'end_at' => '2026-12-20 14:00:00',
            'color' => '#0ea5e9',
            'event_type' => 'public',
        ])->assertStatus(201)->json('item');
        $this->deleteJson("/api/calendar/events/{$ev['id']}")->assertStatus(200);

        $todo = $this->postJson('/api/calendar/todos', [
            'title' => 'Review exam papers',
            'due_date' => '2026-12-22',
        ])->assertStatus(201)->json('item');
        $this->putJson("/api/calendar/todos/{$todo['id']}", ['is_completed' => true])
            ->assertStatus(200)
            ->assertJsonPath('item.is_completed', true);

        // 2) Annual Calendar & Holiday Type
        $sysType = HolidayType::where('is_system', true)->firstOrFail();
        $this->deleteJson("/api/annual-calendar/types/{$sysType->id}")->assertStatus(422);

        $customType = $this->postJson('/api/annual-calendar/types', ['name' => 'Sports Day'])
            ->assertStatus(201)->json('item');
        $hol = $this->postJson('/api/annual-calendar/holidays', [
            'holiday_type_id' => $customType['id'],
            'from_date' => '2026-12-23',
            'to_date' => '2026-12-23',
            'description' => 'Annual Sports Day',
            'front_site' => true,
        ])->assertStatus(201)->json('item');
        $this->deleteJson("/api/annual-calendar/holidays/{$hol['id']}")->assertStatus(200);

        // 3) Homework & Daily Assignment
        $hw = $this->postJson('/api/homework/items', [
            'class_name' => 'Class 1',
            'section' => 'A',
            'subject_group' => 'Class 1 Subject',
            'subject' => 'Mathematics',
            'homework_date' => '2026-12-09',
            'submit_date' => '2026-12-15',
            'max_marks' => 25,
            'description' => 'Solve algebra sheet.',
        ])->assertStatus(201)->json('item');

        $this->postJson("/api/homework/items/{$hw['id']}/evaluate", [
            'evaluation_date' => '2026-12-15',
            'evaluations' => [['student_id' => 1, 'status' => 'complete', 'marks' => 24, 'note' => 'Great']],
        ])->assertStatus(200)->assertJsonPath('item.evaluation_date', '2026-12-15');

        $da = $this->postJson('/api/homework/assignments', [
            'class_name' => 'Class 1',
            'section' => 'A',
            'subject' => 'Science',
            'title' => 'Solar System Chart',
            'submission_date' => '2026-12-10',
        ])->assertStatus(201)->json('item');
        $this->putJson("/api/homework/assignments/{$da['id']}", ['evaluation_date' => '2026-12-11'])
            ->assertStatus(200)->assertJsonPath('item.evaluation_date', '2026-12-11');

        // 4) Download Center
        $ct = $this->postJson('/api/download-center/types', [
            'name' => 'Worksheets',
            'description' => 'Practice sheets',
        ])->assertStatus(201)->json('item');

        $content = $this->postJson('/api/download-center/contents', [
            'content_type_id' => $ct['id'],
            'youtube_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        ])->assertStatus(201)->json('item');

        $this->postJson('/api/download-center/shares', [
            'title' => 'Class 1 Revision Video',
            'send_to' => 'Class',
            'target_summary' => 'Class 1 (A)',
            'share_date' => '2026-12-09',
            'content_ids' => [$content['id']],
        ])->assertStatus(201);

        $this->postJson('/api/download-center/videos', [
            'class_name' => 'Class 1',
            'section' => 'A',
            'title' => 'Fractions Intro',
            'video_link' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        ])->assertStatus(201);

        // 5) Dashboard calendar & pending todo count
        $dash = $this->getJson('/api/dashboard')->assertStatus(200)->json();
        $this->assertArrayHasKey('calendarHolidays', $dash);
        $this->assertArrayHasKey('calendarEvents', $dash);
        $this->assertArrayHasKey('pendingTodoCount', $dash);
    }
}
