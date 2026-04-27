<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HouseController;
use App\Http\Controllers\Api\ResidentController;
use App\Http\Controllers\Api\BillingController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\DueTypeController;

// Public
Route::post('/login', [AuthController::class, 'login']);

// Protected
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);

    // Houses
    Route::get('/houses',                          [HouseController::class, 'index']);
    Route::post('/houses',                         [HouseController::class, 'store']);
    Route::get('/houses/{house}',                  [HouseController::class, 'show']);
    Route::put('/houses/{house}',                  [HouseController::class, 'update']);
    Route::post('/houses/{house}/assign',          [HouseController::class, 'assignResident']);
    Route::post('/houses/{house}/remove-resident', [HouseController::class, 'removeResident']);
    Route::get('/houses/{house}/history',          [HouseController::class, 'history']);

    // Residents
    Route::apiResource('residents', ResidentController::class);

    // Due Types
    Route::get('/due-types',         [DueTypeController::class, 'index']);
    Route::post('/due-types',        [DueTypeController::class, 'store']);
    Route::put('/due-types/{dueType}', [DueTypeController::class, 'update']);

    // Billings — summary BEFORE {billing} to avoid route conflict
    Route::get('/billings/summary',  [BillingController::class, 'summary']);
    Route::post('/billings/generate',[BillingController::class, 'generate']);
    Route::get('/billings',          [BillingController::class, 'index']);
    Route::get('/billings/{billing}',[BillingController::class, 'show']);

    // Payments
    Route::get('/payments',           [PaymentController::class, 'index']);
    Route::post('/payments',          [PaymentController::class, 'store']);
    Route::get('/payments/{payment}', [PaymentController::class, 'show']);

    // Expenses
    Route::get('/expense-categories',            [ExpenseController::class, 'categories']);
    Route::post('/expense-categories',            [ExpenseController::class, 'storeCategory']);
    Route::apiResource('expenses', ExpenseController::class);

    // Reports
    Route::get('/reports/yearly-chart',   [ReportController::class, 'yearlyChart']);
    Route::get('/reports/monthly-detail', [ReportController::class, 'monthlyDetail']);
    Route::get('/reports/dashboard',      [ReportController::class, 'dashboardStats']);
});
