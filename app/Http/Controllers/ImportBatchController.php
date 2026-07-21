<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\ImportBatch;
use Inertia\Inertia;
use Inertia\Response;

final class ImportBatchController extends Controller
{
    public function show(ImportBatch $importBatch): Response
    {
        $this->authorize('view', $importBatch);

        $importBatch->load('importer');
        $importBatch->loadCount('errors');

        $options = $importBatch->options ?? [];

        return Inertia::render('member-imports/show', [
            'importBatch' => [
                'id' => $importBatch->id,
                'file_name' => $importBatch->file_name,
                'status' => $importBatch->status?->value,
                'status_label' => $importBatch->status?->label(),
                'total_rows' => $importBatch->total_rows,
                'valid_rows' => $importBatch->valid_rows,
                'successful_rows' => $importBatch->successful_rows,
                'failed_rows' => $importBatch->failed_rows,
                'skipped_rows' => $importBatch->skipped_rows,
                'updated_rows' => $importBatch->updated_rows,
                'duplicate_rows' => $importBatch->duplicate_rows,
                'errors_count' => $importBatch->errors_count,
                'failure_message' => $importBatch->failure_message,
                'duplicate_action' => $options['duplicate_action'] ?? null,
                'mapped_columns' => $options['mapped_columns'] ?? [],
                'started_at' => $importBatch->started_at?->toIso8601String(),
                'completed_at' => $importBatch->completed_at?->toIso8601String(),
                'importer' => $importBatch->importer ? [
                    'id' => $importBatch->importer->id,
                    'name' => $importBatch->importer->name,
                ] : null,
            ],
        ]);
    }
}
