<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductRecipe;
use App\Models\ProductionOrder;
use App\Services\InventoryService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProductionOrderController
{
    public function index()
    {
        return ProductionOrder::query()->with('product')->latest()->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'numeric', 'gt:0'],
            'scheduled_for' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
        ]);

        $order = DB::transaction(function () use ($data) {
            $product = Product::query()->lockForUpdate()->findOrFail($data['product_id']);
            if (! $product->active) {
                throw ValidationException::withMessages(['product_id' => 'No se puede producir un producto inactivo.']);
            }

            return ProductionOrder::create([
                ...$data,
                'status' => 'planificada',
            ])->load('product');
        });

        return response()->json($order, 201);
    }

    public function update(Request $request, ProductionOrder $production, InventoryService $inventory)
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'numeric', 'gt:0'],
            'status' => ['required', 'in:planificada,en_proceso,completada,cancelada'],
            'scheduled_for' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
        ]);

        $updated = DB::transaction(function () use ($data, $production, $request, $inventory) {
            $order = ProductionOrder::query()->lockForUpdate()->findOrFail($production->id);
            if (in_array($order->status, ['completada', 'cancelada'], true)) {
                abort(409, 'La orden ya está cerrada y no puede modificarse.');
            }

            $allowedTransitions = $order->status === 'planificada'
                ? ['planificada', 'en_proceso', 'completada', 'cancelada']
                : ['en_proceso', 'completada', 'cancelada'];
            if (! in_array($data['status'], $allowedTransitions, true)) {
                abort(409, 'El cambio de estado de la orden no está permitido.');
            }
            if ($data['status'] !== 'cancelada') {
                $product = Product::query()->lockForUpdate()->findOrFail($data['product_id']);
                if (! $product->active) {
                    throw ValidationException::withMessages(['product_id' => 'No se puede producir un producto inactivo.']);
                }
            }
            if ($order->status === 'en_proceso' && (int) $data['product_id'] !== $order->product_id) {
                abort(409, 'No se puede cambiar el producto de una orden que ya está en proceso.');
            }

            if ($data['status'] === 'completada') {
                $recipe = ProductRecipe::query()
                    ->where('product_id', $data['product_id'])
                    ->with('rawMaterial')
                    ->lockForUpdate()
                    ->get();
                if ($recipe->isEmpty()) {
                    throw ValidationException::withMessages([
                        'product_id' => 'Agrega una receta antes de completar la producción.',
                    ]);
                }

                foreach ($recipe as $ingredient) {
                    $quantityToConsume = (float) $ingredient->quantity * (float) $data['quantity'];
                    $inventory->changeRawMaterial(
                        $ingredient->rawMaterial,
                        -$quantityToConsume,
                        'consumo_produccion',
                        "Consumo de la orden #{$order->id}",
                        'production',
                        $order->id,
                        $request->user()->id,
                    );
                }

                $product = Product::query()->lockForUpdate()->findOrFail($data['product_id']);
                $inventory->changeProduct(
                    $product,
                    (float) $data['quantity'],
                    'salida_produccion',
                    "Producción de la orden #{$order->id}",
                    'production',
                    $order->id,
                    $request->user()->id,
                );
                $data['completed_at'] = now();
            }

            $order->update($data);

            return $order->refresh()->load('product');
        });

        return response()->json($updated);
    }

    public function destroy(ProductionOrder $production)
    {
        DB::transaction(function () use ($production) {
            $order = ProductionOrder::query()->lockForUpdate()->findOrFail($production->id);
            if ($order->status !== 'planificada') {
                abort(409, 'Solo se pueden eliminar órdenes que aún no han iniciado.');
            }

            $order->delete();
        });

        return response()->noContent();
    }
}
