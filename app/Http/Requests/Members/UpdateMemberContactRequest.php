<?php

declare(strict_types=1);

namespace App\Http\Requests\Members;

use App\Http\Requests\Members\Concerns\MemberNestedValidationRules;
use App\Models\MemberContact;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

final class UpdateMemberContactRequest extends FormRequest
{
    use MemberNestedValidationRules;

    public function authorize(): bool
    {
        /** @var MemberContact $memberContact */
        $memberContact = $this->route('memberContact');

        return $this->user()?->can('update', $memberContact) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->contactRules();
    }
}
