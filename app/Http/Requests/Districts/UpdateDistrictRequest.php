<?php

declare(strict_types=1);

namespace App\Http\Requests\Districts;

use App\Enums\RecordStatus;
use App\Models\District;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateDistrictRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var District $district */
        $district = $this->route('district');

        return $this->user()?->can('update', $district) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var District $district */
        $district = $this->route('district');

        return [
            'name' => ['required', 'string', 'max:255'],
            'code' => [
                'required',
                'string',
                'max:255',
                Rule::unique(District::class, 'code')->ignore($district->id),
            ],
            'description' => ['nullable', 'string'],
            'status' => ['required', 'string', Rule::in(RecordStatus::values())],
        ];
    }
}
