<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PurchaseItem extends Model
{
    protected $fillable = ['purchase_id', 'raw_material_id', 'quantity', 'unit_cost', 'line_total'];

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:3',
            'unit_cost' => 'decimal:2',
            'line_total' => 'decimal:2',
        ];
    }

    public function rawMaterial()
    {
        return $this->belongsTo(RawMaterial::class);
    }
}
