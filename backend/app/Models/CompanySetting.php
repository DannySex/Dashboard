<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompanySetting extends Model
{
    protected $fillable = ['company_name', 'currency', 'low_stock_threshold'];

    protected function casts(): array
    {
        return ['low_stock_threshold' => 'decimal:3'];
    }
}
