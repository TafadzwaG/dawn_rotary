<?php

declare(strict_types=1);

namespace App\Http\Requests\Clubs;

use App\Enums\RecordStatus;
use App\Models\Club;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateClubRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Club $club */
        $club = $this->route('club');

        if (! $this->user()?->can('update', $club)) {
            return false;
        }

        $districtId = (int) $this->input('district_id', $club->district_id);

        if ($this->user()->isSuperAdmin()) {
            return true;
        }

        return $this->user()->belongsToDistrict($districtId);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Club $club */
        $club = $this->route('club');
        $districtId = $this->input('district_id', $club->district_id);

        return [
            'district_id' => ['required', 'integer', Rule::exists('districts', 'id')],
            'name' => ['required', 'string', 'max:255'],
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('clubs', 'code')
                    ->where('district_id', $districtId)
                    ->ignore($club->id),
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
