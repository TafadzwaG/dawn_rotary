<?php

declare(strict_types=1);

namespace App\Actions\Members;

use App\Actions\Members\Concerns\InteractsWithMemberData;
use App\Enums\VisibilityLevel;
use App\Models\Member;
use App\Models\MemberPrivacySetting;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class UpdateMemberPrivacyAction
{
    use InteractsWithMemberData;

    /**
     * @var list<string>
     */
    private const PRIVACY_FIELDS = [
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
    ];

    /**
     * @param  array<string, mixed>  $data
     */
    public function execute(User $actor, Member $member, array $data): MemberPrivacySetting
    {
        return DB::transaction(function () use ($actor, $member, $data): MemberPrivacySetting {
            /** @var MemberPrivacySetting $privacySetting */
            $privacySetting = $member->privacySetting()->firstOrNew([
                'member_id' => $member->id,
            ]);

            $attributes = [];

            foreach (self::PRIVACY_FIELDS as $field) {
                if (! array_key_exists($field, $data)) {
                    continue;
                }

                $attributes[$field] = $field === 'directory_visibility'
                    ? $this->resolveEnum($data[$field], VisibilityLevel::class)
                    : $data[$field];
            }

            if (! $privacySetting->exists) {
                $attributes = array_merge($this->defaultPrivacySettings(), $attributes, [
                    'member_id' => $member->id,
                    'created_by' => $actor->id,
                ]);
            }

            $attributes['updated_by'] = $actor->id;

            $privacySetting->fill($attributes);
            $privacySetting->save();

            activity()
                ->causedBy($actor)
                ->performedOn($member)
                ->withProperties([
                    'updated_fields' => array_keys($attributes),
                ])
                ->log('member.privacy.updated');

            return $privacySetting->fresh();
        });
    }
}
