<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Autentica con correo y contraseña y devuelve un token Bearer de Sanctum.
     */
    public function login(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $usuario = User::where('email', $datos['email'])->first();

        if (! $usuario || ! Hash::check($datos['password'], $usuario->password)) {
            return response()->json(['message' => 'Credenciales incorrectas.'], 401);
        }

        return response()->json([
            'token' => $usuario->createToken('app-movil')->plainTextToken,
            'token_type' => 'Bearer',
            'usuario' => $usuario,
        ]);
    }

    /**
     * Revoca el token actual del usuario autenticado.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Sesión cerrada.']);
    }

    /**
     * Recurso de ejemplo que requiere un token Bearer válido.
     */
    public function recursoProtegido(Request $request): JsonResponse
    {
        return response()->json([
            'mensaje' => 'Acceso autorizado con token Bearer.',
            'usuario' => $request->user(),
            'solicitudes' => [
                [
                    'id' => 1,
                    'asunto' => 'Remodelacion de vivienda',
                    'descripcion' => 'Redistribucion de cocina y sala para mejorar la iluminacion natural.',
                    'estado' => 'pendiente',
                ],
                [
                    'id' => 2,
                    'asunto' => 'Diseno de espacio publico',
                    'descripcion' => 'Propuesta de mobiliario y circulaciones para un parque barrial.',
                    'estado' => 'resuelta',
                ],
                [
                    'id' => 3,
                    'asunto' => 'Vivienda rural',
                    'descripcion' => 'Anteproyecto de vivienda con materiales locales y ventilacion cruzada.',
                    'estado' => 'pendiente',
                ],
                [
                    'id' => 4,
                    'asunto' => 'Ampliacion de oficina',
                    'descripcion' => 'Evaluacion de una ampliacion para un estudio profesional.',
                    'estado' => 'pendiente',
                ],
                [
                    'id' => 5,
                    'asunto' => 'Rehabilitacion de fachada',
                    'descripcion' => 'Revision de acabados y propuesta de recuperacion de fachada.',
                    'estado' => 'resuelta',
                ],
            ],
            'consultado_en' => now()->toIso8601String(),
        ]);
    }
}
