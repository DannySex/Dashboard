<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RoleRate extends Model
{
    protected $guarded = [];

    public function timeEntries() { return $this->hasMany(TimeEntry::class); }
}