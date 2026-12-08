<?php

namespace Database\Seeders;

use App\Models\HrLookup;
use App\Models\HrPayroll;
use App\Models\HrStaff;
use App\Models\HrStaffLeave;
use App\Models\HrTeacherRating;
use Illuminate\Database\Seeder;

class HrSeeder extends Seeder
{
    public function run(): void
    {
        if (HrLookup::count() === 0) {
            $lookups = [
                'department' => ['Academic', 'Library', 'Sports', 'Science', 'Commerce', 'Arts', 'Exam', 'Admin', 'Finance', 'Maths'],
                'designation' => ['Faculty', 'Accountant', 'Admin', 'Receptionist', 'Principal', 'Director', 'Librarian', 'Technical Head', 'Vice Principal'],
                'leave_type' => ['Medical Leave', 'Casual Leave', 'Maternity Leave', 'Sick Leave', 'Mandatory Leave'],
            ];
            foreach ($lookups as $type => $names) {
                foreach ($names as $name) {
                    HrLookup::create(['type' => $type, 'name' => $name]);
                }
            }
        }

        if (HrStaff::count() === 0) {
            $staff = [
                ['staff_id' => '9000', 'role' => 'Super Admin', 'designation' => 'Technical Head', 'department' => 'Admin', 'first_name' => 'Joe', 'last_name' => 'Black', 'email' => 'joe.black@codeschool.local', 'gender' => 'Male', 'phone' => '6545645645', 'work_location' => 'Ground Floor, Admin', 'basic_salary' => 4500, 'status' => 'active'],
                ['staff_id' => '9002', 'role' => 'Teacher', 'designation' => 'Faculty', 'department' => 'Academic', 'first_name' => 'Shivam', 'last_name' => 'Verma', 'email' => 'shivam.verma@codeschool.local', 'gender' => 'Male', 'phone' => '9552654564', 'work_location' => '1st Floor, Academic', 'basic_salary' => 3200, 'status' => 'active'],
                ['staff_id' => '9006', 'role' => 'Librarian', 'designation' => 'Librarian', 'department' => 'Library', 'first_name' => 'Brandon', 'last_name' => 'Heart', 'email' => 'brandon.heart@codeschool.local', 'gender' => 'Male', 'phone' => '34564654', 'work_location' => '2nd Floor, Library', 'basic_salary' => 2600, 'status' => 'active'],
                ['staff_id' => '9003', 'role' => 'Admin', 'designation' => 'Principal', 'department' => 'Admin', 'first_name' => 'William', 'last_name' => 'Abbot', 'email' => 'william.abbot@codeschool.local', 'gender' => 'Male', 'phone' => '56465465', 'work_location' => 'Ground Floor, Admin', 'basic_salary' => 5200, 'status' => 'active'],
                ['staff_id' => '90006', 'role' => 'Teacher', 'designation' => 'Faculty', 'department' => 'Academic', 'first_name' => 'Jason', 'last_name' => 'Sharlton', 'email' => 'jason.sharlton@codeschool.local', 'gender' => 'Male', 'phone' => '45546654564', 'work_location' => 'Ground Floor, Academic', 'basic_salary' => 3100, 'status' => 'active'],
                ['staff_id' => '9004', 'role' => 'Accountant', 'designation' => 'Accountant', 'department' => 'Finance', 'first_name' => 'James', 'last_name' => 'Deckar', 'email' => 'james.deckar@codeschool.local', 'gender' => 'Male', 'phone' => '72786546463', 'work_location' => 'Ground Floor, Finance', 'basic_salary' => 2900, 'status' => 'active'],
                ['staff_id' => '9005', 'role' => 'Receptionist', 'designation' => 'Receptionist', 'department' => 'Admin', 'first_name' => 'Maria', 'last_name' => 'Ford', 'email' => 'maria.ford@codeschool.local', 'gender' => 'Female', 'phone' => '8521479630', 'work_location' => 'Ground Floor, Academic', 'basic_salary' => 2400, 'status' => 'active'],
                ['staff_id' => '1002', 'role' => 'Teacher', 'designation' => 'Faculty', 'department' => 'Academic', 'first_name' => 'Nishant', 'last_name' => 'Khare', 'email' => 'nishant.khare@codeschool.local', 'gender' => 'Male', 'phone' => '9665757657', 'work_location' => '1st Floor, Academic', 'basic_salary' => 3000, 'status' => 'active'],
                ['staff_id' => '654', 'role' => 'Teacher', 'designation' => 'Faculty', 'department' => 'Academic', 'first_name' => 'Aman', 'last_name' => 'Verma', 'email' => 'aman.verma@codeschool.local', 'gender' => 'Male', 'phone' => '9812345678', 'work_location' => '1st Floor, Academic', 'basic_salary' => 2950, 'status' => 'active'],
                ['staff_id' => '54545454', 'role' => 'Teacher', 'designation' => 'Faculty', 'department' => 'Maths', 'first_name' => 'Albert', 'last_name' => 'Thomas', 'email' => 'albert.thomas@codeschool.local', 'gender' => 'Male', 'phone' => '9522369875', 'work_location' => 'Mumbai, Maths', 'basic_salary' => 2800, 'status' => 'disabled'],
                ['staff_id' => '6332', 'role' => 'Teacher', 'designation' => 'Faculty', 'department' => 'Academic', 'first_name' => 'Jonathan', 'last_name' => 'Wood', 'email' => 'jonathan.wood@codeschool.local', 'gender' => 'Male', 'phone' => '9811112233', 'work_location' => 'Academic', 'basic_salary' => 2700, 'status' => 'disabled'],
            ];
            foreach ($staff as $row) {
                HrStaff::create($row + ['dob' => '1988-05-15', 'date_of_joining' => '2022-04-01', 'extra' => []]);
            }
        }

        $joe = HrStaff::where('staff_id', '9000')->first();
        $william = HrStaff::where('staff_id', '9003')->first();
        $shivam = HrStaff::where('staff_id', '9002')->first();
        $jason = HrStaff::where('staff_id', '90006')->first();

        if ($william && HrPayroll::count() === 0) {
            HrPayroll::create([
                'hr_staff_id' => $william->id,
                'month' => 'November',
                'year' => '2026',
                'basic' => 5200,
                'total_allowance' => 500,
                'total_deduction' => 200,
                'tax' => 300,
                'net_salary' => 5200,
                'status' => 'Paid',
                'payment_mode' => 'Bank Transfer',
                'payment_date' => '2026-12-01',
                'note' => 'November salary',
            ]);
        }

        if ($joe && $shivam && HrStaffLeave::count() === 0) {
            HrStaffLeave::create([
                'hr_staff_id' => $joe->id,
                'leave_type' => 'Medical Leave',
                'apply_date' => '2026-12-25',
                'from_date' => '2026-12-28',
                'to_date' => '2026-12-30',
                'half_day' => '',
                'days' => 3.00,
                'reason' => 'Routine checkup',
                'status' => 'Pending',
            ]);
            HrStaffLeave::create([
                'hr_staff_id' => $shivam->id,
                'leave_type' => 'Casual Leave',
                'apply_date' => '2026-12-01',
                'from_date' => '2026-12-07',
                'to_date' => '2026-12-08',
                'half_day' => '',
                'days' => 2.00,
                'reason' => 'Personal work',
                'status' => 'Approved',
            ]);
        }

        if ($shivam && $jason && HrTeacherRating::count() === 0) {
            HrTeacherRating::create([
                'hr_staff_id' => $shivam->id,
                'rating' => 5,
                'comment' => 'Motivates students to progress',
                'student_name' => 'Saurabh Shah (908875)',
                'status' => 'Approved',
            ]);
            HrTeacherRating::create([
                'hr_staff_id' => $shivam->id,
                'rating' => 3,
                'comment' => 'good',
                'student_name' => 'Glen Stark (18005)',
                'status' => 'Pending',
            ]);
            HrTeacherRating::create([
                'hr_staff_id' => $jason->id,
                'rating' => 5,
                'comment' => 'Solidifies a positive relationship or connection with your students',
                'student_name' => 'Saurabh Shah (908875)',
                'status' => 'Approved',
            ]);
            HrTeacherRating::create([
                'hr_staff_id' => $jason->id,
                'rating' => 3,
                'comment' => 'good',
                'student_name' => 'RKS Kumar (RKS001)',
                'status' => 'Pending',
            ]);
        }
    }
}
