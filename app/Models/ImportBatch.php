<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ImportStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ImportBatch extends Model
{
    /** @use HasFactory<\Database\Factories\ImportBatchFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'file_name',
        'stored_file_path',
        'status',
        'total_rows',
        'valid_rows',
        'successful_rows',
        'failed_rows',
        'skipped_rows',
        'updated_rows',
        'duplicate_rows',
        'imported_by',
        'started_at',
        'completed_at',
        'failure_message',
        'options',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => ImportStatus::class,
            'total_rows' => 'integer',
            'valid_rows' => 'integer',
            'successful_rows' => 'integer',
            'failed_rows' => 'integer',
            'skipped_rows' => 'integer',
            'updated_rows' => 'integer',
            'duplicate_rows' => 'integer',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
            'options' => 'array',
        ];
    }

    public function importer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'imported_by');
    }

    public function errors(): HasMany
    {
        return $this->hasMany(ImportError::class);
    }

    public function getClubIdAttribute(): ?int
    {
        $clubId = $this->options['club_id'] ?? null;

        return $clubId !== null ? (int) $clubId : null;
    }
}
