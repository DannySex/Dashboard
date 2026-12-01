<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\Currency;
use App\Models\ExchangeRate;
use App\Models\RoleRate;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $mxn = Currency::create(['code' => 'MXN', 'name' => 'Peso mexicano']);
        $usd = Currency::create(['code' => 'USD', 'name' => 'Dólar estadounidense']);
        ExchangeRate::create(['currency_id' => $mxn->id, 'rate_to_mxn' => 1, 'valid_from' => now()]);
        ExchangeRate::create(['currency_id' => $usd->id, 'rate_to_mxn' => 17.50, 'valid_from' => now()]); // valor de ejemplo

        // Tarifas de ejemplo: sustitúyelas con los datos de tu investigación
        $junior = RoleRate::create(['name' => 'Desarrollador junior', 'hourly_rate' => 150]);
        RoleRate::create(['name' => 'Desarrollador senior', 'hourly_rate' => 350]);
        RoleRate::create(['name' => 'Estudiante (servicio social)', 'hourly_rate' => 60]);

        $client = Client::create(['name' => 'Cliente Demo', 'email' => 'cliente@demo.test']);

        $users = [
            ['Admin', 'admin@factorycost.test', 'administrador', null, null],
            ['Gestor', 'gestor@factorycost.test', 'gestor', null, null],
            ['Estudiante', 'estudiante@factorycost.test', 'estudiante', null, $junior->id],
            ['Cliente', 'cliente@factorycost.test', 'cliente', $client->id, null],
            ['Auditor', 'auditor@factorycost.test', 'auditor', null, null],
        ];

        foreach ($users as [$name, $email, $role, $clientId, $rateId]) {
            User::create([
                'name' => $name,
                'email' => $email,
                'password' => Hash::make('password'),
                'role' => $role,
                'client_id' => $clientId,
                'role_rate_id' => $rateId,
            ]);
        }
    }
}