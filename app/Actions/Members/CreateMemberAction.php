<?php

declare(strict_types=1);

namespace App\Actions\Members;

use App\Actions\Members\Concerns\InteractsWithMemberData;
use App\Enums\MembershipChangeType;
use App\Enums\VisibilityLevel;
use App\Models\Member;
use App\Models\MemberPrivacySetting;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

final class CreateMemberAction
{
    use InteractsWithMemberData;

    public function __construct(
        private readonly UploadMemberPhotoAction $uploadMemberPhotoAction,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function execute(User $actor, array $data): Member
    {
        return DB::transaction(function () use ($actor, $data): Member {
            $memberAttributes = $this->extractMemberAttributes($data);
            $memberAttributes['created_by'] = $actor->id;
            $memberAttributes['updated_by'] = $actor->id;

            /** @var Member $member */
            $member = Member::query()->create($memberAttributes);

            if (! empty($data['contacts']) && is_array($data['contacts'])) {
                $this->createContacts($member, $actor, $data['contacts']);
            }

            if (! empty($data['addresses']) && is_array($data['addresses'])) {
                $this->createAddresses($member, $actor, $data['addresses']);
            }

            if (! empty($data['emergency_contacts']) && is_array($data['emergency_contacts'])) {
                $this->createEmergencyContacts($member, $actor, $data['emergency_contacts']);
            }

            if (! empty($data['employments']) && is_array($data['employments'])) {
                $this->createEmployments($member, $actor, $data['employments']);
            }

            $privacyOverrides = is_array($data['privacy'] ?? null) ? $data['privacy'] : [];

            if (array_key_exists('directory_visibility', $privacyOverrides)) {
                $privacyOverrides['directory_visibility'] = $this->resolveEnum(
                    $privacyOverrides['directory_visibility'],
                    VisibilityLevel::class,
                );
            }

            MemberPrivacySetting::query()->create(array_merge(
                $this->defaultPrivacySettings(),
                $privacyOverrides,
                [
                    'member_id' => $member->id,
                    'created_by' => $actor->id,
                    'updated_by' => $actor->id,
                ],
            ));

            $this->recordMembershipHistory(
                member: $member,
                actor: $actor,
                changeType: MembershipChangeType::Joined,
            );

            if (($data['photo'] ?? null) instanceof UploadedFile) {
                $this->uploadMemberPhotoAction->execute($actor, $member, $data['photo']);
            }

            activity()
                ->causedBy($actor)
                ->performedOn($member)
                ->withProperties([
                    'club_id' => $member->club_id,
                    'official_member_id' => $member->official_member_id,
                ])
                ->log('member.created');

            return $member->fresh($this->memberRelationsToLoad());
        });
    }
}
