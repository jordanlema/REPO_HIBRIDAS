<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    private function crearUsuario(): User
    {
        return User::factory()->create([
            'name' => 'Carlos Mendoza',
            'email' => 'arquitecto@proyectos.com',
            'password' => '12345678',
        ]);
    }

    public function test_login_devuelve_token_y_usuario_con_credenciales_validas(): void
    {
        $this->crearUsuario();

        $response = $this->postJson('/api/login', [
            'email' => 'arquitecto@proyectos.com',
            'password' => '12345678',
        ]);

        $response->assertOk()
            ->assertJsonStructure(['token', 'token_type', 'usuario' => ['id', 'name', 'email']])
            ->assertJsonPath('token_type', 'Bearer')
            ->assertJsonPath('usuario.email', 'arquitecto@proyectos.com');
    }

    public function test_login_rechaza_contrasena_incorrecta(): void
    {
        $this->crearUsuario();

        $this->postJson('/api/login', [
            'email' => 'arquitecto@proyectos.com',
            'password' => 'incorrecta',
        ])->assertUnauthorized();
    }

    public function test_login_rechaza_correo_inexistente(): void
    {
        $this->postJson('/api/login', [
            'email' => 'nadie@proyectos.com',
            'password' => '12345678',
        ])->assertUnauthorized();
    }

    public function test_login_valida_campos_requeridos(): void
    {
        $this->postJson('/api/login', [])->assertUnprocessable();
    }

    public function test_recurso_protegido_requiere_token(): void
    {
        $this->getJson('/api/recurso-protegido')->assertUnauthorized();
    }

    public function test_recurso_protegido_responde_con_token_valido(): void
    {
        $usuario = $this->crearUsuario();
        $token = $usuario->createToken('app-movil')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/recurso-protegido')
            ->assertOk()
            ->assertJsonPath('usuario.email', 'arquitecto@proyectos.com')
            ->assertJsonStructure(['mensaje', 'usuario', 'solicitudes', 'consultado_en']);
    }

    public function test_recurso_protegido_rechaza_token_invalido(): void
    {
        $this->withToken('token-falso')
            ->getJson('/api/recurso-protegido')
            ->assertUnauthorized();
    }

    public function test_logout_revoca_el_token(): void
    {
        $usuario = $this->crearUsuario();
        $token = $usuario->createToken('app-movil')->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk()
            ->assertJsonPath('message', 'Sesión cerrada.');

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->getJson('/api/recurso-protegido')
            ->assertUnauthorized();
    }
}
