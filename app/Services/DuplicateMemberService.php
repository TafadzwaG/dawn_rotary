<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\ContactType;
use App\Models\Member;
use App\Support\EmailNormalizer;
use App\Support\PhoneNumberNormalizer;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

final class DuplicateMemberService
{
    public function findByOfficialMemberId(string $officialMemberId): ?Member
    {
        $officialMemberId = trim($officialMemberId);

        if ($officialMemberId === '') {
            return null;
        }

        return Member::query()
            ->where('official_member_id', $officialMemberId)
            ->first();
    }

    /**
     * @return Collection<int, Member>
     */
    public function findByEmail(string $email, ?int $excludeMemberId = null): Collection
    {
        $normalized = EmailNormalizer::normalize($email);

        if ($normalized === null) {
            /** @var Collection<int, Member> */
            return collect();
        }

        return $this->findByContactNormalisedValue($normalized, [ContactType::Email], $excludeMemberId);
    }

    /**
     * @return Collection<int, Member>
     */
    public function findByPhone(string $phone, ?int $excludeMemberId = null): Collection
    {
        $normalized = PhoneNumberNormalizer::normalize($phone);

        if ($normalized === null) {
            /** @var Collection<int, Member> */
            return collect();
        }

        return $this->findByContactNormalisedValue(
            $normalized,
            [
                ContactType::HomePhone,
                ContactType::OfficePhone,
                ContactType::CellPhone,
                ContactType::TextMessage,
                ContactType::Fax,
            ],
            $excludeMemberId,
        );
    }

    /**
     * @return Collection<int, Member>
     */
    public function findByNameAndClub(
        string $first,
        string $last,
        int $clubId,
        ?int $excludeMemberId = null,
    ): Collection {
        $first = trim($first);
        $last = trim($last);

        if ($first === '' || $last === '') {
            /** @var Collection<int, Member> */
            return collect();
        }

        $query = Member::query()
            ->where('club_id', $clubId)
            ->whereRaw('LOWER(first_name) = ?', [strtolower($first)])
            ->whereRaw('LOWER(last_name) = ?', [strtolower($last)]);

        if ($excludeMemberId !== null) {
            $query->whereKeyNot($excludeMemberId);
        }

        return $query->get();
    }

    /**
     * @param  list<ContactType>  $contactTypes
     * @return Collection<int, Member>
     */
    private function findByContactNormalisedValue(
        string $normalisedValue,
        array $contactTypes,
        ?int $excludeMemberId,
    ): Collection {
        $typeValues = array_map(
            static fn (ContactType $type): string => $type->value,
            $contactTypes,
        );

        $query = Member::query()->whereHas('contacts', function (Builder $contactQuery) use ($normalisedValue, $typeValues, $excludeMemberId): void {
            $contactQuery
                ->whereIn('contact_type', $typeValues)
                ->where('normalised_value', $normalisedValue);

            if ($excludeMemberId !== null) {
                $contactQuery->where('member_id', '!=', $excludeMemberId);
            }
        });

        if ($excludeMemberId !== null) {
            $query->whereKeyNot($excludeMemberId);
        }

        return $query->get();
    }
}
