<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Advance extends Model
{
    protected $guarded = [];
    protected $casts = ['paid_at' => 'date'];

    public function project() { return $this->belongsTo(Project::class); }
}