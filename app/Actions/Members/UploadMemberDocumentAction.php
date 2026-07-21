<?php

declare(strict_types=1);

namespace App\Actions\Members;

use App\Enums\DocumentType;
use App\Enums\VisibilityLevel;
use App\Models\Member;
use App\Models\MemberDocument;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class UploadMemberDocumentAction
{
    public function execute(
        User $actor,
        Member $member,
        UploadedFile $file,
        DocumentType $documentType,
        string $title,
        ?VisibilityLevel $visibility = null,
    ): MemberDocument {
        return DB::transaction(function () use ($actor, $member, $file, $documentType, $title, $visibility): MemberDocument {
            $extension = $file->getClientOriginalExtension() ?: $file->extension() ?: 'bin';
            $storedFileName = Str::uuid()->toString().'.'.$extension;
            $filePath = $file->storeAs("members/{$member->id}/documents", $storedFileName, 'local');

            /** @var MemberDocument $document */
            $document = MemberDocument::query()->create([
                'member_id' => $member->id,
                'document_type' => $documentType,
                'title' => $title,
                'original_file_name' => $file->getClientOriginalName(),
                'stored_file_name' => $storedFileName,
                'file_path' => $filePath,
                'disk' => 'local',
                'mime_type' => $file->getMimeType() ?? 'application/octet-stream',
                'file_size' => $file->getSize(),
                'visibility' => $visibility ?? VisibilityLevel::Private,
                'uploaded_by' => $actor->id,
            ]);

            activity()
                ->causedBy($actor)
                ->performedOn($member)
                ->withProperties([
                    'document_id' => $document->id,
                    'document_type' => $documentType->value,
                    'title' => $title,
                ])
                ->log('member.document.uploaded');

            return $document->fresh();
        });
    }
}
