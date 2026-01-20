<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $totalOrders = Order::count();
        $pendingOrders = Order::where('status', 'pending')->count();

        $totalRevenue = Order::whereIn('status', ['expedie', 'livre'])
            ->sum('total');

        $totalUsers = User::count();

        $ordersByStatus = Order::select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->get();

        return response()->json([
            'total_orders' => $totalOrders,
            'pending_orders' => $pendingOrders,
            'total_revenue' => (float) $totalRevenue,
            'total_users' => $totalUsers,
            'orders_by_status' => $ordersByStatus,
        ]);
    }
}
