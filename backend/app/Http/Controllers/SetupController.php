<?php

namespace App\Http\Controllers;

use App\Models\CompanySetting;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SetupController
{
    public function status()
    {
        return response()->json([
            'requires_setup' => ! User::where('role', 'administrador')->exists(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'company_name' => ['required', 'string', 'max:255'],
            'currency' => ['required', 'string', 'size:3', 'alpha'],
            'low_stock_threshold' => ['required', 'numeric', 'min:0'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $result = DB::transaction(function () use ($data) {
            $settings = CompanySetting::firstOrCreate(['id' => 1]);
            CompanySetting::query()->lockForUpdate()->findOrFail($settings->id);

            if (User::where('role', 'administrador')->exists()) {
                abort(409, 'El sistema ya fue configurado.');
            }

            $settings->update([
                'company_name' => $data['company_name'],
                'currency' => strtoupper($data['currency']),
                'low_stock_threshold' => $data['low_stock_threshold'],
            ]);

            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'role' => 'administrador',
            ]);

            return [
                'token' => $user->createToken('factorycost-web')->plainTextToken,
                'user' => $user,
            ];
        });

        return response()->json($result, 201);
    }
}
