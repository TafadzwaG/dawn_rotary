<?php

declare(strict_types=1);

namespace App\Http\Requests\Users;

use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateUserStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var User $target */
        $target = $this->route('user');
        $status = UserStatus::tryFrom((string) $this->input('status'));

        if ($status === null) {
            return false;
        }

        return match ($status) {
            UserStatus::Active => $this->user()?->can('activate', $target) ?? false,
            UserStatus::Suspended => $this->user()?->can('suspend', $target) ?? false,
            default => $this->user()?->can('update', $target) ?? false,
        };
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', 'string', Rule::in(array_column(UserStatus::cases(), 'value'))],
        ];
    }
}
