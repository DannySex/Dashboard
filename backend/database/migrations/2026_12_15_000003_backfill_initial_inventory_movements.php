<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $now = now();

        DB::table('products')
            ->where('stock', '>', 0)
            ->orderBy('id')
            ->chunkById(500, function ($products) use ($now) {
                foreach ($products as $product) {
                    $alreadyRecorded = DB::table('inventory_movements')
                        ->where('product_id', $product->id)
                        ->where('reference_type', 'initial_balance')
                        ->exists();
                    if ($alreadyRecorded) continue;

                    DB::table('inventory_movements')->insert([
                        'product_id' => $product->id,
                        'type' => 'inventario_inicial',
                        'quantity_delta' => $product->stock,
                        'reason' => 'Saldo inicial migrado',
                        'reference_type' => 'initial_balance',
                        'reference_id' => $product->id,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            });

        DB::table('raw_materials')
            ->where('stock', '>', 0)
            ->orderBy('id')
            ->chunkById(500, function ($materials) use ($now) {
                foreach ($materials as $material) {
                    $alreadyRecorded = DB::table('inventory_movements')
                        ->where('raw_material_id', $material->id)
                        ->where('reference_type', 'initial_balance')
                        ->exists();
                    if ($alreadyRecorded) continue;

                    DB::table('inventory_movements')->insert([
                        'raw_material_id' => $material->id,
                        'type' => 'inventario_inicial',
                        'quantity_delta' => $material->stock,
                        'reason' => 'Saldo inicial migrado',
                        'reference_type' => 'initial_balance',
                        'reference_id' => $material->id,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            });
    }

    public function down(): void
    {
        DB::table('inventory_movements')
            ->where('reference_type', 'initial_balance')
            ->where('reason', 'Saldo inicial migrado')
            ->delete();
    }
};
