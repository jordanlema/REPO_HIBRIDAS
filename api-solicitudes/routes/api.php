<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

// Autenticacion con tokens Bearer (Sanctum) para la practica de app movil.
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
Route::get('/recurso-protegido', [AuthController::class, 'recursoProtegido'])->middleware('auth:sanctum');

// Solicitudes de ejemplo para la practica de consumo de API desde Expo.
Route::get('/solicitudes', function () {
    return response()->json([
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
    ]);
});

// Simula HTTP 500 para practicar el estado de error en la app.
Route::get('/solicitudes-error', function () {
    return response()->json(['mensaje' => 'Error interno simulado'], 500);
});
