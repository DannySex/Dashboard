<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductionOrder extends Model
{
    protected $fillable = ['product_id', 'quantity', 'status', 'scheduled_for', 'notes', 'completed_at'];

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:3',
            'scheduled_for' => 'date:Y-m-d',
            'completed_at' => 'datetime',
        ];
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
