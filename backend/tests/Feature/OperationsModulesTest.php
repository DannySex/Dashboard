<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Auth\Notifications\ResetPassword;
use Tests\TestCase;

class OperationsModulesTest extends TestCase
{
    use RefreshDatabase;

    public function test_administrators_can_manage_products_and_view_inventory_reports(): void
    {
        $admin = User::create([
            'name' => 'Administrador',
            'email' => 'admin@factory.test',
            'password' => Hash::make('password123'),
            'role' => 'administrador',
        ]);

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/products', [
                'name' => 'Mesa',
                'sku' => 'MES-001',
                'unit' => 'pieza',
                'stock' => 4,
                'cost_price' => 25,
                'sale_price' => 40,
                'active' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('name', 'Mesa');

        $this->getJson('/api/reports/summary')
            ->assertOk()
            ->assertJsonPath('products', 1)
            ->assertJsonPath('product_stock', 4)
            ->assertJsonPath('product_stock_value', 100);
    }

    public function test_managers_can_record_suppliers_materials_employees_and_production(): void
    {
        $manager = User::create([
            'name' => 'Gestor',
            'email' => 'gestor@factory.test',
            'password' => Hash::make('password123'),
            'role' => 'gestor',
        ]);

        $this->actingAs($manager, 'sanctum');

        $supplier = $this->postJson('/api/suppliers', [
            'name' => 'Acero del Norte',
            'email' => 'ventas@acero.test',
        ])->assertCreated()->json('id');

        $this->postJson('/api/raw-materials', [
            'name' => 'Lámina de acero',
            'supplier_id' => $supplier,
            'unit' => 'kg',
            'stock' => 3,
            'minimum_stock' => 5,
            'unit_cost' => 12.5,
        ])->assertCreated();

        $this->postJson('/api/employees', [
            'name' => 'Ana Pérez',
            'position' => 'Operadora',
            'salary' => 12000,
            'status' => 'activo',
        ])->assertCreated();

        $product = $this->postJson('/api/products', [
            'name' => 'Gabinete',
            'unit' => 'pieza',
            'stock' => 0,
            'cost_price' => 0,
            'sale_price' => 0,
            'active' => true,
        ])->assertCreated()->json('id');

        $this->postJson('/api/productions', [
            'product_id' => $product,
            'quantity' => 10,
            'status' => 'planificada',
        ])->assertCreated()->assertJsonPath('product.id', $product);

        $this->getJson('/api/reports/summary')
            ->assertOk()
            ->assertJsonPath('raw_materials', 1)
            ->assertJsonPath('low_stock_materials', 1)
            ->assertJsonPath('employees', 1)
            ->assertJsonPath('production_orders', 1);
    }

    public function test_inactive_products_cannot_be_produced_but_their_orders_can_be_cancelled(): void
    {
        $admin = User::create([
            'name' => 'Administrador',
            'email' => 'inactive-production@factory.test',
            'password' => Hash::make('password123'),
            'role' => 'administrador',
        ]);
        $this->actingAs($admin, 'sanctum');

        $inactiveProduct = $this->postJson('/api/products', [
            'name' => 'Producto inactivo',
            'unit' => 'pieza',
            'stock' => 0,
            'cost_price' => 0,
            'sale_price' => 0,
            'active' => false,
        ])->assertCreated()->json('id');

        $this->postJson('/api/productions', [
            'product_id' => $inactiveProduct,
            'quantity' => 1,
        ])->assertUnprocessable()->assertJsonValidationErrors('product_id');

        $activeProduct = $this->postJson('/api/products', [
            'name' => 'Producto activo',
            'unit' => 'pieza',
            'stock' => 0,
            'cost_price' => 0,
            'sale_price' => 0,
            'active' => true,
        ])->assertCreated()->json('id');
        $orderId = $this->postJson('/api/productions', [
            'product_id' => $activeProduct,
            'quantity' => 1,
        ])->assertCreated()->json('id');

        $this->putJson("/api/products/{$activeProduct}", [
            'name' => 'Producto activo',
            'unit' => 'pieza',
            'stock' => 0,
            'cost_price' => 0,
            'sale_price' => 0,
            'active' => false,
        ])->assertOk();

        $this->putJson("/api/productions/{$orderId}", [
            'product_id' => $activeProduct,
            'quantity' => 1,
            'status' => 'en_proceso',
        ])->assertUnprocessable()->assertJsonValidationErrors('product_id');

        $this->putJson("/api/productions/{$orderId}", [
            'product_id' => $activeProduct,
            'quantity' => 1,
            'status' => 'cancelada',
        ])->assertOk()->assertJsonPath('status', 'cancelada');
    }

