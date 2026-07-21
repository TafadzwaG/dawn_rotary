<?php

declare(strict_types=1);

namespace App\Enums;

enum ContactType: string
{
    case HomePhone = 'home_phone';
    case OfficePhone = 'office_phone';
    case CellPhone = 'cell_phone';
    case TextMessage = 'text_message';
    case Fax = 'fax';
    case Email = 'email';
    case Website = 'website';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::HomePhone => 'Home phone',
            self::OfficePhone => 'Office phone',
            self::CellPhone => 'Cell phone',
            self::TextMessage => 'Text message',
            self::Fax => 'Fax',
            self::Email => 'Email',
            self::Website => 'Website',
            self::Other => 'Other',
        };
    }

    public function isPhone(): bool
    {
        return in_array($this, [
            self::HomePhone,
            self::OfficePhone,
            self::CellPhone,
            self::TextMessage,
            self::Fax,
        ], true);
    }

    public function isEmail(): bool
    {
        return $this === self::Email;
    }

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
