<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hr_lookups', function (Blueprint $table) {
            $table->id();
            $table->string('type', 30)->index(); // department, designation, leave_type
            $table->string('name', 120);
            $table->timestamps();
        });

        Schema::create('hr_staff', function (Blueprint $table) {
            $table->id();
            $table->string('staff_id', 40)->unique();
            $table->string('role', 60);
            $table->string('designation', 100)->nullable();
            $table->string('department', 100)->nullable();
            $table->string('first_name', 80);
            $table->string('last_name', 80)->nullable();
            $table->string('father_name', 120)->nullable();
            $table->string('mother_name', 120)->nullable();
            $table->string('email', 160)->unique();
            $table->string('gender', 20)->nullable();
            $table->string('dob', 20)->nullable();
            $table->string('date_of_joining', 20)->nullable();
            $table->string('phone', 40)->nullable();
            $table->string('emergency_phone', 40)->nullable();
            $table->string('marital_status', 30)->nullable();
            $table->string('photo_url')->nullable();
            $table->string('address')->nullable();
            $table->string('permanent_address')->nullable();
            $table->string('qualification')->nullable();
            $table->string('work_experience')->nullable();
            $table->text('note')->nullable();
            $table->string('pan_number', 40)->nullable();
            $table->decimal('basic_salary', 12, 2)->default(0);
            $table->string('contract_type', 40)->nullable();
            $table->string('work_shift', 60)->nullable();
            $table->string('work_location', 120)->nullable();
            $table->json('extra')->nullable(); // epf_no, leaves quota, bank details, social urls
            $table->string('status', 20)->default('active')->index(); // active | disabled
            $table->timestamps();
        });

        Schema::create('hr_staff_attendances', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('hr_staff_id')->index();
            $table->string('date', 20)->index();
            $table->string('status', 40)->default('Present');
            $table->string('source', 30)->default('Manual');
            $table->string('entry_time', 20)->nullable();
            $table->string('exit_time', 20)->nullable();
            $table->string('note', 255)->nullable();
            $table->timestamps();

            $table->unique(['hr_staff_id', 'date']);
        });

        Schema::create('hr_staff_leaves', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('hr_staff_id')->index();
            $table->string('leave_type', 80);
            $table->string('apply_date', 20);
            $table->string('from_date', 20);
            $table->string('to_date', 20);
            $table->string('half_day', 40)->nullable(); // '', First Half, Second Half
            $table->decimal('days', 5, 2)->default(1);
            $table->text('reason')->nullable();
            $table->text('note')->nullable();
            $table->string('status', 20)->default('Pending'); // Pending, Approved, Disapproved
            $table->string('doc_url')->nullable();
            $table->string('doc_name')->nullable();
            $table->timestamps();
        });

        Schema::create('hr_payrolls', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('hr_staff_id')->index();
            $table->string('month', 20);
            $table->string('year', 10);
            $table->decimal('basic', 12, 2)->default(0);
            $table->decimal('total_allowance', 12, 2)->default(0);
            $table->decimal('total_deduction', 12, 2)->default(0);
            $table->decimal('tax', 12, 2)->default(0);
            $table->decimal('net_salary', 12, 2)->default(0);
            $table->string('status', 20)->default('Generated'); // Generated | Paid
            $table->string('payment_mode', 40)->nullable();
            $table->string('payment_date', 20)->nullable();
            $table->text('note')->nullable();
            $table->timestamps();

            $table->unique(['hr_staff_id', 'month', 'year']);
        });

        Schema::create('hr_teacher_ratings', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('hr_staff_id')->index();
            $table->tinyInteger('rating');
            $table->text('comment')->nullable();
            $table->string('student_name', 160);
            $table->string('status', 20)->default('Pending'); // Pending, Approved, Rejected
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hr_teacher_ratings');
        Schema::dropIfExists('hr_payrolls');
        Schema::dropIfExists('hr_staff_leaves');
        Schema::dropIfExists('hr_staff_attendances');
        Schema::dropIfExists('hr_staff');
        Schema::dropIfExists('hr_lookups');
    }
};
