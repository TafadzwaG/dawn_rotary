<?php

declare(strict_types=1);

namespace App\Support;

final class MemberNameParser
{
    /**
     * @return array{first_name: string, middle_name: ?string, last_name: string}
     */
    public static function parse(string $fullName): array
    {
        $parts = preg_split('/\s+/', trim($fullName)) ?: [];
        $parts = array_values(array_filter($parts, fn (string $part): bool => $part !== ''));

        if ($parts === []) {
            return [
                'first_name' => '',
                'middle_name' => null,
                'last_name' => '',
            ];
        }

        if (count($parts) === 1) {
            return [
                'first_name' => $parts[0],
                'middle_name' => null,
                'last_name' => $parts[0],
            ];
        }

        if (count($parts) === 2) {
            return [
                'first_name' => $parts[0],
                'middle_name' => null,
                'last_name' => $parts[1],
            ];
        }

        return [
            'first_name' => $parts[0],
            'middle_name' => implode(' ', array_slice($parts, 1, -1)),
            'last_name' => $parts[array_key_last($parts)],
        ];
    }
}
