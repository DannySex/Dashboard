<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExchangeRate extends Model
{
    protected $guarded = [];
    protected $casts = ['valid_from' => 'date'];

    public function currency() { return $this->belongsTo(Currency::class); }
}

