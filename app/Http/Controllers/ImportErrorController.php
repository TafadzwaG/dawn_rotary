<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\ImportBatch;
use App\Models\ImportError;
use Inertia\Inertia;
use Inertia\Response;

final class ImportErrorController extends Controller
{
    public function index(ImportBatch $importBatch): Response
    {
        $this->authorize('view', $importBatch);

        $errors = ImportError::query()
            ->where('import_batch_id', $importBatch->id)
            ->orderBy('row_number')
            ->paginate(50)
            ->withQueryString()
            ->through(fn (ImportError $error): array => [
                'id' => $error->id,
                'row_number' => $error->row_number,
                'official_member_id' => $error->official_member_id,
                'member_name' => $error->member_name,
                'error_code' => $error->error_code,
                'error_message' => $error->error_message,
                'resolution_status' => $error->resolution_status,
                'resolved_at' => $error->resolved_at?->toIso8601String(),
            ]);

        return Inertia::render('member-imports/errors', [
            'importBatch' => [
                'id' => $importBatch->id,
                'file_name' => $importBatch->file_name,
            ],
            'errors' => $errors,
        ]);
    }
}
