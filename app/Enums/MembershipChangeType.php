<?php

declare(strict_types=1);

namespace App\Enums;

enum MembershipChangeType: string
{
    case Joined = 'joined';
    case StatusChanged = 'status_changed';
    case MemberTypeChanged = 'member_type_changed';
    case Transferred = 'transferred';
    case Archived = 'archived';
    case Restored = 'restored';
    case Resigned = 'resigned';
    case Deceased = 'deceased';

    public function label(): string
    {
        return match ($this) {
            self::Joined => 'Joined',
            self::StatusChanged => 'Status changed',
            self::MemberTypeChanged => 'Member type changed',
            self::Transferred => 'Transferred',
            self::Archived => 'Archived',
            self::Restored => 'Restored',
            self::Resigned => 'Resigned',
            self::Deceased => 'Deceased',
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
