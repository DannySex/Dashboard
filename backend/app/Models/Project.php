<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $guarded = [];
    protected $casts = ['start_date' => 'date', 'end_date' => 'date'];

    public function client() { return $this->belongsTo(Client::class); }
    public function manager() { return $this->belongsTo(User::class, 'manager_id'); }
    public function currency() { return $this->belongsTo(Currency::class); }
    public function technologies() { return $this->belongsToMany(Technology::class, 'project_technology'); }
    public function timeEntries() { return $this->hasMany(TimeEntry::class); }
    public function advances() { return $this->hasMany(Advance::class); }
    public function invoices() { return $this->hasMany(Invoice::class); }
    public function extraCosts() { return $this->hasMany(ExtraCost::class); }
}