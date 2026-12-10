<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('library_books', function (Blueprint $table) {
            $table->id();
            $table->string('book_title', 200);
            $table->string('book_no', 80)->nullable();
            $table->string('isbn_no', 80)->nullable();
            $table->string('subject', 120)->nullable();
            $table->string('rack_no', 60)->nullable();
            $table->string('publisher', 140)->nullable();
            $table->string('author', 140)->nullable();
            $table->unsignedInteger('qty')->default(0);
            $table->decimal('book_price', 10, 2)->nullable();
            $table->date('post_date')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('library_members', function (Blueprint $table) {
            $table->id();
            $table->string('library_card_no', 60)->nullable();
            $table->string('member_type', 20); // student | teacher
            $table->foreignId('student_id')->nullable()->constrained('students')->cascadeOnDelete();
            $table->foreignId('staff_id')->nullable()->constrained('hr_staff')->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('library_book_issues', function (Blueprint $table) {
            $table->id();
            $table->foreignId('book_id')->constrained('library_books')->cascadeOnDelete();
            $table->foreignId('member_id')->constrained('library_members')->cascadeOnDelete();
            $table->date('issue_date');
            $table->date('due_return_date');
            $table->date('return_date')->nullable();
            $table->boolean('is_returned')->default(false);
            $table->timestamps();
        });

        Schema::create('inventory_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('inventory_stores', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('code', 60)->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('inventory_suppliers', function (Blueprint $table) {
            $table->id();
            $table->string('name', 140);
            $table->string('phone', 40)->nullable();
            $table->string('email', 140)->nullable();
            $table->text('address')->nullable();
            $table->string('contact_person_name', 140)->nullable();
            $table->string('contact_person_phone', 40)->nullable();
            $table->string('contact_person_email', 140)->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('inventory_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('inventory_categories')->cascadeOnDelete();
            $table->string('name', 160);
            $table->string('unit', 60);
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('inventory_stocks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('inventory_categories')->cascadeOnDelete();
            $table->foreignId('item_id')->constrained('inventory_items')->cascadeOnDelete();
            $table->foreignId('supplier_id')->nullable()->constrained('inventory_suppliers')->nullOnDelete();
            $table->foreignId('store_id')->nullable()->constrained('inventory_stores')->nullOnDelete();
            $table->string('symbol', 2)->default('+');
            $table->unsignedInteger('quantity');
            $table->decimal('purchase_price', 12, 2)->default(0);
            $table->date('stock_date');
            $table->string('attachment_url')->nullable();
            $table->string('attachment_name')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('inventory_issues', function (Blueprint $table) {
            $table->id();
            $table->string('user_type', 80);
            $table->string('issue_to', 140);
            $table->string('issue_by', 140);
            $table->date('issue_date');
            $table->date('return_date')->nullable();
            $table->text('note')->nullable();
            $table->foreignId('category_id')->constrained('inventory_categories')->cascadeOnDelete();
            $table->foreignId('item_id')->constrained('inventory_items')->cascadeOnDelete();
            $table->unsignedInteger('quantity');
            $table->boolean('is_returned')->default(false);
            $table->date('returned_at')->nullable();
            $table->timestamps();
        });

        Schema::create('hostel_room_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('hostels', function (Blueprint $table) {
            $table->id();
            $table->string('name', 140);
            $table->string('type', 40);
            $table->string('address', 220)->nullable();
            $table->unsignedInteger('intake')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('hostel_rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hostel_id')->constrained('hostels')->cascadeOnDelete();
            $table->foreignId('room_type_id')->constrained('hostel_room_types')->cascadeOnDelete();
            $table->string('room_no', 80);
            $table->unsignedInteger('no_of_bed')->default(1);
            $table->decimal('cost_per_bed', 10, 2)->default(0);
            $table->text('description')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hostel_rooms');
        Schema::dropIfExists('hostels');
        Schema::dropIfExists('hostel_room_types');
        Schema::dropIfExists('inventory_issues');
        Schema::dropIfExists('inventory_stocks');
        Schema::dropIfExists('inventory_items');
        Schema::dropIfExists('inventory_suppliers');
        Schema::dropIfExists('inventory_stores');
        Schema::dropIfExists('inventory_categories');
        Schema::dropIfExists('library_book_issues');
        Schema::dropIfExists('library_members');
        Schema::dropIfExists('library_books');
    }
};
