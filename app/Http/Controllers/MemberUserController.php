<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Users\CreateUserFromMemberAction;
use App\Http\Requests\Members\CreateUserFromMemberRequest;
use App\Models\Member;
use App\Services\MemberAccessService;
use Illuminate\Http\RedirectResponse;

final class MemberUserController extends Controller
{
    public function __construct(
        private readonly CreateUserFromMemberAction $createUserFromMemberAction,
        private readonly MemberAccessService $accessService,
    ) {}

    public function store(CreateUserFromMemberRequest $request, Member $member): RedirectResponse
    {
        $this->accessService->ensureMemberVisible($request->user(), $member);

        $user = $this->createUserFromMemberAction->execute(
            $request->user(),
            $member,
            $request->validated('email'),
            $request->validated('password'),
        );

        return back()->with(
            'success',
            "Login created for {$member->full_name} ({$user->email}). They must change the one-time password on first login.",
        );
    }
}
