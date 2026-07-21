<?php

declare(strict_types=1);

namespace App\Providers;

use App\Enums\RoleName;
use App\Models\User;
use App\Policies\AuditLogPolicy;
use App\Policies\ClassificationPolicy;
use App\Policies\ClubPolicy;
use App\Policies\DistrictPolicy;
use App\Policies\EmergencyContactPolicy;
use App\Policies\ImportBatchPolicy;
use App\Policies\MemberAddressPolicy;
use App\Policies\MemberContactPolicy;
use App\Policies\MemberDocumentPolicy;
use App\Policies\MemberEmploymentPolicy;
use App\Policies\MemberPolicy;
use App\Policies\MemberPrivacySettingPolicy;
use App\Policies\OrganisationPolicy;
use App\Policies\ReportPolicy;
use App\Policies\SettingPolicy;
use App\Policies\UserPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use Spatie\Activitylog\Models\Activity;

class AppServiceProvider extends ServiceProvider
{
    /**
     * @var array<class-string, class-string>
     */
    protected array $policies = [
        User::class => UserPolicy::class,
        \App\Models\District::class => DistrictPolicy::class,
        \App\Models\Club::class => ClubPolicy::class,
        \App\Models\Member::class => MemberPolicy::class,
        \App\Models\MemberContact::class => MemberContactPolicy::class,
        \App\Models\MemberAddress::class => MemberAddressPolicy::class,
        \App\Models\EmergencyContact::class => EmergencyContactPolicy::class,
        \App\Models\MemberEmployment::class => MemberEmploymentPolicy::class,
        \App\Models\MemberDocument::class => MemberDocumentPolicy::class,
        \App\Models\MemberPrivacySetting::class => MemberPrivacySettingPolicy::class,
        \App\Models\Classification::class => ClassificationPolicy::class,
        \App\Models\Organisation::class => OrganisationPolicy::class,
        \App\Models\ImportBatch::class => ImportBatchPolicy::class,
        \App\Models\Setting::class => SettingPolicy::class,
        Activity::class => AuditLogPolicy::class,
    ];

    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        foreach ($this->policies as $model => $policy) {
            Gate::policy($model, $policy);
        }

        Gate::define('viewReports', [ReportPolicy::class, 'view']);
        Gate::define('exportReports', [ReportPolicy::class, 'export']);

        Gate::before(function (User $user, string $ability): ?bool {
            return $user->hasRole(RoleName::SuperAdmin->value) ? true : null;
        });

        Route::bind('member', function (string $value) {
            $user = auth()->user();
            abort_unless($user, 403);
            $member = \App\Models\Member::query()->visibleTo($user)->whereKey($value)->first();
            abort_unless($member, 404);

            return $member;
        });
    }
}
