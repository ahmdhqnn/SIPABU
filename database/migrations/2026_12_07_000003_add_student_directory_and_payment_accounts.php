<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->string('identifier', 40)->unique();
            $table->string('name', 150);
            $table->string('contact', 30)->nullable();
            $table->foreignId('study_program_id')->constrained()->restrictOnDelete();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
        Schema::table('payment_channels', function (Blueprint $table) {
            $table->string('account_number', 40)->nullable();
            $table->string('account_holder', 150)->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
        Schema::table('payment_channels', function (Blueprint $table) {
            $table->dropColumn(['account_number', 'account_holder']);
        });
    }
};
