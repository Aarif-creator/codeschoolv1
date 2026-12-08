<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FinanceApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_finance_bootstrap_heads_and_entries_crud(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertStatus(200);

        $boot = $this->getJson('/api/finance/bootstrap')->assertStatus(200)->json();
        $this->assertCount(6, $boot['incomeHeads']);
        $this->assertCount(5, $boot['expenseHeads']);
        $this->assertCount(6, $boot['incomes']);
        $this->assertCount(6, $boot['expenses']);

        // Head CRUD + in-use guard
        $head = $this->postJson('/api/finance/heads/income', [
            'name' => 'Lab Fee',
            'desc' => 'Science lab',
        ])->assertStatus(201)->json('head');

        $entry = $this->postJson('/api/finance/entries/income', [
            'headId' => $head['id'],
            'name' => 'Grade 9 Lab',
            'invoice' => 'INV-900',
            'date' => '2026-12-08',
            'amount' => 250,
            'desc' => 'Lab deposit',
        ])->assertStatus(201)->json('entry');

        $this->deleteJson("/api/finance/heads/{$head['id']}")->assertStatus(422);

        $this->putJson("/api/finance/entries/{$entry['id']}", [
            'headId' => $head['id'],
            'name' => 'Grade 9 Lab Updated',
            'invoice' => 'INV-900',
            'date' => '2026-12-08',
            'amount' => 300,
        ])->assertStatus(200)->assertJsonPath('entry.amount', 300);

        $this->deleteJson("/api/finance/entries/{$entry['id']}")->assertStatus(200);
        $this->deleteJson("/api/finance/heads/{$head['id']}")->assertStatus(200);
    }
}
