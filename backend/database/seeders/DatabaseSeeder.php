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
        $mxn = Currency::updateOrCreate(
            ['code' => 'MXN'],
            ['name' => 'Peso mexicano']
        );

        $usd = Currency::updateOrCreate(
            ['code' => 'USD'],
            ['name' => 'Dólar estadounidense']
        );

        ExchangeRate::updateOrCreate(
            ['currency_id' => $mxn->id],
            ['rate_to_mxn' => 1, 'valid_from' => now()]
        );

        ExchangeRate::updateOrCreate(
            ['currency_id' => $usd->id],
            ['rate_to_mxn' => 17.50, 'valid_from' => now()]
        );

        $junior = RoleRate::updateOrCreate(
            ['name' => 'Desarrollador junior'],
            ['hourly_rate' => 150]
        );

        RoleRate::updateOrCreate(
            ['name' => 'Desarrollador senior'],
            ['hourly_rate' => 350]
        );

        RoleRate::updateOrCreate(
            ['name' => 'Estudiante (servicio social)'],
            ['hourly_rate' => 60]
        );

        $client = Client::updateOrCreate(
            ['email' => 'cliente@demo.test'],
            ['name' => 'Cliente Demo']
        );

        $users = [
            ['Admin', 'admin@factorycost.test', 'administrador', null, null],
            ['Gestor', 'gestor@factorycost.test', 'gestor', null, null],
            ['Estudiante', 'estudiante@factorycost.test', 'estudiante', null, $junior->id],
            ['Cliente', 'cliente@factorycost.test', 'cliente', $client->id, null],
            ['Auditor', 'auditor@factorycost.test', 'auditor', null, null],
        ];

        foreach ($users as [$name, $email, $role, $clientId, $rateId]) {
            User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'password' => Hash::make('password'),
                    'role' => $role,
                    'client_id' => $clientId,
                    'role_rate_id' => $rateId,
                ]
            );
        }
    }
}