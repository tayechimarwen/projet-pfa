<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\UserAdminController;

// --------------------
// Test (public)
// --------------------
Route::get('/ping', function () {
    return ['message' => 'pong'];
});

// --------------------
// Public auth
// --------------------
Route::post('/register', [AuthController::class, 'register']);  // BE03
Route::post('/login', [AuthController::class, 'login']);        // BE04

// --------------------
// Public catalogue (Client)
// --------------------
Route::get('/products', [ProductController::class, 'index']);           // CA04/CA05
Route::get('/products/{product}', [ProductController::class, 'show']);  // FE07 details

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{category}', [CategoryController::class, 'show']);

// --------------------
// Protected (JWT) - client authenticated
// --------------------
Route::middleware('auth:api')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);  // BE05

    // مهمّة لـFE15: ترجع معلومات المستخدم الحالي (لازم فيها role أو is_admin)
    Route::get('/me', [AuthController::class, 'me']);           // BE06

    // Orders (client)
    Route::post('/orders', [OrderController::class, 'store']);        // create order
    Route::get('/orders', [OrderController::class, 'index']);         // list my orders
    Route::get('/orders/{order}', [OrderController::class, 'show']);  // show one order
});

// --------------------
// Admin only (JWT + role admin)
// --------------------
Route::middleware(['auth:api', 'is_admin'])->group(function () {

    // AD02 - Admin Dashboard stats
    Route::get('/admin/dashboard', [DashboardController::class, 'index']);

    // FE17 - Admin list all orders
    Route::get('/admin/orders', [OrderController::class, 'adminIndex']);

    // AD03 - Admin users management
    Route::get('/admin/users', [UserAdminController::class, 'index']);
    Route::get('/admin/users/{user}', [UserAdminController::class, 'show']);

    // AD04 - Update order status (admin)
    Route::put('/orders/{order}/status', [OrderController::class, 'updateStatus']);

    // Categories (admin CRUD)
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{category}', [CategoryController::class, 'update']);
    Route::patch('/categories/{category}', [CategoryController::class, 'update']);
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);

    // Products (admin CRUD)
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{product}', [ProductController::class, 'update']);
    Route::patch('/products/{product}', [ProductController::class, 'update']);
    Route::delete('/products/{product}', [ProductController::class, 'destroy']);

    // CA03 - Upload product image
    Route::post('/products/{product}/image', [ProductController::class, 'uploadImage']);
});
