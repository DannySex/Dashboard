<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Invoice extends Model
{
    protected $guarded = [];
    protected $casts = ['issued_at' => 'date', 'cancelled_at' => 'datetime'];

    public function project() { return $this->belongsTo(Project::class); }
    public function payments() { return $this->hasMany(Payment::class); }
}