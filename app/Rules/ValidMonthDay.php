<?php

declare(strict_types=1);

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Str;

final class ValidMonthDay implements ValidationRule
{
    public function __construct(private readonly string $monthField) {}

    /**
     * @param  Closure(string, ?string): \Illuminate\Translation\PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if ($value === null || $value === '') {
            return;
        }

        $month = data_get(request()->all(), $this->resolveMonthField($attribute));

        if ($month === null || $month === '') {
            return;
        }

        $month = (int) $month;
        $day = (int) $value;

        if ($month < 1 || $month > 12) {
            return;
        }

        $maxDay = match ($month) {
            2 => 29,
            4, 6, 9, 11 => 30,
            default => 31,
        };

        if ($day < 1 || $day > $maxDay) {
            $fail('The :attribute is not valid for the selected month.');
        }
    }

    private function resolveMonthField(string $dayAttribute): string
    {
        if (! str_contains($dayAttribute, '.')) {
            return $this->monthField;
        }

        $prefix = Str::beforeLast($dayAttribute, '.');
        $monthName = str_replace('_day', '_month', Str::afterLast($dayAttribute, '.'));

        return $prefix.'.'.$monthName;
    }
}
