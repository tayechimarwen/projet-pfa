<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    // -------------------------
    // Client: list my orders
    // GET /api/orders (auth:api)
    // -------------------------
    public function index(Request $request)
    {
        $orders = Order::with('items.product')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($orders);
    }

    // -------------------------
    // Admin: list all orders (FE17)
    // GET /api/admin/orders (auth:api + is_admin)
    // -------------------------
    public function adminIndex(Request $request)
    {
        abort_if(! $request->user() || $request->user()->role !== 'admin', 403);

        $orders = Order::with('items.product')
            ->latest()
            ->get();

        return response()->json($orders);
    }

    // -------------------------
    // Client: show one order (only owner)
    // GET /api/orders/{order} (auth:api)
    // -------------------------
    public function show(Request $request, Order $order)
    {
        abort_if($order->user_id !== $request->user()->id, 403);

        return response()->json(
            $order->load('items.product')
        );
    }

    // -------------------------
    // Client: create order
    // POST /api/orders (auth:api)
    // -------------------------
    public function store(Request $request)
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        $itemsInput = $validated['items'];

        $productIds = collect($itemsInput)->pluck('product_id')->unique()->values();
        $products = Product::whereIn('id', $productIds)->get()->keyBy('id');

        $missingProducts = collect($itemsInput)
            ->pluck('product_id')
            ->filter(fn($id) => !$products->has($id))
            ->unique();

        if ($missingProducts->isNotEmpty()) {
            return response()->json([
                'message' => 'Certains produits n\'existent pas',
                'missing_product_ids' => $missingProducts->values()->all(),
            ], 422);
        }

        $total = 0;

        $order = Order::create([
            'user_id' => $request->user()->id,
            'status' => 'pending',
            'total' => 0,
        ]);

        $itemsToCreate = [];

        foreach ($itemsInput as $item) {
            $product = $products[$item['product_id']];

            if ($product->stock < (int) $item['quantity']) {
                $order->delete();
                return response()->json([
                    'message' => 'Stock insuffisant pour le produit: ' . $product->name,
                    'product_id' => $product->id,
                    'available_stock' => $product->stock,
                    'requested_quantity' => (int) $item['quantity'],
                ], 422);
            }

            $qty = (int) $item['quantity'];
            $unitPrice = (float) $product->price;
            $subtotal = $unitPrice * $qty;

            $total += $subtotal;

            $itemsToCreate[] = [
                'product_id' => $product->id,
                'quantity' => $qty,
                'unit_price' => $unitPrice,
                'subtotal' => $subtotal,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        $order->items()->createMany($itemsToCreate);
        $order->update(['total' => $total]);

        return response()->json(
            $order->load('items.product'),
            201
        );
    }

    // -------------------------
    // Admin: update order status
    // PUT /api/orders/{order}/status (auth:api + is_admin)
    // Body: { "status": "en_cours" }
    // -------------------------
    public function updateStatus(Request $request, Order $order)
    {
        abort_if(! $request->user() || $request->user()->role !== 'admin', 403);

        $data = $request->validate([
            'status' => ['required', 'in:pending,en_cours,expedie,livre'],
        ]);

        $order->update([
            'status' => $data['status'],
        ]);

        return response()->json(
            $order->fresh()->load('items.product'),
            200
        );
    }
}
