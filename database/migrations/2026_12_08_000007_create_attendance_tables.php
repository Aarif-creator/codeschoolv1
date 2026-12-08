<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_attendances', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('student_id')->index();
            $table->string('date', 20)->index();
            $table->string('status', 20)->default('Present'); // Present, Late, Absent, Holiday, Half Day
            $table->string('source', 30)->default('Manual');
            $table->string('entry_time', 20)->nullable();
            $table->string('exit_time', 20)->nullable();
            $table->string('note', 255)->nullable();
            $table->timestamps();

            $table->unique(['student_id', 'date']);
        });

        Schema::create('student_leaves', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('student_id')->index();
            $table->string('cls', 40);
            $table->string('section', 20);
            $table->string('apply_date', 20);
            $table->string('from_date', 20);
            $table->string('to_date', 20);
            $table->text('reason')->nullable();
            $table->string('status', 20)->default('Pending'); // Pending, Approve, Disapprove
            $table->string('approved_by')->nullable();
            $table->string('status_date', 20)->nullable();
            $table->string('doc_url')->nullable();
            $table->string('doc_name')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_leaves');
        Schema::dropIfExists('student_attendances');
    }
};
