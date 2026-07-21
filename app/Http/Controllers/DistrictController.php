<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\RecordStatus;
use App\Enums\RoleName;
use App\Http\Requests\Districts\StoreDistrictRequest;
use App\Http\Requests\Districts\UpdateDistrictRequest;
use App\Models\Club;
use App\Models\District;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class DistrictController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', District::class);

        $actor = $request->user();

        $districts = $this->scopedDistrictsQuery($actor)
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
            ->withCount('clubs')
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (District $district): array => $this->formatDistrict($district));

        return Inertia::render('districts/index', [
            'districts' => $districts,
            'filters' => [
                'search' => $request->string('search')->toString(),
                'status' => $request->string('status')->toString(),
            ],
            'statuses' => $this->statusOptions(),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorize('create', District::class);

        return Inertia::render('districts/create', [
            'statuses' => $this->statusOptions(),
        ]);
    }

    public function store(StoreDistrictRequest $request): RedirectResponse
    {
        $actor = $request->user();
        $validated = $request->validated();

        $district = District::query()->create([
            ...$validated,
            'status' => RecordStatus::from($validated['status']),
            'created_by' => $actor->id,
            'updated_by' => $actor->id,
        ]);

        return to_route('districts.show', $district)->with('success', 'District created successfully.');
    }

    public function show(District $district): Response
    {
        $this->authorize('view', $district);

        $district->loadCount('clubs');

        $clubs = $district->clubs()
            ->withCount('members')
            ->orderBy('name')
            ->limit(12)
            ->get()
            ->map(fn (Club $club): array => [
                'id' => $club->id,
                'name' => $club->name,
                'code' => $club->code,
                'status' => $club->status->value,
                'status_label' => $club->status->label(),
                'members_count' => $club->members_count,
            ])
            ->all();

        return Inertia::render('districts/show', [
            'district' => $this->formatDistrict($district, detailed: true),
            'clubs' => $clubs,
        ]);
    }

    public function edit(District $district): Response
    {
        $this->authorize('update', $district);

        return Inertia::render('districts/edit', [
            'district' => $this->formatDistrict($district, detailed: true),
            'statuses' => $this->statusOptions(),
        ]);
    }

    public function update(UpdateDistrictRequest $request, District $district): RedirectResponse
    {
        $validated = $request->validated();

        $district->update([
            ...$validated,
            'status' => RecordStatus::from($validated['status']),
            'updated_by' => $request->user()->id,
        ]);

        return to_route('districts.show', $district)->with('success', 'District updated successfully.');
    }

    public function destroy(District $district): RedirectResponse
    {
        $this->authorize('delete', $district);

        $district->delete();

        return to_route('districts.index')->with('success', 'District deleted successfully.');
    }

    /**
     * @return Builder<District>
     */
    private function scopedDistrictsQuery(User $actor): Builder
    {
        $query = District::query();

        if ($actor->isSuperAdmin()) {
            return $query;
        }

        if ($actor->hasRole(RoleName::DistrictOfficer->value) && $actor->district_id !== null) {
            return $query->whereKey($actor->district_id);
        }

        if ($actor->district_id !== null) {
            return $query->whereKey($actor->district_id);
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
     * @return array<string, mixed>
     */
    private function formatDistrict(District $district, bool $detailed = false): array
    {
        $data = [
            'id' => $district->id,
            'name' => $district->name,
            'code' => $district->code,
            'status' => $district->status->value,
            'status_label' => $district->status->label(),
            'clubs_count' => $district->clubs_count ?? null,
        ];

        if ($detailed) {
            $data['description'] = $district->description;
            $data['created_at'] = $district->created_at?->toIso8601String();
            $data['updated_at'] = $district->updated_at?->toIso8601String();
        }

        return $data;
    }
}
