<?php

declare(strict_types=1);

namespace App\Actions\Members;

use App\Actions\Members\Concerns\InteractsWithMemberData;
use App\Enums\MembershipChangeType;
use App\Models\Member;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

final class UpdateMemberAction
{
    use InteractsWithMemberData;

    /**
     * @var list<string>
     */
    private const SELF_SERVICE_PROTECTED_FIELDS = [
        'official_member_id',
        'club_id',
        'status',
        'member_type',
        'member_since',
        'classification_id',
    ];

    public function __construct(
        private readonly UploadMemberPhotoAction $uploadMemberPhotoAction,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function execute(User $actor, Member $member, array $data, bool $isSelfService = false): Member
    {
        if ($isSelfService) {
            foreach (self::SELF_SERVICE_PROTECTED_FIELDS as $field) {
                unset($data[$field]);
            }
        }

        return DB::transaction(function () use ($actor, $member, $data): Member {
            $previousStatus = $member->status;
            $previousMemberType = $member->member_type;
            $previousClubId = $member->club_id;

            $memberAttributes = $this->extractMemberAttributes($data, forUpdate: true);

            if ($memberAttributes !== []) {
                $memberAttributes['updated_by'] = $actor->id;
                $member->update($memberAttributes);
                $member->refresh();
            }

            if (array_key_exists('club_id', $memberAttributes) && $member->club_id !== $previousClubId) {
                $this->recordMembershipHistory(
                    member: $member,
                    actor: $actor,
                    changeType: MembershipChangeType::Transferred,
                    previousStatus: $previousStatus,
                    previousMemberType: $previousMemberType,
                    previousClubId: $previousClubId,
                );
            }

            if (array_key_exists('member_type', $memberAttributes) && $member->member_type !== $previousMemberType) {
                $this->recordMembershipHistory(
                    member: $member,
                    actor: $actor,
                    changeType: MembershipChangeType::MemberTypeChanged,
                    previousStatus: $previousStatus,
                    previousMemberType: $previousMemberType,
                );
            }

            if (array_key_exists('status', $memberAttributes) && $member->status !== $previousStatus) {
                $this->recordMembershipHistory(
                    member: $member,
                    actor: $actor,
                    changeType: $this->resolveStatusChangeType($previousStatus, $member->status),
                    previousStatus: $previousStatus,
                    previousMemberType: $previousMemberType,
                );
            }

            if (array_key_exists('contacts', $data) && is_array($data['contacts'])) {
                $this->syncContacts($member, $actor, $data['contacts']);
            }

            if (array_key_exists('addresses', $data) && is_array($data['addresses'])) {
                $this->syncAddresses($member, $actor, $data['addresses']);
            }

            if (array_key_exists('emergency_contacts', $data) && is_array($data['emergency_contacts'])) {
                $this->syncEmergencyContacts($member, $actor, $data['emergency_contacts']);
            }

            if (array_key_exists('employments', $data) && is_array($data['employments'])) {
                $this->syncEmployments($member, $actor, $data['employments']);
            }

            if (($data['photo'] ?? null) instanceof UploadedFile) {
                $this->uploadMemberPhotoAction->execute($actor, $member, $data['photo']);
            }

            activity()
                ->causedBy($actor)
                ->performedOn($member)
                ->withProperties([
                    'updated_fields' => array_keys($memberAttributes),
                ])
                ->log('member.updated');

            return $member->fresh($this->memberRelationsToLoad());
        });
    }
}
