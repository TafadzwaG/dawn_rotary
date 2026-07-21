<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Members\UploadMemberPhotoAction;
use App\Http\Requests\Members\UploadMemberPhotoRequest;
use App\Models\Member;
use App\Services\MemberAccessService;
use App\Services\MemberPrivacyService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class MemberPhotoController extends Controller
{
    public function __construct(
        private readonly UploadMemberPhotoAction $uploadMemberPhotoAction,
        private readonly MemberAccessService $accessService,
        private readonly MemberPrivacyService $privacyService,
    ) {}

    public function show(Request $request, Member $member): StreamedResponse
    {
        $this->accessService->ensureMemberVisible($request->user(), $member);
        $this->authorize('view', $member);

        abort_if($member->profile_photo_path === null, 404);
        abort_unless(
            $this->privacyService->canViewProfilePhoto($request->user(), $member),
            403,
        );

        abort_unless(Storage::disk('local')->exists($member->profile_photo_path), 404);

        return Storage::disk('local')->response($member->profile_photo_path);
    }

    public function store(UploadMemberPhotoRequest $request, Member $member): RedirectResponse
    {
        $this->authorize('managePhoto', $member);

        $this->uploadMemberPhotoAction->execute(
            $request->user(),
            $member,
            $request->file('photo'),
        );

        return back()->with('success', 'Member photo uploaded successfully.');
    }

    public function destroy(Member $member): RedirectResponse
    {
        $this->authorize('managePhoto', $member);

        if ($member->profile_photo_path !== null) {
            Storage::disk('local')->delete($member->profile_photo_path);

            $member->update([
                'profile_photo_path' => null,
                'updated_by' => auth()->id(),
            ]);
        }

        return back()->with('success', 'Member photo removed successfully.');
    }
}
