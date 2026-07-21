<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\ContactType;
use App\Enums\MemberStatus;
use App\Enums\MemberType;
use App\Models\Classification;
use App\Models\Member;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

final class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        assert($user instanceof User);

        $canViewMembers = $user->can('members.view-any') || $user->can('members.view');

        if (! $canViewMembers) {
            return Inertia::render('dashboard', $this->emptyPayload());
        }

        $base = Member::query()->visibleTo($user)->notArchived();
        $today = Carbon::today();

        $total = (clone $base)->count();
        $withEmail = (clone $base)
            ->whereHas('contacts', fn ($query) => $query->where('contact_type', ContactType::Email))
            ->count();
        $withPhone = (clone $base)
            ->whereHas('contacts', fn ($query) => $query->whereIn('contact_type', [
                ContactType::CellPhone,
                ContactType::HomePhone,
                ContactType::OfficePhone,
            ]))
            ->count();
        $withPhoto = (clone $base)->whereNotNull('profile_photo_path')->count();
        $withClassification = (clone $base)->whereNotNull('classification_id')->count();
        $withOccupation = (clone $base)->whereNotNull('occupation')->where('occupation', '!=', '')->count();

        $completenessScore = $total === 0
            ? 0
            : (int) round((
                ($withEmail / $total)
                + ($withPhone / $total)
                + ($withPhoto / $total)
                + ($withClassification / $total)
                + ($withOccupation / $total)
            ) / 5 * 100);

        return Inertia::render('dashboard', [
            'stats' => [
                'total_members' => $total,
                'active_members' => (clone $base)->where('status', MemberStatus::Active)->count(),
                'honorary_members' => (clone $base)->where('member_type', MemberType::Honorary)->count(),
                'archived_members' => Member::query()
                    ->visibleTo($user)
                    ->where('status', MemberStatus::Archived)
                    ->count(),
                'new_this_month' => (clone $base)
                    ->where('created_at', '>=', $today->copy()->startOfMonth())
                    ->count(),
                'without_email' => $total - $withEmail,
                'without_photo' => $total - $withPhoto,
                'incomplete_profiles' => (clone $base)
                    ->where(function ($query): void {
                        $query->whereNull('profile_photo_path')
                            ->orWhereDoesntHave('contacts', function ($contactQuery): void {
                                $contactQuery->where('contact_type', ContactType::Email);
                            });
                    })
                    ->count(),
                'completeness_score' => $completenessScore,
                'with_email' => $withEmail,
                'with_phone' => $withPhone,
                'with_classification' => $withClassification,
            ],
            'charts' => [
                'byStatus' => $this->countByEnum($base, 'status', MemberStatus::cases()),
                'byType' => $this->countByEnum($base, 'member_type', MemberType::cases()),
                'byClassification' => $this->topClassifications($base),
                'byJoinYear' => $this->joinYearSeries($base),
                'birthdaysByMonth' => $this->birthdayMonthSeries($base),
                'profileCompleteness' => [
                    ['name' => 'Email', 'complete' => $withEmail, 'missing' => max(0, $total - $withEmail)],
                    ['name' => 'Phone', 'complete' => $withPhone, 'missing' => max(0, $total - $withPhone)],
                    ['name' => 'Photo', 'complete' => $withPhoto, 'missing' => max(0, $total - $withPhoto)],
                    ['name' => 'Classification', 'complete' => $withClassification, 'missing' => max(0, $total - $withClassification)],
                    ['name' => 'Occupation', 'complete' => $withOccupation, 'missing' => max(0, $total - $withOccupation)],
                ],
            ],
            'insights' => $this->insights($base, $total, $withEmail, $withPhone, $completenessScore),
            'upcomingBirthdays' => $this->upcomingObservances($base, 'birthday', 10),
            'upcomingAnniversaries' => $this->upcomingObservances($base, 'anniversary', 8),
            'recentMembers' => (clone $base)
                ->with('club:id,name')
                ->latest('member_since')
                ->latest('created_at')
                ->limit(6)
                ->get()
                ->map(fn (Member $member): array => [
                    'id' => $member->id,
                    'full_name' => $member->full_name,
                    'member_since' => $member->member_since?->toDateString(),
                    'member_type' => $member->member_type?->value,
                    'club_name' => $member->club?->name,
                ])
                ->all(),
            'canViewMembers' => $user->can('members.view-any'),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function emptyPayload(): array
    {
        return [
            'stats' => [
                'total_members' => 0,
                'active_members' => 0,
                'honorary_members' => 0,
                'archived_members' => 0,
                'new_this_month' => 0,
                'without_email' => 0,
                'without_photo' => 0,
                'incomplete_profiles' => 0,
                'completeness_score' => 0,
                'with_email' => 0,
                'with_phone' => 0,
                'with_classification' => 0,
            ],
            'charts' => [
                'byStatus' => [],
                'byType' => [],
                'byClassification' => [],
                'byJoinYear' => [],
                'birthdaysByMonth' => [],
                'profileCompleteness' => [],
            ],
            'insights' => [],
            'upcomingBirthdays' => [],
            'upcomingAnniversaries' => [],
            'recentMembers' => [],
            'canViewMembers' => false,
        ];
    }

    /**
     * @param  \Illuminate\Database\Eloquent\Builder<Member>  $base
     * @param  list<\BackedEnum>  $cases
     * @return list<array{name: string, value: int}>
     */
    private function countByEnum($base, string $column, array $cases): array
    {
        $counts = (clone $base)
            ->select($column, DB::raw('count(*) as total'))
            ->groupBy($column)
            ->pluck('total', $column);

        $rows = [];

        foreach ($cases as $case) {
            $value = $case->value;
            $total = (int) ($counts[$value] ?? 0);

            if ($total === 0) {
                continue;
            }

            $rows[] = [
                'name' => method_exists($case, 'label') ? $case->label() : ucfirst($value),
                'value' => $total,
            ];
        }

        return $rows;
    }

    /**
     * @param  \Illuminate\Database\Eloquent\Builder<Member>  $base
     * @return list<array{name: string, value: int}>
     */
    private function topClassifications($base): array
    {
        $counts = (clone $base)
            ->whereNotNull('classification_id')
            ->select('classification_id', DB::raw('count(*) as total'))
            ->groupBy('classification_id')
            ->orderByDesc('total')
            ->limit(8)
            ->pluck('total', 'classification_id');

        $names = Classification::query()
            ->whereIn('id', $counts->keys())
            ->pluck('name', 'id');

        return $counts
            ->map(fn (int|string $total, int|string $id): array => [
                'name' => (string) ($names[(int) $id] ?? 'Unclassified'),
                'value' => (int) $total,
            ])
            ->values()
            ->all();
    }

    /**
     * @param  \Illuminate\Database\Eloquent\Builder<Member>  $base
     * @return list<array{year: string, members: int}>
     */
    private function joinYearSeries($base): array
    {
        $driver = DB::connection()->getDriverName();
        $yearExpression = $driver === 'sqlite'
            ? "CAST(strftime('%Y', member_since) AS INTEGER)"
            : 'YEAR(member_since)';

        /** @var Collection<int, object{year: int|string|null, total: int|string}> $rows */
        $rows = (clone $base)
            ->whereNotNull('member_since')
            ->selectRaw("{$yearExpression} as year, count(*) as total")
            ->groupBy('year')
            ->orderBy('year')
            ->get();

        return $rows
            ->filter(fn ($row): bool => $row->year !== null)
            ->map(fn ($row): array => [
                'year' => (string) $row->year,
                'members' => (int) $row->total,
            ])
            ->values()
            ->all();
    }

    /**
     * @param  \Illuminate\Database\Eloquent\Builder<Member>  $base
     * @return list<array{month: string, members: int}>
     */
    private function birthdayMonthSeries($base): array
    {
        $months = [
            1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr', 5 => 'May', 6 => 'Jun',
            7 => 'Jul', 8 => 'Aug', 9 => 'Sep', 10 => 'Oct', 11 => 'Nov', 12 => 'Dec',
        ];

        $counts = (clone $base)
            ->whereNotNull('birthday_month')
            ->select('birthday_month', DB::raw('count(*) as total'))
            ->groupBy('birthday_month')
            ->pluck('total', 'birthday_month');

        $series = [];

        foreach ($months as $number => $label) {
            $series[] = [
                'month' => $label,
                'members' => (int) ($counts[$number] ?? 0),
            ];
        }

        return $series;
    }

    /**
     * @param  \Illuminate\Database\Eloquent\Builder<Member>  $base
     * @return list<array{id: int, full_name: string, month: int, day: int}>
     */
    private function upcomingObservances($base, string $kind, int $limit): array
    {
        $monthColumn = $kind === 'anniversary' ? 'anniversary_month' : 'birthday_month';
        $dayColumn = $kind === 'anniversary' ? 'anniversary_day' : 'birthday_day';

        $today = Carbon::today();
        $month = (int) $today->month;
        $day = (int) $today->day;

        return (clone $base)
            ->whereNotNull($monthColumn)
            ->whereNotNull($dayColumn)
            ->get(['id', 'first_name', 'last_name', $monthColumn, $dayColumn])
            ->map(function (Member $member) use ($monthColumn, $dayColumn, $month, $day): ?array {
                $m = (int) $member->{$monthColumn};
                $d = (int) $member->{$dayColumn};
                $sortKey = $m * 100 + $d;
                $todayKey = $month * 100 + $day;
                $distance = $sortKey >= $todayKey
                    ? $sortKey - $todayKey
                    : (1200 - $todayKey) + $sortKey;

                return [
                    'id' => $member->id,
                    'full_name' => $member->full_name,
                    'month' => $m,
                    'day' => $d,
                    'distance' => $distance,
                ];
            })
            ->filter()
            ->sortBy('distance')
            ->take($limit)
            ->map(fn (array $item): array => [
                'id' => $item['id'],
                'full_name' => $item['full_name'],
                'month' => $item['month'],
                'day' => $item['day'],
            ])
            ->values()
            ->all();
    }

    /**
     * @param  \Illuminate\Database\Eloquent\Builder<Member>  $base
     * @return list<array{title: string, detail: string, tone: string}>
     */
    private function insights($base, int $total, int $withEmail, int $withPhone, int $completenessScore): array
    {
        if ($total === 0) {
            return [[
                'title' => 'No members in scope',
                'detail' => 'Import or create members to unlock club analytics.',
                'tone' => 'neutral',
            ]];
        }

        $insights = [];

        $insights[] = [
            'title' => 'Directory health '.$completenessScore.'%',
            'detail' => $completenessScore >= 70
                ? 'Profile completeness is strong across email, phone, classification and occupation.'
                : 'Several profiles are missing core directory fields. Prioritise email and phone updates.',
            'tone' => $completenessScore >= 70 ? 'positive' : 'warning',
        ];

        $emailGap = $total - $withEmail;
        if ($emailGap > 0) {
            $insights[] = [
                'title' => "{$emailGap} members without email",
                'detail' => 'Missing emails reduce directory usefulness and export quality.',
                'tone' => 'warning',
            ];
        }

        $phoneGap = $total - $withPhone;
        if ($phoneGap > 0) {
            $insights[] = [
                'title' => "{$phoneGap} members without phone",
                'detail' => 'Add at least one cellphone or office number for contact readiness.',
                'tone' => 'warning',
            ];
        }

        $newThisYear = (clone $base)
            ->whereNotNull('member_since')
            ->where('member_since', '>=', Carbon::today()->startOfYear())
            ->count();

        $insights[] = [
            'title' => "{$newThisYear} joined this year",
            'detail' => $newThisYear > 0
                ? 'Membership growth is visible in the joining-year trend.'
                : 'No member-since dates fall in the current calendar year.',
            'tone' => $newThisYear > 0 ? 'positive' : 'neutral',
        ];

        return $insights;
    }
}
