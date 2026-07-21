<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\MemberStatus;
use App\Enums\MemberType;
use App\Enums\MembershipChangeType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MembershipHistory extends Model
{
    /** @use HasFactory<\Database\Factories\MembershipHistoryFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'member_id',
        'club_id',
        'previous_club_id',
        'member_type',
        'previous_member_type',
        'status',
        'previous_status',
        'change_type',
        'effective_date',
        'reason',
        'notes',
        'changed_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'member_type' => MemberType::class,
            'previous_member_type' => MemberType::class,
            'status' => MemberStatus::class,
            'previous_status' => MemberStatus::class,
            'change_type' => MembershipChangeType::class,
            'effective_date' => 'date',
        ];
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    public function club(): BelongsTo
    {
        return $this->belongsTo(Club::class);
    }

    public function previousClub(): BelongsTo
    {
        return $this->belongsTo(Club::class, 'previous_club_id');
    }

    public function changedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
