<?php

declare(strict_types=1);

namespace App\Http\Requests\Classifications;

use App\Enums\RecordStatus;
use App\Models\Classification;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class StoreClassificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Classification::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255', Rule::unique(Classification::class, 'name')],
            'code' => ['required', 'string', 'max:50', Rule::unique(Classification::class, 'code')],
            'description' => ['nullable', 'string'],
            'status' => ['required', 'string', Rule::in(RecordStatus::values())],
        ];
    }
}
