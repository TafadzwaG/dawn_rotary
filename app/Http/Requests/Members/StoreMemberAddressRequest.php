<?php

declare(strict_types=1);

namespace App\Http\Requests\Members;

use App\Http\Requests\Members\Concerns\MemberNestedValidationRules;
use App\Models\Member;
use App\Models\MemberAddress;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class StoreMemberAddressRequest extends FormRequest
{
    use MemberNestedValidationRules;

    public function authorize(): bool
    {
        $member = $this->resolveMember();

        if ($member === null) {
            return false;
        }

        return $this->user()?->can('create', new MemberAddress(['member_id' => $member->id])) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return array_merge(
            [
                'member_id' => [Rule::requiredIf(fn (): bool => ! $this->route('member') instanceof Member), 'integer', 'exists:members,id'],
            ],
            $this->addressRules(),
        );
    }

    private function resolveMember(): ?Member
    {
        $member = $this->route('member');

        if ($member instanceof Member) {
            return $member;
        }

        $memberId = $this->input('member_id');

        if ($memberId === null) {
            return null;
        }

        return Member::query()->find($memberId);
    }
}
