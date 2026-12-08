<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fee_groups', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('desc')->nullable();
            $table->timestamps();
        });

        Schema::create('fee_types', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code')->unique();
            $table->string('desc')->nullable();
            $table->timestamps();
        });

        Schema::create('fee_discounts', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code')->unique();
            $table->string('type', 30)->default('Fix Amount');
            $table->decimal('pct', 8, 2)->nullable();
            $table->decimal('amount', 10, 2)->nullable();
            $table->integer('uses')->default(1);
            $table->string('expiry', 20)->nullable();
            $table->string('desc')->nullable();
            $table->timestamps();
        });

        Schema::create('fee_masters', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('group_id');
            $table->unsignedBigInteger('type_id');
            $table->string('due_date', 20);
            $table->decimal('amount', 10, 2);
            $table->string('fine_type', 30)->default('None');
            $table->decimal('pct', 8, 2)->default(0);
            $table->decimal('fine_amt', 10, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('student_fees', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('student_id')->index();
            $table->string('fee_key', 40);
            $table->string('name');
            $table->string('due_date', 20)->nullable();
            $table->decimal('amount', 10, 2)->default(0);
            $table->decimal('discount', 10, 2)->default(0);
            $table->decimal('fine', 10, 2)->default(0);
            $table->decimal('paid', 10, 2)->default(0);
            $table->string('payment_id', 40)->nullable();
            $table->string('mode', 40)->nullable();
            $table->string('paid_date', 20)->nullable();
            $table->timestamps();
        });

        Schema::create('offline_payments', function (Blueprint $table) {
            $table->id();
            $table->string('admission_no', 40);
            $table->string('name');
            $table->string('cls', 40);
            $table->string('mobile', 40)->nullable();
            $table->string('email')->nullable();
            $table->string('payment_date', 30)->nullable();
            $table->string('submit_date', 40)->nullable();
            $table->decimal('amount', 10, 2)->default(0);
            $table->decimal('fine', 10, 2)->default(0);
            $table->string('status', 20)->default('Pending');
            $table->string('status_date', 40)->nullable();
            $table->string('payment_id', 40)->nullable();
            $table->string('fee_label')->nullable();
            $table->string('mode', 40)->nullable();
            $table->string('from_bank', 80)->nullable();
            $table->string('ref', 80)->nullable();
            $table->string('proof', 120)->nullable();
            $table->text('comment')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('offline_payments');
        Schema::dropIfExists('student_fees');
        Schema::dropIfExists('fee_masters');
        Schema::dropIfExists('fee_discounts');
        Schema::dropIfExists('fee_types');
        Schema::dropIfExists('fee_groups');
    }
};
