import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ApiError, solicitarApi } from '../config/api';
import { borrarSesion, guardarSesion, leerSesion } from '../services/sesionStorage';

const Ctx = createContext(null);

function mensajeErrorLogin(error) {
    if (error instanceof ApiError) {
        if (error.status === 401) return 'Correo o contraseña incorrectos.';
        if (error.status === 422) return 'Revisa el correo y la contraseña.';
        if (error.status === 429) return 'Demasiados intentos. Espera un momento.';
    }
    return error?.message || 'No se pudo iniciar sesión. Inténtalo de nuevo.';
}

export function AuthProvider({ children }) {
    const [token, setToken] = useState(null);
    const [usuario, setUsuario] = useState(null);
    const [cargandoSesion, setCargandoSesion] = useState(true);
    const [motivoSesion, setMotivoSesion] = useState(null);

    useEffect(() => {
        let activo = true;
        leerSesion()
            .then((sesion) => {
                if (!activo || !sesion?.token) return;
                setToken(sesion.token);
                setUsuario(sesion.usuario ?? null);
            })
            .catch(() => {})
            .finally(() => {
                if (activo) setCargandoSesion(false);
            });
        return () => {
            activo = false;
        };
    }, []);

    const iniciarSesion = useCallback(async (email, password) => {
        const datos = await solicitarApi('/login', {
            metodo: 'POST',
            cuerpo: { email, password },
        });

        const sesion = { token: datos.token, usuario: datos.usuario };
        await guardarSesion(sesion);
        setToken(sesion.token);
        setUsuario(sesion.usuario);
        setMotivoSesion(null);
        return sesion;
    }, []);

    const cerrarSesion = useCallback(async () => {
        try {
            if (token) {
                await solicitarApi('/logout', { metodo: 'POST', token });
            }
        } catch {
            // La sesión local se limpia aunque el servidor no responda.
        } finally {
            await borrarSesion();
            setToken(null);
            setUsuario(null);
            setMotivoSesion('Sesión cerrada correctamente.');
        }
    }, [token]);

    // Limpia la sesión local sin llamar a /logout (p. ej. ante un 401).
    const manejar401 = useCallback(async (motivo = 'Tu sesión expiró. Inicia sesión nuevamente.') => {
        await borrarSesion();
        setToken(null);
        setUsuario(null);
        setMotivoSesion(motivo);
    }, []);

    const limpiarMotivoSesion = useCallback(() => setMotivoSesion(null), []);

    const value = useMemo(() => ({
        token,
        usuario,
        cargandoSesion,
        motivoSesion,
        iniciarSesion,
        cerrarSesion,
        manejar401,
        limpiarMotivoSesion,
        mensajeErrorLogin,
    }), [token, usuario, cargandoSesion, motivoSesion, iniciarSesion, cerrarSesion, manejar401, limpiarMotivoSesion]);

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
    const context = useContext(Ctx);
    if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider.');
    return context;
}
