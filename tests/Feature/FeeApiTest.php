<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FeeApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_fees_bootstrap_collect_offline_catalog_and_state(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertStatus(200);

        $boot = $this->getJson('/api/fees/bootstrap')->assertStatus(200)->json();
        $this->assertCount(4, $boot['feeGroups']);
        $this->assertCount(6, $boot['feeTypes']);
        $this->assertCount(6, $boot['offlinePayments']);

        $this->putJson('/api/fees/ledgers/1', [
            'items' => [
                [
                    'id' => 'f1',
                    'name' => 'April Month Fees',
                    'dueDate' => '2026-04-11',
                    'amount' => 350,
                    'discount' => 0,
                    'fine' => 0,
                    'paid' => 350,
                    'paymentId' => '5820/1',
                    'mode' => 'Cash',
                    'paidDate' => '2026-12-08',
                ],
            ],
        ])->assertStatus(200)->assertJsonPath('ledger.0.paid', 350);

        $offlineId = $boot['offlinePayments'][0]['id'];
        $this->putJson("/api/fees/offline/{$offlineId}", [
            'status' => 'Approved',
            'comment' => 'Verified',
            'paymentId' => '5821/1',
        ])->assertStatus(200)->assertJsonPath('offlinePayment.status', 'Approved');

        $grp = $this->postJson('/api/fees/catalog/groups', ['name' => 'Hostel Fees', 'desc' => 'Monthly'])
            ->assertStatus(201)->json('item');
        $this->putJson("/api/fees/catalog/groups/{$grp['id']}", ['name' => 'Hostel', 'desc' => 'Updated'])
            ->assertStatus(200)->assertJsonPath('item.name', 'Hostel');
        $this->deleteJson("/api/fees/catalog/groups/{$grp['id']}")->assertStatus(200);

        $this->putJson('/api/fees/state/reminders', [
            'payload' => [['id' => 1, 'active' => true, 'type' => 'Before', 'days' => 3]],
        ])->assertStatus(200)->assertJsonPath('payload.0.active', true);
    }
}
