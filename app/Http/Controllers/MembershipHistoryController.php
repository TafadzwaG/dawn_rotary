<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Member;
use App\Models\MembershipHistory;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class MembershipHistoryController extends Controller
{
    public function __invoke(Request $request, Member $member): Response
    {
        $this->authorize('viewHistory', $member);

        $history = MembershipHistory::query()
            ->where('member_id', $member->id)
            ->with(['club', 'previousClub', 'changedBy'])
            ->latest('effective_date')
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (MembershipHistory $entry): array => [
                'id' => $entry->id,
                'change_type' => $entry->change_type?->value,
                'change_type_label' => $entry->change_type?->label(),
                'status' => $entry->status?->value,
                'status_label' => $entry->status?->label(),
                'previous_status' => $entry->previous_status?->value,
                'previous_status_label' => $entry->previous_status?->label(),
                'member_type' => $entry->member_type?->value,
                'member_type_label' => $entry->member_type?->label(),
                'previous_member_type' => $entry->previous_member_type?->value,
                'previous_member_type_label' => $entry->previous_member_type?->label(),
                'effective_date' => $entry->effective_date?->toDateString(),
                'reason' => $entry->reason,
                'notes' => $entry->notes,
                'club' => $entry->club ? [
                    'id' => $entry->club->id,
                    'name' => $entry->club->name,
                ] : null,
                'previous_club' => $entry->previousClub ? [
                    'id' => $entry->previousClub->id,
                    'name' => $entry->previousClub->name,
                ] : null,
                'changed_by' => $entry->changedBy ? [
                    'id' => $entry->changedBy->id,
                    'name' => $entry->changedBy->name,
                ] : null,
                'created_at' => $entry->created_at?->toIso8601String(),
            ]);

        return Inertia::render('members/history', [
            'member' => [
                'id' => $member->id,
                'full_name' => $member->full_name,
                'official_member_id' => $member->official_member_id,
            ],
            'history' => $history,
        ]);
    }
}
