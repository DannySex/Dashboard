<?php

namespace App\Http\Controllers;

use App\Models\InventoryMovement;
use App\Models\Product;
use App\Models\RawMaterial;
use App\Services\InventoryService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class InventoryController
{
    public function index()
    {
        return InventoryMovement::query()
            ->with(['product', 'rawMaterial', 'user'])
            ->latest()
            ->limit(100)
            ->get();
    }

    public function adjust(Request $request, InventoryService $inventory)
    {
        $data = $request->validate([
            'item_type' => ['required', Rule::in(['product', 'raw_material'])],
            'item_id' => ['required', 'integer'],
            'quantity_delta' => ['required', 'numeric'],
            'reason' => ['required', 'string', 'max:255'],
        ]);

        if ((float) $data['quantity_delta'] === 0.0) {
            return response()->json(['message' => 'La cantidad del ajuste no puede ser cero.'], 422);
        }

        $movement = DB::transaction(function () use ($data, $request, $inventory) {
            if ($data['item_type'] === 'product') {
                $item = Product::findOrFail($data['item_id']);

                return $inventory->changeProduct(
                    $item,
                    (float) $data['quantity_delta'],
                    'ajuste',
                    $data['reason'],
                    null,
                    null,
                    $request->user()->id,
                );
            }

            $item = RawMaterial::findOrFail($data['item_id']);

            return $inventory->changeRawMaterial(
                $item,
                (float) $data['quantity_delta'],
                'ajuste',
                $data['reason'],
                null,
                null,
                $request->user()->id,
            );
        });

        return response()->json($movement->load(['product', 'rawMaterial', 'user']), 201);
    }
}
