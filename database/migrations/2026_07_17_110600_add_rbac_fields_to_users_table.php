<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('district_id')->nullable()->after('id')->constrained()->nullOnDelete();
            $table->foreignId('club_id')->nullable()->after('district_id')->constrained()->nullOnDelete();
            $table->unsignedBigInteger('member_id')->nullable()->after('club_id')->index();
            $table->string('phone')->nullable()->after('email');
            $table->string('status')->default('active')->after('password')->index();
            $table->boolean('must_change_password')->default(false)->after('status');
            $table->timestamp('last_login_at')->nullable()->after('must_change_password');
            $table->string('last_login_ip', 45)->nullable()->after('last_login_at');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('district_id');
            $table->dropConstrainedForeignId('club_id');
            $table->dropColumn([
                'member_id',
                'phone',
                'status',
                'must_change_password',
                'last_login_at',
                'last_login_ip',
            ]);
        });
    }
};
