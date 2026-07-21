<?php

declare(strict_types=1);

namespace App\Enums;

enum MemberStatus: string
{
    case Active = 'active';
    case Inactive = 'inactive';
    case Honorary = 'honorary';
    case Suspended = 'suspended';
    case Transferred = 'transferred';
    case Deceased = 'deceased';
    case Archived = 'archived';

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Active',
            self::Inactive => 'Inactive',
            self::Honorary => 'Honorary',
            self::Suspended => 'Suspended',
            self::Transferred => 'Transferred',
            self::Deceased => 'Deceased',
            self::Archived => 'Archived',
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
