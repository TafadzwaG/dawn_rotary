<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\UserStatus;
use App\Http\Requests\Users\UpdateUserStatusRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

final class UserStatusController extends Controller
{
    public function update(UpdateUserStatusRequest $request, User $user): RedirectResponse
    {
        $status = UserStatus::from($request->validated('status'));

        $user->update(['status' => $status]);

        if (in_array($status, [UserStatus::Suspended, UserStatus::Locked], true)) {
            DB::table('sessions')->where('user_id', $user->id)->delete();
        }

        return back()->with('success', 'User status updated successfully.');
    }
}
