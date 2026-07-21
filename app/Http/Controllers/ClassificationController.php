<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\RecordStatus;
use App\Http\Requests\Classifications\StoreClassificationRequest;
use App\Http\Requests\Classifications\UpdateClassificationRequest;
use App\Models\Classification;
use App\Models\Member;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class ClassificationController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Classification::class);

        $classifications = Classification::query()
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
            ->withCount('members')
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Classification $classification): array => $this->formatClassification($classification));

        return Inertia::render('classifications/index', [
            'classifications' => $classifications,
            'filters' => [
                'search' => $request->string('search')->toString(),
                'status' => $request->string('status')->toString(),
            ],
            'statuses' => $this->statusOptions(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Classification::class);

        return Inertia::render('classifications/create', [
            'statuses' => $this->statusOptions(),
        ]);
    }

    public function store(StoreClassificationRequest $request): RedirectResponse
    {
        $actor = $request->user();
        $validated = $request->validated();

        $classification = Classification::query()->create([
            ...$validated,
            'status' => RecordStatus::from($validated['status']),
            'created_by' => $actor->id,
            'updated_by' => $actor->id,
        ]);

        return to_route('classifications.show', $classification)->with('success', 'Classification created successfully.');
    }

    public function show(Request $request, Classification $classification): Response
    {
        $this->authorize('view', $classification);

        $actor = $request->user();

        $classification->loadCount('members');

        $members = Member::query()
            ->visibleTo($actor)
            ->notArchived()
            ->where('classification_id', $classification->id)
            ->with('club:id,name')
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->limit(12)
            ->get()
            ->map(fn (Member $member): array => [
                'id' => $member->id,
                'full_name' => $member->full_name,
                'status' => $member->status->value,
                'status_label' => $member->status->label(),
                'club' => $member->club ? [
                    'id' => $member->club->id,
                    'name' => $member->club->name,
                ] : null,
            ])
            ->all();

        $visibleMembersCount = Member::query()
            ->visibleTo($actor)
            ->notArchived()
            ->where('classification_id', $classification->id)
            ->count();

        return Inertia::render('classifications/show', [
            'classification' => $this->formatClassification($classification, detailed: true),
            'members' => $members,
            'visible_members_count' => $visibleMembersCount,
        ]);
    }

    public function edit(Classification $classification): Response
    {
        $this->authorize('update', $classification);

        $classification->loadCount('members');

        return Inertia::render('classifications/edit', [
            'classification' => $this->formatClassification($classification, detailed: true),
            'statuses' => $this->statusOptions(),
        ]);
    }

    public function update(UpdateClassificationRequest $request, Classification $classification): RedirectResponse
    {
        $validated = $request->validated();

        $classification->update([
            ...$validated,
            'status' => RecordStatus::from($validated['status']),
            'updated_by' => $request->user()->id,
        ]);

        return to_route('classifications.show', $classification)->with('success', 'Classification updated successfully.');
    }

    public function destroy(Classification $classification): RedirectResponse
    {
        $this->authorize('delete', $classification);

        $classification->delete();

        return to_route('classifications.index')->with('success', 'Classification deleted successfully.');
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
    private function formatClassification(Classification $classification, bool $detailed = false): array
    {
        $data = [
            'id' => $classification->id,
            'name' => $classification->name,
            'code' => $classification->code,
            'status' => $classification->status->value,
            'status_label' => $classification->status->label(),
            'members_count' => $classification->members_count ?? null,
        ];

        if ($detailed) {
            $data['description'] = $classification->description;
            $data['created_at'] = $classification->created_at?->toIso8601String();
            $data['updated_at'] = $classification->updated_at?->toIso8601String();
        }

        return $data;
    }
}
