<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\PersistsNestedMemberRecords;
use App\Http\Requests\Members\StoreMemberContactRequest;
use App\Http\Requests\Members\UpdateMemberContactRequest;
use App\Models\Member;
use App\Models\MemberContact;
use Illuminate\Http\RedirectResponse;

final class MemberContactController extends Controller
{
    use PersistsNestedMemberRecords;

    public function store(StoreMemberContactRequest $request, Member $member): RedirectResponse
    {
        $this->authorize('update', $member);

        $this->persistContact($request->user(), $member, $request->validated());

        return back()->with('success', 'Contact added successfully.');
    }

    public function update(UpdateMemberContactRequest $request, Member $member, MemberContact $contact): RedirectResponse
    {
        abort_unless($contact->member_id === $member->id, 404);

        $this->authorize('update', $member);

        $this->updateContactRecord($request->user(), $contact, $request->validated());

        return back()->with('success', 'Contact updated successfully.');
    }

    public function destroy(Member $member, MemberContact $contact): RedirectResponse
    {
        abort_unless($contact->member_id === $member->id, 404);

        $this->authorize('update', $member);

        $contact->delete();

        return back()->with('success', 'Contact removed successfully.');
    }
}
