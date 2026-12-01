<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Currency extends Model
{
    protected $guarded = [];

    public function exchangeRates() { return $this->hasMany(ExchangeRate::class); }
    public function projects() { return $this->hasMany(Project::class); }
}