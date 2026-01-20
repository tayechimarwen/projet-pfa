<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $q = Product::query()->with('category');

        if ($request->filled('search')) {
            $s = $request->input('search');
            $q->where(function ($qq) use ($s) {
                $qq->where('name', 'like', "%{$s}%")
                   ->orWhere('description', 'like', "%{$s}%");
            });
        }

        if ($request->filled('category_id')) {
            $q->where('category_id', $request->input('category_id'));
        }

        if ($request->filled('min_price')) {
            $q->where('price', '>=', $request->input('min_price'));
        }

        if ($request->filled('max_price')) {
            $q->where('price', '<=', $request->input('max_price'));
        }

        if ($request->boolean('in_stock')) {
            $q->where('stock', '>', 0);
        }

        $perPage = (int) $request->input('per_page', 10);

        return response()->json(
            $q->orderByDesc('id')->paginate($perPage)->withQueryString()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
        ]);

        $product = Product::create($validated);

        return response()->json($product->load('category'), 201);
    }

    public function show(Product $product)
    {
        return response()->json($product->load('category'));
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'category_id' => ['sometimes', 'integer', 'exists:categories,id'],
            'name' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price' => ['sometimes', 'numeric', 'min:0'],
            'stock' => ['sometimes', 'integer', 'min:0'],
        ]);

        $product->update($validated);

        return response()->json($product->load('category'));
    }

    public function destroy(Product $product)
    {
        // احذف الصورة من storage قبل ما تمسح المنتج (اختياري)
        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }

        $product->delete();

        return response()->json(['message' => 'Deleted']);
    }

    // -----------------------
    // CA03 - Upload Image
    // -----------------------
    public function uploadImage(Request $request, Product $product)
    {
        $request->validate([
            'image' => ['required', 'image', 'max:2048'], // 2MB
        ]);

        // احذف القديمة
        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }

        // خزّن الجديدة: storage/app/public/products/....
        $path = $request->file('image')->store('products', 'public');

        $product->update(['image' => $path]);

        return response()->json([
            'id' => $product->id,
            'image' => $path,
            'image_url' => asset('storage/' . $path),
        ]);
    }
}
