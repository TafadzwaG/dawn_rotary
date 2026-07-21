<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Imports\PreviewMemberImportRequest;
use App\Http\Requests\Imports\StoreMemberImportRequest;
use App\Models\ImportBatch;
use App\Services\MemberImportService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class MemberImportController extends Controller
{
    public function __construct(
        private readonly MemberImportService $memberImportService,
    ) {}

    public function create(): Response
    {
        $this->authorize('create', ImportBatch::class);

        return Inertia::render('members/import');
    }

    public function preview(PreviewMemberImportRequest $request): Response
    {
        $preview = $this->memberImportService->preview(
            $request->user(),
            $request->file('file'),
        );

        return Inertia::render('members/import-preview', [
            'preview' => $preview,
            'duplicateActions' => [
                ['value' => 'skip', 'label' => 'Skip duplicates'],
                ['value' => 'update_existing', 'label' => 'Update existing members'],
                ['value' => 'review_manually', 'label' => 'Review duplicates manually'],
            ],
        ]);
    }

    public function store(StoreMemberImportRequest $request): RedirectResponse
    {
        $batch = ImportBatch::query()->findOrFail($request->integer('import_batch_id'));

        $this->authorize('view', $batch);

        $this->memberImportService->confirm(
            $request->user(),
            $batch,
            $request->string('duplicate_action')->toString(),
        );

        return redirect()
            ->route('member-imports.show', $batch)
            ->with('success', 'Member import has been queued for processing.');
    }
}
