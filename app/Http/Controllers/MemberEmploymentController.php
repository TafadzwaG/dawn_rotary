<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\PersistsNestedMemberRecords;
use App\Http\Requests\Members\StoreMemberEmploymentRequest;
use App\Http\Requests\Members\UpdateMemberEmploymentRequest;
use App\Models\Member;
use App\Models\MemberEmployment;
use Illuminate\Http\RedirectResponse;

final class MemberEmploymentController extends Controller
{
    use PersistsNestedMemberRecords;

    public function store(StoreMemberEmploymentRequest $request, Member $member): RedirectResponse
    {
        $this->authorize('update', $member);

        $this->persistEmployment($request->user(), $member, $request->validated());

        return back()->with('success', 'Employment record added successfully.');
    }

    public function update(UpdateMemberEmploymentRequest $request, Member $member, MemberEmployment $employment): RedirectResponse
    {
        abort_unless($employment->member_id === $member->id, 404);

        $this->authorize('update', $member);

        $this->updateEmploymentRecord($request->user(), $employment, $request->validated());

        return back()->with('success', 'Employment record updated successfully.');
    }

    public function destroy(Member $member, MemberEmployment $employment): RedirectResponse
    {
        abort_unless($employment->member_id === $member->id, 404);

        $this->authorize('update', $member);

        $employment->delete();

        return back()->with('success', 'Employment record removed successfully.');
    }
}
