<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Members\UpdateMemberPrivacyAction;
use App\Enums\VisibilityLevel;
use App\Http\Requests\Members\UpdateMemberPrivacyRequest;
use App\Models\Member;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class MemberPrivacyController extends Controller
{
    public function __construct(
        private readonly UpdateMemberPrivacyAction $updateMemberPrivacyAction,
    ) {}

    public function edit(Member $member): Response
    {
        $this->authorize('managePrivacy', $member);

        $member->load('privacySetting');

        $settings = $member->privacySetting;

        return Inertia::render('members/privacy', [
            'member' => [
                'id' => $member->id,
                'full_name' => $member->full_name,
            ],
            'privacy' => $settings !== null ? [
                'show_email' => $settings->show_email,
                'show_cell_phone' => $settings->show_cell_phone,
                'show_home_phone' => $settings->show_home_phone,
                'show_office_phone' => $settings->show_office_phone,
                'show_home_address' => $settings->show_home_address,
                'show_business_details' => $settings->show_business_details,
                'show_birthday' => $settings->show_birthday,
                'show_anniversary' => $settings->show_anniversary,
                'show_classification' => $settings->show_classification,
                'show_occupation' => $settings->show_occupation,
                'show_profile_photo' => $settings->show_profile_photo,
                'show_emergency_contacts' => $settings->show_emergency_contacts,
                'directory_visibility' => $settings->directory_visibility?->value,
            ] : null,
            'visibilityLevels' => array_map(
                fn (VisibilityLevel $level): array => [
                    'value' => $level->value,
                    'label' => $level->label(),
                ],
                VisibilityLevel::cases(),
            ),
        ]);
    }

    public function update(UpdateMemberPrivacyRequest $request, Member $member): RedirectResponse
    {
        $this->authorize('managePrivacy', $member);

        $this->updateMemberPrivacyAction->execute(
            $request->user(),
            $member,
            $request->validated(),
        );

        return to_route('members.show', $member)->with('success', 'Privacy settings updated successfully.');
    }
}
