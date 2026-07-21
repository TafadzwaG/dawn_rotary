<?php

declare(strict_types=1);

namespace App\Enums;

enum RoleName: string
{
    case SuperAdmin = 'super-admin';
    case DistrictOfficer = 'district-officer';
    case ClubAdmin = 'club-admin';
    case ClubSecretary = 'club-secretary';
    case Treasurer = 'treasurer';
    case Member = 'member';
    case ReadOnly = 'read-only';

    public function label(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super Administrator',
            self::DistrictOfficer => 'District Officer',
            self::ClubAdmin => 'Club Administrator',
            self::ClubSecretary => 'Club Secretary',
            self::Treasurer => 'Treasurer',
            self::Member => 'Member',
            self::ReadOnly => 'Read Only',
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
