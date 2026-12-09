<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('calendar_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title', 180);
            $table->text('description')->nullable();
            $table->dateTime('start_at');
            $table->dateTime('end_at');
            $table->string('color', 30)->default('#0ea5e9');
            $table->string('event_type', 30)->default('private');
            $table->timestamps();
        });

        Schema::create('todo_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title', 220);
            $table->date('due_date');
            $table->boolean('is_completed')->default(false);
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('holiday_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->boolean('is_system')->default(false);
            $table->timestamps();
        });

        Schema::create('annual_holidays', function (Blueprint $table) {
            $table->id();
            $table->foreignId('holiday_type_id')->constrained('holiday_types')->cascadeOnDelete();
            $table->date('from_date');
            $table->date('to_date');
            $table->text('description');
            $table->boolean('front_site')->default(false);
            $table->string('created_by', 120)->nullable();
            $table->timestamps();
        });

        Schema::create('homeworks', function (Blueprint $table) {
            $table->id();
            $table->string('session', 30)->default('2026-27');
            $table->string('class_name', 80);
            $table->string('section', 40);
            $table->string('subject_group', 120);
            $table->string('subject', 120);
            $table->date('homework_date');
            $table->date('submit_date');
            $table->date('evaluation_date')->nullable();
            $table->decimal('max_marks', 8, 2)->nullable();
            $table->text('description');
            $table->string('attachment_url')->nullable();
            $table->string('attachment_name')->nullable();
            $table->string('created_by', 120)->nullable();
            $table->json('evaluations')->nullable();
            $table->timestamps();
        });

        Schema::create('daily_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->string('student_name', 140)->nullable();
            $table->string('class_name', 80);
            $table->string('section', 40);
            $table->string('subject_group', 120)->nullable();
            $table->string('subject', 120);
            $table->string('title', 180);
            $table->text('description')->nullable();
            $table->date('submission_date');
            $table->date('evaluation_date')->nullable();
            $table->string('evaluated_by', 120)->nullable();
            $table->string('attachment_url')->nullable();
            $table->string('attachment_name')->nullable();
            $table->timestamps();
        });

        Schema::create('content_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('upload_contents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('content_type_id')->constrained('content_types')->cascadeOnDelete();
            $table->string('file_name', 200);
            $table->string('file_url');
            $table->unsignedBigInteger('file_size')->default(0);
            $table->string('mime_type', 120)->nullable();
            $table->string('youtube_url')->nullable();
            $table->string('uploaded_by', 120)->nullable();
            $table->timestamps();
        });

        Schema::create('content_shares', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->string('send_to', 60)->default('Group');
            $table->string('target_summary', 200)->nullable();
            $table->date('share_date');
            $table->date('valid_upto')->nullable();
            $table->text('description')->nullable();
            $table->json('content_ids')->nullable();
            $table->string('shared_by', 120)->nullable();
            $table->timestamps();
        });

        Schema::create('video_tutorials', function (Blueprint $table) {
            $table->id();
            $table->string('class_name', 80);
            $table->string('section', 40);
            $table->string('title', 200);
            $table->string('video_link');
            $table->text('description')->nullable();
            $table->string('created_by', 120)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('video_tutorials');
        Schema::dropIfExists('content_shares');
        Schema::dropIfExists('upload_contents');
        Schema::dropIfExists('content_types');
        Schema::dropIfExists('daily_assignments');
        Schema::dropIfExists('homeworks');
        Schema::dropIfExists('annual_holidays');
        Schema::dropIfExists('holiday_types');
        Schema::dropIfExists('todo_items');
        Schema::dropIfExists('calendar_events');
    }
};
