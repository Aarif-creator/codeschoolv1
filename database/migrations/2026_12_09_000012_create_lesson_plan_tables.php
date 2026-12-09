<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lessons', function (Blueprint $table) {
            $table->id();
            $table->string('session', 30)->default('2026-27')->index();
            $table->string('class_name', 60)->index();
            $table->string('section', 40)->index();
            $table->string('subject_group', 120);
            $table->string('subject', 120);
            $table->string('name', 200);
            $table->timestamps();
        });

        Schema::create('lesson_topics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained('lessons')->cascadeOnDelete();
            $table->string('name', 200);
            $table->boolean('status')->default(false);
            $table->string('complete_date', 20)->nullable();
            $table->timestamps();
        });

        Schema::create('lesson_syllabi', function (Blueprint $table) {
            $table->id();
            $table->string('session', 30)->default('2026-27')->index();
            $table->unsignedBigInteger('timetable_id')->nullable()->index();
            $table->string('teacher', 120)->index();
            $table->string('class_name', 60);
            $table->string('section', 40);
            $table->string('subject', 120);
            $table->string('date', 20)->index();
            $table->string('time_from', 20)->nullable();
            $table->string('time_to', 20)->nullable();
            $table->foreignId('lesson_id')->constrained('lessons')->cascadeOnDelete();
            $table->foreignId('topic_id')->constrained('lesson_topics')->cascadeOnDelete();
            $table->string('sub_topic', 200)->nullable();
            $table->string('teaching_method', 255)->nullable();
            $table->text('general_objectives')->nullable();
            $table->text('previous_knowledge')->nullable();
            $table->text('comprehensive_questions')->nullable();
            $table->longText('presentation')->nullable();
            $table->string('lecture_youtube_url', 500)->nullable();
            $table->string('lecture_video_url', 500)->nullable();
            $table->string('lecture_video_name', 255)->nullable();
            $table->string('attachment_url', 500)->nullable();
            $table->string('attachment_name', 255)->nullable();
            $table->json('comments')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lesson_syllabi');
        Schema::dropIfExists('lesson_topics');
        Schema::dropIfExists('lessons');
    }
};
