<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class AttendanceApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_attendance_records_and_leaves_crud(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertStatus(200);

        $boot = $this->getJson('/api/attendance/bootstrap')->assertStatus(200)->json();
        $this->assertNotEmpty($boot['students']);
        $student = $boot['students'][0];

        $this->postJson('/api/attendance/records', [
            'date' => '2026-12-08',
            'records' => [
                [
                    'student_id' => $student['id'],
                    'status' => 'Late',
                    'entry_time' => '09:10 AM',
                    'exit_time' => '02:30 PM',
                    'note' => 'Bus delay',
                ],
            ],
        ])->assertStatus(200);

        $this->getJson('/api/attendance/records?cls='.urlencode($student['class_name']).'&section='.urlencode($student['section']).'&date=2026-12-08')
            ->assertStatus(200)
            ->assertJsonFragment(['student_id' => $student['id'], 'status' => 'Late', 'saved' => true]);

        $file = UploadedFile::fake()->create('note.pdf', 30, 'application/pdf');
        $up = $this->post('/api/attendance/upload', ['file' => $file])->assertStatus(200)->json();

        $leave = $this->postJson('/api/attendance/leaves', [
            'student_id' => $student['id'],
            'cls' => $student['class_name'],
            'section' => $student['section'],
            'apply_date' => '2026-12-08',
            'from_date' => '2026-12-09',
            'to_date' => '2026-12-10',
            'reason' => 'Fever',
            'status' => 'Approve',
            'doc_url' => $up['url'],
            'doc_name' => $up['name'],
        ])->assertStatus(201)->json('leave');

        $this->assertSame('Aarif Khan', $leave['approved_by']);

        $this->putJson("/api/attendance/leaves/{$leave['id']}", [
            'student_id' => $student['id'],
            'cls' => $student['class_name'],
            'section' => $student['section'],
            'apply_date' => '2026-12-08',
            'from_date' => '2026-12-09',
            'to_date' => '2026-12-10',
            'status' => 'Pending',
        ])->assertStatus(200)->assertJsonPath('leave.approved_by', '');

        $this->deleteJson("/api/attendance/leaves/{$leave['id']}")->assertStatus(200);
    }
}
