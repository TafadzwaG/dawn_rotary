<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\AddressType;
use App\Enums\ContactType;
use App\Enums\PermissionName;
use App\Enums\RoleName;
use App\Enums\VisibilityLevel;
use App\Models\EmergencyContact;
use App\Models\Member;
use App\Models\MemberAddress;
use App\Models\MemberContact;
use App\Models\MemberEmployment;
use App\Models\MemberPrivacySetting;
use App\Models\User;
use Illuminate\Support\Collection;

final class MemberPrivacyService
{
    public function __construct(
        private readonly MemberAccessService $accessService,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function forDirectory(User $viewer, Member $member): array
    {
        $member->loadMissing(['club.district', 'classification', 'privacySetting', 'contacts', 'user']);

        $settings = $member->privacySetting;
        $hasPrivateAccess = $this->hasPrivateAccess($viewer, $member);
        $isOwnProfile = $this->isOwnProfile($viewer, $member);

        if ($hasPrivateAccess) {
            $member->loadMissing(['addresses', 'employments', 'emergencyContacts']);

            return $this->buildFullPayload($viewer, $member, includeEmergencyContacts: true);
        }

        $directoryVisibility = $settings?->directory_visibility ?? VisibilityLevel::ClubMembers;

        if (! $isOwnProfile && ! $this->satisfiesVisibilityLevel($viewer, $member, $directoryVisibility)) {
            return $this->buildMinimalPayload($member);
        }

        $payload = $this->buildBasePayload($member);

        if ($viewer->isSuperAdmin()) {
            $payload = array_merge($payload, $this->loginFields($member));
        }

        if ($this->shouldShow($viewer, $member, $settings, 'show_profile_photo')) {
            $payload = array_merge($payload, $this->photoFields($member));
        }

        if ($this->shouldShow($viewer, $member, $settings, 'show_classification')) {
            $payload['classification'] = $this->formatClassification($member);
        }

        if ($this->shouldShow($viewer, $member, $settings, 'show_occupation')) {
            $payload['occupation'] = $member->occupation;
        }

        $payload['contacts'] = $this->filterContacts(
            $viewer,
            $member,
            $member->contacts,
            $settings,
            directoryMode: true,
        );

        return $payload;
    }

    /**
     * @return array<string, mixed>
     */
    public function forProfile(User $viewer, Member $member): array
    {
        $member->loadMissing([
            'club.district',
            'classification',
            'privacySetting',
            'contacts',
            'addresses',
            'employments',
            'emergencyContacts',
            'user',
        ]);

        if ($this->hasPrivateAccess($viewer, $member)) {
            return $this->buildFullPayload(
                $viewer,
                $member,
                includeEmergencyContacts: $this->canViewEmergencyContacts($viewer, $member, $member->privacySetting),
            );
        }

        $settings = $member->privacySetting;
        $isOwnProfile = $this->isOwnProfile($viewer, $member);

        if ($isOwnProfile) {
            return $this->buildOwnProfilePayload($viewer, $member, $settings);
        }

        $payload = $this->buildBasePayload($member);

        if ($viewer->isSuperAdmin()) {
            $payload = array_merge($payload, $this->loginFields($member));
        } else {
            $payload['has_login'] = $member->user !== null;
        }

        if ($this->shouldShow($viewer, $member, $settings, 'show_profile_photo')) {
            $payload = array_merge($payload, $this->photoFields($member));
        }

        if ($this->shouldShow($viewer, $member, $settings, 'show_classification')) {
            $payload['classification'] = $this->formatClassification($member);
        }

        if ($this->shouldShow($viewer, $member, $settings, 'show_occupation')) {
            $payload['occupation'] = $member->occupation;
        }

        if ($this->shouldShow($viewer, $member, $settings, 'show_birthday')) {
            $payload['birthday_month'] = $member->birthday_month;
            $payload['birthday_day'] = $member->birthday_day;
        }

        if ($this->shouldShow($viewer, $member, $settings, 'show_anniversary')) {
            $payload['anniversary_month'] = $member->anniversary_month;
            $payload['anniversary_day'] = $member->anniversary_day;
        }

        $payload['member_since'] = $member->member_since?->toDateString();
        $payload['member_type'] = $member->member_type?->value;
        $payload['member_type_label'] = $member->member_type?->label();
        $payload['family_listing'] = $member->family_listing;
        $payload['preferred_name'] = $member->preferred_name;
        $payload['middle_name'] = $member->middle_name;

        $payload['contacts'] = $this->filterContacts(
            $viewer,
            $member,
            $member->contacts,
            $settings,
            directoryMode: false,
        );

        if ($this->shouldShow($viewer, $member, $settings, 'show_home_address')) {
            $payload['addresses'] = $this->filterAddresses($viewer, $member, $member->addresses, $settings);
        } else {
            $payload['addresses'] = [];
        }

        if ($this->shouldShow($viewer, $member, $settings, 'show_business_details')) {
            $payload['employments'] = $this->filterEmployments($viewer, $member, $member->employments);
        } else {
            $payload['employments'] = [];
        }

        if ($this->canViewEmergencyContacts($viewer, $member, $settings)) {
            $payload['emergency_contacts'] = $this->filterEmergencyContacts(
                $viewer,
                $member,
                $member->emergencyContacts,
            );
        } else {
            $payload['emergency_contacts'] = [];
        }

        return $payload;
    }

    public function canViewProfilePhoto(User $viewer, Member $member): bool
    {
        $member->loadMissing('privacySetting');

        return $this->shouldShow($viewer, $member, $member->privacySetting, 'show_profile_photo');
    }

    private function hasPrivateAccess(User $viewer, Member $member): bool
    {
        if (! $this->accessService->canAccessMember($viewer, $member)) {
            return false;
        }

        if ($viewer->isSuperAdmin()) {
            return true;
        }

        return $viewer->can(PermissionName::MembersViewPrivate->value);
    }

    private function isOwnProfile(User $viewer, Member $member): bool
    {
        return $this->accessService->isOwnMemberProfile($viewer, $member);
    }

    private function satisfiesVisibilityLevel(User $viewer, Member $member, VisibilityLevel $level): bool
    {
        if ($this->hasPrivateAccess($viewer, $member) || $this->isOwnProfile($viewer, $member)) {
            return true;
        }

        return match ($level) {
            VisibilityLevel::Public => true,
            VisibilityLevel::ClubMembers => $this->accessService->canAccessMember($viewer, $member),
            VisibilityLevel::ClubOfficers => $this->accessService->isClubOfficer($viewer)
                && $this->accessService->canAccessMember($viewer, $member),
            VisibilityLevel::DistrictOfficers => (
                $viewer->isSuperAdmin() || $viewer->hasRole(RoleName::DistrictOfficer->value)
            ) && $this->accessService->canAccessMember($viewer, $member),
            VisibilityLevel::Private => false,
        };
    }

    private function canViewEmergencyContacts(User $viewer, Member $member, ?MemberPrivacySetting $settings): bool
    {
        if ($this->hasPrivateAccess($viewer, $member)) {
            return true;
        }

        if ($this->isOwnProfile($viewer, $member)) {
            return true;
        }

        if (
            $viewer->can(PermissionName::MembersViewEmergencyContacts->value)
            && $this->accessService->canAccessMember($viewer, $member)
        ) {
            return true;
        }

        $showEmergencyContacts = $settings?->show_emergency_contacts ?? false;

        return $showEmergencyContacts
            && $this->accessService->isClubOfficer($viewer)
            && $this->accessService->canAccessMember($viewer, $member);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildMinimalPayload(Member $member): array
    {
        return [
            'id' => $member->id,
            'first_name' => $member->first_name,
            'last_name' => $member->last_name,
            'full_name' => $member->full_name,
            'club' => $this->formatClub($member),
            'status' => $member->status?->value,
            'status_label' => $member->status?->label(),
            'is_directory_restricted' => true,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildBasePayload(Member $member): array
    {
        return [
            'id' => $member->id,
            'official_member_id' => $member->official_member_id,
            'first_name' => $member->first_name,
            'last_name' => $member->last_name,
            'full_name' => $member->full_name,
            'club' => $this->formatClub($member),
            'status' => $member->status?->value,
            'status_label' => $member->status?->label(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildOwnProfilePayload(User $viewer, Member $member, ?MemberPrivacySetting $settings): array
    {
        $payload = $this->buildFullPayload(
            $viewer,
            $member,
            includeEmergencyContacts: $this->canViewEmergencyContacts($viewer, $member, $settings),
        );

        unset($payload['notes']);

        return $payload;
    }

    /**
     * @return array<string, mixed>
     */
    private function buildFullPayload(User $viewer, Member $member, bool $includeEmergencyContacts): array
    {
        return [
            'id' => $member->id,
            'official_member_id' => $member->official_member_id,
            'first_name' => $member->first_name,
            'middle_name' => $member->middle_name,
            'last_name' => $member->last_name,
            'preferred_name' => $member->preferred_name,
            'family_listing' => $member->family_listing,
            'full_name' => $member->full_name,
            ...$this->photoFields($member),
            ...$this->loginFields($member),
            'member_type' => $member->member_type?->value,
            'member_type_label' => $member->member_type?->label(),
            'status' => $member->status?->value,
            'status_label' => $member->status?->label(),
            'member_since' => $member->member_since?->toDateString(),
            'birthday_month' => $member->birthday_month,
            'birthday_day' => $member->birthday_day,
            'anniversary_month' => $member->anniversary_month,
            'anniversary_day' => $member->anniversary_day,
            'occupation' => $member->occupation,
            'notes' => $member->notes,
            'archived_at' => $member->archived_at?->toIso8601String(),
            'created_at' => $member->created_at?->toIso8601String(),
            'updated_at' => $member->updated_at?->toIso8601String(),
            'club' => $this->formatClub($member),
            'classification' => $this->formatClassification($member),
            'contacts' => $member->contacts
                ->map(fn (MemberContact $contact): array => $this->formatContact($contact))
                ->values()
                ->all(),
            'addresses' => $member->addresses
                ->map(fn (MemberAddress $address): array => $this->formatAddress($address))
                ->values()
                ->all(),
            'employments' => $member->employments
                ->map(fn (MemberEmployment $employment): array => $this->formatEmployment($employment))
                ->values()
                ->all(),
            'emergency_contacts' => $includeEmergencyContacts
                ? $member->emergencyContacts
                    ->map(fn (EmergencyContact $contact): array => $this->formatEmergencyContact($contact))
                    ->values()
                    ->all()
                : [],
            'privacy_setting' => $member->privacySetting !== null
                ? $this->formatPrivacySetting($member->privacySetting)
                : null,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function formatClub(Member $member): ?array
    {
        $club = $member->club;

        if ($club === null) {
            return null;
        }

        return [
            'id' => $club->id,
            'name' => $club->name,
            'code' => $club->code,
            'district' => $club->district !== null ? [
                'id' => $club->district->id,
                'name' => $club->district->name,
                'code' => $club->district->code,
            ] : null,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function formatClassification(Member $member): ?array
    {
        $classification = $member->classification;

        if ($classification === null) {
            return null;
        }

        return [
            'id' => $classification->id,
            'name' => $classification->name,
            'code' => $classification->code,
        ];
    }

    /**
     * @param  Collection<int, MemberContact>  $contacts
     * @return list<array<string, mixed>>
     */
    private function filterContacts(
        User $viewer,
        Member $member,
        Collection $contacts,
        ?MemberPrivacySetting $settings,
        bool $directoryMode,
    ): array {
        return $contacts
            ->filter(function (MemberContact $contact) use ($viewer, $member, $settings, $directoryMode): bool {
                if (! $this->contactAllowedByPrivacyFlag($contact, $settings)) {
                    return false;
                }

                if ($directoryMode && ! $this->contactAllowedInDirectory($contact)) {
                    return false;
                }

                return $this->satisfiesVisibilityLevel(
                    $viewer,
                    $member,
                    $contact->visibility ?? VisibilityLevel::ClubMembers,
                );
            })
            ->map(fn (MemberContact $contact): array => $this->formatContact($contact))
            ->values()
            ->all();
    }

    /**
     * @param  Collection<int, MemberAddress>  $addresses
     * @return list<array<string, mixed>>
     */
    private function filterAddresses(
        User $viewer,
        Member $member,
        Collection $addresses,
        ?MemberPrivacySetting $settings,
    ): array {
        return $addresses
            ->filter(function (MemberAddress $address) use ($viewer, $member, $settings): bool {
                if ($address->address_type === AddressType::Business && ! $this->privacyFlag($settings, 'show_business_details')) {
                    return false;
                }

                if ($address->address_type === AddressType::Home && ! $this->privacyFlag($settings, 'show_home_address')) {
                    return false;
                }

                return $this->satisfiesVisibilityLevel(
                    $viewer,
                    $member,
                    $address->visibility ?? VisibilityLevel::ClubOfficers,
                );
            })
            ->map(fn (MemberAddress $address): array => $this->formatAddress($address))
            ->values()
            ->all();
    }

    /**
     * @param  Collection<int, MemberEmployment>  $employments
     * @return list<array<string, mixed>>
     */
    private function filterEmployments(User $viewer, Member $member, Collection $employments): array
    {
        return $employments
            ->filter(fn (MemberEmployment $employment): bool => $this->satisfiesVisibilityLevel(
                $viewer,
                $member,
                $employment->visibility ?? VisibilityLevel::ClubMembers,
            ))
            ->map(fn (MemberEmployment $employment): array => $this->formatEmployment($employment))
            ->values()
            ->all();
    }

    /**
     * @param  Collection<int, EmergencyContact>  $contacts
     * @return list<array<string, mixed>>
     */
    private function filterEmergencyContacts(User $viewer, Member $member, Collection $contacts): array
    {
        return $contacts
            ->filter(fn (EmergencyContact $contact): bool => $this->satisfiesVisibilityLevel(
                $viewer,
                $member,
                $contact->visibility ?? VisibilityLevel::ClubOfficers,
            ))
            ->map(fn (EmergencyContact $contact): array => $this->formatEmergencyContact($contact))
            ->values()
            ->all();
    }

    private function shouldShow(
        User $viewer,
        Member $member,
        ?MemberPrivacySetting $settings,
        string $flag,
    ): bool {
        if ($this->hasPrivateAccess($viewer, $member) || $this->isOwnProfile($viewer, $member)) {
            return true;
        }

        return $this->privacyFlag($settings, $flag);
    }

    /**
     * @return array{profile_photo_path: string|null, profile_photo_url: string|null}
     */
    private function photoFields(Member $member): array
    {
        if ($member->profile_photo_path === null) {
            return [
                'profile_photo_path' => null,
                'profile_photo_url' => null,
            ];
        }

        return [
            'profile_photo_path' => $member->profile_photo_path,
            'profile_photo_url' => route('members.photo.show', $member, absolute: false).'?v='.($member->updated_at?->timestamp ?? time()),
        ];
    }

    /**
     * @return array{has_login: bool, user_id: int|null, login_email: string|null}
     */
    private function loginFields(Member $member): array
    {
        $member->loadMissing(['user', 'contacts']);

        return [
            'has_login' => $member->user !== null,
            'user_id' => $member->user?->id,
            'login_email' => $member->primaryEmail(),
        ];
    }

    private function privacyFlag(?MemberPrivacySetting $settings, string $flag): bool
    {
        if ($settings !== null) {
            return (bool) $settings->{$flag};
        }

        return (bool) ($this->defaultPrivacySettings()[$flag] ?? false);
    }

    private function contactAllowedByPrivacyFlag(MemberContact $contact, ?MemberPrivacySetting $settings): bool
    {
        return match ($contact->contact_type) {
            ContactType::Email => $this->privacyFlag($settings, 'show_email'),
            ContactType::CellPhone, ContactType::TextMessage => $this->privacyFlag($settings, 'show_cell_phone'),
            ContactType::HomePhone => $this->privacyFlag($settings, 'show_home_phone'),
            ContactType::OfficePhone => $this->privacyFlag($settings, 'show_office_phone'),
            default => true,
        };
    }

    private function contactAllowedInDirectory(MemberContact $contact): bool
    {
        return match ($contact->contact_type) {
            ContactType::Email,
            ContactType::CellPhone,
            ContactType::TextMessage,
            ContactType::HomePhone,
            ContactType::OfficePhone => true,
            default => false,
        };
    }

    /**
     * @return array<string, bool|VisibilityLevel>
     */
    private function defaultPrivacySettings(): array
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
     * @return array<string, mixed>
     */
    private function formatContact(MemberContact $contact): array
    {
        return [
            'id' => $contact->id,
            'contact_type' => $contact->contact_type?->value,
            'contact_type_label' => $contact->contact_type?->label(),
            'contact_value' => $contact->contact_value,
            'label' => $contact->label,
            'is_primary' => $contact->is_primary,
            'is_verified' => $contact->is_verified,
            'visibility' => $contact->visibility?->value,
            'visibility_label' => $contact->visibility?->label(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formatAddress(MemberAddress $address): array
    {
        return [
            'id' => $address->id,
            'address_type' => $address->address_type?->value,
            'address_type_label' => $address->address_type?->label(),
            'address_line_1' => $address->address_line_1,
            'address_line_2' => $address->address_line_2,
            'suburb' => $address->suburb,
            'city' => $address->city,
            'province' => $address->province,
            'country' => $address->country,
            'postal_code' => $address->postal_code,
            'is_primary' => $address->is_primary,
            'visibility' => $address->visibility?->value,
            'visibility_label' => $address->visibility?->label(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formatEmployment(MemberEmployment $employment): array
    {
        return [
            'id' => $employment->id,
            'organisation_id' => $employment->organisation_id,
            'organisation_name' => $employment->organisation_name,
            'position' => $employment->position,
            'department' => $employment->department,
            'business_address' => $employment->business_address,
            'office_phone' => $employment->office_phone,
            'website' => $employment->website,
            'started_at' => $employment->started_at?->toDateString(),
            'ended_at' => $employment->ended_at?->toDateString(),
            'is_current' => $employment->is_current,
            'visibility' => $employment->visibility?->value,
            'visibility_label' => $employment->visibility?->label(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formatEmergencyContact(EmergencyContact $contact): array
    {
        return [
            'id' => $contact->id,
            'name' => $contact->name,
            'relationship' => $contact->relationship,
            'phone' => $contact->phone,
            'alternative_phone' => $contact->alternative_phone,
            'email' => $contact->email,
            'address' => $contact->address,
            'is_primary' => $contact->is_primary,
            'visibility' => $contact->visibility?->value,
            'visibility_label' => $contact->visibility?->label(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formatPrivacySetting(MemberPrivacySetting $settings): array
    {
        return [
            'show_email' => $settings->show_email,
            'show_cell_phone' => $settings->show_cell_phone,
            'show_home_phone' => $settings->show_home_phone,
            'show_office_phone' => $settings->show_office_phone,
            'show_home_address' => $settings->show_home_address,
            'show_business_details' => $settings->show_business_details,
            'show_birthday' => $settings->show_birthday,
            'show_anniversary' => $settings->show_anniversary,
            'show_classification' => $settings->show_classification,
            'show_occupation' => $settings->show_occupation,
            'show_profile_photo' => $settings->show_profile_photo,
            'show_emergency_contacts' => $settings->show_emergency_contacts,
            'directory_visibility' => $settings->directory_visibility?->value,
            'directory_visibility_label' => $settings->directory_visibility?->label(),
        ];
    }
}
