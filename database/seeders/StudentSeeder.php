<?php

namespace Database\Seeders;

use App\Models\DisableReason;
use App\Models\OnlineAdmission;
use App\Models\Student;
use App\Models\StudentCategory;
use App\Models\StudentHouse;
use Illuminate\Database\Seeder;

class StudentSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['General', 'OBC', 'Special', 'Physically Challenged', 'ST', 'SC'] as $cat) {
            StudentCategory::updateOrCreate(['name' => $cat]);
        }

        $houses = [
            ['name' => 'Blue', 'desc' => 'Sapphire House — Sports & Athletics'],
            ['name' => 'Red', 'desc' => 'Ruby House — Science & Debate'],
            ['name' => 'Green', 'desc' => 'Emerald House — Eco & Arts'],
            ['name' => 'Yellow', 'desc' => 'Topaz House — Music & Literature'],
        ];
        foreach ($houses as $h) {
            StudentHouse::updateOrCreate(['name' => $h['name']], $h);
        }

        foreach (['Fees Not Paid', 'Regular Absent', 'Transferred', 'Parent Request'] as $r) {
            DisableReason::updateOrCreate(['name' => $r]);
        }

        $rows = [
            ['AD180011', '001', 'Class 1', 'A', 'Edward', 'Thomas', 'Male', '2018-04-08', 'OBC', '9826257327', 'Olivier Thomas', 'Blue', 'Active', ''],
            ['AD180012', '002', 'Class 1', 'A', 'Sneha', 'Patel', 'Female', '2018-07-15', 'General', '9876200001', 'Ramesh Patel', 'Red', 'Active', ''],
            ['AD180013', '003', 'Class 1', 'A', 'Hariom', 'Yadav', 'Male', '2018-04-12', 'OBC', '7662774343', 'Mahesh Yadav', 'Green', 'Active', ''],
            ['AD180014', '004', 'Class 1', 'B', 'Nisha', 'Sharma', 'Female', '2018-09-19', 'General', '7875566756', 'Nishant Sharma', 'Yellow', 'Active', ''],
            ['AD180015', '010', 'Class 2', 'B', 'Seth', 'Hallam', 'Male', '2017-11-10', 'General', '7896784560', 'Arthur Hallam', 'Green', 'Active', ''],
            ['AD180016', '011', 'Class 2', 'A', 'Floyd', 'Miles', 'Female', '2017-05-05', 'Special', '2095550104', 'Robert Miles', 'Blue', 'Active', ''],
            ['AD180017', '012', 'Class 3', 'A', 'Aarav', 'Verma', 'Male', '2016-03-21', 'Special', '9811223344', 'Suresh Verma', 'Yellow', 'Active', ''],
            ['AD180018', '015', 'Class 3', 'C', 'Jane', 'Cooper', 'Female', '2016-03-17', 'SC', '2046584421', 'Daniel Cooper', 'Red', 'Active', ''],
            ['AD180019', '019', 'Class 4', 'B', 'Ananta', 'Patel', 'Male', '2015-04-15', 'OBC', '7677657356', 'Abhi Patel', 'Blue', 'Active', ''],
            ['AD180020', '021', 'Class 5', 'A', 'Arun', 'Thomas', 'Male', '2014-03-11', 'General', '8233366611', 'Olivier Thomas', 'Blue', 'Active', ''],
            ['AD180022', '004', 'Class 4', 'A', 'Kathryn', 'Murphy', 'Female', '2015-05-05', 'General', '2095550104', 'David Murphy', 'Blue', 'Disabled', 'Fees Not Paid'],
            ['AD180025', '007', 'Class 2', 'A', 'Cody', 'Fisher', 'Male', '2017-02-12', 'OBC', '2074459821', 'Mark Fisher', 'Red', 'Disabled', 'Regular Absent'],
            ['AD180028', '009', 'Class 3', 'B', 'Reshma', 'Khan', 'Female', '2016-11-26', 'General', '7764478448', 'Ashok Khan', 'Green', 'Disabled', 'Transferred'],
        ];

        foreach ($rows as $idx => $s) {
            $n = $idx + 1;
            Student::updateOrCreate(['admission_no' => $s[0]], [
                'roll_no' => $s[1],
                'class_name' => $s[2],
                'section' => $s[3],
                'first_name' => $s[4],
                'last_name' => $s[5],
                'gender' => $s[6],
                'dob' => $s[7],
                'category' => $s[8],
                'religion' => 'General',
                'caste' => $s[5],
                'mobile' => $s[9],
                'email' => strtolower($s[4].'.'.$s[5].'@school.edu'),
                'admission_date' => '2025-04-01',
                'blood_group' => ['O+', 'A+', 'B+', 'AB+'][$n % 4],
                'house' => $s[11],
                'height' => "4'4\"",
                'weight' => '30 kg',
                'medical_history' => $n % 3 === 0 ? 'Mild seasonal allergy' : 'None',
                'rte' => $n % 4 === 0 ? 'Yes' : 'No',
                'behaviour_score' => 25 + ($n * 3) % 20,
                'father_name' => $s[10],
                'father_phone' => $s[9],
                'father_occupation' => ['Engineer', 'Business', 'Lawyer', 'Teacher', 'Doctor'][$n % 5],
                'mother_name' => 'Mrs. '.$s[5],
                'mother_phone' => $s[9],
                'mother_occupation' => 'Homemaker',
                'guardian_type' => 'Father',
                'guardian_name' => $s[10],
                'guardian_relation' => 'Father',
                'guardian_phone' => $s[9],
                'guardian_email' => strtolower($s[5].'.family@example.com'),
                'current_address' => (10 + $n * 4).' Main Street, North Wing',
                'permanent_address' => (10 + $n * 4).' Main Street, North Wing',
                'status' => $s[12],
                'disable_reason' => $s[13],
                'extra_classes' => [],
                'fee_groups' => ['fg1', 'fg2'],
                'fee_discounts' => $n % 2 === 0 ? ['fd1'] : [],
                'timeline' => [
                    ['date' => '04 Dec 2026', 'title' => 'Term 1 Report Card Issued', 'note' => 'Scored 88.4% overall with A+ in Mathematics.'],
                    ['date' => '01 Apr 2025', 'title' => 'Student Admitted', 'note' => "Enrolled in {$s[2]} ({$s[3]}) for Session 2025-26."],
                ],
            ]);
        }

        $online = [
            ['OA-2026-041', 'Rohan', 'Mehta', 'Class 1', 'A', 'Vikram Mehta', '2019-06-14', 'Male', 'General', '9810445566', 'Submitted', 'Paid', false, '06 Dec 2026'],
            ['OA-2026-042', 'Maya', 'Nair', 'Class 2', 'A', 'Suresh Nair', '2018-02-22', 'Female', 'OBC', '9820112233', 'Submitted', 'Paid', false, '06 Dec 2026'],
            ['OA-2026-043', 'Kabir', 'Joshi', 'Class 1', 'B', 'Anil Joshi', '2019-11-03', 'Male', 'General', '9830778899', 'Submitted', 'Unpaid', false, '05 Dec 2026'],
            ['OA-2026-044', 'Zoya', 'Ali', 'Class 3', 'A', 'Imran Ali', '2017-08-19', 'Female', 'General', '9840556677', 'Pending', 'Unpaid', false, '04 Dec 2026'],
            ['OA-2026-045', 'Dev', 'Kapoor', 'Class 4', 'B', 'Rajesh Kapoor', '2016-01-30', 'Male', 'Special', '9850998877', 'Submitted', 'Paid', true, '02 Dec 2026'],
            ['OA-2026-046', 'Tara', 'Sen', 'Class 5', 'A', 'Amit Sen', '2015-09-12', 'Female', 'General', '9860334455', 'Submitted', 'Paid', false, '01 Dec 2026'],
        ];
        foreach ($online as $o) {
            OnlineAdmission::updateOrCreate(['ref_no' => $o[0]], [
                'first_name' => $o[1],
                'last_name' => $o[2],
                'class_name' => $o[3],
                'section' => $o[4],
                'father_name' => $o[5],
                'dob' => $o[6],
                'gender' => $o[7],
                'category' => $o[8],
                'mobile' => $o[9],
                'form_status' => $o[10],
                'payment_status' => $o[11],
                'enrolled' => $o[12],
                'created_label' => $o[13],
            ]);
        }
    }
}
