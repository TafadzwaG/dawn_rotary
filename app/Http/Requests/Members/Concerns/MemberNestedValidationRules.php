<?php

declare(strict_types=1);

namespace App\Http\Requests\Members\Concerns;

use App\Enums\AddressType;
use App\Enums\ContactType;
use App\Enums\VisibilityLevel;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait MemberNestedValidationRules
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    protected function contactRules(string $prefix = ''): array
    {
        $key = fn (string $field): string => $prefix === '' ? $field : "{$prefix}.{$field}";

        return [
            $key('contact_type') => ['required', 'string', Rule::in(ContactType::values())],
            $key('contact_value') => ['required', 'string', 'max:255'],
            $key('label') => ['nullable', 'string', 'max:255'],
            $key('is_primary') => ['sometimes', 'boolean'],
            $key('is_verified') => ['sometimes', 'boolean'],
            $key('visibility') => ['sometimes', 'string', Rule::in(VisibilityLevel::values())],
        ];
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    protected function addressRules(string $prefix = ''): array
    {
        $key = fn (string $field): string => $prefix === '' ? $field : "{$prefix}.{$field}";

        return [
            $key('address_type') => ['required', 'string', Rule::in(AddressType::values())],
            $key('address_line_1') => ['required', 'string', 'max:255'],
            $key('address_line_2') => ['nullable', 'string', 'max:255'],
            $key('suburb') => ['nullable', 'string', 'max:255'],
            $key('city') => ['nullable', 'string', 'max:255'],
            $key('province') => ['nullable', 'string', 'max:255'],
            $key('country') => ['nullable', 'string', 'max:255'],
            $key('postal_code') => ['nullable', 'string', 'max:32'],
            $key('latitude') => ['nullable', 'numeric', 'between:-90,90'],
            $key('longitude') => ['nullable', 'numeric', 'between:-180,180'],
            $key('is_primary') => ['sometimes', 'boolean'],
            $key('visibility') => ['sometimes', 'string', Rule::in(VisibilityLevel::values())],
        ];
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    protected function emergencyContactRules(string $prefix = ''): array
    {
        $key = fn (string $field): string => $prefix === '' ? $field : "{$prefix}.{$field}";

        return [
            $key('name') => ['required', 'string', 'max:255'],
            $key('relationship') => ['nullable', 'string', 'max:255'],
            $key('phone') => ['nullable', 'string', 'max:50'],
            $key('alternative_phone') => ['nullable', 'string', 'max:50'],
            $key('email') => ['nullable', 'string', 'email', 'max:255'],
            $key('address') => ['nullable', 'string', 'max:255'],
            $key('is_primary') => ['sometimes', 'boolean'],
            $key('visibility') => ['sometimes', 'string', Rule::in(VisibilityLevel::values())],
        ];
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    protected function employmentRules(string $prefix = ''): array
    {
        $key = fn (string $field): string => $prefix === '' ? $field : "{$prefix}.{$field}";

        return [
            $key('organisation_id') => ['nullable', 'integer', Rule::exists('organisations', 'id')],
            $key('organisation_name') => ['nullable', 'string', 'max:255'],
            $key('position') => ['nullable', 'string', 'max:255'],
            $key('department') => ['nullable', 'string', 'max:255'],
            $key('business_address') => ['nullable', 'string', 'max:255'],
            $key('office_phone') => ['nullable', 'string', 'max:50'],
            $key('website') => ['nullable', 'string', 'max:255'],
            $key('started_at') => ['nullable', 'date'],
            $key('ended_at') => ['nullable', 'date'],
            $key('is_current') => ['sometimes', 'boolean'],
            $key('visibility') => ['sometimes', 'string', Rule::in(VisibilityLevel::values())],
        ];
    }

}
