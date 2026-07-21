<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Members\ArchiveMemberAction;
use App\Actions\Members\CreateMemberAction;
use App\Actions\Members\UpdateMemberAction;
use App\Enums\AddressType;
use App\Enums\ContactType;
use App\Enums\MemberStatus;
use App\Enums\MemberType;
use App\Enums\PermissionName;
use App\Enums\RecordStatus;
use App\Enums\RoleName;
use App\Http\Requests\Members\StoreMemberRequest;
use App\Http\Requests\Members\UpdateMemberRequest;
use App\Models\Classification;
use App\Models\Club;
use App\Models\District;
use App\Models\Member;
use App\Models\User;
use App\Services\MemberAccessService;
use App\Services\MemberPrivacyService;
use App\Services\MemberSearchService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class MemberController extends Controller
{
    public function __construct(
        private readonly MemberSearchService $searchService,
        private readonly MemberPrivacyService $privacyService,
        private readonly MemberAccessService $accessService,
        private readonly CreateMemberAction $createMemberAction,
        private readonly UpdateMemberAction $updateMemberAction,
        private readonly ArchiveMemberAction $archiveMemberAction,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Member::class);

        $actor = $request->user();

        $filters = [
            'q' => $request->string('q')->toString(),
            'district_id' => $request->input('district_id'),
            'club_id' => $request->input('club_id'),
            'member_type' => $request->string('member_type')->toString(),
            'status' => $request->string('status')->toString(),
            'classification_id' => $request->input('classification_id'),
            'occupation' => $request->string('occupation')->toString(),
            'member_since_from' => $request->string('member_since_from')->toString(),
            'member_since_to' => $request->string('member_since_to')->toString(),
            'incomplete' => $request->boolean('incomplete'),
            'include_archived' => $request->boolean('include_archived'),
            'sort' => $request->string('sort')->toString() ?: 'name',
            'direction' => $request->string('direction')->toString() ?: 'asc',
            'per_page' => $request->input('per_page', 15),
        ];

        return Inertia::render('members/index', [
            'members' => $this->searchService->search($actor, $filters),
            'filters' => $filters,
            'memberTypes' => $this->enumOptions(MemberType::cases()),
            'statuses' => $this->enumOptions(MemberStatus::cases()),
            'classifications' => $this->classificationsForForm(),
            'clubs' => $this->clubsForForm($actor),
            'districts' => $this->districtsForForm($actor),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorize('create', Member::class);

        $actor = $request->user();

        return Inertia::render('members/create', [
            'clubs' => $this->clubsForForm($actor),
            'classifications' => $this->classificationsForForm(),
            'memberTypes' => $this->enumOptions(MemberType::cases()),
            'statuses' => $this->enumOptions(MemberStatus::cases()),
            'contactTypes' => $this->enumOptions(ContactType::cases()),
            'addressTypes' => $this->enumOptions(AddressType::cases()),
        ]);
    }

    public function store(StoreMemberRequest $request): RedirectResponse
    {
        $member = $this->createMemberAction->execute(
            $request->user(),
            $request->validated(),
        );

        return to_route('members.show', $member)->with('success', 'Member created successfully.');
    }

    public function show(Request $request, Member $member): Response
    {
        $this->accessService->ensureMemberVisible($request->user(), $member);
        $this->authorize('view', $member);

        return Inertia::render('members/show', [
            'member' => $this->privacyService->forProfile($request->user(), $member),
        ]);
    }

    public function edit(Request $request, Member $member): Response
    {
        $this->authorize('update', $member);

        $actor = $request->user();
        $member->load([
            'club.district',
            'classification',
            'contacts',
            'addresses',
            'employments',
            'emergencyContacts',
            'privacySetting',
        ]);

        return Inertia::render('members/edit', [
            'member' => $this->formatMemberForForm($member),
            'clubs' => $this->clubsForForm($actor),
            'classifications' => $this->classificationsForForm(),
            'memberTypes' => $this->enumOptions(MemberType::cases()),
            'statuses' => $this->enumOptions(MemberStatus::cases()),
            'contactTypes' => $this->enumOptions(ContactType::cases()),
            'addressTypes' => $this->enumOptions(AddressType::cases()),
        ]);
    }

    public function update(UpdateMemberRequest $request, Member $member): RedirectResponse
    {
        $actor = $request->user();

        $isSelfService = $actor->member_id === $member->id
            && ! $actor->can(PermissionName::MembersUpdate->value)
            && $this->accessService->isOwnMemberProfile($actor, $member);

        $this->updateMemberAction->execute(
            $actor,
            $member,
            $request->validated(),
            $isSelfService,
        );

        return to_route('members.show', $member)->with('success', 'Member updated successfully.');
    }

    public function destroy(Request $request, Member $member): RedirectResponse
    {
        $this->authorize('archive', $member);

        $this->archiveMemberAction->execute(
            $request->user(),
            $member,
            $request->string('reason')->toString() ?: null,
        );

        return to_route('members.index')->with('success', 'Member archived successfully.');
    }

    /**
     * @param  list<\BackedEnum>  $cases
     * @return list<array{value: string, label: string}>
     */
    private function enumOptions(array $cases): array
    {
        return array_map(
            fn (\BackedEnum $case): array => [
                'value' => $case->value,
                'label' => method_exists($case, 'label') ? $case->label() : (string) $case->value,
            ],
            $cases,
        );
    }

    /**
     * @return list<array{id: int, name: string, code: string|null}>
     */
    private function classificationsForForm(): array
    {
        return Classification::query()
            ->where('status', RecordStatus::Active)
            ->orderBy('name')
            ->get(['id', 'name', 'code'])
            ->all();
    }

    /**
     * @return list<array{id: int, name: string, district_id: int|null}>
     */
    private function clubsForForm(User $actor): array
    {
        $query = Club::query()
            ->where('status', RecordStatus::Active)
            ->orderBy('name');

        if ($actor->isSuperAdmin()) {
            return $query->get(['id', 'name', 'district_id'])->all();
        }

        if ($actor->hasRole(RoleName::DistrictOfficer->value) && $actor->district_id !== null) {
            return $query
                ->where('district_id', $actor->district_id)
                ->get(['id', 'name', 'district_id'])
                ->all();
        }

        if ($actor->club_id !== null) {
            return $query
                ->whereKey($actor->club_id)
                ->get(['id', 'name', 'district_id'])
                ->all();
        }

        return [];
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
    private function formatMemberForForm(Member $member): array
    {
        return [
            'id' => $member->id,
            'club_id' => $member->club_id,
            'classification_id' => $member->classification_id,
            'official_member_id' => $member->official_member_id,
            'first_name' => $member->first_name,
            'middle_name' => $member->middle_name,
            'last_name' => $member->last_name,
            'preferred_name' => $member->preferred_name,
            'family_listing' => $member->family_listing,
            'profile_photo_path' => $member->profile_photo_path,
            'member_type' => $member->member_type?->value,
            'status' => $member->status?->value,
            'member_since' => $member->member_since?->toDateString(),
            'birthday_month' => $member->birthday_month,
            'birthday_day' => $member->birthday_day,
            'anniversary_month' => $member->anniversary_month,
            'anniversary_day' => $member->anniversary_day,
            'occupation' => $member->occupation,
            'notes' => $member->notes,
            'club' => $member->club ? [
                'id' => $member->club->id,
                'name' => $member->club->name,
            ] : null,
            'classification' => $member->classification ? [
                'id' => $member->classification->id,
                'name' => $member->classification->name,
            ] : null,
            'contacts' => $member->contacts->map(fn ($contact): array => [
                'id' => $contact->id,
                'contact_type' => $contact->contact_type?->value,
                'contact_value' => $contact->contact_value,
                'label' => $contact->label,
                'is_primary' => $contact->is_primary,
                'is_verified' => $contact->is_verified,
                'visibility' => $contact->visibility?->value,
            ])->values()->all(),
            'addresses' => $member->addresses->map(fn ($address): array => [
                'id' => $address->id,
                'address_type' => $address->address_type?->value,
                'address_line_1' => $address->address_line_1,
                'address_line_2' => $address->address_line_2,
                'suburb' => $address->suburb,
                'city' => $address->city,
                'province' => $address->province,
                'country' => $address->country,
                'postal_code' => $address->postal_code,
                'is_primary' => $address->is_primary,
                'visibility' => $address->visibility?->value,
            ])->values()->all(),
            'employments' => $member->employments->map(fn ($employment): array => [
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
            ])->values()->all(),
            'emergency_contacts' => $member->emergencyContacts->map(fn ($contact): array => [
                'id' => $contact->id,
                'name' => $contact->name,
                'relationship' => $contact->relationship,
                'phone' => $contact->phone,
                'alternative_phone' => $contact->alternative_phone,
                'email' => $contact->email,
                'address' => $contact->address,
                'is_primary' => $contact->is_primary,
                'visibility' => $contact->visibility?->value,
            ])->values()->all(),
        ];
    }
}
