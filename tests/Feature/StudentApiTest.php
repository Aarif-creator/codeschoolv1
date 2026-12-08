<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_bootstrap_crud_enroll_meta_and_bulk_delete(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertStatus(200);

        $boot = $this->getJson('/api/students/bootstrap')->assertStatus(200)->json();
        $this->assertCount(13, $boot['students']);
        $this->assertCount(6, $boot['categories']);

        $created = $this->postJson('/api/students', [
            'admissionNo' => 'AD990001',
            'className' => 'Class 1',
            'section' => 'A',
            'firstName' => 'Zaid',
            'lastName' => 'Khan',
            'gender' => 'Male',
        ])->assertStatus(201)->json('student');

        $this->putJson("/api/students/{$created['id']}", [
            'status' => 'Disabled',
            'disableReason' => 'Transferred',
        ])->assertStatus(200)->assertJsonPath('student.status', 'Disabled');

        $onlineId = $boot['onlineAdmissions'][0]['id'];
        $this->postJson("/api/students/online/{$onlineId}/enroll")
            ->assertStatus(200)
            ->assertJsonPath('onlineAdmission.enrolled', true);

        $cat = $this->postJson('/api/students/meta/categories', ['name' => 'Sports Quota'])
            ->assertStatus(201)->json('item');
        $this->putJson("/api/students/meta/categories/{$cat['id']}", ['name' => 'Sports'])
            ->assertStatus(200)->assertJsonPath('item.name', 'Sports');
        $this->deleteJson("/api/students/meta/categories/{$cat['id']}")->assertStatus(200);

        $this->postJson('/api/students/bulk-delete', ['ids' => [$created['id']]])
            ->assertStatus(200);

        $this->get('/api/students/import/sample')
            ->assertStatus(200)
            ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');

        $csv = "admission_no,first_name,last_name,gender\nAD880001,Anya,Roy,Female\nAD180011,Dup,User,Male\n";
        $file = \Illuminate\Http\UploadedFile::fake()->createWithContent('students.csv', $csv);
        $this->post('/api/students/import', [
            'className' => 'Class 2',
            'section' => 'B',
            'file' => $file,
        ])->assertStatus(200)
            ->assertJsonPath('imported', 1)
            ->assertJsonPath('skipped', 1);
    }
}
