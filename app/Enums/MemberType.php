<?php

declare(strict_types=1);

namespace App\Enums;

enum MemberType: string
{
    case Active = 'active';
    case Honorary = 'honorary';
    case Associate = 'associate';
    case Corporate = 'corporate';
    case Alumni = 'alumni';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Active',
            self::Honorary => 'Honorary',
            self::Associate => 'Associate',
            self::Corporate => 'Corporate',
            self::Alumni => 'Alumni',
            self::Other => 'Other',
        };
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
