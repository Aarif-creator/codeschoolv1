<?php

namespace Database\Seeders;

use App\Models\AcademicClass;
use App\Models\AcademicClassTeacher;
use App\Models\AcademicSection;
use App\Models\AcademicSubject;
use App\Models\AcademicSubjectGroup;
use App\Models\AcademicTimetable;
use Illuminate\Database\Seeder;

class AcademicsSeeder extends Seeder
{
    public function run(): void
    {
        if (AcademicSection::count() === 0) {
            foreach (['A', 'B', 'C', 'D', 'E'] as $sec) {
                AcademicSection::create(['name' => $sec]);
            }
        }

        if (AcademicClass::count() === 0) {
            foreach (['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'] as $cls) {
                AcademicClass::create(['name' => $cls, 'sections' => ['A', 'B', 'C', 'D']]);
            }
        }

        if (AcademicSubject::count() === 0) {
            $subjects = [
                ['name' => 'English', 'code' => '210', 'type' => 'Theory'],
                ['name' => 'Hindi', 'code' => '230', 'type' => 'Theory'],
                ['name' => 'Mathematics', 'code' => '110', 'type' => 'Practical'],
                ['name' => 'Science', 'code' => '111', 'type' => 'Practical'],
                ['name' => 'Social Studies', 'code' => '212', 'type' => 'Theory'],
                ['name' => 'French', 'code' => '231', 'type' => 'Practical'],
                ['name' => 'Drawing', 'code' => '200', 'type' => 'Practical'],
                ['name' => 'Computer', 'code' => '00220', 'type' => 'Practical'],
                ['name' => 'Elective 1', 'code' => '101', 'type' => 'Theory'],
                ['name' => 'Elective 2', 'code' => '102', 'type' => 'Theory'],
                ['name' => 'Elective 3', 'code' => '103', 'type' => 'Theory'],
            ];
            foreach ($subjects as $s) {
                AcademicSubject::create($s);
            }
        }

        if (AcademicSubjectGroup::count() === 0) {
            $groups = [
                ['name' => 'Class 1 subject', 'class_name' => 'Class 1', 'sections' => ['A', 'B', 'C', 'D'], 'subjects' => ['English', 'Hindi', 'Mathematics', 'Science', 'Social Studies']],
                ['name' => 'Class 2 Subject', 'class_name' => 'Class 2', 'sections' => ['A', 'B', 'C', 'D'], 'subjects' => ['English', 'Hindi', 'Mathematics', 'Science', 'Social Studies', 'French']],
                ['name' => 'Class 3 Subject', 'class_name' => 'Class 3', 'sections' => ['A', 'B', 'C', 'D'], 'subjects' => ['English', 'Hindi', 'Mathematics', 'Science', 'Social Studies']],
                ['name' => 'Class 4 Subject', 'class_name' => 'Class 4', 'sections' => ['A', 'B', 'C', 'D'], 'subjects' => ['English', 'Hindi', 'Mathematics', 'Science']],
            ];
            foreach ($groups as $g) {
                AcademicSubjectGroup::create($g + ['description' => '']);
            }
        }

        if (AcademicClassTeacher::count() === 0) {
            $assignments = [
                ['class_name' => 'Class 1', 'section' => 'A', 'teachers' => ['Shivam Verma (9002)']],
                ['class_name' => 'Class 2', 'section' => 'A', 'teachers' => ['Jason Sharlton (90006)']],
                ['class_name' => 'Class 3', 'section' => 'A', 'teachers' => ['Nishant Khare (1002)']],
                ['class_name' => 'Class 4', 'section' => 'A', 'teachers' => ['Aman Verma (654)']],
            ];
            foreach ($assignments as $a) {
                AcademicClassTeacher::create($a);
            }
        }

        if (AcademicTimetable::count() === 0) {
            $slots = [
                ['Monday', 'English (210)', '08:00 AM', '08:45 AM', 'Shivam Verma (9002)', '100'],
                ['Monday', 'Hindi (230)', '08:45 AM', '09:30 AM', 'Jason Sharlton (90006)', '100'],
                ['Monday', 'Mathematics (110)', '09:30 AM', '10:15 AM', 'Nishant Khare (1002)', '100'],
                ['Monday', 'Science (111)', '10:15 AM', '11:00 AM', 'Aman Verma (654)', '100'],
                ['Tuesday', 'English (210)', '08:00 AM', '08:30 AM', 'Shivam Verma (9002)', '12'],
                ['Tuesday', 'Hindi (230)', '08:35 AM', '09:05 AM', 'Jason Sharlton (90006)', '12'],
                ['Tuesday', 'Mathematics (110)', '09:10 AM', '09:40 AM', 'Nishant Khare (1002)', '12'],
                ['Tuesday', 'Science (111)', '09:45 AM', '10:15 AM', 'Aman Verma (654)', '12'],
                ['Wednesday', 'English (210)', '08:00 AM', '08:30 AM', 'Shivam Verma (9002)', '12'],
                ['Wednesday', 'Hindi (230)', '08:35 AM', '09:05 AM', 'Jason Sharlton (90006)', '12'],
                ['Wednesday', 'Mathematics (110)', '09:10 AM', '09:40 AM', 'Nishant Khare (1002)', '12'],
                ['Wednesday', 'Science (111)', '09:45 AM', '10:15 AM', 'Aman Verma (654)', '12'],
                ['Thursday', 'English (210)', '08:00 AM', '08:30 AM', 'Shivam Verma (9002)', '12'],
                ['Thursday', 'Hindi (230)', '08:35 AM', '09:05 AM', 'Jason Sharlton (90006)', '12'],
                ['Thursday', 'Mathematics (110)', '09:10 AM', '09:40 AM', 'Nishant Khare (1002)', '12'],
                ['Thursday', 'Science (111)', '09:45 AM', '10:15 AM', 'Aman Verma (654)', '12'],
                ['Friday', 'Hindi (230)', '08:00 AM', '08:30 AM', 'Jason Sharlton (90006)', '12'],
                ['Friday', 'Mathematics (110)', '08:35 AM', '09:05 AM', 'Nishant Khare (1002)', '12'],
                ['Friday', 'Science (111)', '09:10 AM', '09:40 AM', 'Aman Verma (654)', '12'],
                ['Friday', 'English (210)', '09:40 AM', '10:05 AM', 'Shivam Verma (9002)', '12'],
                ['Saturday', 'Science (111)', '08:00 AM', '08:30 AM', 'Shivam Verma (9002)', '12'],
                ['Saturday', 'English (210)', '08:35 AM', '09:05 AM', 'Aman Verma (654)', '12'],
            ];
            foreach ($slots as [$day, $sub, $from, $to, $teacher, $room]) {
                AcademicTimetable::create([
                    'class_name' => 'Class 1',
                    'section' => 'A',
                    'subject_group' => 'Class 1 subject',
                    'day' => $day,
                    'subject' => $sub,
                    'time_from' => $from,
                    'time_to' => $to,
                    'teacher' => $teacher,
                    'room_no' => $room,
                ]);
            }
        }
    }
}
