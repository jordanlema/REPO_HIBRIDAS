import { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import MenuInferior from '../components/Menuinferior';

const URL_PUBLICACIONES = 'https://jsonplaceholder.typicode.com/posts?_limit=5';
const URL_FALLA_SIMULADA = 'https://jsonplaceholder.typicode.com.invalid/posts?_limit=5';

export default function PublicacionesAPI({ cambiarPantalla }) {
    const [publicaciones, setPublicaciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const controllerRef = useRef(null);

    const consultarPublicaciones = useCallback(async (simularFalla = false) => {
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;
        setCargando(true);
        setError('');
        setPublicaciones([]);

        try {
            const url = simularFalla ? URL_FALLA_SIMULADA : URL_PUBLICACIONES;
            const respuesta = await fetch(url, { signal: controller.signal });

            if (!respuesta.ok) {
                throw new Error(`HTTP ${respuesta.status}`);
            }

            const datos = await respuesta.json();
            if (!Array.isArray(datos)) {
                throw new Error('La respuesta del servicio no tiene el formato esperado.');
            }

            setPublicaciones(datos.slice(0, 5));
        } catch (errorConsulta) {
            if (errorConsulta.name === 'AbortError') return;

            setError(
                simularFalla
                    ? 'Falla de conexión simulada. La aplicación mostró el error y puedes volver a consultar.'
                    : 'No se pudo conectar con el servicio de publicaciones. Revisa tu conexión e inténtalo de nuevo.'
            );
        } finally {
            if (!controller.signal.aborted) {
                setCargando(false);
            }
        }
    }, []);

    useEffect(() => {
        consultarPublicaciones();
        return () => controllerRef.current?.abort();
    }, [consultarPublicaciones]);

    const renderPublicacion = ({ item, index }) => (
        <View style={styles.tarjeta}>
            <View style={styles.encabezadoTarjeta}>
                <Text style={styles.etiqueta}>PUBLICACIÓN {String(index + 1).padStart(2, '0')}</Text>
                <Text style={styles.id}>ID {item.id}</Text>
            </View>
            <Text style={styles.tituloPublicacion}>{item.title}</Text>
            <Text style={styles.cuerpoPublicacion}>{item.body}</Text>
        </View>
    );

    return (
        <View style={styles.pantalla}>
            <View style={styles.contenido}>
                <View style={styles.cabecera}>
                    <View style={styles.marca}>
                        <Text style={styles.marcaTexto}>API PÚBLICA</Text>
                    </View>
                    <Text style={styles.titulo}>Publicaciones</Text>
                    <Text style={styles.subtitulo}>
                        Cinco registros consultados desde JSONPlaceholder.
                    </Text>
                </View>

                <View style={styles.resumen}>
                    <View>
                        <Text style={styles.resumenEtiqueta}>FUENTE</Text>
                        <Text style={styles.resumenValor}>JSONPlaceholder</Text>
                    </View>
                    <View style={styles.divisorResumen} />
                    <View>
                        <Text style={styles.resumenEtiqueta}>REGISTROS</Text>
                        <Text style={styles.resumenValor}>{publicaciones.length} / 5</Text>
                    </View>
                </View>

                <View style={styles.filaAcciones}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Volver a consultar publicaciones"
                        disabled={cargando}
                        onPress={() => consultarPublicaciones()}
                        style={[styles.botonActualizar, cargando && styles.botonDeshabilitado]}
                    >
                        <Text style={styles.textoBotonActualizar}>
                            {cargando ? 'Consultando…' : '↻  Actualizar'}
                        </Text>
                    </Pressable>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Simular una falla de conexión"
                        disabled={cargando}
                        onPress={() => consultarPublicaciones(true)}
                        style={[styles.botonSimular, cargando && styles.botonDeshabilitado]}
                    >
                        <Text style={styles.textoBotonSimular}>Probar error</Text>
                    </Pressable>
                </View>

                <Text style={styles.ayudaAcciones}>
                    “Probar error” usa un dominio reservado para mostrar el manejo de una falla de red.
                </Text>

                {cargando ? (
                    <View style={styles.estadoCarga}>
                        <ActivityIndicator color="#244B3A" size="large" />
                        <Text style={styles.textoCarga}>Consultando la API pública…</Text>
                    </View>
                ) : error ? (
                    <View accessibilityRole="alert" style={styles.panelError}>
                        <View style={styles.iconoError}>
                            <Text style={styles.iconoErrorTexto}>!</Text>
                        </View>
                        <Text style={styles.tituloError}>No se pudieron cargar las publicaciones</Text>
                        <Text style={styles.textoError}>{error}</Text>
                        <Pressable
                            accessibilityRole="button"
                            onPress={() => consultarPublicaciones()}
                            style={styles.botonReintentar}
                        >
                            <Text style={styles.textoBotonReintentar}>Volver a intentar</Text>
                        </Pressable>
                    </View>
                ) : (
                    <FlatList
                        data={publicaciones}
                        keyExtractor={(item) => String(item.id)}
                        renderItem={renderPublicacion}
                        style={styles.flatList}
                        contentContainerStyle={styles.lista}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={(
                            <Text style={styles.vacio}>La API no devolvió publicaciones.</Text>
                        )}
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
        paddingTop: 48,
    },
    contenido: {
        flex: 1,
        paddingHorizontal: 20,
    },
    cabecera: {
        marginBottom: 18,
    },
    marca: {
        alignSelf: 'flex-start',
        backgroundColor: '#E4EEE7',
        borderRadius: 20,
        marginBottom: 10,
        paddingHorizontal: 11,
        paddingVertical: 6,
    },
    marcaTexto: {
        color: '#315B43',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1,
    },
    titulo: {
        color: '#24352D',
        fontSize: 28,
        fontWeight: '800',
    },
    subtitulo: {
        color: '#718078',
        fontSize: 14,
        lineHeight: 20,
        marginTop: 5,
    },
    resumen: {
        alignItems: 'center',
        backgroundColor: '#244B3A',
        borderRadius: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
        paddingHorizontal: 18,
        paddingVertical: 14,
    },
    resumenEtiqueta: {
        color: '#C8D9CE',
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 1,
    },
    resumenValor: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '700',
        marginTop: 4,
    },
    divisorResumen: {
        backgroundColor: '#557565',
        height: 32,
        width: 1,
    },
    filaAcciones: {
        flexDirection: 'row',
        gap: 9,
    },
    botonActualizar: {
        alignItems: 'center',
        backgroundColor: '#244B3A',
        borderRadius: 11,
        flex: 1,
        justifyContent: 'center',
        minHeight: 44,
        paddingHorizontal: 12,
    },
    textoBotonActualizar: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '700',
    },
    botonSimular: {
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderColor: '#D8E2DA',
        borderRadius: 11,
        borderWidth: 1,
        justifyContent: 'center',
        minHeight: 44,
        paddingHorizontal: 15,
    },
    textoBotonSimular: {
        color: '#52645A',
        fontSize: 12,
        fontWeight: '700',
    },
    botonDeshabilitado: {
        opacity: 0.55,
    },
    ayudaAcciones: {
        color: '#87928B',
        fontSize: 11,
        lineHeight: 15,
        marginBottom: 13,
        marginTop: 7,
    },
    lista: {
        paddingBottom: 18,
    },
    flatList: {
        flex: 1,
    },
    tarjeta: {
        backgroundColor: '#FFFFFF',
        borderColor: '#DCE7DF',
        borderRadius: 14,
        borderWidth: 1,
        marginBottom: 10,
        padding: 15,
    },
    encabezadoTarjeta: {
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 9,
    },
    etiqueta: {
        color: '#477858',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.8,
    },
    id: {
        color: '#87928B',
        fontSize: 11,
        fontWeight: '600',
    },
    tituloPublicacion: {
        color: '#24352D',
        fontSize: 15,
        fontWeight: '700',
        lineHeight: 21,
        textTransform: 'capitalize',
    },
    cuerpoPublicacion: {
        color: '#64746B',
        fontSize: 13,
        lineHeight: 19,
        marginTop: 6,
    },
    estadoCarga: {
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
        paddingBottom: 30,
    },
    textoCarga: {
        color: '#52645A',
        fontSize: 14,
        marginTop: 12,
    },
    panelError: {
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderColor: '#F0D4CF',
        borderRadius: 16,
        borderWidth: 1,
        marginTop: 14,
        padding: 20,
    },
    iconoError: {
        alignItems: 'center',
        backgroundColor: '#FCEBE8',
        borderRadius: 22,
        height: 42,
        justifyContent: 'center',
        marginBottom: 12,
        width: 42,
    },
    iconoErrorTexto: {
        color: '#A64F45',
        fontSize: 22,
        fontWeight: '800',
    },
    tituloError: {
        color: '#8A2C24',
        fontSize: 16,
        fontWeight: '700',
        textAlign: 'center',
    },
    textoError: {
        color: '#9D554D',
        fontSize: 13,
        lineHeight: 19,
        marginTop: 8,
        textAlign: 'center',
    },
    botonReintentar: {
        backgroundColor: '#244B3A',
        borderRadius: 10,
        marginTop: 15,
        paddingHorizontal: 18,
        paddingVertical: 11,
    },
    textoBotonReintentar: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '700',
    },
    vacio: {
        color: '#718078',
        fontStyle: 'italic',
        paddingVertical: 24,
        textAlign: 'center',
    },
});
