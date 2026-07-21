<?php

declare(strict_types=1);

namespace App\Actions\Members\Concerns;

use App\Enums\AddressType;
use App\Enums\ContactType;
use App\Enums\MemberStatus;
use App\Enums\MemberType;
use App\Enums\MembershipChangeType;
use App\Enums\VisibilityLevel;
use App\Models\EmergencyContact;
use App\Models\Member;
use App\Models\MemberAddress;
use App\Models\MemberContact;
use App\Models\MemberEmployment;
use App\Models\MembershipHistory;
use App\Models\User;
use App\Support\EmailNormalizer;
use App\Support\PhoneNumberNormalizer;
use BackedEnum;

trait InteractsWithMemberData
{
    /**
     * @var list<string>
     */
    private const MEMBER_SCALAR_FIELDS = [
        'club_id',
        'classification_id',
        'official_member_id',
        'first_name',
        'middle_name',
        'last_name',
        'preferred_name',
        'family_listing',
        'member_type',
        'status',
        'member_since',
        'birthday_month',
        'birthday_day',
        'anniversary_month',
        'anniversary_day',
        'occupation',
        'notes',
    ];

    /**
     * @return array<string, mixed>
     */
    protected function defaultPrivacySettings(): array
    {
        return [
            'show_email' => false,
            'show_cell_phone' => false,
            'show_home_phone' => false,
            'show_office_phone' => false,
            'show_home_address' => false,
            'show_business_details' => true,
            'show_birthday' => false,
            'show_anniversary' => false,
            'show_classification' => true,
            'show_occupation' => true,
            'show_profile_photo' => true,
            'show_emergency_contacts' => false,
            'directory_visibility' => VisibilityLevel::ClubMembers,
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function extractMemberAttributes(array $data, bool $forUpdate = false): array
    {
        $attributes = [];

        foreach (self::MEMBER_SCALAR_FIELDS as $field) {
            if ($forUpdate && ! array_key_exists($field, $data)) {
                continue;
            }

            if (! $forUpdate && ! array_key_exists($field, $data)) {
                continue;
            }

            $value = $data[$field];

            $attributes[$field] = match ($field) {
                'member_type' => $this->resolveEnum($value, MemberType::class),
                'status' => $this->resolveEnum($value, MemberStatus::class),
                default => $value,
            };
        }

        return $attributes;
    }

    /**
     * @template T of BackedEnum
     *
     * @param  class-string<T>  $enumClass
     * @return T|null
     */
    protected function resolveEnum(mixed $value, string $enumClass): mixed
    {
        if ($value === null) {
            return null;
        }

        if ($value instanceof $enumClass) {
            return $value;
        }

        return $enumClass::from((string) $value);
    }

    protected function normaliseContactValue(ContactType $type, string $value): ?string
    {
        if ($type->isEmail()) {
            return EmailNormalizer::normalize($value);
        }

        if ($type->isPhone()) {
            return PhoneNumberNormalizer::normalize($value);
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : strtolower($trimmed);
    }

    /**
     * @param  array<string, mixed>  $contactData
     * @return array<string, mixed>
     */
    protected function mapContactAttributes(array $contactData, Member $member, User $actor): array
    {
        $type = $this->resolveEnum($contactData['contact_type'], ContactType::class);
        $contactValue = (string) $contactData['contact_value'];

        return [
            'member_id' => $member->id,
            'contact_type' => $type,
            'contact_value' => $contactValue,
            'normalised_value' => $this->normaliseContactValue($type, $contactValue),
            'label' => $contactData['label'] ?? null,
            'is_primary' => (bool) ($contactData['is_primary'] ?? false),
            'is_verified' => (bool) ($contactData['is_verified'] ?? false),
            'visibility' => $this->resolveEnum(
                $contactData['visibility'] ?? VisibilityLevel::ClubMembers,
                VisibilityLevel::class,
            ),
            'updated_by' => $actor->id,
        ];
    }

    /**
     * @param  array<int, array<string, mixed>>  $contacts
     */
    protected function createContacts(Member $member, User $actor, array $contacts): void
    {
        foreach ($contacts as $contactData) {
            $attributes = $this->mapContactAttributes($contactData, $member, $actor);
            $attributes['created_by'] = $actor->id;

            $member->contacts()->create($attributes);
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $contacts
     */
    protected function syncContacts(Member $member, User $actor, array $contacts): void
    {
        $keepIds = [];

        foreach ($contacts as $contactData) {
            $attributes = $this->mapContactAttributes($contactData, $member, $actor);

            if (! empty($contactData['id'])) {
                /** @var MemberContact|null $contact */
                $contact = $member->contacts()->find($contactData['id']);

                if ($contact !== null) {
                    $contact->update($attributes);
                    $keepIds[] = $contact->id;

                    continue;
                }
            }

            $attributes['created_by'] = $actor->id;
            $contact = $member->contacts()->create($attributes);
            $keepIds[] = $contact->id;
        }

        $member->contacts()
            ->when($keepIds !== [], fn ($query) => $query->whereNotIn('id', $keepIds))
            ->when($keepIds === [], fn ($query) => $query)
            ->get()
            ->each->delete();
    }

    /**
     * @param  array<string, mixed>  $addressData
     * @return array<string, mixed>
     */
    protected function mapAddressAttributes(array $addressData, Member $member, User $actor): array
    {
        return [
            'member_id' => $member->id,
            'address_type' => $this->resolveEnum($addressData['address_type'], AddressType::class),
            'address_line_1' => $addressData['address_line_1'],
            'address_line_2' => $addressData['address_line_2'] ?? null,
            'suburb' => $addressData['suburb'] ?? null,
            'city' => $addressData['city'] ?? null,
            'province' => $addressData['province'] ?? null,
            'country' => $addressData['country'] ?? null,
            'postal_code' => $addressData['postal_code'] ?? null,
            'latitude' => $addressData['latitude'] ?? null,
            'longitude' => $addressData['longitude'] ?? null,
            'is_primary' => (bool) ($addressData['is_primary'] ?? false),
            'visibility' => $this->resolveEnum(
                $addressData['visibility'] ?? VisibilityLevel::ClubMembers,
                VisibilityLevel::class,
            ),
            'updated_by' => $actor->id,
        ];
    }

    /**
     * @param  array<int, array<string, mixed>>  $addresses
     */
    protected function createAddresses(Member $member, User $actor, array $addresses): void
    {
        foreach ($addresses as $addressData) {
            $attributes = $this->mapAddressAttributes($addressData, $member, $actor);
            $attributes['created_by'] = $actor->id;

            $member->addresses()->create($attributes);
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $addresses
     */
    protected function syncAddresses(Member $member, User $actor, array $addresses): void
    {
        $keepIds = [];

        foreach ($addresses as $addressData) {
            $attributes = $this->mapAddressAttributes($addressData, $member, $actor);

            if (! empty($addressData['id'])) {
                /** @var MemberAddress|null $address */
                $address = $member->addresses()->find($addressData['id']);

                if ($address !== null) {
                    $address->update($attributes);
                    $keepIds[] = $address->id;

                    continue;
                }
            }

            $attributes['created_by'] = $actor->id;
            $address = $member->addresses()->create($attributes);
            $keepIds[] = $address->id;
        }

        $member->addresses()
            ->when($keepIds !== [], fn ($query) => $query->whereNotIn('id', $keepIds))
            ->when($keepIds === [], fn ($query) => $query)
            ->get()
            ->each->delete();
    }

    /**
     * @param  array<string, mixed>  $emergencyData
     * @return array<string, mixed>
     */
    protected function mapEmergencyContactAttributes(array $emergencyData, Member $member, User $actor): array
    {
        return [
            'member_id' => $member->id,
            'name' => $emergencyData['name'],
            'relationship' => $emergencyData['relationship'] ?? null,
            'phone' => $emergencyData['phone'] ?? null,
            'alternative_phone' => $emergencyData['alternative_phone'] ?? null,
            'email' => $emergencyData['email'] ?? null,
            'address' => $emergencyData['address'] ?? null,
            'is_primary' => (bool) ($emergencyData['is_primary'] ?? false),
            'visibility' => $this->resolveEnum(
                $emergencyData['visibility'] ?? VisibilityLevel::Private,
                VisibilityLevel::class,
            ),
            'updated_by' => $actor->id,
        ];
    }

    /**
     * @param  array<int, array<string, mixed>>  $emergencyContacts
     */
    protected function createEmergencyContacts(Member $member, User $actor, array $emergencyContacts): void
    {
        foreach ($emergencyContacts as $emergencyData) {
            $attributes = $this->mapEmergencyContactAttributes($emergencyData, $member, $actor);
            $attributes['created_by'] = $actor->id;

            $member->emergencyContacts()->create($attributes);
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $emergencyContacts
     */
    protected function syncEmergencyContacts(Member $member, User $actor, array $emergencyContacts): void
    {
        $keepIds = [];

        foreach ($emergencyContacts as $emergencyData) {
            $attributes = $this->mapEmergencyContactAttributes($emergencyData, $member, $actor);

            if (! empty($emergencyData['id'])) {
                /** @var EmergencyContact|null $emergencyContact */
                $emergencyContact = $member->emergencyContacts()->find($emergencyData['id']);

                if ($emergencyContact !== null) {
                    $emergencyContact->update($attributes);
                    $keepIds[] = $emergencyContact->id;

                    continue;
                }
            }

            $attributes['created_by'] = $actor->id;
            $emergencyContact = $member->emergencyContacts()->create($attributes);
            $keepIds[] = $emergencyContact->id;
        }

        $member->emergencyContacts()
            ->when($keepIds !== [], fn ($query) => $query->whereNotIn('id', $keepIds))
            ->when($keepIds === [], fn ($query) => $query)
            ->get()
            ->each->delete();
    }

    /**
     * @param  array<string, mixed>  $employmentData
     * @return array<string, mixed>
     */
    protected function mapEmploymentAttributes(array $employmentData, Member $member, User $actor): array
    {
        return [
            'member_id' => $member->id,
            'organisation_id' => $employmentData['organisation_id'] ?? null,
            'organisation_name' => $employmentData['organisation_name'] ?? null,
            'position' => $employmentData['position'] ?? null,
            'department' => $employmentData['department'] ?? null,
            'business_address' => $employmentData['business_address'] ?? null,
            'office_phone' => $employmentData['office_phone'] ?? null,
            'website' => $employmentData['website'] ?? null,
            'started_at' => $employmentData['started_at'] ?? null,
            'ended_at' => $employmentData['ended_at'] ?? null,
            'is_current' => (bool) ($employmentData['is_current'] ?? false),
            'visibility' => $this->resolveEnum(
                $employmentData['visibility'] ?? VisibilityLevel::ClubMembers,
                VisibilityLevel::class,
            ),
            'updated_by' => $actor->id,
        ];
    }

    /**
     * @param  array<int, array<string, mixed>>  $employments
     */
    protected function createEmployments(Member $member, User $actor, array $employments): void
    {
        foreach ($employments as $employmentData) {
            $attributes = $this->mapEmploymentAttributes($employmentData, $member, $actor);
            $attributes['created_by'] = $actor->id;

            /** @var MemberEmployment $employment */
            $employment = $member->employments()->create($attributes);

            if ($employment->is_current) {
                $this->unsetOtherCurrentEmployments($member, $actor, $employment->id);
            }
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $employments
     */
    protected function syncEmployments(Member $member, User $actor, array $employments): void
    {
        $keepIds = [];

        foreach ($employments as $employmentData) {
            $attributes = $this->mapEmploymentAttributes($employmentData, $member, $actor);

            if (! empty($employmentData['id'])) {
                /** @var MemberEmployment|null $employment */
                $employment = $member->employments()->find($employmentData['id']);

                if ($employment !== null) {
                    $employment->update($attributes);
                    $keepIds[] = $employment->id;

                    if ($employment->is_current) {
                        $this->unsetOtherCurrentEmployments($member, $actor, $employment->id);
                    }

                    continue;
                }
            }

            $attributes['created_by'] = $actor->id;
            /** @var MemberEmployment $employment */
            $employment = $member->employments()->create($attributes);
            $keepIds[] = $employment->id;

            if ($employment->is_current) {
                $this->unsetOtherCurrentEmployments($member, $actor, $employment->id);
            }
        }

        $member->employments()
            ->when($keepIds !== [], fn ($query) => $query->whereNotIn('id', $keepIds))
            ->when($keepIds === [], fn ($query) => $query)
            ->get()
            ->each->delete();
    }

    protected function unsetOtherCurrentEmployments(Member $member, User $actor, ?int $exceptId = null): void
    {
        $member->employments()
            ->when($exceptId !== null, fn ($query) => $query->where('id', '!=', $exceptId))
            ->where('is_current', true)
            ->update([
                'is_current' => false,
                'updated_by' => $actor->id,
            ]);
    }

    protected function recordMembershipHistory(
        Member $member,
        User $actor,
        MembershipChangeType $changeType,
        ?MemberStatus $previousStatus = null,
        ?MemberType $previousMemberType = null,
        ?int $previousClubId = null,
        ?string $reason = null,
        ?string $notes = null,
    ): MembershipHistory {
        return MembershipHistory::query()->create([
            'member_id' => $member->id,
            'club_id' => $member->club_id,
            'previous_club_id' => $previousClubId,
            'member_type' => $member->member_type,
            'previous_member_type' => $previousMemberType,
            'status' => $member->status,
            'previous_status' => $previousStatus,
            'change_type' => $changeType,
            'effective_date' => now()->toDateString(),
            'reason' => $reason,
            'notes' => $notes,
            'changed_by' => $actor->id,
        ]);
    }

    protected function resolveStatusChangeType(MemberStatus $previousStatus, MemberStatus $newStatus): MembershipChangeType
    {
        if ($newStatus === MemberStatus::Deceased) {
            return MembershipChangeType::Deceased;
        }

        if ($newStatus === MemberStatus::Inactive && in_array($previousStatus, [
            MemberStatus::Active,
            MemberStatus::Honorary,
            MemberStatus::Suspended,
        ], true)) {
            return MembershipChangeType::Resigned;
        }

        return MembershipChangeType::StatusChanged;
    }

    /**
     * @return list<string>
     */
    protected function memberRelationsToLoad(): array
    {
        return [
            'club',
            'classification',
            'contacts',
            'addresses',
            'emergencyContacts',
            'employments',
            'privacySetting',
        ];
    }

}
