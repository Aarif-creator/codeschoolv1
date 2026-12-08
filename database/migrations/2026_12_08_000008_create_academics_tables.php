<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('academic_sections', function (Blueprint $table) {
            $table->id();
            $table->string('name', 40)->unique();
            $table->timestamps();
        });

        Schema::create('academic_classes', function (Blueprint $table) {
            $table->id();
            $table->string('name', 60)->unique();
            $table->json('sections');
            $table->timestamps();
        });

        Schema::create('academic_subjects', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('code', 40)->nullable();
            $table->string('type', 20)->default('Theory');
            $table->timestamps();
        });

        Schema::create('academic_subject_groups', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('class_name', 60);
            $table->json('sections');
            $table->json('subjects');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('academic_class_teachers', function (Blueprint $table) {
            $table->id();
            $table->string('class_name', 60);
            $table->string('section', 40);
            $table->json('teachers');
            $table->timestamps();

            $table->unique(['class_name', 'section']);
        });

        Schema::create('academic_timetables', function (Blueprint $table) {
            $table->id();
            $table->string('class_name', 60)->index();
            $table->string('section', 40)->index();
            $table->string('subject_group', 120)->nullable();
            $table->string('day', 20)->index();
            $table->string('subject', 120);
            $table->string('time_from', 20);
            $table->string('time_to', 20);
            $table->string('teacher', 120)->nullable();
            $table->string('room_no', 40)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('academic_timetables');
        Schema::dropIfExists('academic_class_teachers');
        Schema::dropIfExists('academic_subject_groups');
        Schema::dropIfExists('academic_subjects');
        Schema::dropIfExists('academic_classes');
        Schema::dropIfExists('academic_sections');
    }
};
