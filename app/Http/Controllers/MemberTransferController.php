<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Members\TransferMemberAction;
use App\Http\Requests\Members\TransferMemberRequest;
use App\Models\Member;
use Illuminate\Http\RedirectResponse;

final class MemberTransferController extends Controller
{
    public function __construct(
        private readonly TransferMemberAction $transferMemberAction,
    ) {}

    public function __invoke(TransferMemberRequest $request, Member $member): RedirectResponse
    {
        $this->authorize('transfer', $member);

        $validated = $request->validated();

        $this->transferMemberAction->execute(
            $request->user(),
            $member,
            (int) $validated['destination_club_id'],
            $validated['reason'] ?? null,
        );

        return to_route('members.show', $member)->with('success', 'Member transferred successfully.');
    }
}
