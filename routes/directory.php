<?php

use App\Http\Controllers\ClassificationController;
use App\Http\Controllers\ClubController;
use App\Http\Controllers\DistrictController;
use App\Http\Controllers\EmergencyContactController;
use App\Http\Controllers\ImportBatchController;
use App\Http\Controllers\ImportErrorController;
use App\Http\Controllers\MemberAddressController;
use App\Http\Controllers\MemberContactController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\MemberDocumentController;
use App\Http\Controllers\MemberEmploymentController;
use App\Http\Controllers\MemberExportController;
use App\Http\Controllers\MemberImportController;
use App\Http\Controllers\MemberPhotoController;
use App\Http\Controllers\MemberPrivacyController;
use App\Http\Controllers\MemberStatusController;
use App\Http\Controllers\MemberTransferController;
use App\Http\Controllers\MemberUserController;
use App\Http\Controllers\MembershipHistoryController;
use App\Http\Controllers\OrganisationController;
use Illuminate\Support\Facades\Route;

Route::middleware('permission:districts.view-any')->group(function (): void {
    Route::get('districts', [DistrictController::class, 'index'])->name('districts.index');
});

Route::middleware('permission:districts.create')->group(function (): void {
    Route::get('districts/create', [DistrictController::class, 'create'])->name('districts.create');
    Route::post('districts', [DistrictController::class, 'store'])->name('districts.store');
});

Route::middleware('permission:districts.view')->group(function (): void {
    Route::get('districts/{district}', [DistrictController::class, 'show'])->name('districts.show');
});

Route::middleware('permission:districts.update')->group(function (): void {
    Route::get('districts/{district}/edit', [DistrictController::class, 'edit'])->name('districts.edit');
    Route::put('districts/{district}', [DistrictController::class, 'update'])->name('districts.update');
});

Route::middleware('permission:districts.delete')->group(function (): void {
    Route::delete('districts/{district}', [DistrictController::class, 'destroy'])->name('districts.destroy');
});

Route::middleware('permission:clubs.view-any')->group(function (): void {
    Route::get('clubs', [ClubController::class, 'index'])->name('clubs.index');
});

Route::middleware('permission:clubs.create')->group(function (): void {
    Route::get('clubs/create', [ClubController::class, 'create'])->name('clubs.create');
    Route::post('clubs', [ClubController::class, 'store'])->name('clubs.store');
});

Route::middleware('permission:clubs.view')->group(function (): void {
    Route::get('clubs/{club}', [ClubController::class, 'show'])->name('clubs.show');
});

Route::middleware('permission:clubs.update')->group(function (): void {
    Route::get('clubs/{club}/edit', [ClubController::class, 'edit'])->name('clubs.edit');
    Route::put('clubs/{club}', [ClubController::class, 'update'])->name('clubs.update');
});

Route::middleware('permission:clubs.delete')->group(function (): void {
    Route::delete('clubs/{club}', [ClubController::class, 'destroy'])->name('clubs.destroy');
});

Route::middleware('permission:classifications.view-any')->group(function (): void {
    Route::get('classifications', [ClassificationController::class, 'index'])->name('classifications.index');
});

Route::middleware('permission:classifications.create')->group(function (): void {
    Route::get('classifications/create', [ClassificationController::class, 'create'])->name('classifications.create');
    Route::post('classifications', [ClassificationController::class, 'store'])->name('classifications.store');
});

Route::middleware('permission:classifications.view-any')->group(function (): void {
    Route::get('classifications/{classification}', [ClassificationController::class, 'show'])->name('classifications.show');
});

Route::middleware('permission:classifications.update')->group(function (): void {
    Route::get('classifications/{classification}/edit', [ClassificationController::class, 'edit'])->name('classifications.edit');
    Route::put('classifications/{classification}', [ClassificationController::class, 'update'])->name('classifications.update');
});

Route::middleware('permission:classifications.delete')->group(function (): void {
    Route::delete('classifications/{classification}', [ClassificationController::class, 'destroy'])->name('classifications.destroy');
});

Route::middleware('permission:organisations.view-any')->group(function (): void {
    Route::get('organisations', [OrganisationController::class, 'index'])->name('organisations.index');
});

Route::middleware('permission:organisations.create')->group(function (): void {
    Route::get('organisations/create', [OrganisationController::class, 'create'])->name('organisations.create');
    Route::post('organisations', [OrganisationController::class, 'store'])->name('organisations.store');
});

