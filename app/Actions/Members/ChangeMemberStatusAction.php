<?php

declare(strict_types=1);

namespace App\Actions\Members;

use App\Actions\Members\Concerns\InteractsWithMemberData;
use App\Enums\MemberStatus;
use App\Models\Member;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class ChangeMemberStatusAction
{
    use InteractsWithMemberData;

    /**
     * @var array<string, list<MemberStatus>>
     */
    private const ALLOWED_TRANSITIONS = [
        'active' => [
            MemberStatus::Inactive,
            MemberStatus::Honorary,
            MemberStatus::Suspended,
            MemberStatus::Deceased,
            MemberStatus::Transferred,
        ],
        'inactive' => [
            MemberStatus::Active,
            MemberStatus::Deceased,
        ],
        'honorary' => [
            MemberStatus::Active,
            MemberStatus::Inactive,
            MemberStatus::Deceased,
        ],
        'suspended' => [
            MemberStatus::Active,
            MemberStatus::Inactive,
            MemberStatus::Deceased,
        ],
        'transferred' => [
            MemberStatus::Active,
            MemberStatus::Inactive,
        ],
        'deceased' => [],
        'archived' => [],
    ];

    public function execute(User $actor, Member $member, MemberStatus $status, ?string $reason = null): Member
    {
        if ($status === MemberStatus::Archived) {
            throw ValidationException::withMessages([
                'status' => ['Use ArchiveMemberAction to archive a member.'],
            ]);
        }

        if ($member->status === MemberStatus::Archived) {
            throw ValidationException::withMessages([
                'status' => ['Restore the member before changing status.'],
            ]);
        }

        if ($member->status === $status) {
            return $member->fresh($this->memberRelationsToLoad());
        }

        if ($member->status === MemberStatus::Deceased && $status === MemberStatus::Active) {
            throw ValidationException::withMessages([
                'status' => ['A deceased member cannot be reactivated through a status change.'],
            ]);
        }

        $allowed = self::ALLOWED_TRANSITIONS[$member->status->value] ?? [];

        if (! in_array($status, $allowed, true)) {
            throw ValidationException::withMessages([
                'status' => [
                    sprintf(
                        'Cannot change member status from %s to %s.',
                        $member->status->label(),
                        $status->label(),
                    ),
                ],
            ]);
        }

        return DB::transaction(function () use ($actor, $member, $status, $reason): Member {
            $previousStatus = $member->status;
            $previousMemberType = $member->member_type;

            $member->update([
                'status' => $status,
                'updated_by' => $actor->id,
            ]);

            $member->refresh();

            $this->recordMembershipHistory(
                member: $member,
                actor: $actor,
                changeType: $this->resolveStatusChangeType($previousStatus, $status),
                previousStatus: $previousStatus,
                previousMemberType: $previousMemberType,
                reason: $reason,
            );

            activity()
                ->causedBy($actor)
                ->performedOn($member)
                ->withProperties([
                    'previous_status' => $previousStatus->value,
                    'new_status' => $status->value,
                    'reason' => $reason,
                ])
                ->log('member.status_changed');

            return $member->fresh($this->memberRelationsToLoad());
        });
    }
}
