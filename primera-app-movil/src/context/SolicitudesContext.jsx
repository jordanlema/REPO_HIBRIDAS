import { createContext, useContext, useMemo, useState } from 'react';

const Ctx = createContext(null);

export function SolicitudesProvider({ children }) {
    const [solicitudes, setSolicitudes] = useState([]);

    // SQLite conserva los registros; esta función sincroniza su lectura con la UI.
    const cargarSolicitudes = (lista) => setSolicitudes(lista);
    const agregarSolicitud = (solicitud) => setSolicitudes((actuales) => [solicitud, ...actuales]);
    const resolverSolicitud = (id) => setSolicitudes((actuales) =>
        actuales.map((solicitud) => solicitud.id === id
            ? { ...solicitud, pendiente: false, sincronizado: 0 }
            : solicitud)
    );

    const value = useMemo(() => ({ solicitudes, cargarSolicitudes, agregarSolicitud, resolverSolicitud }), [solicitudes]);
    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSolicitudes() {
    const context = useContext(Ctx);
    if (!context) throw new Error('useSolicitudes debe usarse dentro de SolicitudesProvider.');
    return context;
}
