<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Member;
use App\Services\MemberExportService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

final class MemberExportController extends Controller
{
    public function __construct(
        private readonly MemberExportService $memberExportService,
    ) {}

    public function __invoke(Request $request): BinaryFileResponse
    {
        $this->authorize('export', Member::class);

        $filters = [
            'q' => $request->string('q')->toString(),
            'district_id' => $request->input('district_id'),
            'club_id' => $request->input('club_id'),
            'member_type' => $request->string('member_type')->toString(),
            'status' => $request->string('status')->toString(),
            'classification_id' => $request->input('classification_id'),
            'occupation' => $request->string('occupation')->toString(),
            'member_since_from' => $request->string('member_since_from')->toString(),
            'member_since_to' => $request->string('member_since_to')->toString(),
            'incomplete' => $request->boolean('incomplete'),
            'include_archived' => $request->boolean('include_archived'),
            'sort' => $request->string('sort')->toString() ?: 'name',
            'direction' => $request->string('direction')->toString() ?: 'asc',
            'ids' => $request->input('ids', []),
        ];

        $format = $request->string('format')->toString() ?: 'xlsx';

        return $this->memberExportService->export(
            $request->user(),
            $filters,
            $format,
        );
    }
}
