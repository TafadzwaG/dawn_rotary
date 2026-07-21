<?php

declare(strict_types=1);

namespace App\Http\Requests\Members;

use App\Http\Requests\Members\Concerns\MemberNestedValidationRules;
use App\Models\MemberEmployment;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

final class UpdateMemberEmploymentRequest extends FormRequest
{
    use MemberNestedValidationRules;

    public function authorize(): bool
    {
        /** @var MemberEmployment $memberEmployment */
        $memberEmployment = $this->route('memberEmployment');

        return $this->user()?->can('update', $memberEmployment) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->employmentRules();
    }
}
