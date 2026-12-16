<?php

namespace App\Http\Controllers;

use App\Models\Purchase;
use App\Models\RawMaterial;
use App\Services\InventoryService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PurchaseController
{
    public function index()
    {
        return Purchase::query()
            ->with(['supplier', 'items.rawMaterial'])
            ->latest()
            ->get();
    }

    public function store(Request $request, InventoryService $inventory)
    {
        $data = $request->validate([
            'supplier_id' => ['required', 'integer', 'exists:suppliers,id'],
            'notes' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.raw_material_id' => ['required', 'integer', 'exists:raw_materials,id'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0'],
            'items.*.unit_cost' => ['required', 'numeric', 'min:0'],
        ]);

        $purchase = DB::transaction(function () use ($data, $request, $inventory) {
            $reference = 'COM-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6));
            $total = collect($data['items'])->sum(
                fn (array $item) => round((float) $item['quantity'] * (float) $item['unit_cost'], 2)
            );

            $purchase = Purchase::create([
                'supplier_id' => $data['supplier_id'],
                'user_id' => $request->user()->id,
                'reference' => $reference,
                'status' => 'recibida',
                'received_at' => now(),
                'total' => $total,
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($data['items'] as $item) {
                $material = RawMaterial::query()->lockForUpdate()->findOrFail($item['raw_material_id']);
                $quantity = (float) $item['quantity'];
                $unitCost = (float) $item['unit_cost'];

                $purchase->items()->create([
                    'raw_material_id' => $material->id,
                    'quantity' => $quantity,
                    'unit_cost' => $unitCost,
                    'line_total' => round($quantity * $unitCost, 2),
                ]);

                $inventory->changeRawMaterial(
                    $material,
                    $quantity,
                    'compra',
                    "Entrada por compra {$reference}",
                    'purchase',
                    $purchase->id,
                    $request->user()->id,
                );
            }

            return $purchase->load(['supplier', 'items.rawMaterial']);
        });

        return response()->json($purchase, 201);
    }
}
