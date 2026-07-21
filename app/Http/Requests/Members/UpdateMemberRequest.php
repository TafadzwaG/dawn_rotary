<?php

declare(strict_types=1);

namespace App\Http\Requests\Members;

use App\Enums\MemberStatus;
use App\Enums\MemberType;
use App\Http\Requests\Members\Concerns\MemberNestedValidationRules;
use App\Http\Requests\Members\Concerns\ValidatesMemberScope;
use App\Models\Member;
use App\Rules\ValidMonthDay;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateMemberRequest extends FormRequest
{
    use MemberNestedValidationRules;
    use ValidatesMemberScope;

    public function authorize(): bool
    {
        /** @var Member $member */
        $member = $this->route('member');

        if (! $this->user()?->can('update', $member)) {
            return false;
        }

        $clubId = (int) $this->input('club_id', $member->club_id);

        return $this->userCanAccessClub($this->user(), $clubId);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Member $member */
        $member = $this->route('member');

        return array_merge(
            [
                'club_id' => [
                    'required',
                    'integer',
                    Rule::exists('clubs', 'id'),
                    function (string $attribute, mixed $value, Closure $fail): void {
                        if (! $this->userCanAccessClub($this->user(), (int) $value)) {
                            $fail('You do not have access to the selected club.');
                        }
                    },
                ],
                'classification_id' => ['nullable', 'integer', Rule::exists('classifications', 'id')],
                'official_member_id' => [
                    'required',
                    'string',
                    'max:255',
                    Rule::unique(Member::class, 'official_member_id')->ignore($member->id),
                ],
                'first_name' => ['required', 'string', 'max:255'],
                'middle_name' => ['nullable', 'string', 'max:255'],
                'last_name' => ['required', 'string', 'max:255'],
                'preferred_name' => ['nullable', 'string', 'max:255'],
                'family_listing' => ['nullable', 'string', 'max:255'],
                'member_type' => ['required', 'string', Rule::in(MemberType::values())],
                'status' => ['required', 'string', Rule::in(MemberStatus::values())],
                'member_since' => ['nullable', 'date'],
                'birthday_month' => ['nullable', 'integer', 'min:1', 'max:12'],
                'birthday_day' => ['nullable', 'integer', 'min:1', 'max:31', new ValidMonthDay('birthday_month')],
                'anniversary_month' => ['nullable', 'integer', 'min:1', 'max:12'],
                'anniversary_day' => ['nullable', 'integer', 'min:1', 'max:31', new ValidMonthDay('anniversary_month')],
                'occupation' => ['nullable', 'string', 'max:255'],
                'notes' => ['nullable', 'string'],
                'contacts' => ['nullable', 'array'],
                'addresses' => ['nullable', 'array'],
                'emergency_contacts' => ['nullable', 'array'],
                'employments' => ['nullable', 'array'],
            ],
            $this->contactRules('contacts.*'),
            $this->addressRules('addresses.*'),
            $this->emergencyContactRules('emergency_contacts.*'),
            $this->employmentRules('employments.*'),
        );
    }
}
