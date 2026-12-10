<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['name' => 'Super Admin', 'type' => 'System', 'locked' => true, 'perms' => []],
            ['name' => 'Admin', 'type' => 'System', 'locked' => false, 'perms' => []],
            ['name' => 'Teacher', 'type' => 'System', 'locked' => false, 'perms' => []],
            ['name' => 'Accountant', 'type' => 'System', 'locked' => false, 'perms' => []],
            ['name' => 'Librarian', 'type' => 'System', 'locked' => false, 'perms' => []],
            ['name' => 'Receptionist', 'type' => 'System', 'locked' => false, 'perms' => []],
        ];

        foreach ($roles as $r) {
            Role::updateOrCreate(['name' => $r['name']], $r);
        }

        $superAdminRole = Role::where('name', 'Super Admin')->first();

        User::updateOrCreate(
            ['email' => 'admin@codeschool.local'],
            [
                'name' => 'Aarif Khan',
                'password' => 'password',
                'role_id' => $superAdminRole?->id,
                'status' => 'active',
            ]
        );

        $defaultSettings = [
            'general' => [
                'schoolName' => 'Mount Carmel School',
                'schoolCode' => 'ACT-487438',
                'address' => '25 Kings Street, CA',
                'phone' => '89562423934',
                'email' => 'mountcarmelmailtest@gmail.com',
                'session' => '2026-27',
                'sessionStartMonth' => 'April',
                'dateFormat' => 'mm/dd/yyyy',
                'timezone' => '(GMT+05:30) Asia, Kolkata',
                'startDayOfWeek' => 'Monday',
                'currencyFormat' => '1,23,45,678.00',
                'baseUrl' => 'https://demo.codeschool.local/',
                'uploadPath' => '/var/www/codeschool/uploads',
            ],
            'theme' => [
                'mode' => 'light',
                'skin' => 'shadow',
                'sideMenu' => 'expanded',
                'primaryColor' => '#7c3aed',
                'boxContent' => 'wide',
            ],
        ];

        foreach ($defaultSettings as $group => $payload) {
            Setting::updateOrCreate(['group' => $group], ['payload' => $payload]);
        }

        $this->call([
            StudentSeeder::class,
            FeeSeeder::class,
            FrontOfficeSeeder::class,
            FinanceSeeder::class,
            AttendanceSeeder::class,
            AcademicsSeeder::class,
            HrSeeder::class,
            ExaminationSeeder::class,
            CalendarHomeworkDownloadSeeder::class,
            LibraryInventoryHostelSeeder::class,
        ]);
    }
}
