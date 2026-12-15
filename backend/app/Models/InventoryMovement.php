<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InventoryMovement extends Model
{
    protected $fillable = [
        'product_id',
        'raw_material_id',
        'user_id',
        'type',
        'quantity_delta',
        'reason',
        'reference_type',
        'reference_id',
    ];

    protected function casts(): array
    {
        return ['quantity_delta' => 'decimal:3'];
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function rawMaterial()
    {
        return $this->belongsTo(RawMaterial::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
