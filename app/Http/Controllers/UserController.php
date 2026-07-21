<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\RecordStatus;
use App\Enums\RoleName;
use App\Enums\UserStatus;
use App\Http\Requests\Users\StoreUserRequest;
use App\Http\Requests\Users\UpdateUserRequest;
use App\Models\Club;
use App\Models\District;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

final class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', User::class);

        $actor = $request->user();

        $users = $this->scopedUsersQuery($actor)
            ->when($request->filled('search'), function (Builder $query) use ($request): void {
                $search = (string) $request->string('search');

                $query->where(function (Builder $inner) use ($search): void {
                    $inner->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), function (Builder $query) use ($request): void {
                $query->where('status', (string) $request->string('status'));
            })
            ->when($request->filled('club_id'), function (Builder $query) use ($request): void {
                $query->where('club_id', (int) $request->integer('club_id'));
            })
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (User $user): array => $this->formatUser($user));

        return Inertia::render('users/index', [
            'users' => $users,
            'filters' => [
                'search' => $request->string('search')->toString(),
                'status' => $request->string('status')->toString(),
                'club_id' => $request->input('club_id'),
            ],
            'statuses' => $this->statusOptions(),
            'clubs' => $this->clubsForForm($actor),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorize('create', User::class);

        $actor = $request->user();

        return Inertia::render('users/create', [
            'roles' => $this->assignableRoleOptions($actor),
            'statuses' => $this->statusOptions(),
            'clubs' => $this->clubsForForm($actor),
            'districts' => $this->districtsForForm($actor),
        ]);
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $actor = $request->user();
        $validated = $request->validated();

        $user = DB::transaction(function () use ($actor, $validated): User {
            $user = User::query()->create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'phone' => $validated['phone'] ?? null,
                'status' => UserStatus::from($validated['status']),
                'club_id' => $validated['club_id'] ?? null,
                'district_id' => $validated['district_id'] ?? null,
                'must_change_password' => (bool) ($validated['must_change_password'] ?? false),
            ]);

            $this->syncUserRoles($actor, $user, $validated['roles'] ?? []);

            return $user;
        });

        return to_route('users.show', $user)->with('success', 'User created successfully.');
    }

    public function show(User $user): Response
    {
        $this->authorize('view', $user);

        $user->load(['roles', 'club', 'district']);

        return Inertia::render('users/show', [
            'user' => $this->formatUser($user, detailed: true),
        ]);
    }

    public function edit(Request $request, User $user): Response
    {
        $this->authorize('update', $user);

        $actor = $request->user();
        $user->load(['roles', 'club', 'district']);

        return Inertia::render('users/edit', [
            'user' => $this->formatUser($user, detailed: true),
            'roles' => $this->assignableRoleOptions($actor),
            'statuses' => $this->statusOptions(),
            'clubs' => $this->clubsForForm($actor),
            'districts' => $this->districtsForForm($actor),
        ]);
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $actor = $request->user();
        $validated = $request->validated();

        DB::transaction(function () use ($actor, $user, $validated): void {
            $attributes = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'status' => UserStatus::from($validated['status']),
                'club_id' => $validated['club_id'] ?? null,
                'district_id' => $validated['district_id'] ?? null,
                'must_change_password' => (bool) ($validated['must_change_password'] ?? false),
            ];

            if (! empty($validated['password'])) {
                $attributes['password'] = Hash::make($validated['password']);
            }

            $user->update($attributes);

            if (array_key_exists('roles', $validated)) {
                $this->syncUserRoles($actor, $user, $validated['roles'] ?? []);
            }
        });

        return to_route('users.show', $user)->with('success', 'User updated successfully.');
    }

    public function destroy(User $user): RedirectResponse
    {
        $this->authorize('delete', $user);

        $user->delete();

        return to_route('users.index')->with('success', 'User deleted successfully.');
    }

    /**
     * @return Builder<User>
     */
    private function scopedUsersQuery(User $actor): Builder
    {
        $query = User::query()->with(['roles', 'club', 'district']);

        if ($actor->isSuperAdmin()) {
            return $query;
        }

        if ($actor->hasRole(RoleName::DistrictOfficer->value)) {
            return $query->where(function (Builder $inner) use ($actor): void {
                $inner->where('district_id', $actor->district_id)
                    ->orWhereHas('club', fn (Builder $clubQuery) => $clubQuery->where('district_id', $actor->district_id));
            });
        }

        return $query->where('club_id', $actor->club_id);
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function assignableRoleOptions(User $actor): array
    {
        $roles = RoleName::cases();

        if (! $actor->isSuperAdmin()) {
            $roles = array_values(array_filter(
                $roles,
                fn (RoleName $role): bool => $role !== RoleName::SuperAdmin,
            ));
        }

        return array_map(
            fn (RoleName $role): array => [
                'value' => $role->value,
                'label' => $role->label(),
            ],
            $roles,
        );
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (UserStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            UserStatus::cases(),
        );
    }

    /**
     * @return list<array{id: int, name: string, district_id: int|null}>
     */
    private function clubsForForm(User $actor): array
    {
        $query = Club::query()->where('status', RecordStatus::Active)->orderBy('name');

        if ($actor->isSuperAdmin()) {
            return $query->get(['id', 'name', 'district_id'])->all();
        }

        if ($actor->hasRole(RoleName::DistrictOfficer->value)) {
            return $query
                ->where('district_id', $actor->district_id)
                ->get(['id', 'name', 'district_id'])
                ->all();
        }

        return $query
            ->whereKey($actor->club_id)
            ->get(['id', 'name', 'district_id'])
            ->all();
    }

    /**
     * @return list<array{id: int, name: string, code: string|null}>
     */
    private function districtsForForm(User $actor): array
    {
        $query = District::query()->where('status', RecordStatus::Active)->orderBy('name');

        if ($actor->isSuperAdmin()) {
            return $query->get(['id', 'name', 'code'])->all();
        }

        if ($actor->hasRole(RoleName::DistrictOfficer->value)) {
            return $query
                ->whereKey($actor->district_id)
                ->get(['id', 'name', 'code'])
                ->all();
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
     * @param  list<string>  $roleNames
     */
    private function syncUserRoles(User $actor, User $user, array $roleNames): void
    {
        if (! $actor->isSuperAdmin()) {
            $roleNames = array_values(array_filter(
                $roleNames,
                fn (string $roleName): bool => $roleName !== RoleName::SuperAdmin->value,
            ));
        }

        $user->syncRoles($roleNames);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatUser(User $user, bool $detailed = false): array
    {
        $data = [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'status' => $user->status->value,
            'status_label' => $user->status->label(),
            'club_id' => $user->club_id,
            'district_id' => $user->district_id,
            'must_change_password' => $user->must_change_password,
            'roles' => $user->roleNames(),
            'club' => $user->club ? [
                'id' => $user->club->id,
                'name' => $user->club->name,
            ] : null,
            'district' => $user->district ? [
                'id' => $user->district->id,
                'name' => $user->district->name,
            ] : null,
        ];

        if ($detailed) {
            $data['last_login_at'] = $user->last_login_at?->toIso8601String();
            $data['last_login_ip'] = $user->last_login_ip;
            $data['email_verified_at'] = $user->email_verified_at?->toIso8601String();
            $data['created_at'] = $user->created_at?->toIso8601String();
            $data['updated_at'] = $user->updated_at?->toIso8601String();
        }

        return $data;
    }
}
