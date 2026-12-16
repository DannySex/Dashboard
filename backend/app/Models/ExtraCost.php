<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExtraCost extends Model
{
    protected $guarded = [];
    protected $casts = ['is_necessary' => 'boolean'];

    public function project() { return $this->belongsTo(Project::class); }
}