import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const CLAVE_SESION = 'gp_sesion_v1';
const CLAVE_URL_API = 'gp_url_api_v1';

const esWeb = Platform.OS === 'web';
const memoriaWeb = new Map();

/**
 * Persiste la sesión (token + usuario) de forma segura.
 * En nativo usa SecureStore; en web usa localStorage para que la sesión
 * también sobreviva a recargar la página.
 */
export async function guardarSesion(sesion) {
    const valor = JSON.stringify(sesion);
    if (esWeb) {
        localStorage.setItem(CLAVE_SESION, valor);
        memoriaWeb.set(CLAVE_SESION, valor);
        return;
    }
    await SecureStore.setItemAsync(CLAVE_SESION, valor);
}

export async function leerSesion() {
    let valor = null;
    if (esWeb) {
        valor = localStorage.getItem(CLAVE_SESION) ?? memoriaWeb.get(CLAVE_SESION) ?? null;
    } else {
        valor = await SecureStore.getItemAsync(CLAVE_SESION);
    }
    if (!valor) return null;
    try {
        return JSON.parse(valor);
    } catch {
        return null;
    }
}

export async function borrarSesion() {
    if (esWeb) {
        localStorage.removeItem(CLAVE_SESION);
        memoriaWeb.delete(CLAVE_SESION);
        return;
    }
    await SecureStore.deleteItemAsync(CLAVE_SESION);
}

export async function guardarUrlApi(url) {
    if (esWeb) {
        localStorage.setItem(CLAVE_URL_API, url);
        return;
    }
    await SecureStore.setItemAsync(CLAVE_URL_API, url);
}

export async function leerUrlApi() {
    let valor = null;
    if (esWeb) {
        valor = localStorage.getItem(CLAVE_URL_API);
    } else {
        valor = await SecureStore.getItemAsync(CLAVE_URL_API);
    }
    return valor;
}
