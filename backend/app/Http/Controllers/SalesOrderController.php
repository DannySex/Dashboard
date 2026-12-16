<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\SalesOrder;
use App\Services\InventoryService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SalesOrderController
{
    public function index()
    {
        return SalesOrder::query()->with('items.product')->latest()->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'customer_name' => ['required', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.product_id' => ['required', 'integer', 'distinct', 'exists:products,id'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0'],
            'items.*.unit_price' => ['nullable', 'numeric', 'min:0'],
        ]);

        $order = DB::transaction(function () use ($data, $request) {
            $lines = [];
            $total = 0;
            foreach ($data['items'] as $item) {
                $product = Product::query()->lockForUpdate()->findOrFail($item['product_id']);
                if (! $product->active) {
                    abort(422, "El producto {$product->name} está inactivo.");
                }
                $price = isset($item['unit_price']) ? (float) $item['unit_price'] : (float) $product->sale_price;
                $lineTotal = round((float) $item['quantity'] * $price, 2);
                $lines[] = [
                    'product_id' => $product->id,
                    'quantity' => (float) $item['quantity'],
                    'unit_price' => $price,
                    'line_total' => $lineTotal,
                ];
                $total += $lineTotal;
            }

            $order = SalesOrder::create([
                'user_id' => $request->user()->id,
                'reference' => 'VTA-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6)),
                'customer_name' => $data['customer_name'],
                'status' => 'pendiente',
                'total' => round($total, 2),
                'notes' => $data['notes'] ?? null,
            ]);
            $order->items()->createMany($lines);

            return $order->load('items.product');
        });

        return response()->json($order, 201);
    }

    public function updateStatus(Request $request, SalesOrder $salesOrder, InventoryService $inventory)
    {
        $data = $request->validate(['status' => ['required', 'in:completada,cancelada']]);

        $order = DB::transaction(function () use ($data, $salesOrder, $request, $inventory) {
            $lockedOrder = SalesOrder::query()->lockForUpdate()->findOrFail($salesOrder->id);
            if ($lockedOrder->status !== 'pendiente' || $lockedOrder->stock_applied_at) {
                abort(409, 'La orden ya fue cerrada y no puede volver a procesarse.');
            }

            if ($data['status'] === 'completada') {
                $lockedOrder->load('items');
                foreach ($lockedOrder->items as $item) {
                    $inventory->changeProduct(
                        $item->product,
                        -(float) $item->quantity,
                        'venta',
                        "Salida por venta {$lockedOrder->reference}",
                        'sale',
                        $lockedOrder->id,
                        $request->user()->id,
                    );
                }
                $lockedOrder->sold_at = now();
                $lockedOrder->stock_applied_at = now();
            }

            $lockedOrder->status = $data['status'];
            $lockedOrder->save();

            return $lockedOrder->refresh()->load('items.product');
        });

        return response()->json($order);
    }

    public function destroy(SalesOrder $salesOrder)
    {
        DB::transaction(function () use ($salesOrder) {
            $order = SalesOrder::query()->lockForUpdate()->findOrFail($salesOrder->id);
            if ($order->status !== 'pendiente' || $order->stock_applied_at) {
                abort(409, 'Solo se pueden eliminar órdenes pendientes sin movimientos de inventario.');
            }

            $order->delete();
        });

        return response()->noContent();
    }
}
