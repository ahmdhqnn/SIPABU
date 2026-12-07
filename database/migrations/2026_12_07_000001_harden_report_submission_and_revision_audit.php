<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payment_reports', function (Blueprint $table) {
            $table->uuid('submission_key')->nullable()->unique();
        });
        Schema::table('report_logs', function (Blueprint $table) {
            $table->json('metadata')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('report_logs', fn (Blueprint $table) => $table->dropColumn('metadata'));
        Schema::table('payment_reports', function (Blueprint $table) {
            $table->dropUnique(['submission_key']);
            $table->dropColumn('submission_key');
        });
    }
};
