<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exam_groups', function (Blueprint $table) {
            $table->id();
            $table->string('name', 160);
            $table->string('exam_type', 80)->default('General Purpose (Pass/Fail)');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('exams', function (Blueprint $table) {
            $table->id();
            $table->foreignId('exam_group_id')->constrained('exam_groups')->cascadeOnDelete();
            $table->string('name', 160);
            $table->string('session', 30)->default('2026-27');
            $table->boolean('is_publish')->default(true);
            $table->boolean('is_publish_result')->default(false);
            $table->boolean('use_exam_roll_no')->default(true);
            $table->unsignedBigInteger('marksheet_template_id')->nullable();
            $table->decimal('passing_percentage', 5, 2)->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('exam_connections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('exam_group_id')->constrained('exam_groups')->cascadeOnDelete();
            $table->foreignId('exam_id')->constrained('exams')->cascadeOnDelete();
            $table->decimal('weightage', 6, 2)->default(0);
            $table->timestamps();

            $table->unique(['exam_group_id', 'exam_id']);
        });

        Schema::create('exam_subjects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('exam_id')->constrained('exams')->cascadeOnDelete();
            $table->string('subject_name', 120);
            $table->string('subject_code', 40)->nullable();
            $table->date('date_from')->nullable();
            $table->string('time_from', 20)->nullable();
            $table->unsignedInteger('duration')->default(120);
            $table->string('room_no', 40)->nullable();
            $table->decimal('max_marks', 6, 2)->default(100);
            $table->decimal('min_marks', 6, 2)->default(33);
            $table->decimal('credit_hours', 5, 2)->nullable();
            $table->timestamps();
        });

        Schema::create('exam_students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('exam_id')->constrained('exams')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('exam_roll_no', 40)->nullable();
            $table->unsignedInteger('rank')->nullable();
            $table->text('teacher_remark')->nullable();
            $table->timestamps();

            $table->unique(['exam_id', 'student_id']);
        });

        Schema::create('exam_marks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('exam_subject_id')->constrained('exam_subjects')->cascadeOnDelete();
            $table->foreignId('exam_student_id')->constrained('exam_students')->cascadeOnDelete();
            $table->boolean('is_absent')->default(false);
            $table->decimal('marks', 6, 2)->nullable();
            $table->string('note', 255)->nullable();
            $table->timestamps();

            $table->unique(['exam_subject_id', 'exam_student_id']);
        });

        Schema::create('exam_grades', function (Blueprint $table) {
            $table->id();
            $table->string('exam_type', 80);
            $table->string('name', 40);
            $table->decimal('percent_from', 5, 2);
            $table->decimal('percent_upto', 5, 2);
            $table->decimal('grade_point', 4, 2)->default(0);
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('exam_divisions', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80);
            $table->decimal('percent_from', 5, 2);
            $table->decimal('percent_upto', 5, 2);
            $table->timestamps();
        });

        Schema::create('exam_admit_cards', function (Blueprint $table) {
            $table->id();
            $table->string('template', 140);
            $table->string('heading', 180)->nullable();
            $table->string('title', 180)->nullable();
            $table->string('exam_name', 160)->nullable();
            $table->string('school_name', 180)->nullable();
            $table->string('exam_center', 180)->nullable();
            $table->string('footer_text', 255)->nullable();
            $table->string('left_logo')->nullable();
            $table->string('right_logo')->nullable();
            $table->string('sign')->nullable();
            $table->string('background_img')->nullable();
            $table->json('fields')->nullable();
            $table->boolean('is_active')->default(false);
            $table->timestamps();
        });

        Schema::create('exam_marksheets', function (Blueprint $table) {
            $table->id();
            $table->string('template', 140);
            $table->string('heading', 180)->nullable();
            $table->string('title', 180)->nullable();
            $table->string('exam_name', 160)->nullable();
            $table->string('school_name', 180)->nullable();
            $table->string('exam_center', 180)->nullable();
            $table->string('body_text', 255)->nullable();
            $table->string('footer_text', 255)->nullable();
            $table->string('printing_date', 40)->nullable();
            $table->string('header_img')->nullable();
            $table->string('left_logo')->nullable();
            $table->string('right_logo')->nullable();
            $table->string('left_sign')->nullable();
            $table->string('middle_sign')->nullable();
            $table->string('right_sign')->nullable();
            $table->string('background_img')->nullable();
            $table->json('fields')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exam_marksheets');
        Schema::dropIfExists('exam_admit_cards');
        Schema::dropIfExists('exam_divisions');
        Schema::dropIfExists('exam_grades');
        Schema::dropIfExists('exam_marks');
        Schema::dropIfExists('exam_students');
        Schema::dropIfExists('exam_subjects');
        Schema::dropIfExists('exam_connections');
        Schema::dropIfExists('exams');
        Schema::dropIfExists('exam_groups');
    }
};
