<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ContactType;
use App\Enums\MemberStatus;
use App\Enums\MemberType;
use App\Models\Concerns\HasUserVisibilityScope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class Member extends Model
{
    /** @use HasFactory<\Database\Factories\MemberFactory> */
    use HasFactory, HasUserVisibilityScope, LogsActivity, SoftDeletes;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'club_id',
        'classification_id',
        'official_member_id',
        'first_name',
        'middle_name',
        'last_name',
        'preferred_name',
        'family_listing',
        'profile_photo_path',
        'member_type',
        'status',
        'member_since',
        'birthday_month',
        'birthday_day',
        'anniversary_month',
        'anniversary_day',
        'occupation',
        'notes',
        'created_by',
        'updated_by',
        'archived_by',
        'archived_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'member_type' => MemberType::class,
            'status' => MemberStatus::class,
            'member_since' => 'date',
            'birthday_month' => 'integer',
            'birthday_day' => 'integer',
            'anniversary_month' => 'integer',
            'anniversary_day' => 'integer',
            'archived_at' => 'datetime',
        ];
    }

    /**
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', MemberStatus::Active);
    }

    /**
     * @param  Builder<static>  $query
     * @return Builder<static>
     */
    public function scopeNotArchived(Builder $query): Builder
    {
        return $query
            ->whereNull('archived_at')
            ->where('status', '!=', MemberStatus::Archived);
    }

    protected function fullName(): Attribute
    {
        return Attribute::get(function (): string {
            return trim(implode(' ', array_filter([
                $this->first_name,
                $this->middle_name,
                $this->last_name,
            ])));
        });
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logFillable()
            ->useLogName('member');
    }

    public function club(): BelongsTo
    {
        return $this->belongsTo(Club::class);
    }

    public function classification(): BelongsTo
    {
        return $this->belongsTo(Classification::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function archiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'archived_by');
    }

    public function contacts(): HasMany
    {
        return $this->hasMany(MemberContact::class);
    }

    public function addresses(): HasMany
    {
        return $this->hasMany(MemberAddress::class);
    }

    public function emergencyContacts(): HasMany
    {
        return $this->hasMany(EmergencyContact::class);
    }

    public function employments(): HasMany
    {
        return $this->hasMany(MemberEmployment::class);
    }

    public function privacySetting(): HasOne
    {
        return $this->hasOne(MemberPrivacySetting::class);
    }

    public function histories(): HasMany
    {
        return $this->hasMany(MembershipHistory::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(MemberDocument::class);
    }

    public function user(): HasOne
    {
        return $this->hasOne(User::class);
    }

    public function primaryEmail(): ?string
    {
        $this->loadMissing('contacts');

        $email = $this->contacts->first(
            fn (MemberContact $contact): bool => $contact->contact_type === ContactType::Email && $contact->is_primary,
        ) ?? $this->contacts->first(
            fn (MemberContact $contact): bool => $contact->contact_type === ContactType::Email,
        );

        $value = $email?->contact_value;

        if (! is_string($value) || trim($value) === '') {
            return null;
        }

        return strtolower(trim($value));
    }
}
