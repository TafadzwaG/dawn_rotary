<?php

declare(strict_types=1);

namespace App\Http\Requests\Organisations;

use App\Enums\RecordStatus;
use App\Models\Organisation;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateOrganisationRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Organisation $organisation */
        $organisation = $this->route('organisation');

        return $this->user()?->can('update', $organisation) ?? false;
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('name')) {
            $this->merge([
                'normalised_name' => $this->normaliseName($this->string('name')->toString()),
            ]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Organisation $organisation */
        $organisation = $this->route('organisation');

        return [
            'name' => ['required', 'string', 'max:255'],
            'normalised_name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('organisations', 'normalised_name')->ignore($organisation->id),
            ],
            'website' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'string', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:255'],
            'country' => ['nullable', 'string', 'max:255'],
            'status' => ['required', 'string', Rule::in(RecordStatus::values())],
        ];
    }

    private function normaliseName(string $name): string
    {
        return strtolower(trim(preg_replace('/\s+/', ' ', $name) ?? ''));
    }
}
