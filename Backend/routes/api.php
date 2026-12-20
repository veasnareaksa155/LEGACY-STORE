<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\BakongPaymentController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\PromotionController;
use App\Http\Controllers\ContactController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Authentication Routes
Route::post('/login', [UserController::class, 'login']);
Route::post('/register', [UserController::class, 'store']);
Route::post('/auth/login', [UserController::class, 'login']);
Route::post('/auth/register', [UserController::class, 'store']);
Route::post('/auth/google', [UserController::class, 'googleLogin']);
Route::post('/google-login', [UserController::class, 'googleLogin']);

// Category Routes
Route::get('/categories', [CategoryController::class, 'index']);
Route::post('/categories', [CategoryController::class, 'store']);
Route::put('/categories/{id}', [CategoryController::class, 'update']);
Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

// Product Routes
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);
Route::post('/products', [ProductController::class, 'store']);
Route::put('/products/{id}', [ProductController::class, 'update']);
Route::delete('/products/{id}', [ProductController::class, 'destroy']);

// Product Rating & Review Routes
Route::get('/products/{id}/reviews', [ReviewController::class, 'index']);
Route::post('/products/{id}/reviews', [ReviewController::class, 'store']);

// Order Routes & Real-Time Delivery Tracking
Route::get('/orders', [OrderController::class, 'index']);
Route::post('/orders', [OrderController::class, 'store']);
Route::patch('/orders/{id}/status', [OrderController::class, 'updateStatus']);
Route::get('/orders/{id}/delivery', [OrderController::class, 'getDeliveryStatus']);
Route::post('/orders/{id}/delivery-location', [OrderController::class, 'updateDeliveryLocation']);
Route::delete('/orders/{id}', [OrderController::class, 'destroy']);

// User Management Routes
Route::get('/users', [UserController::class, 'index']);
Route::post('/users', [UserController::class, 'store']);
Route::put('/users/{id}', [UserController::class, 'update']);
Route::delete('/users/{id}', [UserController::class, 'destroy']);

// Bakong KHQR Payment Gateway Routes
Route::post('/bakong/generate-khqr', [BakongPaymentController::class, 'generateKhqr']);
Route::post('/bakong/check-status', [BakongPaymentController::class, 'checkTransactionStatus']);
Route::post('/bakong/callback', [BakongPaymentController::class, 'handleCallback']);

// Promotion Code Routes
Route::get('/promotions', [PromotionController::class, 'index']);
Route::post('/promotions', [PromotionController::class, 'store']);
Route::put('/promotions/{id}', [PromotionController::class, 'update']);
Route::delete('/promotions/{id}', [PromotionController::class, 'destroy']);
Route::post('/promotions/validate', [PromotionController::class, 'validateCode']);

// Contact & Direct Client-Admin Chat Routes
Route::post('/contact/messages', [ContactController::class, 'store']);
Route::get('/contact/messages', [ContactController::class, 'userThread']);
Route::delete('/contact/messages', [ContactController::class, 'clearUserThread']);
Route::get('/admin/contact/conversations', [ContactController::class, 'adminConversations']);
Route::post('/admin/contact/reply', [ContactController::class, 'adminReply']);
Route::patch('/admin/contact/conversations/{key}/read', [ContactController::class, 'markRead']);
Route::delete('/admin/contact/conversations/{key}', [ContactController::class, 'clearConversation']);
