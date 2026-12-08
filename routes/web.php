<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FeeController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\SiteAuthController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::get('/', fn () => view('app'));
});

Route::prefix('site')->group(function () {
    Route::get('/stafflogin', [SiteAuthController::class, 'showStaffLogin'])->name('login');
    Route::post('/stafflogin', [SiteAuthController::class, 'loginStaff']);
    Route::get('/userlogin', [SiteAuthController::class, 'showUserLogin'])->name('user.login');
    Route::post('/userlogin', [SiteAuthController::class, 'loginUser']);
});

Route::post('/logout', [SiteAuthController::class, 'logout'])->middleware('auth')->name('logout');

Route::prefix('api')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    Route::get('/settings', [SettingController::class, 'index']);

    Route::middleware('auth')->group(function () {
        Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
        Route::put('/auth/password', [AuthController::class, 'updatePassword']);
        Route::get('/roles', [RoleController::class, 'index']);
        Route::post('/roles', [RoleController::class, 'store']);
        Route::put('/roles/{role}', [RoleController::class, 'update']);
        Route::delete('/roles/{role}', [RoleController::class, 'destroy']);

        Route::put('/settings/{group}', [SettingController::class, 'update']);
        Route::post('/settings/upload', [SettingController::class, 'upload']);

        Route::get('/students/bootstrap', [StudentController::class, 'bootstrap']);
        Route::post('/students', [StudentController::class, 'store']);
        Route::put('/students/{student}', [StudentController::class, 'update']);
        Route::post('/students/bulk-delete', [StudentController::class, 'bulkDelete']);
        Route::get('/students/import/sample', [StudentController::class, 'importSample']);
        Route::post('/students/import', [StudentController::class, 'importCsv']);
        Route::post('/students/online/{onlineAdmission}/enroll', [StudentController::class, 'enrollOnline']);
        Route::delete('/students/online/{onlineAdmission}', [StudentController::class, 'destroyOnline']);
        Route::post('/students/meta/{type}', [StudentController::class, 'storeMeta']);
        Route::put('/students/meta/{type}/{id}', [StudentController::class, 'updateMeta']);
        Route::delete('/students/meta/{type}/{id}', [StudentController::class, 'destroyMeta']);

        Route::get('/fees/bootstrap', [FeeController::class, 'bootstrap']);
        Route::put('/fees/ledgers/{studentId}', [FeeController::class, 'syncLedger']);
        Route::put('/fees/offline/{offlinePayment}', [FeeController::class, 'updateOffline']);
        Route::post('/fees/catalog/{type}', [FeeController::class, 'storeCatalog']);
        Route::put('/fees/catalog/{type}/{id}', [FeeController::class, 'updateCatalog']);
        Route::delete('/fees/catalog/{type}/{id}', [FeeController::class, 'destroyCatalog']);
        Route::put('/fees/state/{key}', [FeeController::class, 'saveState']);
    });
});
