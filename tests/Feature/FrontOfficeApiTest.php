<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class FrontOfficeApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_front_office_full_crud_and_follow_up(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertStatus(200);

        $boot = $this->getJson('/api/front-office/bootstrap')->assertStatus(200)->json();
        $this->assertCount(7, $boot['lookups']['purpose']);
        $this->assertCount(5, $boot['enquiries']);

        // Lookup CRUD
        $lookup = $this->postJson('/api/front-office/lookups/purpose', [
            'name' => 'Campus Tour',
            'description' => 'New parent tour',
        ])->assertStatus(201)->json('item');
        $this->putJson("/api/front-office/lookups/{$lookup['id']}", [
            'name' => 'Guided Tour',
            'description' => 'Updated',
        ])->assertStatus(200)->assertJsonPath('item.name', 'Guided Tour');
        $this->deleteJson("/api/front-office/lookups/{$lookup['id']}")->assertStatus(200);

        // Admission Enquiry + Follow Up
        $enq = $this->postJson('/api/front-office/enquiries', [
            'name' => 'Rohan',
            'phone' => '9988776655',
            'enquiry_date' => '2026-12-08',
            'source' => 'Advertisement',
            'cls' => 'Class 1',
            'status' => 'Active',
        ])->assertStatus(201)->json('item');

        $this->postJson("/api/front-office/enquiries/{$enq['id']}/follow-up", [
            'date' => '2026-12-09',
            'next_date' => '2026-12-15',
            'response' => 'Scheduled campus visit',
            'status' => 'Won',
        ])->assertStatus(200)
            ->assertJsonPath('item.status', 'Won')
            ->assertJsonPath('item.last_follow_up_date', '2026-12-09');

        // Visitor + Upload
        $file = UploadedFile::fake()->create('id.pdf', 50, 'application/pdf');
        $up = $this->post('/api/front-office/upload', ['file' => $file])->assertStatus(200)->json();
        $this->assertStringStartsWith('/uploads/front-office/', $up['url']);

        $visitor = $this->postJson('/api/front-office/visitors', [
            'purpose' => 'Marketing',
            'meeting_with' => 'Principal',
            'visitor_name' => 'Karan',
            'date' => '2026-12-08',
            'doc_url' => $up['url'],
            'doc_name' => $up['name'],
        ])->assertStatus(201)->json('item');
        $this->deleteJson("/api/front-office/visitors/{$visitor['id']}")->assertStatus(200);

        // Phone Call Log
        $call = $this->postJson('/api/front-office/calls', [
            'name' => 'Vendor',
            'phone' => '9876543210',
            'date' => '2026-12-08',
            'call_type' => 'Incoming',
        ])->assertStatus(201)->json('item');
        $this->deleteJson("/api/front-office/calls/{$call['id']}")->assertStatus(200);

        // Postal Dispatch & Receive
        $disp = $this->postJson('/api/front-office/postal/dispatch', [
            'to_title' => 'Board Office',
            'date' => '2026-12-08',
        ])->assertStatus(201)->json('item');
        $this->deleteJson("/api/front-office/postal/{$disp['id']}")->assertStatus(200);

        $recv = $this->postJson('/api/front-office/postal/receive', [
            'from_title' => 'Courier Hub',
            'date' => '2026-12-08',
        ])->assertStatus(201)->json('item');
        $this->deleteJson("/api/front-office/postal/{$recv['id']}")->assertStatus(200);

        // Complaint
        $cmp = $this->postJson('/api/front-office/complaints', [
            'complaint_type' => 'Fees',
            'complain_by' => 'Parent A',
            'date' => '2026-12-08',
        ])->assertStatus(201)->json('item');
        $this->deleteJson("/api/front-office/complaints/{$cmp['id']}")->assertStatus(200);
    }
}
