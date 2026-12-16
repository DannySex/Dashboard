<?php

<<<<<<< HEAD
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
=======
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Models\Client;
use App\Models\CompanySetting;
use App\Models\Employee;
use App\Models\InventoryMovement;
use App\Models\Product;
use App\Models\Purchase;
use App\Models\RawMaterial;
use App\Models\SalesOrder;
use App\Models\ProductionOrder;
use App\Models\Supplier;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\PasswordController;
use App\Http\Controllers\ProductionOrderController;
use App\Http\Controllers\ProductRecipeController;
use App\Http\Controllers\PurchaseController;
use App\Http\Controllers\SalesOrderController;
use App\Http\Controllers\SetupController;
use App\Services\InventoryService;
use Illuminate\Validation\Rule;

Route::get('/setup/status', [SetupController::class, 'status']);
Route::post('/setup', [SetupController::class, 'store']);
Route::post('/password/forgot', [PasswordController::class, 'sendResetLink']);
Route::post('/password/reset', [PasswordController::class, 'reset']);

Route::post('/login', function (Request $request) {
    $credentials = $request->validate([
        'email' => ['required', 'email'],
        'password' => ['required', 'string'],
    ]);

    $user = User::where('email', $credentials['email'])->first();

    if (! $user || ! Hash::check($credentials['password'], $user->password)) {
        return response()->json([
            'message' => 'Las credenciales proporcionadas no son correctas.',
        ], 422);
    }

    $token = $user->createToken('factorycost-web')->plainTextToken;

    return response()->json([
        'token' => $token,
        'user' => $user,
    ]);
});

Route::post('/register', function (Request $request) {
    $data = $request->validate([
        'name' => ['required', 'string', 'max:255'],
        'email' => ['required', 'email', 'max:255', 'unique:users,email'],
        'password' => ['required', 'string', 'min:8', 'confirmed'],
    ]);

    $client = Client::updateOrCreate(
        ['email' => $data['email']],
        ['name' => $data['name']]
    );

    $user = User::create([
        'name' => $data['name'],
        'email' => $data['email'],
        'password' => $data['password'],
        'role' => 'cliente',
        'client_id' => $client->id,
    ]);

    return response()->json([
        'token' => $user->createToken('factorycost-web')->plainTextToken,
        'user' => $user,
    ], 201);
});

Route::post('/logout', function (Request $request) {
    $request->user()->currentAccessToken()->delete();

    return response()->json(['message' => 'Sesion cerrada correctamente.']);
})->middleware('auth:sanctum');

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/company', function () {
    return response()->json([
        'company_name' => CompanySetting::find(1)?->company_name ?? 'Mi Empresa',
    ]);
})->middleware('auth:sanctum');

Route::get('/users', function () {
    return User::query()
        ->with(['client', 'roleRate'])
        ->orderBy('name')
        ->get();
})->middleware(['auth:sanctum', 'role:administrador']);

Route::post('/users', function (Request $request) {
    $data = $request->validate([
        'name' => ['required', 'string', 'max:255'],
        'email' => ['required', 'email', 'max:255', 'unique:users,email'],
        'password' => ['required', 'string', 'min:8'],
        'role' => ['required', Rule::in(['administrador', 'gestor', 'estudiante', 'cliente', 'auditor'])],
        'client_id' => ['nullable', 'integer', 'exists:clients,id'],
        'role_rate_id' => ['nullable', 'integer', 'exists:role_rates,id'],
    ]);

    $user = User::create($data);

    return response()->json([
        'message' => 'Usuario registrado correctamente.',
        'user' => $user->load(['client', 'roleRate']),
    ], 201);
})->middleware(['auth:sanctum', 'role:administrador']);

