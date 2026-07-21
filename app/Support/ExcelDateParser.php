<?php

declare(strict_types=1);

namespace App\Support;

use DateTime;
use PhpOffice\PhpSpreadsheet\Shared\Date as ExcelDate;
use Throwable;

final class ExcelDateParser
{
    /**
     * Parse an Excel serial date or common month/day string into [month, day].
     *
     * @return array{0: int, 1: int}|null
     */
    public static function parse(mixed $value): ?array
    {
        if ($value === null) {
            return null;
        }

        if (is_string($value)) {
            $value = trim($value);

            if ($value === '') {
                return null;
            }
        }

        if (is_numeric($value)) {
            return self::parseExcelSerial((float) $value);
        }

        return self::parseString((string) $value);
    }

    /**
     * @return array{0: int, 1: int}|null
     */
    private static function parseExcelSerial(float $serial): ?array
    {
        if ($serial <= 0) {
            return null;
        }

        try {
            $date = ExcelDate::excelToDateTimeObject($serial);

            return [
                (int) $date->format('n'),
                (int) $date->format('j'),
            ];
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * @return array{0: int, 1: int}|null
     */
    private static function parseString(string $value): ?array
    {
        $formats = [
            'd-M',
            'j-M',
            'd-M-y',
            'j-M-y',
            'M-d',
            'n-j',
            'm/d',
            'n/j',
            'm-d',
            'n-j',
            'F j',
            'M j',
            'j F',
        ];

        foreach ($formats as $format) {
            $date = DateTime::createFromFormat($format, $value);

            if ($date instanceof DateTime) {
                return [
                    (int) $date->format('n'),
                    (int) $date->format('j'),
                ];
            }
        }

        if (preg_match('/^(\d{1,2})[\-\/\s]+([A-Za-z]{3,9})$/', $value, $matches) === 1) {
            $date = DateTime::createFromFormat('j-M', $matches[1].'-'.$matches[2]);

            if ($date instanceof DateTime) {
                return [
                    (int) $date->format('n'),
                    (int) $date->format('j'),
                ];
            }
        }

        if (preg_match('/^(\d{1,2})[\-\/](\d{1,2})$/', $value, $matches) === 1) {
            $month = (int) $matches[1];
            $day = (int) $matches[2];

            if ($month >= 1 && $month <= 12 && $day >= 1 && $day <= 31) {
                return [$month, $day];
            }
        }

        return null;
    }
}
