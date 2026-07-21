<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\ContactType;
use App\Enums\MemberStatus;
use App\Enums\MemberType;
use App\Enums\PermissionName;
use App\Models\Member;
use App\Models\User;
use App\Support\EmailNormalizer;
use App\Support\PhoneNumberNormalizer;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

final class MemberSearchService
{
    public function __construct(
        private readonly MemberPrivacyService $privacyService,
    ) {}

    /**
     * @param  array<string, mixed>  $filters
     * @return Builder<Member>
     */
    public function buildFilteredQuery(User $user, array $filters): Builder
    {
        $includeArchived = filter_var($filters['include_archived'] ?? false, FILTER_VALIDATE_BOOL);
        $canIncludeArchived = $includeArchived && (
            $user->isSuperAdmin() || $user->can(PermissionName::MembersArchive->value)
        );

        $query = Member::query()
            ->visibleTo($user)
            ->with(['club.district', 'classification', 'privacySetting', 'contacts', 'addresses', 'employments', 'user']);

        if (! $canIncludeArchived) {
            $query->notArchived();
        }

        $this->applySearchTerm($query, $filters['q'] ?? null);
        $this->applyFilters($query, $filters);
        $this->applySorting($query, $filters);

        return $query;
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function search(User $user, array $filters): LengthAwarePaginator
    {
        $query = $this->buildFilteredQuery($user, $filters);

        /** @var LengthAwarePaginator<int, Member> $paginator */
        $paginator = $query->paginate($this->resolvePerPage($query, $filters))->withQueryString();

        return $paginator->through(
            fn (Member $member): array => $this->privacyService->forDirectory($user, $member),
        );
    }

    /**
     * @param  Builder<Member>  $query
     * @param  array<string, mixed>  $filters
     */
    private function resolvePerPage(Builder $query, array $filters): int
    {
        $requested = $filters['per_page'] ?? 15;

        if (is_string($requested) && strtolower(trim($requested)) === 'all') {
            return max((clone $query)->toBase()->getCountForPagination(), 1);
        }

        $perPage = (int) $requested;

        if ($perPage <= 0) {
            return 15;
        }

        return min($perPage, 500);
    }

    /**
     * @param  Builder<Member>  $query
     */
    private function applySearchTerm(Builder $query, mixed $term): void
    {
        if (! is_string($term)) {
            return;
        }

        $term = trim($term);

        if ($term === '') {
            return;
        }

        $like = '%'.addcslashes($term, '%_\\').'%';
        $normalizedEmail = EmailNormalizer::normalize($term);
        $normalizedPhone = PhoneNumberNormalizer::normalize($term);

        $query->where(function (Builder $builder) use ($like, $normalizedEmail, $normalizedPhone): void {
            $builder
                ->where('official_member_id', 'like', $like)
                ->orWhere('first_name', 'like', $like)
                ->orWhere('middle_name', 'like', $like)
                ->orWhere('last_name', 'like', $like)
                ->orWhere('preferred_name', 'like', $like)
                ->orWhereRaw(
                    "CONCAT(COALESCE(first_name, ''), ' ', COALESCE(middle_name, ''), ' ', COALESCE(last_name, '')) LIKE ?",
                    [$like],
                );

            if ($normalizedEmail !== null) {
                $builder->orWhereHas('contacts', function (Builder $contactQuery) use ($normalizedEmail): void {
                    $contactQuery
                        ->where('contact_type', ContactType::Email)
                        ->where('normalised_value', $normalizedEmail);
                });
            }

            if ($normalizedPhone !== null) {
                $builder->orWhereHas('contacts', function (Builder $contactQuery) use ($normalizedPhone): void {
                    $contactQuery
                        ->whereIn('contact_type', [
                            ContactType::HomePhone,
                            ContactType::OfficePhone,
                            ContactType::CellPhone,
                            ContactType::TextMessage,
                            ContactType::Fax,
                        ])
                        ->where('normalised_value', $normalizedPhone);
                });
            }
        });
    }

    /**
     * @param  Builder<Member>  $query
     * @param  array<string, mixed>  $filters
     */
    private function applyFilters(Builder $query, array $filters): void
    {
        $ids = $this->normalizeIds($filters['ids'] ?? null);

        if ($ids !== []) {
            $query->whereIn('id', $ids);
        }

        if (isset($filters['district_id']) && $filters['district_id'] !== '') {
            $districtId = (int) $filters['district_id'];

            $query->whereHas('club', fn (Builder $clubQuery): Builder => $clubQuery->where('district_id', $districtId));
        }

        if (isset($filters['club_id']) && $filters['club_id'] !== '') {
            $query->where('club_id', (int) $filters['club_id']);
        }

        if (isset($filters['member_type']) && $filters['member_type'] !== '') {
            $memberType = MemberType::tryFrom((string) $filters['member_type']);

            if ($memberType !== null) {
                $query->where('member_type', $memberType);
            }
        }

        if (isset($filters['status']) && $filters['status'] !== '') {
            $status = MemberStatus::tryFrom((string) $filters['status']);

            if ($status !== null) {
                $query->where('status', $status);
            }
        }

        if (isset($filters['classification_id']) && $filters['classification_id'] !== '') {
            $query->where('classification_id', (int) $filters['classification_id']);
        }

        if (isset($filters['occupation']) && is_string($filters['occupation']) && trim($filters['occupation']) !== '') {
            $occupation = addcslashes(trim($filters['occupation']), '%_\\');
            $query->where('occupation', 'like', '%'.$occupation.'%');
        }

        if (isset($filters['member_since_from']) && $filters['member_since_from'] !== '') {
            $query->whereDate('member_since', '>=', (string) $filters['member_since_from']);
        }

        if (isset($filters['member_since_to']) && $filters['member_since_to'] !== '') {
            $query->whereDate('member_since', '<=', (string) $filters['member_since_to']);
        }

        if (filter_var($filters['incomplete'] ?? false, FILTER_VALIDATE_BOOL)) {
            $query->where(function (Builder $builder): void {
                $builder
                    ->whereDoesntHave('contacts', function (Builder $contactQuery): void {
                        $contactQuery->where('contact_type', ContactType::Email);
                    })
                    ->orWhere(function (Builder $photoQuery): void {
                        $photoQuery
                            ->whereNull('profile_photo_path')
                            ->orWhere('profile_photo_path', '');
                    });
            });
        }
    }

    /**
     * @return list<int>
     */
    private function normalizeIds(mixed $ids): array
    {
        if (! is_array($ids)) {
            return [];
        }

        return collect($ids)
            ->map(fn (mixed $id): int => (int) $id)
            ->filter(fn (int $id): bool => $id > 0)
            ->unique()
            ->values()
            ->all();
    }

    /**
     * @param  Builder<Member>  $query
     * @param  array<string, mixed>  $filters
     */
    private function applySorting(Builder $query, array $filters): void
    {
        $sort = is_string($filters['sort'] ?? null) ? $filters['sort'] : 'name';
        $direction = strtolower((string) ($filters['direction'] ?? 'asc')) === 'desc' ? 'desc' : 'asc';

        match ($sort) {
            'member_id' => $query->orderBy('official_member_id', $direction),
            'member_since' => $query->orderBy('member_since', $direction),
            'created_at' => $query->orderBy('created_at', $direction),
            default => $query
                ->orderBy('last_name', $direction)
                ->orderBy('first_name', $direction),
        };
    }
}
