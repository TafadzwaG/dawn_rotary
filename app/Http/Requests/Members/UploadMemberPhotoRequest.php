<?php

declare(strict_types=1);

namespace App\Http\Requests\Members;

use App\Enums\PermissionName;
use App\Models\Member;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

final class UploadMemberPhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Member $member */
        $member = $this->route('member');

        if (! $this->user()?->can(PermissionName::MembersManagePhoto->value)) {
            return false;
        }

        return $this->user()?->can('update', $member) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'photo' => ['required', 'image', 'mimes:jpeg,png,webp', 'max:2048'],
        ];
    }
}
