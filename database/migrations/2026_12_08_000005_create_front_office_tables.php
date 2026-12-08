<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('front_office_lookups', function (Blueprint $table) {
            $table->id();
            $table->string('type', 30)->index(); // purpose, complaint_type, source, reference
            $table->string('name');
            $table->string('description')->nullable();
            $table->timestamps();
        });

        Schema::create('admission_enquiries', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('phone', 40);
            $table->string('email')->nullable();
            $table->string('address')->nullable();
            $table->text('description')->nullable();
            $table->text('note')->nullable();
            $table->string('enquiry_date', 20);
            $table->string('last_follow_up_date', 20)->nullable();
            $table->string('next_follow_up_date', 20)->nullable();
            $table->string('assigned')->nullable();
            $table->string('reference')->nullable();
            $table->string('source');
            $table->string('cls', 40)->nullable();
            $table->integer('no_of_child')->default(1);
            $table->string('status', 30)->default('Active');
            $table->json('follow_ups')->nullable();
            $table->timestamps();
        });

        Schema::create('visitors', function (Blueprint $table) {
            $table->id();
            $table->string('purpose');
            $table->string('meeting_with');
            $table->string('visitor_name');
            $table->string('phone', 40)->nullable();
            $table->string('id_card', 60)->nullable();
            $table->integer('no_of_person')->default(1);
            $table->string('date', 20);
            $table->string('in_time', 20)->nullable();
            $table->string('out_time', 20)->nullable();
            $table->string('doc_url')->nullable();
            $table->string('doc_name')->nullable();
            $table->text('note')->nullable();
            $table->timestamps();
        });

        Schema::create('phone_call_logs', function (Blueprint $table) {
            $table->id();
            $table->string('name')->nullable();
            $table->string('phone', 40);
            $table->string('date', 20);
            $table->text('description')->nullable();
            $table->string('next_follow_up_date', 20)->nullable();
            $table->string('call_duration', 40)->nullable();
            $table->text('note')->nullable();
            $table->string('call_type', 20)->default('Incoming');
            $table->timestamps();
        });

        Schema::create('postal_records', function (Blueprint $table) {
            $table->id();
            $table->string('direction', 20)->index(); // dispatch | receive
            $table->string('to_title')->nullable();
            $table->string('from_title')->nullable();
            $table->string('reference_no', 60)->nullable();
            $table->string('address')->nullable();
            $table->text('note')->nullable();
            $table->string('date', 20);
            $table->string('doc_url')->nullable();
            $table->string('doc_name')->nullable();
            $table->timestamps();
        });

        Schema::create('complaints', function (Blueprint $table) {
            $table->id();
            $table->string('complaint_type')->nullable();
            $table->string('source')->nullable();
            $table->string('complain_by');
            $table->string('phone', 40)->nullable();
            $table->string('date', 20);
            $table->text('description')->nullable();
            $table->string('action_taken')->nullable();
            $table->string('assigned')->nullable();
            $table->text('note')->nullable();
            $table->string('doc_url')->nullable();
            $table->string('doc_name')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('complaints');
        Schema::dropIfExists('postal_records');
        Schema::dropIfExists('phone_call_logs');
        Schema::dropIfExists('visitors');
        Schema::dropIfExists('admission_enquiries');
        Schema::dropIfExists('front_office_lookups');
    }
};
