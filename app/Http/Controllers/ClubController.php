<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\RecordStatus;
use App\Enums\RoleName;
use App\Http\Requests\Clubs\StoreClubRequest;
use App\Http\Requests\Clubs\UpdateClubRequest;
use App\Models\Club;
use App\Models\District;
use App\Models\Member;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class ClubController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Club::class);

        $actor = $request->user();

        $clubs = $this->scopedClubsQuery($actor)
            ->with('district')
            ->when($request->filled('search'), function (Builder $query) use ($request): void {
                $search = (string) $request->string('search');

                $query->where(function (Builder $inner) use ($search): void {
                    $inner->where('name', 'like', "%{$search}%")
                        ->orWhere('code', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), function (Builder $query) use ($request): void {
                $query->where('status', (string) $request->string('status'));
            })
            ->when($request->filled('district_id'), function (Builder $query) use ($request, $actor): void {
                $districtId = (int) $request->integer('district_id');

                if ($actor->isSuperAdmin() || $actor->district_id === $districtId) {
                    $query->where('district_id', $districtId);
                }
            })
            ->withCount('members')
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Club $club): array => $this->formatClub($club));

        return Inertia::render('clubs/index', [
            'clubs' => $clubs,
            'filters' => [
                'search' => $request->string('search')->toString(),
                'status' => $request->string('status')->toString(),
                'district_id' => $request->input('district_id'),
            ],
            'statuses' => $this->statusOptions(),
            'districts' => $this->districtsForForm($actor),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorize('create', Club::class);

        $actor = $request->user();

        return Inertia::render('clubs/create', [
            'statuses' => $this->statusOptions(),
            'districts' => $this->districtsForForm($actor),
        ]);
    }

    public function store(StoreClubRequest $request): RedirectResponse
    {
        $actor = $request->user();
        $validated = $request->validated();

        $club = Club::query()->create([
            ...$validated,
            'status' => RecordStatus::from($validated['status']),
            'created_by' => $actor->id,
            'updated_by' => $actor->id,
        ]);

        return to_route('clubs.show', $club)->with('success', 'Club created successfully.');
    }

    public function show(Request $request, Club $club): Response
    {
        $this->authorize('view', $club);

        $actor = $request->user();

        $club->load(['district'])->loadCount('members');

        $members = Member::query()
            ->visibleTo($actor)
            ->notArchived()
            ->where('club_id', $club->id)
            ->with('classification:id,name')
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->limit(12)
            ->get()
            ->map(fn (Member $member): array => [
                'id' => $member->id,
                'full_name' => $member->full_name,
                'status' => $member->status->value,
                'status_label' => $member->status->label(),
                'classification' => $member->classification ? [
                    'id' => $member->classification->id,
                    'name' => $member->classification->name,
                ] : null,
            ])
            ->all();

        $visibleMembersCount = Member::query()
            ->visibleTo($actor)
            ->notArchived()
            ->where('club_id', $club->id)
            ->count();

        return Inertia::render('clubs/show', [
            'club' => $this->formatClub($club, detailed: true),
            'members' => $members,
            'visible_members_count' => $visibleMembersCount,
        ]);
    }

    public function edit(Request $request, Club $club): Response
    {
        $this->authorize('update', $club);

        $actor = $request->user();
        $club->load('district');

        return Inertia::render('clubs/edit', [
            'club' => $this->formatClub($club, detailed: true),
            'statuses' => $this->statusOptions(),
            'districts' => $this->districtsForForm($actor),
        ]);
    }

    public function update(UpdateClubRequest $request, Club $club): RedirectResponse
    {
        $validated = $request->validated();

        $club->update([
            ...$validated,
            'status' => RecordStatus::from($validated['status']),
            'updated_by' => $request->user()->id,
        ]);

        return to_route('clubs.show', $club)->with('success', 'Club updated successfully.');
    }

    public function destroy(Club $club): RedirectResponse
    {
        $this->authorize('delete', $club);

        $club->delete();

        return to_route('clubs.index')->with('success', 'Club deleted successfully.');
    }

    /**
     * @return Builder<Club>
     */
    private function scopedClubsQuery(User $actor): Builder
    {
        $query = Club::query();

        if ($actor->isSuperAdmin()) {
            return $query;
        }

        if ($actor->hasRole(RoleName::DistrictOfficer->value) && $actor->district_id !== null) {
            return $query->where('district_id', $actor->district_id);
        }

        if ($actor->club_id !== null) {
            return $query->whereKey($actor->club_id);
        }

        return $query->whereRaw('1 = 0');
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (RecordStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            RecordStatus::cases(),
        );
    }

    /**
     * @return list<array{id: int, name: string, code: string|null}>
     */
    private function districtsForForm(User $actor): array
    {
        $query = District::query()
            ->where('status', RecordStatus::Active)
            ->orderBy('name');

        if ($actor->isSuperAdmin()) {
            return $query->get(['id', 'name', 'code'])->all();
        }

        if ($actor->district_id !== null) {
            return $query
                ->whereKey($actor->district_id)
                ->get(['id', 'name', 'code'])
                ->all();
        }

        return [];
    }

    /**
     * @return array<string, mixed>
     */
    private function formatClub(Club $club, bool $detailed = false): array
    {
        $data = [
            'id' => $club->id,
            'name' => $club->name,
            'code' => $club->code,
            'district_id' => $club->district_id,
            'status' => $club->status->value,
            'status_label' => $club->status->label(),
            'members_count' => $club->members_count ?? null,
            'district' => $club->district ? [
                'id' => $club->district->id,
                'name' => $club->district->name,
                'code' => $club->district->code,
            ] : null,
        ];

        if ($detailed) {
            $data['email'] = $club->email;
            $data['phone'] = $club->phone;
            $data['address'] = $club->address;
            $data['city'] = $club->city;
            $data['country'] = $club->country;
            $data['created_at'] = $club->created_at?->toIso8601String();
            $data['updated_at'] = $club->updated_at?->toIso8601String();
        }

        return $data;
    }
}
