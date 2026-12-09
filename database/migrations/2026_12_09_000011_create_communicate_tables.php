<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notices', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('notice_date', 20);
            $table->string('publish_on', 20);
            $table->text('message');
            $table->json('message_to')->nullable();
            $table->boolean('send_email')->default(false);
            $table->boolean('send_sms')->default(false);
            $table->string('attachment_url')->nullable();
            $table->string('attachment_name')->nullable();
            $table->string('created_by')->nullable();
            $table->timestamps();
        });

        Schema::create('communicate_templates', function (Blueprint $table) {
            $table->id();
            $table->string('channel', 20)->index(); // email | sms
            $table->string('title');
            $table->text('message');
            $table->string('attachment_url')->nullable();
            $table->string('attachment_name')->nullable();
            $table->timestamps();
        });

        Schema::create('communicate_logs', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('message');
            $table->string('channel', 20)->default('email')->index(); // email | sms | mobile_app | whatsapp
            $table->string('send_mode', 20)->default('now'); // now | schedule
            $table->string('target_type', 20)->default('group'); // group | individual | class | birthday | credentials
            $table->json('recipients')->nullable();
            $table->string('sms_template_id', 100)->nullable();
            $table->string('attachment_url')->nullable();
            $table->string('attachment_name')->nullable();
            $table->string('sent_at', 30)->nullable();
            $table->string('schedule_date', 30)->nullable();
            $table->string('status', 20)->default('Sent')->index(); // Sent | Scheduled
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('communicate_logs');
        Schema::dropIfExists('communicate_templates');
        Schema::dropIfExists('notices');
    }
};
