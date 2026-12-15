<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A basic test example.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }

    public function test_a_new_user_can_register_as_a_client(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Cliente Nuevo',
            'email' => 'nuevo@cliente.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('user.role', 'cliente')
            ->assertJsonStructure(['token', 'user']);

        $this->assertDatabaseHas('users', [
            'email' => 'nuevo@cliente.test',
            'role' => 'cliente',
        ]);
    }

    public function test_only_administrators_can_register_users_with_arbitrary_roles(): void
    {
        $admin = User::create([
            'name' => 'Administrador',
            'email' => 'admin@test.test',
            'password' => Hash::make('password123'),
            'role' => 'administrador',
        ]);

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/users', [
                'name' => 'Gestor Nuevo',
                'email' => 'gestor@test.test',
                'password' => 'password123',
                'role' => 'gestor',
            ])
            ->assertCreated();

        $client = User::create([
            'name' => 'Cliente',
            'email' => 'cliente@test.test',
            'password' => Hash::make('password123'),
            'role' => 'cliente',
        ]);

        $this->actingAs($client, 'sanctum')
            ->postJson('/api/users', [
                'name' => 'No permitido',
                'email' => 'no-permitido@test.test',
                'password' => 'password123',
                'role' => 'administrador',
            ])
            ->assertForbidden();
    }
}