Route::middleware(['auth:sanctum', 'role:administrador,gestor'])->group(function () {
    Route::get('/products', fn () => Product::query()->orderBy('name')->get());
    Route::post('/products', function (Request $request, InventoryService $inventory) {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['nullable', 'string', 'max:255', 'unique:products,sku'],
            'description' => ['nullable', 'string'],
            'unit' => ['required', 'string', 'max:50'],
            'stock' => ['required', 'numeric', 'min:0'],
            'cost_price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['required', 'numeric', 'min:0'],
            'active' => ['required', 'boolean'],
        ]);

        $product = DB::transaction(function () use ($data, $inventory, $request) {
            $initialStock = (float) $data['stock'];
            $data['stock'] = 0;
            $product = Product::create($data);
            if ($initialStock > 0) {
                $inventory->changeProduct(
                    $product,
                    $initialStock,
                    'inventario_inicial',
                    'Existencia inicial al crear el producto',
                    'product',
                    $product->id,
                    $request->user()->id,
                );
            }

            return $product->refresh();
        });
        return response()->json($product, 201);
    });
    Route::put('/products/{product}', function (Request $request, Product $product, InventoryService $inventory) {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['nullable', 'string', 'max:255', Rule::unique('products', 'sku')->ignore($product)],
            'description' => ['nullable', 'string'],
            'unit' => ['required', 'string', 'max:50'],
            'stock' => ['required', 'numeric', 'min:0'],
            'cost_price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['required', 'numeric', 'min:0'],
            'active' => ['required', 'boolean'],
        ]);
        $updated = DB::transaction(function () use ($data, $product, $inventory, $request) {
            $lockedProduct = Product::query()->lockForUpdate()->findOrFail($product->id);
            $newStock = (float) $data['stock'];
            unset($data['stock']);
            $stockDelta = round($newStock - (float) $lockedProduct->stock, 3);
            $lockedProduct->update($data);

            if ($stockDelta !== 0.0) {
                $inventory->changeProduct(
                    $lockedProduct,
                    $stockDelta,
                    'ajuste',
                    'Ajuste desde el catálogo de productos',
                    'product',
                    $lockedProduct->id,
                    $request->user()->id,
                );
            }

            return $lockedProduct->refresh();
        });

        return response()->json($updated);
    });
    Route::delete('/products/{product}', function (Product $product) {
        if ($product->inventoryMovements()->exists() || $product->productionOrders()->exists() || $product->salesOrderItems()->exists()) {
            abort(409, 'No se puede eliminar un producto con historial. Puedes marcarlo como inactivo.');
        }

        $product->delete();

        return response()->noContent();
    });

    Route::get('/suppliers', fn () => Supplier::query()->orderBy('name')->get());
    Route::post('/suppliers', function (Request $request) {
        return response()->json(Supplier::create($request->validate([
            'name' => ['required', 'string', 'max:255'],
            'contact_name' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string'],
        ])), 201);
    });
    Route::put('/suppliers/{supplier}', function (Request $request, Supplier $supplier) {
        $supplier->update($request->validate([
            'name' => ['required', 'string', 'max:255'],
            'contact_name' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string'],
        ]));

        return $supplier->refresh();
    });
    Route::delete('/suppliers/{supplier}', function (Supplier $supplier) {
        if ($supplier->purchases()->exists()) {
            abort(409, 'No se puede eliminar un proveedor con compras registradas.');
        }

        $supplier->delete();

        return response()->noContent();
    });

    Route::get('/raw-materials', fn () => RawMaterial::query()->with('supplier')->orderBy('name')->get());
    Route::post('/raw-materials', function (Request $request, InventoryService $inventory) {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['nullable', 'string', 'max:255', 'unique:raw_materials,sku'],
            'supplier_id' => ['nullable', 'integer', 'exists:suppliers,id'],
            'unit' => ['required', 'string', 'max:50'],
            'stock' => ['required', 'numeric', 'min:0'],
            'minimum_stock' => ['required', 'numeric', 'min:0'],
            'unit_cost' => ['required', 'numeric', 'min:0'],
        ]);

        $material = DB::transaction(function () use ($data, $inventory, $request) {
            $initialStock = (float) $data['stock'];
            $data['stock'] = 0;
            $material = RawMaterial::create($data);
            if ($initialStock > 0) {
                $inventory->changeRawMaterial(
                    $material,
                    $initialStock,
                    'inventario_inicial',
                    'Existencia inicial al crear la materia prima',
                    'raw_material',
                    $material->id,
                    $request->user()->id,
                );
            }

            return $material->refresh();
        });
        return response()->json($material->load('supplier'), 201);
    });
    Route::put('/raw-materials/{rawMaterial}', function (Request $request, RawMaterial $rawMaterial, InventoryService $inventory) {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['nullable', 'string', 'max:255', Rule::unique('raw_materials', 'sku')->ignore($rawMaterial)],
            'supplier_id' => ['nullable', 'integer', 'exists:suppliers,id'],
            'unit' => ['required', 'string', 'max:50'],
            'stock' => ['required', 'numeric', 'min:0'],
            'minimum_stock' => ['required', 'numeric', 'min:0'],
            'unit_cost' => ['required', 'numeric', 'min:0'],
        ]);
        $updated = DB::transaction(function () use ($data, $rawMaterial, $inventory, $request) {
            $lockedMaterial = RawMaterial::query()->lockForUpdate()->findOrFail($rawMaterial->id);
            $newStock = (float) $data['stock'];
            unset($data['stock']);
            $stockDelta = round($newStock - (float) $lockedMaterial->stock, 3);
            $lockedMaterial->update($data);

            if ($stockDelta !== 0.0) {
                $inventory->changeRawMaterial(
                    $lockedMaterial,
                    $stockDelta,
                    'ajuste',
                    'Ajuste desde el catálogo de materias primas',
                    'raw_material',
                    $lockedMaterial->id,
                    $request->user()->id,
                );
            }

            return $lockedMaterial->refresh()->load('supplier');
        });

        return response()->json($updated);
    });
    Route::delete('/raw-materials/{rawMaterial}', function (RawMaterial $rawMaterial) {
        if ($rawMaterial->inventoryMovements()->exists() || $rawMaterial->purchaseItems()->exists() || $rawMaterial->recipes()->exists()) {
            abort(409, 'No se puede eliminar una materia prima con historial. Elimina o actualiza las referencias primero.');
        }

        $rawMaterial->delete();

        return response()->noContent();
    });

    Route::get('/employees', fn () => Employee::query()->orderBy('name')->get());
    Route::post('/employees', function (Request $request) {
        return response()->json(Employee::create($request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255', 'unique:employees,email'],
            'phone' => ['nullable', 'string', 'max:50'],
            'position' => ['required', 'string', 'max:255'],
            'salary' => ['required', 'numeric', 'min:0'],
            'hire_date' => ['nullable', 'date'],
            'status' => ['required', Rule::in(['activo', 'inactivo'])],
        ])), 201);
    });
    Route::put('/employees/{employee}', function (Request $request, Employee $employee) {
        $employee->update($request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('employees', 'email')->ignore($employee)],
            'phone' => ['nullable', 'string', 'max:50'],
            'position' => ['required', 'string', 'max:255'],
            'salary' => ['required', 'numeric', 'min:0'],
            'hire_date' => ['nullable', 'date'],
            'status' => ['required', Rule::in(['activo', 'inactivo'])],
        ]));

        return $employee->refresh();
    });
    Route::delete('/employees/{employee}', function (Employee $employee) {
        $employee->delete();

        return response()->noContent();
    });

    Route::get('/productions', [ProductionOrderController::class, 'index']);
    Route::post('/productions', [ProductionOrderController::class, 'store']);
    Route::put('/productions/{production}', [ProductionOrderController::class, 'update']);
    Route::delete('/productions/{production}', [ProductionOrderController::class, 'destroy']);

    Route::get('/recipes', [ProductRecipeController::class, 'index']);
    Route::post('/recipes', [ProductRecipeController::class, 'store']);
    Route::put('/recipes/{recipe}', [ProductRecipeController::class, 'update']);
    Route::delete('/recipes/{recipe}', [ProductRecipeController::class, 'destroy']);

    Route::get('/purchases', [PurchaseController::class, 'index']);
    Route::post('/purchases', [PurchaseController::class, 'store']);

    Route::get('/sales', [SalesOrderController::class, 'index']);
    Route::post('/sales', [SalesOrderController::class, 'store']);
    Route::put('/sales/{salesOrder}/status', [SalesOrderController::class, 'updateStatus']);
    Route::delete('/sales/{salesOrder}', [SalesOrderController::class, 'destroy']);

    Route::get('/inventory/movements', [InventoryController::class, 'index']);
    Route::post('/inventory/adjustments', [InventoryController::class, 'adjust']);
});

