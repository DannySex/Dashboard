<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SalesOrder extends Model
{
    protected $fillable = [
        'user_id',
        'reference',
        'customer_name',
        'status',
        'sold_at',
        'stock_applied_at',
        'total',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'sold_at' => 'datetime',
            'stock_applied_at' => 'datetime',
            'total' => 'decimal:2',
        ];
    }

    public function items()
    {
        return $this->hasMany(SalesOrderItem::class);
    }
}
