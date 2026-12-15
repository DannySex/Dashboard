<?php

namespace App\Services;

use App\Models\InventoryMovement;
use App\Models\Product;
use App\Models\RawMaterial;
use Illuminate\Validation\ValidationException;

class InventoryService
{
    public function changeProduct(
        Product $product,
        float $delta,
        string $type,
        string $reason,
        ?string $referenceType = null,
        ?int $referenceId = null,
        ?int $userId = null,
    ): InventoryMovement {
        $lockedProduct = Product::query()->lockForUpdate()->findOrFail($product->id);
        $newStock = round((float) $lockedProduct->stock + $delta, 3);

        if ($newStock < 0) {
            throw ValidationException::withMessages([
                'stock' => "Existencias insuficientes para {$lockedProduct->name}.",
            ]);
        }

        $lockedProduct->update(['stock' => $newStock]);

        return InventoryMovement::create([
            'product_id' => $lockedProduct->id,
            'user_id' => $userId,
            'type' => $type,
            'quantity_delta' => round($delta, 3),
            'reason' => $reason,
            'reference_type' => $referenceType,
            'reference_id' => $referenceId,
        ]);
    }

    public function changeRawMaterial(
        RawMaterial $rawMaterial,
        float $delta,
        string $type,
        string $reason,
        ?string $referenceType = null,
        ?int $referenceId = null,
        ?int $userId = null,
    ): InventoryMovement {
        $lockedMaterial = RawMaterial::query()->lockForUpdate()->findOrFail($rawMaterial->id);
        $newStock = round((float) $lockedMaterial->stock + $delta, 3);

        if ($newStock < 0) {
            throw ValidationException::withMessages([
                'stock' => "Existencias insuficientes de {$lockedMaterial->name}.",
            ]);
        }

        $lockedMaterial->update(['stock' => $newStock]);

        return InventoryMovement::create([
            'raw_material_id' => $lockedMaterial->id,
            'user_id' => $userId,
            'type' => $type,
            'quantity_delta' => round($delta, 3),
            'reason' => $reason,
            'reference_type' => $referenceType,
            'reference_id' => $referenceId,
        ]);
    }
}
