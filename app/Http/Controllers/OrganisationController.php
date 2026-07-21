<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\RecordStatus;
use App\Http\Requests\Organisations\StoreOrganisationRequest;
use App\Http\Requests\Organisations\UpdateOrganisationRequest;
use App\Models\Organisation;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class OrganisationController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Organisation::class);

        $organisations = Organisation::query()
            ->when($request->filled('search'), function (Builder $query) use ($request): void {
                $search = (string) $request->string('search');

                $query->where(function (Builder $inner) use ($search): void {
                    $inner->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('city', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), function (Builder $query) use ($request): void {
                $query->where('status', (string) $request->string('status'));
            })
            ->withCount('employments')
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Organisation $organisation): array => $this->formatOrganisation($organisation));

        return Inertia::render('organisations/index', [
            'organisations' => $organisations,
            'filters' => [
                'search' => $request->string('search')->toString(),
                'status' => $request->string('status')->toString(),
            ],
            'statuses' => $this->statusOptions(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Organisation::class);

        return Inertia::render('organisations/create', [
            'statuses' => $this->statusOptions(),
        ]);
    }

    public function store(StoreOrganisationRequest $request): RedirectResponse
    {
        $actor = $request->user();
        $validated = $request->validated();
        unset($validated['normalised_name']);

        $organisation = Organisation::query()->create([
            ...$validated,
            'status' => RecordStatus::from($validated['status']),
            'created_by' => $actor->id,
            'updated_by' => $actor->id,
        ]);

        return to_route('organisations.show', $organisation)->with('success', 'Organisation created successfully.');
    }

    public function show(Organisation $organisation): Response
    {
        $this->authorize('view', $organisation);

        $organisation->loadCount('employments');

        return Inertia::render('organisations/show', [
            'organisation' => $this->formatOrganisation($organisation, detailed: true),
        ]);
    }

    public function edit(Organisation $organisation): Response
    {
        $this->authorize('update', $organisation);

        return Inertia::render('organisations/edit', [
            'organisation' => $this->formatOrganisation($organisation, detailed: true),
            'statuses' => $this->statusOptions(),
        ]);
    }

    public function update(UpdateOrganisationRequest $request, Organisation $organisation): RedirectResponse
    {
        $validated = $request->validated();
        unset($validated['normalised_name']);

        $organisation->update([
            ...$validated,
            'status' => RecordStatus::from($validated['status']),
            'updated_by' => $request->user()->id,
        ]);

        return to_route('organisations.show', $organisation)->with('success', 'Organisation updated successfully.');
    }

    public function destroy(Organisation $organisation): RedirectResponse
    {
        $this->authorize('delete', $organisation);

        $organisation->delete();

        return to_route('organisations.index')->with('success', 'Organisation deleted successfully.');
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
    private function formatOrganisation(Organisation $organisation, bool $detailed = false): array
    {
        $data = [
            'id' => $organisation->id,
            'name' => $organisation->name,
            'status' => $organisation->status->value,
            'status_label' => $organisation->status->label(),
            'employments_count' => $organisation->employments_count ?? null,
        ];

        if ($detailed) {
            $data['website'] = $organisation->website;
            $data['email'] = $organisation->email;
            $data['phone'] = $organisation->phone;
            $data['address'] = $organisation->address;
            $data['city'] = $organisation->city;
            $data['country'] = $organisation->country;
            $data['created_at'] = $organisation->created_at?->toIso8601String();
            $data['updated_at'] = $organisation->updated_at?->toIso8601String();
        }

        return $data;
    }
}
