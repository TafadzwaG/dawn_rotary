<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('districts', function (Blueprint $table) {
            $table->text('description')->nullable()->after('code');
            $table->string('status', 32)->default('active')->after('description');
            $table->foreignId('created_by')->nullable()->after('status')->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->after('created_by')->constrained('users')->nullOnDelete();
            $table->softDeletes();
            $table->index('status');
        });

        if (Schema::hasColumn('districts', 'is_active')) {
            DB::table('districts')->where('is_active', false)->update(['status' => 'inactive']);
            DB::table('districts')->where('is_active', true)->update(['status' => 'active']);

            Schema::table('districts', function (Blueprint $table) {
                $table->dropColumn('is_active');
            });
        }

        Schema::table('clubs', function (Blueprint $table) {
            $table->string('code', 50)->default('')->after('name');
            $table->string('email')->nullable()->after('code');
            $table->string('phone', 50)->nullable()->after('email');
            $table->string('address')->nullable()->after('phone');
            $table->string('city')->nullable()->after('address');
            $table->string('country')->nullable()->after('city');
            $table->string('status', 32)->default('active')->after('country');
            $table->foreignId('created_by')->nullable()->after('status')->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->after('created_by')->constrained('users')->nullOnDelete();
            $table->softDeletes();
            $table->index('status');
        });

        if (Schema::hasColumn('clubs', 'is_active')) {
            DB::table('clubs')->where('is_active', false)->update(['status' => 'inactive']);
            DB::table('clubs')->where('is_active', true)->update(['status' => 'active']);

            Schema::table('clubs', function (Blueprint $table) {
                $table->dropColumn('is_active');
            });
        }

        $clubs = DB::table('clubs')->where('code', '')->orderBy('id')->get(['id']);
        foreach ($clubs as $club) {
            DB::table('clubs')->where('id', $club->id)->update([
                'code' => 'CLUB-'.$club->id,
            ]);
        }

        Schema::table('clubs', function (Blueprint $table) {
            $table->unique(['district_id', 'code']);
        });
    }

    public function down(): void
    {
        Schema::table('clubs', function (Blueprint $table) {
            $table->dropUnique(['district_id', 'code']);
            $table->boolean('is_active')->default(true)->after('name');
            $table->dropSoftDeletes();
            $table->dropConstrainedForeignId('updated_by');
            $table->dropConstrainedForeignId('created_by');
            $table->dropColumn(['code', 'email', 'phone', 'address', 'city', 'country', 'status']);
        });

        Schema::table('districts', function (Blueprint $table) {
            $table->boolean('is_active')->default(true)->after('code');
            $table->dropSoftDeletes();
            $table->dropConstrainedForeignId('updated_by');
            $table->dropConstrainedForeignId('created_by');
            $table->dropColumn(['description', 'status']);
        });
    }
};
