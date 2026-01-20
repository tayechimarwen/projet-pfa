<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;

class UserAdminController extends Controller
{
    // GET /api/admin/users?page=1
    public function index()
    {
        $users = User::query()
            ->select('id', 'name', 'email', 'created_at')
            ->orderByDesc('id')
            ->paginate(10);

        return response()->json($users);
    }

    // GET /api/admin/users/{user}
    public function show(User $user)
    {
        $user->load([
            'orders' => function ($q) {
                $q->orderByDesc('id');
            },
            'orders.items.product'
        ]);

        return response()->json($user);
    }
}
