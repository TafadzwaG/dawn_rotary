<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Members\ChangeMemberStatusAction;
use App\Enums\MemberStatus;
use App\Http\Requests\Members\ChangeMemberStatusRequest;
use App\Models\Member;
use Illuminate\Http\RedirectResponse;

final class MemberStatusController extends Controller
{
    public function __construct(
        private readonly ChangeMemberStatusAction $changeMemberStatusAction,
    ) {}

    public function __invoke(ChangeMemberStatusRequest $request, Member $member): RedirectResponse
    {
        $this->authorize('update', $member);

        $validated = $request->validated();

        $this->changeMemberStatusAction->execute(
            $request->user(),
            $member,
            MemberStatus::from($validated['status']),
            $validated['reason'] ?? null,
        );

        return to_route('members.show', $member)->with('success', 'Member status updated successfully.');
    }
}
