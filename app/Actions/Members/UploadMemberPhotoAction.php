<?php

declare(strict_types=1);

namespace App\Actions\Members;

use App\Models\Member;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

final class UploadMemberPhotoAction
{
    public function execute(User $actor, Member $member, UploadedFile $photo): Member
    {
        return DB::transaction(function () use ($actor, $member, $photo): Member {
            if ($member->profile_photo_path !== null) {
                Storage::disk('local')->delete($member->profile_photo_path);
            }

            $extension = strtolower($photo->getClientOriginalExtension() ?: $photo->extension() ?: 'jpg');
            $filename = $this->filenameFor($member, $extension);
            $path = $photo->storeAs("members/{$member->id}/photos", $filename, 'local');

            $member->update([
                'profile_photo_path' => $path,
                'updated_by' => $actor->id,
            ]);

            activity()
                ->causedBy($actor)
                ->performedOn($member)
                ->withProperties([
                    'path' => $path,
                    'filename' => $filename,
                ])
                ->log('member.photo.uploaded');

            return $member->fresh() ?? $member;
        });
    }

    private function filenameFor(Member $member, string $extension): string
    {
        $name = trim(implode(' ', array_filter([
            $member->first_name,
            $member->middle_name,
            $member->last_name,
        ])));

        $slug = Str::slug($name !== '' ? $name : $member->full_name);

        if ($slug === '') {
            $slug = 'member-'.$member->id;
        }

        return $slug.'.'.$extension;
    }
}
