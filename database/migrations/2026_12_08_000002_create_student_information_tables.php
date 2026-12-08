<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        Schema::create('student_houses', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('desc')->nullable();
            $table->timestamps();
        });

        Schema::create('disable_reasons', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->string('admission_no')->unique();
            $table->string('roll_no')->nullable();
            $table->string('class_name');
            $table->string('section', 20)->default('A');
            $table->string('first_name');
            $table->string('last_name')->nullable();
            $table->string('gender', 20)->default('Male');
            $table->string('dob', 20)->nullable();
            $table->string('category')->nullable();
            $table->string('religion')->nullable();
            $table->string('caste')->nullable();
            $table->string('mobile', 40)->nullable();
            $table->string('email')->nullable();
            $table->string('admission_date', 20)->nullable();
            $table->string('blood_group', 10)->nullable();
            $table->string('house')->nullable();
            $table->string('height', 20)->nullable();
            $table->string('weight', 20)->nullable();
            $table->string('medical_history')->nullable();
            $table->string('rte', 10)->default('No');
            $table->integer('behaviour_score')->default(25);
            $table->string('father_name')->nullable();
            $table->string('father_phone', 40)->nullable();
            $table->string('father_occupation')->nullable();
            $table->string('mother_name')->nullable();
            $table->string('mother_phone', 40)->nullable();
            $table->string('mother_occupation')->nullable();
            $table->string('guardian_type', 20)->default('Father');
            $table->string('guardian_name')->nullable();
            $table->string('guardian_relation')->nullable();
            $table->string('guardian_phone', 40)->nullable();
            $table->string('guardian_email')->nullable();
            $table->text('current_address')->nullable();
            $table->text('permanent_address')->nullable();
            $table->string('status', 20)->default('Active');
            $table->string('disable_reason')->nullable();
            $table->json('extra_classes')->nullable();
            $table->json('fee_groups')->nullable();
            $table->json('fee_discounts')->nullable();
            $table->json('timeline')->nullable();
            $table->timestamps();
        });

        Schema::create('online_admissions', function (Blueprint $table) {
            $table->id();
            $table->string('ref_no')->unique();
            $table->string('first_name');
            $table->string('last_name')->nullable();
            $table->string('class_name');
            $table->string('section', 20)->default('A');
            $table->string('father_name')->nullable();
            $table->string('dob', 20)->nullable();
            $table->string('gender', 20)->default('Male');
            $table->string('category')->nullable();
            $table->string('mobile', 40)->nullable();
            $table->string('form_status', 30)->default('Submitted');
            $table->string('payment_status', 30)->default('Unpaid');
            $table->boolean('enrolled')->default(false);
            $table->string('created_label', 40)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('online_admissions');
        Schema::dropIfExists('students');
        Schema::dropIfExists('disable_reasons');
        Schema::dropIfExists('student_houses');
        Schema::dropIfExists('student_categories');
    }
};