Route::middleware('permission:organisations.view-any')->group(function (): void {
    Route::get('organisations/{organisation}', [OrganisationController::class, 'show'])->name('organisations.show');
});

Route::middleware('permission:organisations.update')->group(function (): void {
    Route::get('organisations/{organisation}/edit', [OrganisationController::class, 'edit'])->name('organisations.edit');
    Route::put('organisations/{organisation}', [OrganisationController::class, 'update'])->name('organisations.update');
});

Route::middleware('permission:organisations.delete')->group(function (): void {
    Route::delete('organisations/{organisation}', [OrganisationController::class, 'destroy'])->name('organisations.destroy');
});

Route::middleware('permission:members.view-any')->group(function (): void {
    Route::get('members', [MemberController::class, 'index'])->name('members.index');
});

Route::middleware('permission:members.create')->group(function (): void {
    Route::get('members/create', [MemberController::class, 'create'])->name('members.create');
    Route::post('members', [MemberController::class, 'store'])->name('members.store');
});

Route::middleware('permission:members.view')->group(function (): void {
    Route::get('members/{member}', [MemberController::class, 'show'])->name('members.show');
});

Route::middleware('permission:members.update')->group(function (): void {
    Route::get('members/{member}/edit', [MemberController::class, 'edit'])->name('members.edit');
    Route::put('members/{member}', [MemberController::class, 'update'])->name('members.update');
});

Route::middleware('permission:members.archive')->group(function (): void {
    Route::delete('members/{member}', [MemberController::class, 'destroy'])->name('members.destroy');
});

Route::prefix('members/{member}')
    ->name('members.')
    ->group(function (): void {
        Route::resource('contacts', MemberContactController::class)
            ->except(['index', 'show', 'create', 'edit'])
            ->parameters(['contacts' => 'memberContact']);

        Route::resource('addresses', MemberAddressController::class)
            ->except(['index', 'show', 'create', 'edit'])
            ->parameters(['addresses' => 'memberAddress']);

        Route::resource('emergency-contacts', EmergencyContactController::class)
            ->except(['index', 'show', 'create', 'edit'])
            ->parameters(['emergency-contacts' => 'emergencyContact']);

        Route::resource('employments', MemberEmploymentController::class)
            ->except(['index', 'show', 'create', 'edit'])
            ->parameters(['employments' => 'memberEmployment']);

        Route::get('privacy', [MemberPrivacyController::class, 'edit'])
            ->middleware('permission:members.manage-privacy')
            ->name('privacy.edit');

        Route::put('privacy', [MemberPrivacyController::class, 'update'])
            ->middleware('permission:members.manage-privacy')
            ->name('privacy.update');

        Route::get('photo', [MemberPhotoController::class, 'show'])
            ->middleware('permission:members.view')
            ->name('photo.show');

        Route::post('photo', [MemberPhotoController::class, 'store'])
            ->middleware('permission:members.manage-photo')
            ->name('photo.store');

        Route::delete('photo', [MemberPhotoController::class, 'destroy'])
            ->middleware('permission:members.manage-photo')
            ->name('photo.destroy');

        Route::resource('documents', MemberDocumentController::class)
            ->only(['store', 'show', 'destroy'])
            ->parameters(['documents' => 'memberDocument']);

        Route::get('history', MembershipHistoryController::class)
            ->middleware('permission:members.view-history')
            ->name('history');

        Route::post('transfer', MemberTransferController::class)
            ->middleware('permission:members.transfer')
            ->name('transfer');

        Route::put('status', MemberStatusController::class)
            ->middleware('permission:members.update')
            ->name('status.update');

        Route::post('create-login', [MemberUserController::class, 'store'])
            ->middleware('role:super-admin')
            ->name('create-login');
    });

Route::middleware('permission:members.import')->group(function (): void {
    Route::get('member-imports/create', [MemberImportController::class, 'create'])
        ->name('member-imports.create');
    Route::post('member-imports/preview', [MemberImportController::class, 'preview'])
        ->name('member-imports.preview');
    Route::post('member-imports', [MemberImportController::class, 'store'])
        ->name('member-imports.store');

    Route::get('member-imports/{importBatch}', [ImportBatchController::class, 'show'])
        ->name('member-imports.show');

    Route::get('member-imports/{importBatch}/errors', [ImportErrorController::class, 'index'])
        ->name('member-imports.errors.index');
});

Route::middleware('permission:members.export')->group(function (): void {
    Route::get('members-export', MemberExportController::class)->name('members.export');
});
