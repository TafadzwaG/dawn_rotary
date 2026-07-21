<?php

declare(strict_types=1);

namespace App\Enums;

enum AddressType: string
{
    case Home = 'home';
    case Business = 'business';
    case Postal = 'postal';
    case Emergency = 'emergency';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Home => 'Home',
            self::Business => 'Business',
            self::Postal => 'Postal',
            self::Emergency => 'Emergency',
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
