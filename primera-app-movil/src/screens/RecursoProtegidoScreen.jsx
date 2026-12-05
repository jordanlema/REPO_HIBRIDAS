import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { ApiError, solicitarApi } from '../config/api';
import { useAuth } from '../context/AuthContext';
import MenuInferior from '../components/Menuinferior';

const TOKEN_INVALIDO = 'token-de-prueba-invalido';

export default function RecursoProtegidoScreen({ cambiarPantalla }) {
    const { token, usuario, manejar401 } = useAuth();
    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');
    const [denegado, setDenegado] = useState(null);

    const consultar = useCallback(async (tokenUsar = token) => {
        setCargando(true);
        setError('');
        setDenegado(null);
        try {
            const respuesta = await solicitarApi('/recurso-protegido', { token: tokenUsar });
            setDatos(respuesta);
        } catch (errorApi) {
            if (errorApi instanceof ApiError && errorApi.status === 401 && tokenUsar === token) {
                manejar401();
                return;
            }
            setError(errorApi.message || 'No se pudo consultar el recurso protegido.');
        } finally {
            setCargando(false);
        }
    }, [token, manejar401]);

    useEffect(() => {
        consultar();
    }, [consultar]);

    const probarTokenInvalido = () => {
        setDatos(null);
        setError('');
        setDenegado(null);
        setCargando(true);
        solicitarApi('/recurso-protegido', { token: TOKEN_INVALIDO })
            .then(() => setError('Se esperaba un 401, pero el servidor respondió 200.'))
            .catch((errorApi) => {
                if (errorApi instanceof ApiError && errorApi.status === 401) {
                    setDenegado({ status: 401, mensaje: errorApi.message });
                } else {
                    setError(errorApi.message || 'La prueba de token inválido falló.');
                }
            })
            .finally(() => setCargando(false));
    };

    const renderSolicitud = ({ item }) => {
        const resuelta = item.estado === 'resuelta';
        return (
            <View style={styles.tarjeta}>
                <View style={styles.encabezadoTarjeta}>
                    <Text style={styles.asunto}>{item.asunto}</Text>
                    <View style={[styles.estado, resuelta ? styles.estadoResuelto : styles.estadoPendiente]}>
                        <Text style={[styles.textoEstado, resuelta ? styles.textoResuelto : styles.textoPendiente]}>
                            {resuelta ? 'Resuelta' : 'Pendiente'}
                        </Text>
                    </View>
                </View>
                <Text style={styles.descripcion}>{item.descripcion}</Text>
            </View>
        );
    };

    return (
        <View style={styles.pantalla}>
            <ScrollView contentContainerStyle={styles.contenido}>
                <Text style={styles.titulo}>Recurso protegido</Text>
                <Text style={styles.subtitulo}>Acceso verificado con tu token Bearer</Text>

                <View style={styles.tarjetaSesion}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarTexto}>
                            {(usuario?.name || '?').charAt(0).toUpperCase()}
                        </Text>
                    </View>
                    <View style={styles.datosSesion}>
                        <Text style={styles.nombreUsuario}>{usuario?.name ?? 'Usuario'}</Text>
                        <Text style={styles.correoUsuario}>{usuario?.email ?? ''}</Text>
                    </View>
                    <View style={styles.badgeVerificado}>
                        <Text style={styles.textoBadge}>Sesión verificada</Text>
                    </View>
                    <Text style={styles.filaDato}>Token   Bearer ••••••••</Text>
                    <Text style={styles.filaDato}>Endpoint GET /api/recurso-protegido</Text>
                </View>

                <View style={styles.filaBotones}>
                    <Pressable
                        style={[styles.boton, styles.botonPrimario]}
                        onPress={() => consultar()}
                        disabled={cargando}
                    >
                        <Text style={styles.textoBotonPrimario}>Consultar recurso</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.boton, styles.botonSecundario]}
                        onPress={probarTokenInvalido}
                        disabled={cargando}
                    >
                        <Text style={styles.textoBotonSecundario}>Probar token inválido</Text>
                    </Pressable>
                </View>

                {cargando ? (
                    <View style={styles.cargando}>
                        <ActivityIndicator color="#244B3A" size="large" />
                        <Text style={styles.textoCarga}>Verificando token...</Text>
                    </View>
                ) : error ? (
                    <View style={styles.panelError}>
                        <Text style={styles.tituloError}>No se pudo cargar el recurso</Text>
                        <Text style={styles.textoError}>{error}</Text>
                    </View>
                ) : datos ? (
                    <>
                        <Text style={styles.seccion}>Solicitudes protegidas</Text>
                        <FlatList
                            data={datos.solicitudes ?? []}
                            keyExtractor={(item) => String(item.id)}
                            renderItem={renderSolicitud}
                            scrollEnabled={false}
                        />
                        {datos.consultado_en ? (
                            <Text style={styles.nota}>Consultado: {datos.consultado_en}</Text>
                        ) : null}
                    </>
                ) : null}

                {denegado ? (
                    <View style={styles.panelDenegado}>
                        <Text style={styles.tituloDenegado}>HTTP 401 · Acceso denegado</Text>
                        <Text style={styles.textoDenegado}>
                            El servidor rechazó el token. No se devolvieron datos.
                        </Text>
                        <Text style={styles.detalleDenegado}>{denegado.mensaje}</Text>
                        <Pressable style={styles.botonEntendido} onPress={() => setDenegado(null)}>
                            <Text style={styles.textoEntendido}>Entendido</Text>
                        </Pressable>
                    </View>
                ) : null}
            </ScrollView>
            <MenuInferior cambiarPantalla={cambiarPantalla} />
        </View>
    );
}

