<?php

declare(strict_types=1);

namespace App\Actions\Members;

use App\Actions\Members\Concerns\InteractsWithMemberData;
use App\Enums\MembershipChangeType;
use App\Models\Club;
use App\Models\Member;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class TransferMemberAction
{
    use InteractsWithMemberData;

    public function execute(User $actor, Member $member, int $destinationClubId, ?string $reason = null): Member
    {
        if ($member->club_id === $destinationClubId) {
            throw ValidationException::withMessages([
                'destination_club_id' => ['The member already belongs to this club.'],
            ]);
        }

        Club::query()->findOrFail($destinationClubId);

        return DB::transaction(function () use ($actor, $member, $destinationClubId, $reason): Member {
            $previousClubId = $member->club_id;
            $previousStatus = $member->status;
            $previousMemberType = $member->member_type;

            $member->update([
                'club_id' => $destinationClubId,
                'updated_by' => $actor->id,
            ]);

            $member->refresh();

            $member->user?->update([
                'club_id' => $destinationClubId,
            ]);

            $this->recordMembershipHistory(
                member: $member,
                actor: $actor,
                changeType: MembershipChangeType::Transferred,
                previousStatus: $previousStatus,
                previousMemberType: $previousMemberType,
                previousClubId: $previousClubId,
                reason: $reason,
            );

            activity()
                ->causedBy($actor)
                ->performedOn($member)
                ->withProperties([
                    'previous_club_id' => $previousClubId,
                    'destination_club_id' => $destinationClubId,
                    'reason' => $reason,
                ])
                ->log('member.transferred');

            return $member->fresh($this->memberRelationsToLoad());
        });
    }
}
