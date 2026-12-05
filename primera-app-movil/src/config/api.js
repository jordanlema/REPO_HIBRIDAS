const TIEMPO_LIMITE_API_MS = 8000;

export function obtenerUrlBaseApi() {
    const urlConfigurada = process.env.EXPO_PUBLIC_API_BASE_URL;
    if (urlConfigurada) return urlConfigurada.replace(/\/$/, '');
    return null;
}

export class ApiError extends Error {
    constructor(mensaje, status = null) {
        super(mensaje);
        this.name = 'ApiError';
        this.status = status;
    }
}

/**
 * Hace una petición JSON a la API de Laravel.
 * Lanza ApiError con `status` cuando el servidor responde con error HTTP.
 */
export async function solicitarApi(ruta, { metodo = 'GET', cuerpo, token, signal } = {}) {
    const base = obtenerUrlBaseApi();
    if (!base) {
        throw new ApiError('No se detectó el host de Expo. Inicia Expo en modo LAN o configura EXPO_PUBLIC_API_BASE_URL.');
    }

    const headers = { Accept: 'application/json' };
    if (cuerpo !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;

    const controller = new AbortController();
    let tiempoAgotado = false;
    const temporizador = setTimeout(() => {
        tiempoAgotado = true;
        controller.abort();
    }, TIEMPO_LIMITE_API_MS);

    const alAbortar = () => controller.abort();
    if (signal) {
        if (signal.aborted) controller.abort();
        else signal.addEventListener('abort', alAbortar);
    }

    try {
        const respuesta = await fetch(`${base}${ruta}`, {
            method: metodo,
            headers,
            body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
            signal: controller.signal,
        });

        if (respuesta.status === 204) return null;

        let datos = null;
        try {
            datos = await respuesta.json();
        } catch {
            datos = null;
        }

        if (!respuesta.ok) {
            const mensaje = datos?.message || `Error HTTP ${respuesta.status}`;
            throw new ApiError(mensaje, respuesta.status);
        }

        return datos;
    } catch (error) {
        if (error instanceof ApiError) throw error;
        if (tiempoAgotado) {
            throw new ApiError('Tiempo agotado. Revisa que Laravel esté encendido y conectado a la misma red.');
        }
        throw new ApiError('No se pudo conectar con la API. Revisa la red.');
    } finally {
        clearTimeout(temporizador);
        if (signal) signal.removeEventListener('abort', alAbortar);
    }
}
