<?php

namespace Database\Seeders;

use App\Models\AnnualHoliday;
use App\Models\CalendarEvent;
use App\Models\ContentShare;
use App\Models\ContentType;
use App\Models\DailyAssignment;
use App\Models\HolidayType;
use App\Models\Homework;
use App\Models\Student;
use App\Models\TodoItem;
use App\Models\UploadContent;
use App\Models\User;
use App\Models\VideoTutorial;
use Illuminate\Database\Seeder;

class CalendarHomeworkDownloadSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::first();
        $year = now()->format('Y');
        $month = now()->format('m');

        if (CalendarEvent::count() === 0) {
            CalendarEvent::insert([
                [
                    'user_id' => $admin?->id,
                    'title' => 'Parents Teacher Meeting',
                    'description' => 'Term progress review with parents.',
                    'start_at' => "{$year}-{$month}-12 09:00:00",
                    'end_at' => "{$year}-{$month}-12 12:30:00",
                    'color' => '#0ea5e9',
                    'event_type' => 'public',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'user_id' => $admin?->id,
                    'title' => 'Online Teacher Training',
                    'description' => 'Digital classroom & lesson plan workshop.',
                    'start_at' => "{$year}-{$month}-15 10:00:00",
                    'end_at' => "{$year}-{$month}-15 13:00:00",
                    'color' => '#7c3aed',
                    'event_type' => 'sameforall',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'user_id' => $admin?->id,
                    'title' => 'Student Health Checkup',
                    'description' => 'Annual health & dental screening.',
                    'start_at' => "{$year}-{$month}-21 09:30:00",
                    'end_at' => "{$year}-{$month}-21 15:00:00",
                    'color' => '#10b981',
                    'event_type' => 'public',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }

        if (TodoItem::count() === 0) {
            TodoItem::insert([
                [
                    'user_id' => $admin?->id,
                    'title' => 'Parents Teacher Meeting',
                    'due_date' => "{$year}-{$month}-12",
                    'is_completed' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'user_id' => $admin?->id,
                    'title' => 'Assign Fees to All Students before 10th',
                    'due_date' => "{$year}-{$month}-10",
                    'is_completed' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'user_id' => $admin?->id,
                    'title' => 'Staff Meeting',
                    'due_date' => "{$year}-{$month}-18",
                    'is_completed' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }

        if (HolidayType::count() === 0) {
            $types = [
                ['name' => 'Holiday', 'is_system' => true],
                ['name' => 'Vacation', 'is_system' => true],
                ['name' => 'Activity', 'is_system' => true],
                ['name' => 'EVENTS', 'is_system' => false],
                ['name' => 'School Events', 'is_system' => false],
            ];
            foreach ($types as $t) {
                HolidayType::create($t);
            }
        }

        if (AnnualHoliday::count() === 0) {
            $eventsType = HolidayType::where('name', 'EVENTS')->first() ?? HolidayType::first();
            $activityType = HolidayType::where('name', 'Activity')->first() ?? HolidayType::first();
            $holidayType = HolidayType::where('name', 'Holiday')->first() ?? HolidayType::first();

            AnnualHoliday::insert([
                [
                    'holiday_type_id' => $eventsType->id,
                    'from_date' => "{$year}-{$month}-07",
                    'to_date' => "{$year}-{$month}-11",
                    'description' => 'Science Exhibition 2026',
                    'front_site' => true,
                    'created_by' => 'Aarif Khan (9000)',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'holiday_type_id' => $activityType->id,
                    'from_date' => "{$year}-{$month}-18",
                    'to_date' => "{$year}-{$month}-19",
                    'description' => 'Parent-Teacher Meeting (PTM)',
                    'front_site' => true,
                    'created_by' => 'Aarif Khan (9000)',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'holiday_type_id' => $holidayType->id,
                    'from_date' => "{$year}-{$month}-24",
                    'to_date' => "{$year}-{$month}-28",
                    'description' => 'Winter Break',
                    'front_site' => true,
                    'created_by' => 'Aarif Khan (9000)',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }

        if (Homework::count() === 0) {
            $today = now()->toDateString();
            $nextWeek = now()->addDays(4)->toDateString();
            $lastWeek = now()->subDays(5)->toDateString();

            Homework::insert([
                [
                    'session' => '2026-27',
                    'class_name' => 'Class 1',
                    'section' => 'A',
                    'subject_group' => 'Class 1 Subject',
                    'subject' => 'Mathematics',
                    'homework_date' => $today,
                    'submit_date' => $nextWeek,
                    'evaluation_date' => null,
                    'max_marks' => 20,
                    'description' => 'Complete Exercise 4.2 questions 1 to 10 in your notebook.',
                    'created_by' => 'Aarif Khan (9000)',
                    'evaluations' => json_encode([]),
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'session' => '2026-27',
                    'class_name' => 'Class 1',
                    'section' => 'A',
                    'subject_group' => 'Class 1 Subject',
                    'subject' => 'English',
                    'homework_date' => now()->subDays(8)->toDateString(),
                    'submit_date' => $lastWeek,
                    'evaluation_date' => now()->subDays(3)->toDateString(),
                    'max_marks' => 10,
                    'description' => 'Write a short paragraph on My Favourite Season.',
                    'created_by' => 'Aarif Khan (9000)',
                    'evaluations' => json_encode([]),
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }

        if (DailyAssignment::count() === 0) {
            $student = Student::first();
            DailyAssignment::create([
                'student_id' => $student?->id,
                'student_name' => $student ? trim($student->first_name.' '.$student->last_name) : 'Aarav Sharma',
                'class_name' => $student?->class_name ?? 'Class 1',
                'section' => $student?->section ?? 'A',
                'subject_group' => 'Class 1 Subject',
                'subject' => 'Science',
                'title' => 'Parts of a Plant Diagram',
                'description' => 'Labeled diagram of roots, stem, leaves, and flower.',
                'submission_date' => now()->toDateString(),
                'evaluation_date' => now()->toDateString(),
                'evaluated_by' => 'Aarif Khan (9000)',
            ]);
        }

        if (ContentType::count() === 0) {
            $types = [
                ['name' => 'Study Material', 'description' => 'No Description'],
                ['name' => 'Syllabus', 'description' => 'No Description'],
                ['name' => 'Assignment', 'description' => 'Assignment'],
                ['name' => 'Exam material', 'description' => 'No Description'],
                ['name' => 'Other Downloads', 'description' => 'No Description'],
            ];
            foreach ($types as $t) {
                ContentType::create($t);
            }
        }

        if (UploadContent::count() === 0) {
            $studyType = ContentType::where('name', 'Study Material')->first() ?? ContentType::first();
            $syllabusType = ContentType::where('name', 'Syllabus')->first() ?? ContentType::first();

            $u1 = UploadContent::create([
                'content_type_id' => $studyType->id,
                'file_name' => 'Fees-Structure_2026-27.pdf',
                'file_url' => 'uploads/download-center/sample-fees.pdf',
                'file_size' => 245760,
                'mime_type' => 'application/pdf',
                'uploaded_by' => 'Aarif Khan (9000)',
            ]);
            $u2 = UploadContent::create([
                'content_type_id' => $syllabusType->id,
                'file_name' => 'English_Syllabus_Term1.pdf',
                'file_url' => 'uploads/download-center/sample-syllabus.pdf',
                'file_size' => 184320,
                'mime_type' => 'application/pdf',
                'uploaded_by' => 'Aarif Khan (9000)',
            ]);

            ContentShare::create([
                'title' => 'Fees Structure 2026-27',
                'send_to' => 'Group',
                'target_summary' => 'Students, Guardians',
                'share_date' => now()->toDateString(),
                'valid_upto' => now()->addDays(30)->toDateString(),
                'description' => 'Updated annual fee structure document.',
                'content_ids' => [$u1->id],
                'shared_by' => 'Aarif Khan (9000)',
            ]);
            ContentShare::create([
                'title' => 'English Syllabus',
                'send_to' => 'Class',
                'target_summary' => 'Class 1 (A)',
                'share_date' => now()->toDateString(),
                'valid_upto' => now()->addDays(45)->toDateString(),
                'description' => 'Term 1 English syllabus.',
                'content_ids' => [$u2->id],
                'shared_by' => 'Aarif Khan (9000)',
            ]);
        }

        if (VideoTutorial::count() === 0) {
            VideoTutorial::insert([
                [
                    'class_name' => 'Class 1',
                    'section' => 'A',
                    'title' => 'Parts of a Plant',
                    'video_link' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                    'description' => 'Introduction to roots, stems, leaves, and flowers.',
                    'created_by' => 'Aarif Khan (9000)',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'class_name' => 'Class 1',
                    'section' => 'A',
                    'title' => 'Time and Calendar Basics',
                    'video_link' => 'https://www.youtube.com/watch?v=3JZ_D3ELwOQ',
                    'description' => 'Reading clocks and understanding months of the year.',
                    'created_by' => 'Aarif Khan (9000)',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]);
        }
    }
}
