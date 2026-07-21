<?php

declare(strict_types=1);

namespace App\Actions\Members;

use App\Actions\Members\Concerns\InteractsWithMemberData;
use App\Enums\MemberStatus;
use App\Enums\MembershipChangeType;
use App\Models\Member;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class RestoreMemberAction
{
    use InteractsWithMemberData;

    public function execute(User $actor, Member $member, ?string $reason = null): Member
    {
        return DB::transaction(function () use ($actor, $member, $reason): Member {
            $previousStatus = $member->status;

            $member->update([
                'status' => MemberStatus::Active,
                'archived_at' => null,
                'archived_by' => null,
                'updated_by' => $actor->id,
            ]);

            $member->refresh();

            $this->recordMembershipHistory(
                member: $member,
                actor: $actor,
                changeType: MembershipChangeType::Restored,
                previousStatus: $previousStatus,
                reason: $reason,
            );

            activity()
                ->causedBy($actor)
                ->performedOn($member)
                ->withProperties([
                    'previous_status' => $previousStatus->value,
                    'reason' => $reason,
                ])
                ->log('member.restored');

            return $member->fresh($this->memberRelationsToLoad());
        });
    }
}
