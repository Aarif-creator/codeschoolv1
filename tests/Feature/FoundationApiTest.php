<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class FoundationApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_site_login_pages_and_auth_redirect(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->get('/')->assertRedirect('/site/stafflogin');
        $this->get('/site/stafflogin')->assertStatus(200)->assertSee('Admin Login');
        $this->get('/site/userlogin')->assertStatus(200)->assertSee('User Login');

        $this->post('/site/stafflogin', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertRedirect('/');

        $this->get('/')->assertStatus(200);
    }

    public function test_auth_roles_settings_and_background_upload(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->getJson('/api/roles')->assertStatus(401);
        $this->putJson('/api/settings/general', ['payload' => ['schoolName' => 'X']])->assertStatus(401);

        $this->postJson('/api/auth/login', [
            'email' => 'admin@codeschool.local',
            'password' => 'password',
        ])->assertStatus(200)->assertJsonPath('user.role.name', 'Super Admin');

        $this->getJson('/api/auth/me')->assertStatus(200)->assertJsonPath('user.email', 'admin@codeschool.local');

        $this->putJson('/api/auth/profile', [
            'name' => 'Aarif Admin',
            'email' => 'admin@codeschool.local',
            'profile' => ['designation' => 'Principal', 'phone' => '9876543210'],
        ])->assertStatus(200)
            ->assertJsonPath('user.name', 'Aarif Admin')
            ->assertJsonPath('user.profile.designation', 'Principal');

        $this->putJson('/api/auth/password', [
            'currentPassword' => 'password',
            'newPassword' => 'secret123',
            'newPassword_confirmation' => 'secret123',
        ])->assertStatus(200);

        $created = $this->postJson('/api/roles', ['name' => 'Counselor', 'perms' => ['student_information.view' => true]])
            ->assertStatus(201)
            ->json('role');

        $updated = $this->putJson("/api/roles/{$created['id']}", ['perms' => ['student_information.view' => false]])
            ->assertStatus(200)
            ->json('role');
        $this->assertFalse($updated['perms']['student_information.view']);

        $this->deleteJson("/api/roles/{$created['id']}")->assertStatus(200);
        $this->deleteJson('/api/roles/1')->assertStatus(422);

        $this->putJson('/api/settings/general', ['payload' => ['schoolName' => 'Test Academy']])
            ->assertStatus(200)
            ->assertJsonPath('payload.schoolName', 'Test Academy');

        $this->getJson('/api/settings')
            ->assertStatus(200)
            ->assertJsonPath('settings.general.schoolName', 'Test Academy');

        $img = UploadedFile::fake()->image('bg.png', 400, 300);
        $upload = $this->post('/api/settings/upload', [
            'group' => 'loginBgs',
            'key' => 'adminBg',
            'file' => $img,
        ])->assertStatus(200)->json();

        $this->assertStringContainsString('/uploads/settings/adminBg.png', $upload['url']);

        // Clean up uploaded test file
        $path = public_path('uploads/settings/adminBg.png');
        if (file_exists($path)) {
            unlink($path);
        }
    }
}
