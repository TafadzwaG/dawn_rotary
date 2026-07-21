<?php

declare(strict_types=1);

namespace App\Enums;

enum DocumentType: string
{
    case ProfilePhoto = 'profile_photo';
    case MembershipForm = 'membership_form';
    case Identification = 'identification';
    case ConsentForm = 'consent_form';
    case Certificate = 'certificate';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::ProfilePhoto => 'Profile photo',
            self::MembershipForm => 'Membership form',
            self::Identification => 'Identification',
            self::ConsentForm => 'Consent form',
            self::Certificate => 'Certificate',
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
