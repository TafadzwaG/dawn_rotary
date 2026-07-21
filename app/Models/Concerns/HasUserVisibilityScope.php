<?php

declare(strict_types=1);

namespace App\Models\Concerns;

use App\Enums\RoleName;
use App\Models\Club;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

trait HasUserVisibilityScope
{
    /**
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        if ($user->isSuperAdmin()) {
            return $query;
        }

        if ($user->hasRole(RoleName::DistrictOfficer->value) && $user->district_id !== null) {
            return $query->whereHas('club', function (Builder $clubQuery) use ($user): void {
                $clubQuery->where('district_id', $user->district_id);
            });
        }

        if ($user->club_id !== null) {
            return $query->where('club_id', $user->club_id);
        }

        if ($user->member_id !== null && $query->getModel()->getTable() === 'members') {
            return $query->whereKey($user->member_id);
        }

        return $query->whereRaw('1 = 0');
    }

    /**
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeInUserDistrict(Builder $query, User $user): Builder
    {
        if ($user->isSuperAdmin()) {
            return $query;
        }

        if ($user->district_id === null) {
            return $query->whereRaw('1 = 0');
        }

        return $query->where('district_id', $user->district_id);
    }

    /**
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeInUserClub(Builder $query, User $user): Builder
    {
        if ($user->isSuperAdmin()) {
            return $query;
        }

        if ($user->hasRole(RoleName::DistrictOfficer->value) && $user->district_id !== null) {
            return $query->whereIn(
                'club_id',
                Club::query()->where('district_id', $user->district_id)->select('id'),
            );
        }

        if ($user->club_id === null) {
            return $query->whereRaw('1 = 0');
        }

        return $query->where('club_id', $user->club_id);
    }
}
