<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Supplier extends Model
{
    protected $fillable = ['name', 'contact_name', 'email', 'phone', 'address'];

    public function rawMaterials()
    {
        return $this->hasMany(RawMaterial::class);
    }

    public function purchases()
    {
        return $this->hasMany(Purchase::class);
    }
}
