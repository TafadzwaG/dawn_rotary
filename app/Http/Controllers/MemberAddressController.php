<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\PersistsNestedMemberRecords;
use App\Http\Requests\Members\StoreMemberAddressRequest;
use App\Http\Requests\Members\UpdateMemberAddressRequest;
use App\Models\Member;
use App\Models\MemberAddress;
use Illuminate\Http\RedirectResponse;

final class MemberAddressController extends Controller
{
    use PersistsNestedMemberRecords;

    public function store(StoreMemberAddressRequest $request, Member $member): RedirectResponse
    {
        $this->authorize('update', $member);

        $this->persistAddress($request->user(), $member, $request->validated());

        return back()->with('success', 'Address added successfully.');
    }

    public function update(UpdateMemberAddressRequest $request, Member $member, MemberAddress $address): RedirectResponse
    {
        abort_unless($address->member_id === $member->id, 404);

        $this->authorize('update', $member);

        $this->updateAddressRecord($request->user(), $address, $request->validated());

        return back()->with('success', 'Address updated successfully.');
    }

    public function destroy(Member $member, MemberAddress $address): RedirectResponse
    {
        abort_unless($address->member_id === $member->id, 404);

        $this->authorize('update', $member);

        $address->delete();

        return back()->with('success', 'Address removed successfully.');
    }
}
