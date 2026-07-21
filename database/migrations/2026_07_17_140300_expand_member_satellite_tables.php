<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('member_contacts', function (Blueprint $table) {
            $table->foreignId('member_id')->after('id')->constrained()->cascadeOnDelete();
            $table->string('contact_type', 32)->after('member_id');
            $table->string('contact_value')->after('contact_type');
            $table->string('normalised_value')->nullable()->after('contact_value');
            $table->string('label')->nullable()->after('normalised_value');
            $table->boolean('is_primary')->default(false)->after('label');
            $table->boolean('is_verified')->default(false)->after('is_primary');
            $table->string('visibility', 32)->default('club_members')->after('is_verified');
            $table->foreignId('created_by')->nullable()->after('visibility')->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->after('created_by')->constrained('users')->nullOnDelete();
            $table->softDeletes();
            $table->unique(['member_id', 'contact_type', 'normalised_value'], 'member_contacts_unique_value');
            $table->index(['member_id', 'contact_type']);
        });

        Schema::table('member_addresses', function (Blueprint $table) {
            $table->foreignId('member_id')->after('id')->constrained()->cascadeOnDelete();
            $table->string('address_type', 32)->after('member_id');
            $table->string('address_line_1')->after('address_type');
            $table->string('address_line_2')->nullable()->after('address_line_1');
            $table->string('suburb')->nullable()->after('address_line_2');
            $table->string('city')->nullable()->after('suburb');
            $table->string('province')->nullable()->after('city');
            $table->string('country')->nullable()->after('province');
            $table->string('postal_code', 32)->nullable()->after('country');
            $table->decimal('latitude', 10, 7)->nullable()->after('postal_code');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
            $table->boolean('is_primary')->default(false)->after('longitude');
            $table->string('visibility', 32)->default('club_officers')->after('is_primary');
            $table->foreignId('created_by')->nullable()->after('visibility')->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->after('created_by')->constrained('users')->nullOnDelete();
            $table->softDeletes();
            $table->index(['member_id', 'address_type']);
        });

        Schema::table('emergency_contacts', function (Blueprint $table) {
            $table->foreignId('member_id')->after('id')->constrained()->cascadeOnDelete();
            $table->string('name')->after('member_id');
            $table->string('relationship')->nullable()->after('name');
            $table->string('phone', 50)->nullable()->after('relationship');
            $table->string('alternative_phone', 50)->nullable()->after('phone');
            $table->string('email')->nullable()->after('alternative_phone');
            $table->string('address')->nullable()->after('email');
            $table->boolean('is_primary')->default(false)->after('address');
            $table->string('visibility', 32)->default('club_officers')->after('is_primary');
            $table->foreignId('created_by')->nullable()->after('visibility')->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->after('created_by')->constrained('users')->nullOnDelete();
            $table->softDeletes();
            $table->index('member_id');
        });

        Schema::table('member_employments', function (Blueprint $table) {
            $table->foreignId('member_id')->after('id')->constrained()->cascadeOnDelete();
            $table->foreignId('organisation_id')->nullable()->after('member_id')->constrained()->nullOnDelete();
            $table->string('organisation_name')->nullable()->after('organisation_id');
            $table->string('position')->nullable()->after('organisation_name');
            $table->string('department')->nullable()->after('position');
            $table->string('business_address')->nullable()->after('department');
            $table->string('office_phone', 50)->nullable()->after('business_address');
            $table->string('website')->nullable()->after('office_phone');
            $table->date('started_at')->nullable()->after('website');
            $table->date('ended_at')->nullable()->after('started_at');
            $table->boolean('is_current')->default(false)->after('ended_at');
            $table->string('visibility', 32)->default('club_members')->after('is_current');
            $table->foreignId('created_by')->nullable()->after('visibility')->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->after('created_by')->constrained('users')->nullOnDelete();
            $table->softDeletes();
            $table->index(['member_id', 'is_current']);
        });

        Schema::table('member_privacy_settings', function (Blueprint $table) {
            $table->foreignId('member_id')->after('id')->constrained()->cascadeOnDelete();
            $table->boolean('show_email')->default(false)->after('member_id');
            $table->boolean('show_cell_phone')->default(false)->after('show_email');
            $table->boolean('show_home_phone')->default(false)->after('show_cell_phone');
            $table->boolean('show_office_phone')->default(false)->after('show_home_phone');
            $table->boolean('show_home_address')->default(false)->after('show_office_phone');
            $table->boolean('show_business_details')->default(true)->after('show_home_address');
            $table->boolean('show_birthday')->default(false)->after('show_business_details');
            $table->boolean('show_anniversary')->default(false)->after('show_birthday');
            $table->boolean('show_classification')->default(true)->after('show_anniversary');
            $table->boolean('show_occupation')->default(true)->after('show_classification');
            $table->boolean('show_profile_photo')->default(true)->after('show_occupation');
            $table->boolean('show_emergency_contacts')->default(false)->after('show_profile_photo');
            $table->string('directory_visibility', 32)->default('club_members')->after('show_emergency_contacts');
            $table->foreignId('created_by')->nullable()->after('directory_visibility')->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->after('created_by')->constrained('users')->nullOnDelete();
            $table->unique('member_id');
        });

        Schema::table('membership_histories', function (Blueprint $table) {
            $table->foreignId('member_id')->after('id')->constrained()->cascadeOnDelete();
            $table->foreignId('club_id')->after('member_id')->constrained()->restrictOnDelete();
            $table->foreignId('previous_club_id')->nullable()->after('club_id')->constrained('clubs')->nullOnDelete();
            $table->string('member_type', 32)->after('previous_club_id');
            $table->string('previous_member_type', 32)->nullable()->after('member_type');
            $table->string('status', 32)->after('previous_member_type');
            $table->string('previous_status', 32)->nullable()->after('status');
            $table->string('change_type', 32)->after('previous_status');
            $table->date('effective_date')->after('change_type');
            $table->string('reason')->nullable()->after('effective_date');
            $table->text('notes')->nullable()->after('reason');
            $table->foreignId('changed_by')->nullable()->after('notes')->constrained('users')->nullOnDelete();
            $table->index(['member_id', 'effective_date']);
            $table->index('change_type');
        });

        Schema::table('member_documents', function (Blueprint $table) {
            $table->foreignId('member_id')->after('id')->constrained()->cascadeOnDelete();
            $table->string('document_type', 32)->after('member_id');
            $table->string('title')->after('document_type');
            $table->string('original_file_name')->after('title');
            $table->string('stored_file_name')->after('original_file_name');
            $table->string('file_path')->after('stored_file_name');
            $table->string('disk', 50)->default('local')->after('file_path');
            $table->string('mime_type', 100)->after('disk');
            $table->unsignedBigInteger('file_size')->after('mime_type');
            $table->string('visibility', 32)->default('club_officers')->after('file_size');
            $table->foreignId('uploaded_by')->after('visibility')->constrained('users')->restrictOnDelete();
            $table->softDeletes();
            $table->index(['member_id', 'document_type']);
        });

        Schema::table('import_batches', function (Blueprint $table) {
            $table->string('file_name')->after('id');
            $table->string('stored_file_path')->after('file_name');
            $table->string('status', 32)->default('pending')->after('stored_file_path');
            $table->unsignedInteger('total_rows')->default(0)->after('status');
            $table->unsignedInteger('valid_rows')->default(0)->after('total_rows');
            $table->unsignedInteger('successful_rows')->default(0)->after('valid_rows');
            $table->unsignedInteger('failed_rows')->default(0)->after('successful_rows');
            $table->unsignedInteger('skipped_rows')->default(0)->after('failed_rows');
            $table->unsignedInteger('updated_rows')->default(0)->after('skipped_rows');
            $table->unsignedInteger('duplicate_rows')->default(0)->after('updated_rows');
            $table->foreignId('imported_by')->after('duplicate_rows')->constrained('users')->restrictOnDelete();
            $table->timestamp('started_at')->nullable()->after('imported_by');
            $table->timestamp('completed_at')->nullable()->after('started_at');
            $table->text('failure_message')->nullable()->after('completed_at');
            $table->json('options')->nullable()->after('failure_message');
            $table->index('status');
        });

        Schema::table('import_errors', function (Blueprint $table) {
            $table->foreignId('import_batch_id')->after('id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('row_number')->after('import_batch_id');
            $table->string('official_member_id')->nullable()->after('row_number');
            $table->string('member_name')->nullable()->after('official_member_id');
            $table->string('error_code', 50)->nullable()->after('member_name');
            $table->text('error_message')->after('error_code');
            $table->json('raw_data')->nullable()->after('error_message');
            $table->string('resolution_status', 32)->nullable()->after('raw_data');
            $table->foreignId('resolved_by')->nullable()->after('resolution_status')->constrained('users')->nullOnDelete();
            $table->timestamp('resolved_at')->nullable()->after('resolved_by');
            $table->index(['import_batch_id', 'row_number']);
        });
    }

    public function down(): void
    {
        Schema::table('import_errors', function (Blueprint $table) {
            $table->dropConstrainedForeignId('resolved_by');
            $table->dropConstrainedForeignId('import_batch_id');
            $table->dropColumn([
                'row_number',
                'official_member_id',
                'member_name',
                'error_code',
                'error_message',
                'raw_data',
                'resolution_status',
                'resolved_at',
            ]);
        });

        Schema::table('import_batches', function (Blueprint $table) {
            $table->dropConstrainedForeignId('imported_by');
            $table->dropColumn([
                'file_name',
                'stored_file_path',
                'status',
                'total_rows',
                'valid_rows',
                'successful_rows',
                'failed_rows',
                'skipped_rows',
                'updated_rows',
                'duplicate_rows',
                'started_at',
                'completed_at',
                'failure_message',
                'options',
            ]);
        });

        Schema::table('member_documents', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropConstrainedForeignId('uploaded_by');
            $table->dropConstrainedForeignId('member_id');
            $table->dropColumn([
                'document_type',
                'title',
                'original_file_name',
                'stored_file_name',
                'file_path',
                'disk',
                'mime_type',
                'file_size',
                'visibility',
            ]);
        });

        Schema::table('membership_histories', function (Blueprint $table) {
            $table->dropConstrainedForeignId('changed_by');
            $table->dropConstrainedForeignId('previous_club_id');
            $table->dropConstrainedForeignId('club_id');
            $table->dropConstrainedForeignId('member_id');
            $table->dropColumn([
                'member_type',
                'previous_member_type',
                'status',
                'previous_status',
                'change_type',
                'effective_date',
                'reason',
                'notes',
            ]);
        });

        Schema::table('member_privacy_settings', function (Blueprint $table) {
            $table->dropConstrainedForeignId('updated_by');
            $table->dropConstrainedForeignId('created_by');
            $table->dropConstrainedForeignId('member_id');
            $table->dropColumn([
                'show_email',
                'show_cell_phone',
                'show_home_phone',
                'show_office_phone',
                'show_home_address',
                'show_business_details',
                'show_birthday',
                'show_anniversary',
                'show_classification',
                'show_occupation',
                'show_profile_photo',
                'show_emergency_contacts',
                'directory_visibility',
            ]);
        });

        Schema::table('member_employments', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropConstrainedForeignId('updated_by');
            $table->dropConstrainedForeignId('created_by');
            $table->dropConstrainedForeignId('organisation_id');
            $table->dropConstrainedForeignId('member_id');
            $table->dropColumn([
                'organisation_name',
                'position',
                'department',
                'business_address',
                'office_phone',
                'website',
                'started_at',
                'ended_at',
                'is_current',
                'visibility',
            ]);
        });

        Schema::table('emergency_contacts', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropConstrainedForeignId('updated_by');
            $table->dropConstrainedForeignId('created_by');
            $table->dropConstrainedForeignId('member_id');
            $table->dropColumn([
                'name',
                'relationship',
                'phone',
                'alternative_phone',
                'email',
                'address',
                'is_primary',
                'visibility',
            ]);
        });

        Schema::table('member_addresses', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropConstrainedForeignId('updated_by');
            $table->dropConstrainedForeignId('created_by');
            $table->dropConstrainedForeignId('member_id');
            $table->dropColumn([
                'address_type',
                'address_line_1',
                'address_line_2',
                'suburb',
                'city',
                'province',
                'country',
                'postal_code',
                'latitude',
                'longitude',
                'is_primary',
                'visibility',
            ]);
        });

        Schema::table('member_contacts', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropUnique('member_contacts_unique_value');
            $table->dropConstrainedForeignId('updated_by');
            $table->dropConstrainedForeignId('created_by');
            $table->dropConstrainedForeignId('member_id');
            $table->dropColumn([
                'contact_type',
                'contact_value',
                'normalised_value',
                'label',
                'is_primary',
                'is_verified',
                'visibility',
            ]);
        });
    }
};
