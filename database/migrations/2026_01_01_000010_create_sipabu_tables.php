<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['admin', 'verifier'])->default('verifier')->after('password');
            $table->boolean('is_active')->default(true)->after('role');
        });

        Schema::create('academic_periods', function (Blueprint $table) {
            $table->id();
            $table->string('code', 10)->unique();
            $table->string('name', 100);
            $table->enum('semester_type', ['ganjil', 'genap', 'pendek']);
            $table->boolean('is_active')->default(false)->index();
            $table->boolean('is_open_for_submission')->default(true);
            $table->timestamps();
        });

        Schema::create('faculties', function (Blueprint $table) {
            $table->id();
            $table->string('code', 20)->unique();
            $table->string('name', 150);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('study_programs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('faculty_id')->constrained()->cascadeOnDelete();
            $table->string('code', 20);
            $table->string('name', 150);
            $table->enum('degree', ['D3', 'S1', 'S2', 'Profesi']);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('payment_types', function (Blueprint $table) {
            $table->id();
            $table->string('code', 40)->unique();
            $table->string('name', 150);
            $table->boolean('allow_registration_number')->default(false);
            $table->boolean('requires_notes')->default(false);
            $table->enum('semester_rule', ['ganjil', 'genap', 'pendek'])->nullable();
            $table->string('note_hint', 255)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('faculty_payment_type', function (Blueprint $table) {
            $table->foreignId('payment_type_id')->constrained()->cascadeOnDelete();
            $table->foreignId('faculty_id')->constrained()->cascadeOnDelete();
            $table->primary(['payment_type_id', 'faculty_id']);
        });

        Schema::create('payment_channels', function (Blueprint $table) {
            $table->id();
            $table->string('bank_name', 100)->default('Bank BJB');
            $table->string('channel_name', 150);
            $table->string('subtitle', 255)->nullable();
            $table->string('channel_type', 30)->default('teller');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('payment_reports', function (Blueprint $table) {
            $table->id();
            $table->string('report_code', 30)->unique();
            $table->foreignId('academic_period_id')->constrained();
            $table->foreignId('faculty_id')->constrained();
            $table->foreignId('study_program_id')->constrained();
            $table->foreignId('payment_channel_id')->constrained();
            $table->enum('identifier_type', ['NIM', 'PMB'])->default('NIM');
            $table->string('student_identifier', 30)->index();
            $table->string('student_name', 150);
            $table->string('student_contact', 100);
            $table->string('reference_number', 100)->index();
            $table->date('payment_date')->index();
            $table->unsignedBigInteger('total_amount');
            $table->string('slip_file_path', 255);
            $table->string('slip_file_mime', 50);
            $table->unsignedInteger('slip_file_size')->default(0);
            $table->char('slip_file_hash', 64)->index();
            $table->enum('status', ['PENDING', 'VERIFIED', 'REJECTED', 'REVISED'])->default('PENDING')->index();
            $table->text('rejection_reason')->nullable();
            $table->unsignedTinyInteger('revision_count')->default(0);
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('locked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('locked_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('payment_report_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_report_id')->constrained()->cascadeOnDelete();
            $table->foreignId('payment_type_id')->constrained();
            $table->unsignedBigInteger('amount');
            $table->string('notes', 255)->nullable();
            $table->timestamps();
        });

        Schema::create('report_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_report_id')->constrained()->cascadeOnDelete();
            $table->enum('actor_type', ['student', 'staff', 'system']);
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('actor_name', 150)->nullable();
            $table->string('action', 50)->index();
            $table->string('previous_status', 20)->nullable();
            $table->string('new_status', 20);
            $table->text('notes')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('report_logs');
        Schema::dropIfExists('payment_report_items');
        Schema::dropIfExists('payment_reports');
        Schema::dropIfExists('payment_channels');
        Schema::dropIfExists('faculty_payment_type');
        Schema::dropIfExists('payment_types');
        Schema::dropIfExists('study_programs');
        Schema::dropIfExists('faculties');
        Schema::dropIfExists('academic_periods');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'is_active']);
        });
    }
};
