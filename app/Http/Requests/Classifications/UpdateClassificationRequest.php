<?php

declare(strict_types=1);

namespace App\Http\Requests\Classifications;

use App\Enums\RecordStatus;
use App\Models\Classification;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateClassificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Classification $classification */
        $classification = $this->route('classification');

        return $this->user()?->can('update', $classification) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Classification $classification */
        $classification = $this->route('classification');

        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique(Classification::class, 'name')->ignore($classification->id),
            ],
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique(Classification::class, 'code')->ignore($classification->id),
            ],
            'description' => ['nullable', 'string'],
            'status' => ['required', 'string', Rule::in(RecordStatus::values())],
        ];
    }
}
