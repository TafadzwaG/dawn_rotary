<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('districts', function (Blueprint $table) {
            $table->string('name')->nullable()->after('id');
            $table->string('code')->nullable()->unique()->after('name');
            $table->boolean('is_active')->default(true)->after('code');
        });

        Schema::table('clubs', function (Blueprint $table) {
            $table->foreignId('district_id')->nullable()->after('id')->constrained()->nullOnDelete();
            $table->string('name')->nullable()->after('district_id');
            $table->boolean('is_active')->default(true)->after('name');
        });
    }

    public function down(): void
    {
        Schema::table('clubs', function (Blueprint $table) {
            $table->dropConstrainedForeignId('district_id');
            $table->dropColumn(['name', 'is_active']);
        });

        Schema::table('districts', function (Blueprint $table) {
            $table->dropColumn(['name', 'code', 'is_active']);
        });
    }
};