    public function test_clients_cannot_manage_inventory_or_view_reports(): void
    {
        $client = User::create([
            'name' => 'Cliente',
            'email' => 'cliente@factory.test',
            'password' => Hash::make('password123'),
            'role' => 'cliente',
        ]);

        $this->actingAs($client, 'sanctum')
            ->getJson('/api/products')
            ->assertForbidden();

        $this->getJson('/api/reports/summary')->assertForbidden();
    }

    public function test_administrators_can_update_company_settings(): void
    {
        $admin = User::create([
            'name' => 'Administrador',
            'email' => 'config@factory.test',
            'password' => Hash::make('password123'),
            'role' => 'administrador',
        ]);

        $this->actingAs($admin, 'sanctum')
            ->putJson('/api/settings', [
                'company_name' => 'Fábrica Central',
                'currency' => 'USD',
                'low_stock_threshold' => 8,
            ])
            ->assertOk()
            ->assertJsonPath('company_name', 'Fábrica Central')
            ->assertJsonPath('currency', 'USD')
            ->assertJsonPath('low_stock_threshold', '8.000');

        $this->getJson('/api/reports/summary')
            ->assertOk()
            ->assertJsonPath('currency', 'USD');
    }

    public function test_first_run_setup_creates_the_company_and_administrator_once(): void
    {
        $this->getJson('/api/setup/status')
            ->assertOk()
            ->assertJsonPath('requires_setup', true);

        $this->postJson('/api/setup', [
            'company_name' => 'Taller Central',
            'currency' => 'MXN',
            'low_stock_threshold' => 6,
            'name' => 'Admin inicial',
            'email' => 'inicio@factory.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])
            ->assertCreated()
            ->assertJsonStructure(['token', 'user']);

        $this->getJson('/api/setup/status')
            ->assertOk()
            ->assertJsonPath('requires_setup', false);

        $this->postJson('/api/setup', [
            'company_name' => 'Otra empresa',
            'currency' => 'USD',
            'low_stock_threshold' => 5,
            'name' => 'Otro admin',
            'email' => 'otro@factory.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertStatus(409);
    }

    public function test_receiving_a_purchase_adds_stock_and_creates_a_ledger_entry(): void
    {
        $admin = User::create([
            'name' => 'Administrador',
            'email' => 'purchase@factory.test',
            'password' => Hash::make('password123'),
            'role' => 'administrador',
        ]);
        $this->actingAs($admin, 'sanctum');

        $supplierId = $this->postJson('/api/suppliers', ['name' => 'Metal Norte'])
            ->assertCreated()
            ->json('id');
        $materialId = $this->postJson('/api/raw-materials', [
            'name' => 'Acero',
            'unit' => 'kg',
            'stock' => 3,
            'minimum_stock' => 2,
            'unit_cost' => 10,
        ])->assertCreated()->json('id');

        $purchase = $this->postJson('/api/purchases', [
            'supplier_id' => $supplierId,
            'items' => [[
                'raw_material_id' => $materialId,
                'quantity' => 2,
                'unit_cost' => 12.5,
            ]],
        ])
            ->assertCreated()
            ->assertJsonPath('status', 'recibida')
            ->assertJsonPath('total', '25.00');

        $this->assertDatabaseHas('raw_materials', ['id' => $materialId, 'stock' => 5]);
        $this->assertDatabaseHas('inventory_movements', [
            'raw_material_id' => $materialId,
            'type' => 'compra',
            'quantity_delta' => 2,
            'reference_id' => $purchase->json('id'),
        ]);
    }

    public function test_completing_production_consumes_its_recipe_and_adds_product_stock_once(): void
    {
        $admin = User::create([
            'name' => 'Administrador',
            'email' => 'production@factory.test',
            'password' => Hash::make('password123'),
            'role' => 'administrador',
        ]);
        $this->actingAs($admin, 'sanctum');

        $materialId = $this->postJson('/api/raw-materials', [
            'name' => 'Madera',
            'unit' => 'kg',
            'stock' => 10,
            'minimum_stock' => 1,
            'unit_cost' => 5,
        ])->assertCreated()->json('id');
        $productId = $this->postJson('/api/products', [
            'name' => 'Banco',
            'unit' => 'pieza',
            'stock' => 0,
            'cost_price' => 0,
            'sale_price' => 20,
            'active' => true,
        ])->assertCreated()->json('id');

        $this->postJson('/api/recipes', [
            'product_id' => $productId,
            'raw_material_id' => $materialId,
            'quantity' => 2,
        ])->assertCreated();

        $orderId = $this->postJson('/api/productions', [
            'product_id' => $productId,
            'quantity' => 3,
        ])->assertCreated()->json('id');

        $this->putJson("/api/productions/{$orderId}", [
            'product_id' => $productId,
            'quantity' => 3,
            'status' => 'en_proceso',
        ])->assertOk();

        $this->putJson("/api/productions/{$orderId}", [
            'product_id' => $productId,
            'quantity' => 3,
            'status' => 'completada',
        ])->assertOk()->assertJsonPath('status', 'completada');

        $this->putJson("/api/productions/{$orderId}", [
            'product_id' => $productId,
            'quantity' => 3,
            'status' => 'completada',
        ])->assertStatus(409);

        $this->assertDatabaseHas('raw_materials', ['id' => $materialId, 'stock' => 4]);
        $this->assertDatabaseHas('products', ['id' => $productId, 'stock' => 3]);
        $this->assertDatabaseCount('inventory_movements', 3);
    }

    public function test_completing_a_sale_decreases_stock_and_rejects_repeated_completion(): void
    {
        $admin = User::create([
            'name' => 'Administrador',
            'email' => 'sales@factory.test',
            'password' => Hash::make('password123'),
            'role' => 'administrador',
        ]);
        $this->actingAs($admin, 'sanctum');
        $productId = $this->postJson('/api/products', [
            'name' => 'Silla',
            'unit' => 'pieza',
            'stock' => 4,
            'cost_price' => 10,
            'sale_price' => 25,
            'active' => true,
        ])->assertCreated()->json('id');

        $saleId = $this->postJson('/api/sales', [
            'customer_name' => 'Cliente mostrador',
            'items' => [['product_id' => $productId, 'quantity' => 2]],
        ])->assertCreated()->assertJsonPath('status', 'pendiente')->json('id');

        $this->assertDatabaseHas('products', ['id' => $productId, 'stock' => 4]);

        $this->putJson("/api/sales/{$saleId}/status", ['status' => 'completada'])
            ->assertOk()
            ->assertJsonPath('status', 'completada');
        $this->putJson("/api/sales/{$saleId}/status", ['status' => 'completada'])->assertStatus(409);

        $this->assertDatabaseHas('products', ['id' => $productId, 'stock' => 2]);
        $this->assertDatabaseCount('inventory_movements', 2);
    }

    public function test_password_reset_link_and_reset_token_flow(): void
    {
        $user = User::create([
            'name' => 'Usuario',
            'email' => 'reset@factory.test',
            'password' => 'old-password',
            'role' => 'gestor',
        ]);
        Notification::fake();

        $this->postJson('/api/password/forgot', ['email' => $user->email])
            ->assertOk()
            ->assertJsonStructure(['message']);
        Notification::assertSentTo($user, ResetPassword::class);

        $token = Password::createToken($user);
        $this->postJson('/api/password/reset', [
            'email' => $user->email,
            'token' => $token,
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])->assertOk();

        $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'new-password',
        ])->assertOk()->assertJsonStructure(['token', 'user']);
    }
}
