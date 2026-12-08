<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AcademicsApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_academics_crud_timetable_and_promote(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertStatus(200);

        $boot = $this->getJson('/api/academics/bootstrap')->assertStatus(200)->json();
        $this->assertCount(5, $boot['sections']);
        $this->assertCount(5, $boot['classes']);
        $this->assertCount(11, $boot['subjects']);

        $sec = $this->postJson('/api/academics/sections', ['name' => 'F'])->assertStatus(201)->json('item');
        $this->deleteJson("/api/academics/sections/{$sec['id']}")->assertStatus(200);

        $sub = $this->postJson('/api/academics/subjects', ['name' => 'Robotics', 'code' => '999', 'type' => 'Practical'])->assertStatus(201)->json('item');
        $this->deleteJson("/api/academics/subjects/{$sub['id']}")->assertStatus(200);

        $this->postJson('/api/academics/timetables', [
            'class_name' => 'Class 1',
            'section' => 'B',
            'subject_group' => 'Class 1 subject',
            'day' => 'Monday',
            'slots' => [
                ['subject' => 'English (210)', 'time_from' => '08:00 AM', 'time_to' => '08:40 AM', 'teacher' => 'Shivam Verma (9002)', 'room_no' => '12'],
            ],
        ])->assertStatus(200);

        $stu = $boot['students'][0];
        $this->postJson('/api/academics/promote', [
            'target_session' => '2027-28',
            'target_class' => 'Class 5',
            'target_section' => 'B',
            'students' => [
                ['id' => $stu['id'], 'result' => 'pass', 'next_status' => 'continue'],
            ],
        ])->assertStatus(200)->assertJsonPath('promoted', 1);
    }
}