Route::get('/reports/summary', function () {
    $settings = CompanySetting::find(1);
    $lowStockThreshold = $settings?->low_stock_threshold ?? 5;
    $monthly = collect(range(5, 0))->map(function (int $monthsAgo) {
        $start = now()->startOfMonth()->subMonths($monthsAgo);
        $end = $start->copy()->endOfMonth();

        return [
            'month' => $start->format('Y-m'),
            'sales' => SalesOrder::where('status', 'completada')
                ->whereBetween('sold_at', [$start, $end])
                ->sum('total'),
            'purchases' => Purchase::whereBetween('received_at', [$start, $end])->sum('total'),
        ];
    });
    $activities = collect(SalesOrder::query()
        ->latest()
        ->limit(5)
        ->get()
        ->map(fn (SalesOrder $sale) => [
            'id' => "sale-{$sale->id}",
            'title' => "Venta {$sale->reference}",
            'detail' => "Cliente: {$sale->customer_name} · {$sale->status}",
            'occurred_at' => $sale->created_at,
            'amount' => $sale->total,
            'type' => 'income',
        ])->all())
        ->merge(Purchase::query()->with('supplier')->latest()->limit(5)->get()->map(fn (Purchase $purchase) => [
            'id' => "purchase-{$purchase->id}",
            'title' => "Compra {$purchase->reference}",
            'detail' => 'Proveedor: ' . ($purchase->supplier?->name ?? '—'),
            'occurred_at' => $purchase->created_at,
            'amount' => $purchase->total,
            'type' => 'expense',
        ])->all())
        ->merge(ProductionOrder::query()->with('product')->latest()->limit(5)->get()->map(fn (ProductionOrder $order) => [
            'id' => "production-{$order->id}",
            'title' => "Producción #{$order->id}",
            'detail' => ($order->product?->name ?? 'Producto') . " · {$order->status}",
            'occurred_at' => $order->created_at,
            'amount' => $order->quantity,
            'type' => 'production',
        ])->all())
        ->sortByDesc('occurred_at')
        ->take(6)
        ->values();

    return response()->json([
        'products' => Product::count(),
        'product_stock' => Product::sum('stock'),
        'product_stock_value' => Product::selectRaw('COALESCE(SUM(stock * cost_price), 0) as total')->value('total'),
        'raw_materials' => RawMaterial::count(),
        'raw_material_stock_value' => RawMaterial::selectRaw('COALESCE(SUM(stock * unit_cost), 0) as total')->value('total'),
        'low_stock_materials' => RawMaterial::whereRaw(
            'stock <= CASE WHEN minimum_stock > ? THEN minimum_stock ELSE ? END',
            [$lowStockThreshold, $lowStockThreshold]
        )->count(),
        'employees' => Employee::where('status', 'activo')->count(),
        'production_orders' => ProductionOrder::count(),
        'active_production_orders' => ProductionOrder::whereIn('status', ['planificada', 'en_proceso'])->count(),
        'sales_total' => SalesOrder::where('status', 'completada')->sum('total'),
        'pending_sales' => SalesOrder::where('status', 'pendiente')->count(),
        'purchase_total' => Purchase::sum('total'),
        'inventory_movements' => InventoryMovement::count(),
        'currency' => $settings?->currency ?? 'MXN',
        'monthly' => $monthly,
        'latest_activity' => $activities,
        'production_by_status' => ProductionOrder::query()
            ->select('status')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('status')
            ->orderBy('status')
            ->get(),
    ]);
})->middleware(['auth:sanctum', 'role:administrador,gestor,auditor']);

Route::get('/settings', function () {
    return response()->json(CompanySetting::firstOrCreate(['id' => 1]));
})->middleware(['auth:sanctum', 'role:administrador']);

Route::put('/settings', function (Request $request) {
    $settings = CompanySetting::firstOrCreate(['id' => 1]);
    $settings->update($request->validate([
        'company_name' => ['required', 'string', 'max:255'],
        'currency' => ['required', 'string', 'size:3', 'alpha'],
        'low_stock_threshold' => ['required', 'numeric', 'min:0'],
    ]));

    return response()->json($settings->refresh());
})->middleware(['auth:sanctum', 'role:administrador']);
>>>>>>> origin/main
