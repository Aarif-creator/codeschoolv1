<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class EmailSmsSettingTest extends TestCase
{
    use RefreshDatabase;

    public function test_email_and_sms_settings_are_private_when_guest_and_dispatch_when_configured(): void
    {
        $role = Role::firstOrCreate(['name' => 'Super Admin'], ['type' => 'System', 'locked' => true, 'perms' => []]);
        $user = User::factory()->create(['role_id' => $role->id]);

        $this->actingAs($user)->putJson('/api/settings/emailSetting', [
            'payload' => ['email_type' => 'smtp', 'smtp_server' => 'smtp.example.com', 'smtp_port' => '587', 'smtp_password' => 'secret'],
        ])->assertOk();

        $this->actingAs($user)->putJson('/api/settings/smsSetting', [
            'payload' => ['gateways' => ['twilio' => ['account_sid' => 'AC123', 'auth_token' => 'tok', 'phone' => '+15550001', 'status' => 'Enabled']]],
        ])->assertOk();

        $authed = $this->actingAs($user)->getJson('/api/settings')->assertOk()->json('settings');
        $this->assertArrayHasKey('emailSetting', $authed);
        $this->assertArrayHasKey('smsSetting', $authed);

        auth()->logout();
        $guest = $this->getJson('/api/settings')->assertOk()->json('settings');
        $this->assertArrayNotHasKey('emailSetting', $guest);
        $this->assertArrayNotHasKey('smsSetting', $guest);

        Http::fake(['api.twilio.com/*' => Http::response(['sid' => 'SM123'], 201)]);
        $res = $this->actingAs($user)->postJson('/api/communicate/send', [
            'title' => 'Test SMS',
            'message' => 'Hello',
            'channel' => 'sms',
            'send_mode' => 'now',
            'target_type' => 'individual',
            'recipients' => ['+15551234567'],
        ])->assertCreated();

        $this->assertSame('Sent', $res->json('log.status'));
        Http::assertSentCount(1);
    }
}
