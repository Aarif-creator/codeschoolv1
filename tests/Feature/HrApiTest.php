<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HrApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_hr_staff_attendance_payroll_leave_and_rating(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertStatus(200);

        $boot = $this->getJson('/api/hr/bootstrap')->assertStatus(200)->json();
        $this->assertCount(10, $boot['lookups']['department']);
        $this->assertCount(11, $boot['staff']);

        $staff = $this->postJson('/api/hr/staff', [
            'staff_id' => '9999',
            'role' => 'Teacher',
            'first_name' => 'Priya',
            'last_name' => 'Nair',
            'email' => 'priya.nair@codeschool.local',
            'gender' => 'Female',
            'dob' => '1992-03-10',
            'basic_salary' => 3000,
        ])->assertStatus(201)->json('item');

        $this->postJson('/api/hr/attendance', [
            'date' => '2026-12-08',
            'records' => [['hr_staff_id' => $staff['id'], 'status' => 'Present']],
        ])->assertStatus(200);

        $pay = $this->postJson('/api/hr/payroll/generate', [
            'hr_staff_id' => $staff['id'],
            'month' => 'December',
            'year' => '2026',
            'basic' => 3000,
            'total_allowance' => 200,
            'total_deduction' => 50,
            'tax' => 150,
        ])->assertStatus(200)->assertJsonPath('payroll.net_salary', 3000)->json('payroll');

        $this->postJson("/api/hr/payroll/{$pay['id']}/pay", [
            'payment_mode' => 'Bank Transfer',
            'payment_date' => '2026-12-08',
        ])->assertStatus(200)->assertJsonPath('payroll.status', 'Paid');

        $leave = $this->postJson('/api/hr/leaves', [
            'hr_staff_id' => $staff['id'],
            'leave_type' => 'Casual Leave',
            'apply_date' => '2026-12-08',
            'from_date' => '2026-12-10',
            'to_date' => '2026-12-10',
            'half_day' => 'First Half',
            'status' => 'Pending',
        ])->assertStatus(201)->assertJsonPath('leave.days', 0.5)->json('leave');

        $this->deleteJson("/api/hr/leaves/{$leave['id']}")->assertStatus(200);

        $rating = collect($boot['ratings'])->firstWhere('status', 'Pending');
        $this->putJson("/api/hr/ratings/{$rating['id']}", ['status' => 'Rejected'])
            ->assertStatus(200)
            ->assertJsonPath('status', 'Rejected');
    }
}
