<?php

declare(strict_types=1);

namespace App\Http\Requests\Members;

use App\Enums\PermissionName;
use App\Http\Requests\Members\Concerns\ValidatesMemberScope;
use App\Models\Member;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class TransferMemberRequest extends FormRequest
{
    use ValidatesMemberScope;

    public function authorize(): bool
    {
        /** @var Member $member */
        $member = $this->route('member');

        if (! $this->user()?->can(PermissionName::MembersTransfer->value)) {
            return false;
        }

        return $this->user()?->can('update', $member) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Member $member */
        $member = $this->route('member');

        return [
            'destination_club_id' => [
                'required',
                'integer',
                Rule::exists('clubs', 'id'),
                'different:club_id',
                function (string $attribute, mixed $value, Closure $fail) use ($member): void {
                    if (! $this->userCanAccessClub($this->user(), (int) $value)) {
                        $fail('You do not have access to the destination club.');
                    }

                    if ((int) $value === $member->club_id) {
                        $fail('The destination club must be different from the member\'s current club.');
                    }
                },
            ],
            'reason' => ['nullable', 'string', 'max:255'],
        ];
    }

    protected function prepareForValidation(): void
    {
        /** @var Member $member */
        $member = $this->route('member');

        $this->merge([
            'club_id' => $member->club_id,
        ]);
    }
}
