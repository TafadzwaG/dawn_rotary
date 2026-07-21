<?php

declare(strict_types=1);

namespace App\Actions\Users;

use App\Enums\ContactType;
use App\Enums\RoleName;
use App\Enums\UserStatus;
use App\Enums\VisibilityLevel;
use App\Models\Member;
use App\Models\MemberContact;
use App\Models\User;
use App\Support\EmailNormalizer;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class CreateUserFromMemberAction
{
    public function execute(User $actor, Member $member, string $email, string $password): User
    {
        $member->loadMissing(['club.district', 'contacts', 'user']);

        if ($member->user !== null) {
            throw ValidationException::withMessages([
                'member' => 'This member already has a login account.',
            ]);
        }

        $normalizedEmail = EmailNormalizer::normalize($email) ?? strtolower(trim($email));

        return DB::transaction(function () use ($actor, $member, $email, $normalizedEmail, $password): User {
            $this->ensureMemberHasEmailContact($member, $email, $normalizedEmail);

            /** @var User $user */
            $user = User::query()->create([
                'name' => $member->full_name,
                'email' => strtolower(trim($email)),
                'password' => $password,
                'phone' => $this->primaryPhone($member),
                'status' => UserStatus::Active,
                'member_id' => $member->id,
                'club_id' => $member->club_id,
                'district_id' => $member->club?->district_id,
                'must_change_password' => true,
                'email_verified_at' => now(),
            ]);

            $user->assignRole(RoleName::Member->value);

            activity()
                ->causedBy($actor)
                ->performedOn($member)
                ->withProperties([
                    'user_id' => $user->id,
                    'email' => $user->email,
                ])
                ->log('member.login_created');

            return $user->fresh(['roles', 'member', 'club', 'district']) ?? $user;
        });
    }

    private function ensureMemberHasEmailContact(Member $member, string $email, string $normalizedEmail): void
    {
        $existing = $member->contacts->first(
            fn (MemberContact $contact): bool => $contact->contact_type === ContactType::Email
                && (
                    $contact->normalised_value === $normalizedEmail
                    || strtolower(trim($contact->contact_value)) === strtolower(trim($email))
                ),
        );

        if ($existing !== null) {
            return;
        }

        $hasAnyEmail = $member->contacts->contains(
            fn (MemberContact $contact): bool => $contact->contact_type === ContactType::Email,
        );

        MemberContact::query()->create([
            'member_id' => $member->id,
            'contact_type' => ContactType::Email,
            'contact_value' => strtolower(trim($email)),
            'normalised_value' => $normalizedEmail,
            'is_primary' => ! $hasAnyEmail,
            'visibility' => VisibilityLevel::ClubMembers,
        ]);
    }

    private function primaryPhone(Member $member): ?string
    {
        $phone = $member->contacts->first(
            fn (MemberContact $contact): bool => in_array($contact->contact_type, [
                ContactType::CellPhone,
                ContactType::HomePhone,
                ContactType::OfficePhone,
            ], true) && $contact->is_primary,
        ) ?? $member->contacts->first(
            fn (MemberContact $contact): bool => in_array($contact->contact_type, [
                ContactType::CellPhone,
                ContactType::HomePhone,
                ContactType::OfficePhone,
            ], true),
        );

        return $phone?->contact_value;
    }
}
