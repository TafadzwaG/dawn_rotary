<?php

declare(strict_types=1);

namespace App\Http\Requests\Members;

use App\Http\Requests\Members\Concerns\MemberNestedValidationRules;
use App\Models\EmergencyContact;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

final class UpdateEmergencyContactRequest extends FormRequest
{
    use MemberNestedValidationRules;

    public function authorize(): bool
    {
        /** @var EmergencyContact $emergencyContact */
        $emergencyContact = $this->route('emergencyContact');

        return $this->user()?->can('update', $emergencyContact) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->emergencyContactRules();
    }
}
