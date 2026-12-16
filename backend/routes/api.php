<?php

use App\Http\Controllers\Api\AuditController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BillingController;
use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\CurrencyController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EstimateController;
use App\Http\Controllers\Api\ExtraCostController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\RoleRateController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\TechnologyController;
use App\Http\Controllers\Api\TimeEntryController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\PasswordController;
use App\Http\Controllers\SetupController;
use Illuminate\Support\Facades\Route;

// Públicas
Route::get('/setup/status', [SetupController::class, 'status']);
Route::post('/setup', [SetupController::class, 'store']);
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
Route::post('/password/forgot', [PasswordController::class, 'sendResetLink']);
Route::post('/password/reset', [PasswordController::class, 'reset']);

Route::middleware('auth:sanctum')->group(function () {
    // Cualquier usuario con sesión
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'me']);
    Route::get('/company', [AuthController::class, 'company']);
    Route::get('/catalogs', CatalogController::class);
    Route::get('/currencies/convert', [CurrencyController::class, 'convert']);

    // Consulta de proyectos (cada rol ve solo lo que le corresponde)
    Route::get('/projects', [ProjectController::class, 'index']);
    Route::get('/projects/{project}', [ProjectController::class, 'show']);

    // Registro de horas: desarrolladores, gestores y administradores
    Route::get('/time-entries', [TimeEntryController::class, 'index']);
    Route::middleware('role:administrador,gestor,estudiante')->group(function () {
        Route::post('/time-entries', [TimeEntryController::class, 'store']);
        Route::put('/time-entries/{timeEntry}', [TimeEntryController::class, 'update']);
        Route::delete('/time-entries/{timeEntry}', [TimeEntryController::class, 'destroy']);
    });

    // Lectura para gestión y auditoría
    Route::middleware('role:administrador,gestor,auditor')->group(function () {
        Route::get('/dashboard', DashboardController::class);
        Route::get('/clients', [ClientController::class, 'index']);
        Route::get('/role-rates', [RoleRateController::class, 'index']);
        Route::get('/technologies', [TechnologyController::class, 'index']);
        Route::get('/currencies', [CurrencyController::class, 'index']);
    });

    // Gestión de proyectos
    Route::middleware('role:administrador,gestor')->group(function () {
        Route::post('/projects', [ProjectController::class, 'store']);
        Route::put('/projects/{project}', [ProjectController::class, 'update']);
        Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);

        Route::post('/projects/{project}/estimates', [EstimateController::class, 'store']);
        Route::put('/projects/{project}/estimates/{estimate}', [EstimateController::class, 'update']);
        Route::delete('/projects/{project}/estimates/{estimate}', [EstimateController::class, 'destroy']);

        Route::post('/projects/{project}/extra-costs', [ExtraCostController::class, 'store']);
        Route::put('/projects/{project}/extra-costs/{extraCost}', [ExtraCostController::class, 'update']);
        Route::delete('/projects/{project}/extra-costs/{extraCost}', [ExtraCostController::class, 'destroy']);

        Route::post('/projects/{project}/invoices', [BillingController::class, 'storeInvoice']);
        Route::post('/invoices/{invoice}/cancel', [BillingController::class, 'cancelInvoice']);
        Route::post('/invoices/{invoice}/payments', [BillingController::class, 'storePayment']);
        Route::delete('/payments/{payment}', [BillingController::class, 'destroyPayment']);
        Route::post('/projects/{project}/advances', [BillingController::class, 'storeAdvance']);
        Route::delete('/advances/{advance}', [BillingController::class, 'destroyAdvance']);

        Route::post('/clients', [ClientController::class, 'store']);
        Route::put('/clients/{client}', [ClientController::class, 'update']);
        Route::delete('/clients/{client}', [ClientController::class, 'destroy']);

        Route::post('/technologies', [TechnologyController::class, 'store']);
        Route::put('/technologies/{technology}', [TechnologyController::class, 'update']);
        Route::delete('/technologies/{technology}', [TechnologyController::class, 'destroy']);

        Route::post('/currencies/{currency}/rates', [CurrencyController::class, 'storeRate']);
    });

    // Auditoría
    Route::middleware('role:administrador,gestor,auditor')->prefix('audit')->group(function () {
        Route::get('/logs', [AuditController::class, 'logs']);
        Route::get('/logs/export', [AuditController::class, 'exportLogs']);
        Route::get('/modules', [AuditController::class, 'modules']);
        Route::get('/projects', [AuditController::class, 'projects']);
        Route::get('/projects/export', [AuditController::class, 'exportProjects']);
    });

    // Solo administrador
    Route::middleware('role:administrador')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);

        Route::post('/role-rates', [RoleRateController::class, 'store']);
        Route::put('/role-rates/{roleRate}', [RoleRateController::class, 'update']);
        Route::delete('/role-rates/{roleRate}', [RoleRateController::class, 'destroy']);

        Route::post('/currencies', [CurrencyController::class, 'store']);

        Route::get('/settings', [SettingsController::class, 'show']);
        Route::put('/settings', [SettingsController::class, 'update']);
    });
});
