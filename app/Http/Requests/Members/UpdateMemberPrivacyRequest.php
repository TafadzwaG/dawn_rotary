<?php

declare(strict_types=1);

namespace App\Http\Requests\Members;

use App\Enums\VisibilityLevel;
use App\Models\Member;
use App\Models\MemberPrivacySetting;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateMemberPrivacyRequest extends FormRequest
{
    public function authorize(): bool
    {
        $member = $this->route('member');

        if ($member instanceof Member) {
            return $this->user()?->can('managePrivacy', $member) ?? false;
        }

        /** @var MemberPrivacySetting|null $memberPrivacySetting */
        $memberPrivacySetting = $this->route('memberPrivacySetting');

        if ($memberPrivacySetting === null) {
            return false;
        }

        return $this->user()?->can('update', $memberPrivacySetting) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'show_email' => ['sometimes', 'boolean'],
            'show_cell_phone' => ['sometimes', 'boolean'],
            'show_home_phone' => ['sometimes', 'boolean'],
            'show_office_phone' => ['sometimes', 'boolean'],
            'show_home_address' => ['sometimes', 'boolean'],
            'show_business_details' => ['sometimes', 'boolean'],
            'show_birthday' => ['sometimes', 'boolean'],
            'show_anniversary' => ['sometimes', 'boolean'],
            'show_classification' => ['sometimes', 'boolean'],
            'show_occupation' => ['sometimes', 'boolean'],
            'show_profile_photo' => ['sometimes', 'boolean'],
            'show_emergency_contacts' => ['sometimes', 'boolean'],
            'directory_visibility' => ['sometimes', 'string', Rule::in(VisibilityLevel::values())],
        ];
    }
}