const styles = StyleSheet.create({
    pantalla: {
        backgroundColor: '#F3F5F2',
        flex: 1,
    },
    contenido: {
        paddingBottom: 24,
        paddingHorizontal: 20,
        paddingTop: 54,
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
    tarjetaSesion: {
        backgroundColor: '#FFFFFF',
        borderColor: '#DCE7DF',
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 16,
        padding: 18,
    },
    avatar: {
        alignItems: 'center',
        backgroundColor: '#244B3A',
        borderRadius: 24,
        height: 48,
        justifyContent: 'center',
        marginBottom: 12,
        width: 48,
    },
    avatarTexto: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: '800',
    },
    datosSesion: {
        marginBottom: 10,
    },
    nombreUsuario: {
        color: '#24352D',
        fontSize: 17,
        fontWeight: '700',
    },
    correoUsuario: {
        color: '#52645A',
        fontSize: 14,
        marginTop: 2,
    },
    badgeVerificado: {
        alignSelf: 'flex-start',
        backgroundColor: '#E3F3E9',
        borderRadius: 20,
        marginBottom: 12,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    textoBadge: {
        color: '#24633D',
        fontSize: 12,
        fontWeight: '700',
    },
    filaDato: {
        color: '#52645A',
        fontSize: 13,
        marginTop: 4,
    },
    filaBotones: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 16,
    },
    boton: {
        alignItems: 'center',
        borderRadius: 12,
        flex: 1,
        justifyContent: 'center',
        minHeight: 48,
        paddingHorizontal: 12,
    },
    botonPrimario: {
        backgroundColor: '#244B3A',
    },
    botonSecundario: {
        backgroundColor: '#FFFFFF',
        borderColor: '#244B3A',
        borderWidth: 1,
    },
    textoBotonPrimario: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
    textoBotonSecundario: {
        color: '#244B3A',
        fontSize: 14,
        fontWeight: '700',
    },
    cargando: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    textoCarga: {
        color: '#52645A',
        marginTop: 12,
    },
    seccion: {
        color: '#24352D',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 10,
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
    descripcion: {
        color: '#52645A',
        fontSize: 14,
        lineHeight: 20,
        marginTop: 8,
    },
    panelError: {
        backgroundColor: '#FCEBE8',
        borderRadius: 14,
        marginBottom: 12,
        padding: 16,
    },
    tituloError: {
        color: '#8A2C24',
        fontSize: 16,
        fontWeight: '700',
    },
    textoError: {
        color: '#9D3027',
        fontSize: 14,
        lineHeight: 20,
        marginTop: 8,
    },
    panelDenegado: {
        backgroundColor: '#FCEBE8',
        borderColor: '#E5B7B0',
        borderRadius: 14,
        borderWidth: 1,
        marginTop: 8,
        padding: 16,
    },
    tituloDenegado: {
        color: '#8A2C24',
        fontSize: 16,
        fontWeight: '800',
    },
    textoDenegado: {
        color: '#9D3027',
        fontSize: 14,
        lineHeight: 20,
        marginTop: 8,
    },
    detalleDenegado: {
        color: '#8A2C24',
        fontSize: 12,
        fontStyle: 'italic',
        marginTop: 8,
    },
    botonEntendido: {
        alignSelf: 'flex-start',
        backgroundColor: '#8A2C24',
        borderRadius: 10,
        marginTop: 14,
        paddingHorizontal: 16,
        paddingVertical: 11,
    },
    textoEntendido: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    nota: {
        color: '#9AA79E',
        fontSize: 12,
        marginTop: 4,
        textAlign: 'center',
    },
});
