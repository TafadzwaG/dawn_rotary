<?php

declare(strict_types=1);

namespace App\Http\Requests\Clubs;

use App\Enums\RecordStatus;
use App\Models\Club;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class StoreClubRequest extends FormRequest
{
    public function authorize(): bool
    {
        if (! $this->user()?->can('create', Club::class)) {
            return false;
        }

        $districtId = $this->input('district_id');

        if ($districtId === null) {
            return false;
        }

        if ($this->user()->isSuperAdmin()) {
            return true;
        }

        return $this->user()->belongsToDistrict((int) $districtId);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'district_id' => ['required', 'integer', Rule::exists('districts', 'id')],
            'name' => ['required', 'string', 'max:255'],
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('clubs', 'code')->where('district_id', $this->input('district_id')),
            ],
            'email' => ['nullable', 'string', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:255'],
            'country' => ['nullable', 'string', 'max:255'],
            'status' => ['required', 'string', Rule::in(RecordStatus::values())],
        ];
    }
}
