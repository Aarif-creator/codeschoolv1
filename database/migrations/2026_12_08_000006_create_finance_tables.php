<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('finance_heads', function (Blueprint $table) {
            $table->id();
            $table->string('kind', 20)->index(); // income | expense
            $table->string('name');
            $table->string('desc')->nullable();
            $table->timestamps();
        });

        Schema::create('finance_entries', function (Blueprint $table) {
            $table->id();
            $table->string('kind', 20)->index(); // income | expense
            $table->unsignedBigInteger('head_id')->index();
            $table->string('name');
            $table->string('invoice', 60)->nullable();
            $table->string('date', 20);
            $table->decimal('amount', 12, 2);
            $table->string('doc')->nullable();
            $table->text('desc')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('finance_entries');
        Schema::dropIfExists('finance_heads');
    }
};
