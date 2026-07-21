<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\PersistsNestedMemberRecords;
use App\Http\Requests\Members\StoreEmergencyContactRequest;
use App\Http\Requests\Members\UpdateEmergencyContactRequest;
use App\Models\EmergencyContact;
use App\Models\Member;
use Illuminate\Http\RedirectResponse;

final class EmergencyContactController extends Controller
{
    use PersistsNestedMemberRecords;

    public function store(StoreEmergencyContactRequest $request, Member $member): RedirectResponse
    {
        $this->authorize('update', $member);

        $this->persistEmergencyContact($request->user(), $member, $request->validated());

        return back()->with('success', 'Emergency contact added successfully.');
    }

    public function update(UpdateEmergencyContactRequest $request, Member $member, EmergencyContact $emergencyContact): RedirectResponse
    {
        abort_unless($emergencyContact->member_id === $member->id, 404);

        $this->authorize('update', $member);

        $this->updateEmergencyContactRecord($request->user(), $emergencyContact, $request->validated());

        return back()->with('success', 'Emergency contact updated successfully.');
    }

    public function destroy(Member $member, EmergencyContact $emergencyContact): RedirectResponse
    {
        abort_unless($emergencyContact->member_id === $member->id, 404);

        $this->authorize('update', $member);

        $emergencyContact->delete();

        return back()->with('success', 'Emergency contact removed successfully.');
    }
}
