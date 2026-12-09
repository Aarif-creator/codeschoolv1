<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\Student;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExaminationParityAndRbacTest extends TestCase
{
    use RefreshDatabase;

    public function test_linked_exam_weightages_and_gpa_credit_hours_in_results(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertStatus(200);

        $student = Student::firstOrFail();

        // 1) Linked-exam weightages (40% + 60%)
        $group = $this->postJson('/api/examinations/groups', [
            'name' => 'Term Consolidated',
            'exam_type' => 'General Purpose (Pass/Fail)',
        ])->assertStatus(201)->json('item');

        $exam1 = $this->postJson('/api/examinations/exams', [
            'exam_group_id' => $group['id'],
            'name' => 'Unit Test 1',
            'session' => '2026-27',
        ])->assertStatus(201)->json('item');

        $exam2 = $this->postJson('/api/examinations/exams', [
            'exam_group_id' => $group['id'],
            'name' => 'Final Term',
            'session' => '2026-27',
        ])->assertStatus(201)->json('item');

        $this->postJson("/api/examinations/groups/{$group['id']}/connections", [
            'items' => [
                ['exam_id' => $exam1['id'], 'weightage' => 40],
                ['exam_id' => $exam2['id'], 'weightage' => 60],
            ],
        ])->assertStatus(200);

        $sub1 = $this->postJson("/api/examinations/exams/{$exam1['id']}/subjects", [
            'subjects' => [['subject_name' => 'Math', 'max_marks' => 100, 'min_marks' => 33]],
        ])->assertStatus(200)->json('items.0');

        $sub2 = $this->postJson("/api/examinations/exams/{$exam2['id']}/subjects", [
            'subjects' => [['subject_name' => 'Math', 'max_marks' => 100, 'min_marks' => 33]],
        ])->assertStatus(200)->json('items.0');

        $es1 = $this->postJson("/api/examinations/exams/{$exam1['id']}/students", [
            'students' => [['student_id' => $student->id, 'exam_roll_no' => '101']],
        ])->assertStatus(200);

        $es2 = $this->postJson("/api/examinations/exams/{$exam2['id']}/students", [
            'students' => [['student_id' => $student->id, 'exam_roll_no' => '101']],
        ])->assertStatus(200);

        $this->postJson("/api/examinations/exams/{$exam1['id']}/marks", [
            'exam_subject_id' => $sub1['id'],
            'rows' => [['exam_student_id' => $this->getExamStudentId($exam1['id'], $student->id), 'marks' => 50, 'is_absent' => false]],
        ])->assertStatus(200);

        $this->postJson("/api/examinations/exams/{$exam2['id']}/marks", [
            'exam_subject_id' => $sub2['id'],
            'rows' => [['exam_student_id' => $this->getExamStudentId($exam2['id'], $student->id), 'marks' => 100, 'is_absent' => false]],
        ])->assertStatus(200);

        // 50% * 0.40 + 100% * 0.60 = 20 + 60 = 80%
        $res = $this->getJson("/api/examinations/results?exam_id={$exam2['id']}")->assertStatus(200)->json();
        $this->assertNotNull($res['consolidated']);
        $this->assertEquals(80.0, $res['consolidated']['rows'][0]['combined_percent']);
        $this->assertEquals('Pass', $res['consolidated']['rows'][0]['result']);

        // 2) GPA credit_hours
        \App\Models\ExamGrade::where('exam_type', 'GPA Grading System')->delete();
        $gpaGroup = $this->postJson('/api/examinations/groups', [
            'name' => 'College GPA',
            'exam_type' => 'GPA Grading System',
        ])->assertStatus(201)->json('item');

        $this->postJson('/api/examinations/grades', [
            'exam_type' => 'GPA Grading System',
            'name' => 'A+',
            'percent_from' => 90,
            'percent_upto' => 100,
            'grade_point' => 4.0,
        ])->assertStatus(201);

        $this->postJson('/api/examinations/grades', [
            'exam_type' => 'GPA Grading System',
            'name' => 'B',
            'percent_from' => 70,
            'percent_upto' => 89.99,
            'grade_point' => 3.0,
        ])->assertStatus(201);

        $gpaExam = $this->postJson('/api/examinations/exams', [
            'exam_group_id' => $gpaGroup['id'],
            'name' => 'Semester 1',
            'session' => '2026-27',
        ])->assertStatus(201)->json('item');

        $gpaSubs = $this->postJson("/api/examinations/exams/{$gpaExam['id']}/subjects", [
            'subjects' => [
                ['subject_name' => 'Physics', 'max_marks' => 100, 'min_marks' => 40, 'credit_hours' => 3],
                ['subject_name' => 'English', 'max_marks' => 100, 'min_marks' => 40, 'credit_hours' => 1],
            ],
        ])->assertStatus(200)->json('items');

        $this->postJson("/api/examinations/exams/{$gpaExam['id']}/students", [
            'students' => [['student_id' => $student->id, 'exam_roll_no' => '201']],
        ])->assertStatus(200);

        $gpaEsId = $this->getExamStudentId($gpaExam['id'], $student->id);
        $this->postJson("/api/examinations/exams/{$gpaExam['id']}/marks", [
            'exam_subject_id' => $gpaSubs[0]['id'],
            'rows' => [['exam_student_id' => $gpaEsId, 'marks' => 95, 'is_absent' => false]],
        ])->assertStatus(200);
        $this->postJson("/api/examinations/exams/{$gpaExam['id']}/marks", [
            'exam_subject_id' => $gpaSubs[1]['id'],
            'rows' => [['exam_student_id' => $gpaEsId, 'marks' => 75, 'is_absent' => false]],
        ])->assertStatus(200);

        // (4.0 * 3 + 3.0 * 1) / 4 = 15 / 4 = 3.75
        $gpaRes = $this->getJson("/api/examinations/results?exam_id={$gpaExam['id']}")->assertStatus(200)->json();
        $this->assertTrue($gpaRes['is_gpa']);
        $this->assertEquals(3.75, $gpaRes['rows'][0]['gpa']);
        $this->assertEquals(4.0, $gpaRes['rows'][0]['total_credit_hours']);
    }

    public function test_role_permissions_are_enforced_on_api_routes(): void
    {
        $this->seed(DatabaseSeeder::class);

        $teacherRole = Role::where('name', 'Teacher')->firstOrFail();
        $teacherRole->update([
            'perms' => ['exam_result.view' => true],
        ]);

        $teacher = User::create([
            'name' => 'Test Teacher',
            'email' => 'teacher.rbac@codeschool.local',
            'password' => 'password',
            'role_id' => $teacherRole->id,
            'status' => 'active',
        ]);

        $this->actingAs($teacher);

        $this->getJson('/api/examinations/results')->assertStatus(200);
        $this->postJson('/api/students', ['firstName' => 'Blocked'])->assertStatus(403);
        $this->postJson('/api/roles', ['name' => 'Hacker'])->assertStatus(403);
    }

    private function getExamStudentId(int $examId, int $studentId): int
    {
        $items = $this->getJson("/api/examinations/exams/{$examId}/students")->assertStatus(200)->json('items');
        foreach ($items as $item) {
            if ((int) $item['student_id'] === $studentId) {
                return (int) $item['id'];
            }
        }
        $this->fail('ExamStudent not found');
    }
}
