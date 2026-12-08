<?php

namespace Database\Seeders;

use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentLeave;
use Illuminate\Database\Seeder;

class AttendanceSeeder extends Seeder
{
    public function run(): void
    {
        $students = Student::orderBy('id')->get();
        if ($students->isEmpty()) {
            return;
        }

        if (StudentAttendance::count() === 0) {
            $today = '2026-12-08';
            $statuses = ['Present', 'Present', 'Late', 'Present', 'Holiday', 'Present'];
            foreach ($students->take(12) as $idx => $s) {
                StudentAttendance::create([
                    'student_id' => $s->id,
                    'date' => $today,
                    'status' => $statuses[$idx % count($statuses)],
                    'source' => 'Manual',
                    'entry_time' => '',
                    'exit_time' => '',
                    'note' => '',
                ]);
            }
        }

        if (StudentLeave::count() === 0) {
            $first = $students->first();
            $second = $students->skip(1)->first() ?? $first;
            StudentLeave::create([
                'student_id' => $first->id,
                'cls' => $first->class_name,
                'section' => $first->section,
                'apply_date' => '2026-12-01',
                'from_date' => '2026-12-04',
                'to_date' => '2026-12-05',
                'reason' => 'Family function',
                'status' => 'Pending',
            ]);
            StudentLeave::create([
                'student_id' => $second->id,
                'cls' => $second->class_name,
                'section' => $second->section,
                'apply_date' => '2026-12-02',
                'from_date' => '2026-12-04',
                'to_date' => '2026-12-07',
                'reason' => 'Medical rest',
                'status' => 'Approve',
                'approved_by' => 'Aarif Khan',
                'status_date' => '2026-12-02',
            ]);
        }
    }
}
