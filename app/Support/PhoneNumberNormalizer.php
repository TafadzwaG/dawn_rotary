<?php

declare(strict_types=1);

namespace App\Support;

final class PhoneNumberNormalizer
{
    public static function normalize(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $trimmed = trim($value);

        if ($trimmed === '') {
            return null;
        }

        $digits = preg_replace('/\D+/', '', $trimmed);

        return $digits === '' ? null : $digits;
    }
}
