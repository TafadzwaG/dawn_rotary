<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Enums\ImportStatus;
use App\Models\ImportBatch;
use App\Services\MemberImportService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

final class ProcessMemberImport implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public readonly ImportBatch $importBatch,
    ) {}

    public function handle(MemberImportService $memberImportService): void
    {
        $memberImportService->processBatch($this->importBatch);
    }

    public function failed(?Throwable $exception): void
    {
        $this->importBatch->update([
            'status' => ImportStatus::Failed,
            'failure_message' => $exception?->getMessage() ?? 'Import processing failed.',
            'completed_at' => now(),
        ]);
    }
}
