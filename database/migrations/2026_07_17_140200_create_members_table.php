<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('club_id')->constrained()->restrictOnDelete();
            $table->foreignId('classification_id')->nullable()->constrained()->nullOnDelete();
            $table->string('official_member_id')->unique();
            $table->string('first_name');
            $table->string('middle_name')->nullable();
            $table->string('last_name');
            $table->string('preferred_name')->nullable();
            $table->string('family_listing')->nullable();
            $table->string('profile_photo_path')->nullable();
            $table->string('member_type', 32)->default('active');
            $table->string('status', 32)->default('active');
            $table->date('member_since')->nullable();
            $table->unsignedTinyInteger('birthday_month')->nullable();
            $table->unsignedTinyInteger('birthday_day')->nullable();
            $table->unsignedTinyInteger('anniversary_month')->nullable();
            $table->unsignedTinyInteger('anniversary_day')->nullable();
            $table->string('occupation')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('archived_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('archived_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index('club_id');
            $table->index('classification_id');
            $table->index('member_type');
            $table->index('status');
            $table->index('member_since');
            $table->index('last_name');
            $table->index('first_name');
            $table->index('archived_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('members');
    }
};
