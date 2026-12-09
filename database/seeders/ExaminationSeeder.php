<?php

namespace Database\Seeders;

use App\Models\Exam;
use App\Models\ExamAdmitCard;
use App\Models\ExamDivision;
use App\Models\ExamGrade;
use App\Models\ExamGroup;
use App\Models\ExamMark;
use App\Models\ExamMarksheet;
use App\Models\ExamStudent;
use App\Models\ExamSubject;
use App\Models\Student;
use Illuminate\Database\Seeder;

class ExaminationSeeder extends Seeder
{
    public function run(): void
    {
        if (ExamGroup::exists()) {
            return;
        }

        $groups = [
            ['name' => 'General Exam (Pass / Fail)', 'exam_type' => 'General Purpose (Pass/Fail)', 'description' => 'Standard pass/fail examination group'],
            ['name' => 'Grading System (School Based Grading System)', 'exam_type' => 'School Based Grading System', 'description' => 'School level grading'],
            ['name' => 'CGPA (College Based Grading System)', 'exam_type' => 'College Based Grading System', 'description' => 'College level grading'],
            ['name' => 'GPA Exam Grading System', 'exam_type' => 'GPA Grading System', 'description' => 'Credit-hour GPA grading'],
            ['name' => 'Average Passing Exam', 'exam_type' => 'Average Passing', 'description' => 'Passing based on overall average'],
        ];

        $createdGroups = [];
        foreach ($groups as $g) {
            $createdGroups[] = ExamGroup::create($g);
        }

        $marksheet = ExamMarksheet::create([
            'template' => 'School Marksheet',
            'heading' => 'Mount Carmel School',
            'title' => 'Progress Report Card',
            'exam_name' => 'Mid Term Examination',
            'school_name' => 'CodeSchool International',
            'exam_center' => 'Main Campus Hall',
            'body_text' => 'This is to certify that the student appeared in the examination and obtained the marks below.',
            'footer_text' => 'Controller of Examinations',
            'printing_date' => now()->format('Y-m-d'),
            'fields' => [
                'name' => true, 'father_name' => true, 'mother_name' => true,
                'exam_session' => true, 'admission_no' => true, 'division' => true,
                'rank' => true, 'roll_no' => true, 'photo' => true,
                'class' => true, 'section' => true, 'dob' => true, 'remark' => true,
            ],
        ]);

        ExamAdmitCard::create([
            'template' => 'Sample Admit Card',
            'heading' => 'Annual Examination Admit Card',
            'title' => 'Admit Card 2026-27',
            'exam_name' => 'Mid Term Examination',
            'school_name' => 'CodeSchool International',
            'exam_center' => 'Block A Examination Hall',
            'footer_text' => 'Please bring this admit card to the examination hall.',
            'is_active' => true,
            'fields' => [
                'name' => true, 'father_name' => true, 'mother_name' => false,
                'dob' => true, 'admission_no' => true, 'roll_no' => true,
                'address' => false, 'gender' => true, 'photo' => true,
                'class' => true, 'section' => true,
            ],
        ]);

        $general = $createdGroups[0];
        $midTerm = Exam::create([
            'exam_group_id' => $general->id,
            'name' => 'Mid Term Examination',
            'session' => '2026-27',
            'is_publish' => true,
            'is_publish_result' => true,
            'use_exam_roll_no' => true,
            'marksheet_template_id' => $marksheet->id,
            'description' => 'Mid Term Examination',
        ]);

        Exam::create([
            'exam_group_id' => $general->id,
            'name' => 'Monthly Test - October',
            'session' => '2026-27',
            'is_publish' => true,
            'is_publish_result' => true,
            'use_exam_roll_no' => true,
            'marksheet_template_id' => $marksheet->id,
            'description' => 'Monthly Test - October',
        ]);

        $subjects = [
            ['subject_name' => 'English', 'subject_code' => '210', 'date_from' => '2026-10-17', 'time_from' => '08:00:00', 'duration' => 120, 'room_no' => '100', 'max_marks' => 80, 'min_marks' => 27],
            ['subject_name' => 'Hindi', 'subject_code' => '230', 'date_from' => '2026-10-20', 'time_from' => '08:00:00', 'duration' => 120, 'room_no' => '100', 'max_marks' => 80, 'min_marks' => 27],
            ['subject_name' => 'Mathematics', 'subject_code' => '110', 'date_from' => '2026-10-26', 'time_from' => '08:00:00', 'duration' => 120, 'room_no' => '100', 'max_marks' => 80, 'min_marks' => 27],
            ['subject_name' => 'Science', 'subject_code' => '111', 'date_from' => '2026-10-31', 'time_from' => '08:00:00', 'duration' => 120, 'room_no' => '100', 'max_marks' => 80, 'min_marks' => 27],
        ];
        $createdSubjects = [];
        foreach ($subjects as $s) {
            $createdSubjects[] = ExamSubject::create(array_merge($s, ['exam_id' => $midTerm->id]));
        }

        $students = Student::where('status', '!=', 'disabled')->orderBy('id')->take(6)->get();
        foreach ($students as $idx => $stu) {
            $es = ExamStudent::create([
                'exam_id' => $midTerm->id,
                'student_id' => $stu->id,
                'exam_roll_no' => $stu->roll_no ?: (string) (101 + $idx),
                'rank' => $idx + 1,
                'teacher_remark' => $idx === 0 ? 'Excellent performance' : 'Good progress',
            ]);
            foreach ($createdSubjects as $sIdx => $sub) {
                ExamMark::create([
                    'exam_subject_id' => $sub->id,
                    'exam_student_id' => $es->id,
                    'is_absent' => false,
                    'marks' => max(35, 76 - ($idx * 6) - ($sIdx * 2)),
                ]);
            }
        }

        $grades = [
            ['General Purpose (Pass/Fail)', 'B-', 0, 40, 0],
            ['General Purpose (Pass/Fail)', 'B', 40, 50, 0],
            ['General Purpose (Pass/Fail)', 'B+', 50, 60, 0],
            ['General Purpose (Pass/Fail)', 'B++', 60, 70, 0],
            ['General Purpose (Pass/Fail)', 'A', 70, 80, 0],
            ['General Purpose (Pass/Fail)', 'A+', 80, 90, 0],
            ['General Purpose (Pass/Fail)', 'A++', 90, 100, 0],
            ['School Based Grading System', 'B-', 0, 40, 0],
            ['School Based Grading System', 'B', 40, 50, 0],
            ['School Based Grading System', 'B+', 50, 60, 0],
            ['School Based Grading System', 'A', 70, 80, 0],
            ['School Based Grading System', 'A+', 80, 90, 0],
            ['School Based Grading System', 'A++', 90, 100, 0],
            ['GPA Grading System', 'A+', 90, 100, 4.5],
            ['GPA Grading System', 'A', 80, 90, 4.0],
            ['GPA Grading System', 'B+', 70, 80, 3.5],
            ['GPA Grading System', 'B', 60, 70, 3.0],
            ['GPA Grading System', 'C+', 50, 60, 2.5],
            ['GPA Grading System', 'C', 40, 50, 2.0],
            ['GPA Grading System', 'D', 0, 40, 1.0],
        ];
        foreach ($grades as [$type, $name, $from, $upto, $pt]) {
            ExamGrade::create([
                'exam_type' => $type,
                'name' => $name,
                'percent_from' => $from,
                'percent_upto' => $upto,
                'grade_point' => $pt,
            ]);
        }

        foreach ([
            ['First', 100, 60],
            ['Second', 60, 40],
            ['Third', 40, 0],
        ] as [$name, $from, $upto]) {
            ExamDivision::create(['name' => $name, 'percent_from' => $from, 'percent_upto' => $upto]);
        }
    }
}
