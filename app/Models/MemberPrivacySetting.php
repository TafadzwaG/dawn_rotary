<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\VisibilityLevel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MemberPrivacySetting extends Model
{
    /** @use HasFactory<\Database\Factories\MemberPrivacySettingFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'member_id',
        'show_email',
        'show_cell_phone',
        'show_home_phone',
        'show_office_phone',
        'show_home_address',
        'show_business_details',
        'show_birthday',
        'show_anniversary',
        'show_classification',
        'show_occupation',
        'show_profile_photo',
        'show_emergency_contacts',
        'directory_visibility',
        'created_by',
        'updated_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'show_email' => 'boolean',
            'show_cell_phone' => 'boolean',
            'show_home_phone' => 'boolean',
            'show_office_phone' => 'boolean',
            'show_home_address' => 'boolean',
            'show_business_details' => 'boolean',
            'show_birthday' => 'boolean',
            'show_anniversary' => 'boolean',
            'show_classification' => 'boolean',
            'show_occupation' => 'boolean',
            'show_profile_photo' => 'boolean',
            'show_emergency_contacts' => 'boolean',
            'directory_visibility' => VisibilityLevel::class,
        ];
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
