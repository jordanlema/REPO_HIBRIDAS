import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import Constants from 'expo-constants';

import MenuInferior from '../components/Menuinferior';

const TIEMPO_LIMITE_API_MS = 8000;

function obtenerUrlApiSolicitudes() {
    const urlConfigurada = process.env.EXPO_PUBLIC_API_BASE_URL;
    if (urlConfigurada) return `${urlConfigurada.replace(/\/$/, '')}/solicitudes`;

    const hostExpo = Constants.expoConfig?.hostUri?.split(':')[0];
    return hostExpo ? `http://${hostExpo}:8000/api/solicitudes` : null;
}

export default function SolicitudesAPI({ cambiarPantalla }) {
    const [solicitudes, setSolicitudes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [intento, setIntento] = useState(0);

    useEffect(() => {
        let activo = true;
        let tiempoAgotado = false;
        const controller = new AbortController();
        const url = obtenerUrlApiSolicitudes();

        setCargando(true);
        setError('');

        if (!url) {
            setError('No se detectó el host de Expo. Inicia Expo en modo LAN o configura EXPO_PUBLIC_API_BASE_URL.');
            setCargando(false);
            return () => {
                activo = false;
                controller.abort();
            };
        }

        const temporizador = setTimeout(() => {
            tiempoAgotado = true;
            controller.abort();
        }, TIEMPO_LIMITE_API_MS);

        async function consultarSolicitudes() {
            try {
                const respuesta = await fetch(url, { signal: controller.signal });
                if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);

                const datos = await respuesta.json();
                if (!Array.isArray(datos)) {
                    throw new Error('La API no devolvió una lista válida de solicitudes.');
                }

                if (activo) setSolicitudes(datos);
            } catch (errorConsulta) {
                if (!activo) return;

                if (tiempoAgotado) {
                    setError('Tiempo agotado (8 s). Revisa que Laravel esté encendido y conectado a la misma red.');
                } else if (errorConsulta instanceof Error && errorConsulta.message.startsWith('HTTP ')) {
                    setError(`No se pudieron consultar las solicitudes: error ${errorConsulta.message}.`);
                } else if (errorConsulta instanceof Error && errorConsulta.message.startsWith('La API')) {
                    setError(errorConsulta.message);
                } else {
                    setError('No se pudo conectar con Laravel. Revisa la red y vuelve a intentarlo.');
                }
            } finally {
                clearTimeout(temporizador);
                if (activo) setCargando(false);
            }
        }

        consultarSolicitudes();

        return () => {
            activo = false;
            clearTimeout(temporizador);
            controller.abort();
        };
    }, [intento]);

    const renderSolicitud = ({ item }) => {
        const resuelta = item.estado === 'resuelta';

        return (
            <View style={styles.tarjeta}>
                <View style={styles.encabezadoTarjeta}>
                    <Text style={styles.asunto}>{item.asunto}</Text>
                    <View style={[styles.estado, resuelta ? styles.estadoResuelto : styles.estadoPendiente]}>
                        <Text style={[styles.textoEstado, resuelta ? styles.textoResuelto : styles.textoPendiente]}>
                            {resuelta ? 'Resuelta' : 'Por resolver'}
                        </Text>
                    </View>
                </View>
                <Text style={styles.identificador}>Solicitud #{item.id}</Text>
                {item.descripcion ? <Text style={styles.descripcion}>{item.descripcion}</Text> : null}
            </View>
        );
    };

    return (
        <View style={styles.pantalla}>
            <View style={styles.contenido}>
                <Text style={styles.titulo}>Solicitudes de la API</Text>
                <Text style={styles.subtitulo}>Registros consultados desde Laravel</Text>

                {cargando ? (
                    <View style={styles.estadoCarga}>
                        <ActivityIndicator color="#244B3A" size="large" />
                        <Text style={styles.textoCarga}>Consultando solicitudes...</Text>
                    </View>
                ) : error ? (
                    <View style={styles.panelError}>
                        <Text style={styles.tituloError}>No se pudo cargar la información</Text>
                        <Text style={styles.textoError}>{error}</Text>
                        <Pressable
                            accessibilityRole="button"
                            onPress={() => setIntento((actual) => actual + 1)}
                            style={styles.botonReintentar}
                        >
                            <Text style={styles.textoBotonReintentar}>Reintentar</Text>
                        </Pressable>
                    </View>
                ) : (
                    <FlatList
                        data={solicitudes}
                        keyExtractor={(item) => String(item.id)}
                        renderItem={renderSolicitud}
                        contentContainerStyle={styles.lista}
                        ListEmptyComponent={<Text style={styles.vacio}>La API no devolvió solicitudes.</Text>}
                        refreshing={cargando}
                        onRefresh={() => setIntento((actual) => actual + 1)}
                    />
                )}
            </View>
            <MenuInferior cambiarPantalla={cambiarPantalla} />
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: {
        backgroundColor: '#F3F5F2',
        flex: 1,
        paddingTop: 54,
    },
    contenido: {
        flex: 1,
        paddingHorizontal: 20,
    },
    titulo: {
        color: '#24352D',
        fontSize: 25,
        fontWeight: '700',
    },
    subtitulo: {
        color: '#718078',
        fontSize: 14,
        marginBottom: 18,
        marginTop: 5,
    },
    lista: {
        paddingBottom: 20,
    },
    tarjeta: {
        backgroundColor: '#FFFFFF',
        borderColor: '#DCE7DF',
        borderRadius: 14,
        borderWidth: 1,
        marginBottom: 12,
        padding: 16,
    },
    encabezadoTarjeta: {
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    asunto: {
        color: '#24352D',
        flex: 1,
        fontSize: 16,
        fontWeight: '700',
        marginRight: 8,
    },
    identificador: {
        color: '#718078',
        fontSize: 12,
        marginTop: 6,
    },
    descripcion: {
        color: '#52645A',
        lineHeight: 20,
        marginTop: 8,
    },
    estado: {
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    estadoPendiente: {
        backgroundColor: '#FFF0D6',
    },
    estadoResuelto: {
        backgroundColor: '#E3F3E9',
    },
    textoEstado: {
        fontSize: 11,
        fontWeight: '700',
    },
    textoPendiente: {
        color: '#8A5A00',
    },
    textoResuelto: {
        color: '#24633D',
    },
    estadoCarga: {
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
    },
    textoCarga: {
        color: '#52645A',
        marginTop: 12,
    },
    panelError: {
        backgroundColor: '#FCEBE8',
        borderRadius: 14,
        marginTop: 12,
        padding: 16,
    },
    tituloError: {
        color: '#8A2C24',
        fontSize: 16,
        fontWeight: '700',
    },
    textoError: {
        color: '#9D3027',
        lineHeight: 20,
        marginTop: 8,
    },
    botonReintentar: {
        alignSelf: 'flex-start',
        backgroundColor: '#244B3A',
        borderRadius: 10,
        marginTop: 14,
        paddingHorizontal: 16,
        paddingVertical: 11,
    },
    textoBotonReintentar: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    vacio: {
        color: '#718078',
        fontStyle: 'italic',
        paddingVertical: 24,
        textAlign: 'center',
    },
});
