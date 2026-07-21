<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('classifications', function (Blueprint $table) {
            $table->string('name')->after('id');
            $table->string('code', 50)->nullable()->after('name');
            $table->text('description')->nullable()->after('code');
            $table->string('status', 32)->default('active')->after('description');
            $table->foreignId('created_by')->nullable()->after('status')->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->after('created_by')->constrained('users')->nullOnDelete();
            $table->softDeletes();
            $table->unique('name');
            $table->unique('code');
            $table->index('status');
        });

        Schema::table('organisations', function (Blueprint $table) {
            $table->string('name')->after('id');
            $table->string('normalised_name')->nullable()->after('name');
            $table->string('website')->nullable()->after('normalised_name');
            $table->string('email')->nullable()->after('website');
            $table->string('phone', 50)->nullable()->after('email');
            $table->string('address')->nullable()->after('phone');
            $table->string('city')->nullable()->after('address');
            $table->string('country')->nullable()->after('city');
            $table->string('status', 32)->default('active')->after('country');
            $table->foreignId('created_by')->nullable()->after('status')->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->after('created_by')->constrained('users')->nullOnDelete();
            $table->softDeletes();
            $table->unique('normalised_name');
            $table->index('status');
            $table->index('name');
        });
    }

    public function down(): void
    {
        Schema::table('organisations', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropConstrainedForeignId('updated_by');
            $table->dropConstrainedForeignId('created_by');
            $table->dropUnique(['normalised_name']);
            $table->dropColumn([
                'name',
                'normalised_name',
                'website',
                'email',
                'phone',
                'address',
                'city',
                'country',
                'status',
            ]);
        });

        Schema::table('classifications', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropConstrainedForeignId('updated_by');
            $table->dropConstrainedForeignId('created_by');
            $table->dropUnique(['name']);
            $table->dropUnique(['code']);
            $table->dropColumn(['name', 'code', 'description', 'status']);
        });
    }
};
