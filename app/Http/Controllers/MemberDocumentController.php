<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Members\UploadMemberDocumentAction;
use App\Enums\DocumentType;
use App\Enums\VisibilityLevel;
use App\Http\Requests\Members\UploadMemberDocumentRequest;
use App\Models\Member;
use App\Models\MemberDocument;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class MemberDocumentController extends Controller
{
    public function __construct(
        private readonly UploadMemberDocumentAction $uploadMemberDocumentAction,
    ) {}

    public function store(UploadMemberDocumentRequest $request, Member $member): RedirectResponse
    {
        $validated = $request->validated();

        $this->uploadMemberDocumentAction->execute(
            $request->user(),
            $member,
            $request->file('file'),
            DocumentType::from($validated['document_type']),
            $validated['title'],
            VisibilityLevel::from($validated['visibility']),
        );

        return back()->with('success', 'Document uploaded successfully.');
    }

    public function show(Member $member, MemberDocument $memberDocument): StreamedResponse
    {
        abort_unless($memberDocument->member_id === $member->id, 404);

        $this->authorize('view', $memberDocument);

        activity()
            ->causedBy(auth()->user())
            ->performedOn($member)
            ->withProperties([
                'document_id' => $memberDocument->id,
                'document_type' => $memberDocument->document_type?->value,
                'title' => $memberDocument->title,
            ])
            ->log('member.document.downloaded');

        return Storage::disk($memberDocument->disk)->download(
            $memberDocument->file_path,
            $memberDocument->original_file_name,
        );
    }

    public function destroy(Member $member, MemberDocument $memberDocument): RedirectResponse
    {
        abort_unless($memberDocument->member_id === $member->id, 404);

        $this->authorize('delete', $memberDocument);

        $memberDocument->delete();

        return back()->with('success', 'Document removed successfully.');
    }
}
