<?php

declare(strict_types=1);

namespace App\Enums;

enum VisibilityLevel: string
{
    case Public = 'public';
    case ClubMembers = 'club_members';
    case ClubOfficers = 'club_officers';
    case DistrictOfficers = 'district_officers';
    case Private = 'private';

    public function label(): string
    {
        return match ($this) {
            self::Public => 'Public',
            self::ClubMembers => 'Club members',
            self::ClubOfficers => 'Club officers',
            self::DistrictOfficers => 'District officers',
            self::Private => 'Private',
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
