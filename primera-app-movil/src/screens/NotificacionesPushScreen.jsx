import { useEffect, useState } from 'react';
import {
    Alert,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

import MenuInferior from '../components/Menuinferior';
import Titulo from '../components/Titulo';

export default function NotificacionesPushScreen({ cambiarPantalla }) {
    const [estadoPermisos, setEstadoPermisos] = useState('Aun no se han solicitado permisos.');
    const [estadoRegistro, setEstadoRegistro] = useState('Dispositivo sin registrar.');
    const [token, setToken] = useState('');
    const [ultimoAviso, setUltimoAviso] = useState('Sin notificaciones recibidas.');
    const [cargando, setCargando] = useState(false);

    useEffect(() => {
        const recibida = Notifications.addNotificationReceivedListener((notificacion) => {
            setUltimoAviso(notificacion.request.content.title || 'Notificacion recibida.');
        });
        const pulsada = Notifications.addNotificationResponseReceivedListener(() => {
            setUltimoAviso('Abriste una notificacion.');
        });

        return () => {
            recibida.remove();
            pulsada.remove();
        };
    }, []);

    const solicitarPermisos = async () => {
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('proyectos', {
                name: 'Avisos de proyectos',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#4A90E2',
            });
        }

        const actual = await Notifications.getPermissionsAsync();
        const resultado = actual.granted
            ? actual
            : await Notifications.requestPermissionsAsync();
        const concedido = resultado.granted || resultado.status === 'granted';

        setEstadoPermisos(
            concedido
                ? 'Permiso concedido.'
                : 'Permiso denegado; revisa los ajustes del telefono.'
        );
        return concedido;
    };

    const registrarDispositivo = async () => {
        setCargando(true);

        try {
            const concedido = await solicitarPermisos();
            if (!concedido) {
                Alert.alert('Permiso requerido', 'Autoriza las notificaciones para continuar.');
                return;
            }

            if (!Device.isDevice) {
                setEstadoRegistro('Se necesita un dispositivo fisico para obtener el token push.');
                Alert.alert('Dispositivo fisico requerido', 'Prueba las notificaciones push en un telefono Android.');
                return;
            }

            const projectId =
                Constants.expoConfig?.extra?.eas?.projectId ||
                Constants.easConfig?.projectId;
            if (!projectId) {
                throw new Error('Falta el projectId de EAS.');
            }

            const resultado = await Notifications.getExpoPushTokenAsync({ projectId });
            setToken(resultado.data);
            setEstadoRegistro('Dispositivo registrado correctamente.');
        } catch (error) {
            console.error('Error al registrar notificaciones:', error);
            setEstadoRegistro('No se pudo registrar el dispositivo.');
            Alert.alert('Error de registro', error?.message || 'No se pudo obtener el token push.');
        } finally {
            setCargando(false);
        }
    };

    const probarNotificacionLocal = async () => {
        setCargando(true);

        try {
            const concedido = await solicitarPermisos();
            if (!concedido) {
                Alert.alert('Permiso requerido', 'Autoriza las notificaciones para probar el aviso.');
                return;
            }

            await Notifications.scheduleNotificationAsync({
                content: {
                    title: 'Solicitud registrada',
                    body: 'Tu solicitud del proyecto se registro correctamente.',
                    data: { tipo: 'solicitud_prueba', pantalla: 'solicitudes' },
                },
                trigger: null,
            });
            setEstadoRegistro('Notificacion local programada en este dispositivo.');
        } catch (error) {
            console.error('Error al programar notificacion local:', error);
            Alert.alert('Error', 'No se pudo programar la notificacion local.');
        } finally {
            setCargando(false);
        }
    };

    const enviarPushDePrueba = async () => {
        setCargando(true);

        try {
            const respuesta = await fetch('https://exp.host/--/api/v2/push/send', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    to: token,
                    sound: 'default',
                    title: 'Gestion de proyectos',
                    body: 'Nueva actualizacion disponible para tu proyecto.',
                    data: { pantalla: 'inicio' },
                    channelId: 'proyectos',
                }),
            });
            const resultado = await respuesta.json();

            if (!respuesta.ok || resultado.data?.status === 'error') {
                throw new Error(resultado.errors?.[0]?.message || 'Expo rechazo el envio.');
            }

            setEstadoRegistro('Push enviada. Revisa las notificaciones del telefono.');
        } catch (error) {
            console.error('Error al enviar push:', error);
            Alert.alert('Error', 'No se pudo enviar la notificacion push de prueba.');
        } finally {
            setCargando(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.contenido}
                showsVerticalScrollIndicator={false}
            >
                <Titulo texto="Notificaciones" subtitulo="Avisos para tus proyectos y solicitudes" />

                <View style={styles.tarjeta}>
                    <Text style={styles.titulo}>Permisos y registro</Text>
                    <Text style={styles.texto}>Permisos: {estadoPermisos}</Text>
                    <Text style={styles.texto}>Estado: {estadoRegistro}</Text>
                    <Pressable style={styles.boton} onPress={registrarDispositivo} disabled={cargando}>
                        <Text style={styles.textoBoton}>
                            {cargando ? 'Procesando...' : 'Solicitar permiso y obtener token'}
                        </Text>
                    </Pressable>
                </View>

                {token !== '' && (
                    <View style={styles.tarjeta}>
                        <Text style={styles.titulo}>Expo Push Token</Text>
                        <Text selectable style={styles.token}>{token}</Text>
                        <Pressable style={styles.botonPush} onPress={enviarPushDePrueba} disabled={cargando}>
                            <Text style={styles.textoBoton}>Enviar push de prueba</Text>
                        </Pressable>
                    </View>
                )}

                <View style={styles.tarjeta}>
                    <Text style={styles.titulo}>Prueba local</Text>
                    <Text style={styles.texto}>
                        Genera un aviso en este telefono sin utilizar un servidor externo.
                    </Text>
                    <Pressable style={styles.botonSecundario} onPress={probarNotificacionLocal} disabled={cargando}>
                        <Text style={styles.textoBoton}>Probar notificacion local</Text>
                    </Pressable>
                    <Text style={styles.textoUltimo}>Ultimo aviso: {ultimoAviso}</Text>
                </View>
            </ScrollView>
            <MenuInferior cambiarPantalla={cambiarPantalla} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F7FA', paddingTop: 60 },
    scroll: { flex: 1 },
    contenido: { paddingHorizontal: 25, paddingBottom: 120 },
    tarjeta: { backgroundColor: '#FFF', borderColor: '#E1E5EA', borderWidth: 1, borderRadius: 8, padding: 16, marginBottom: 12 },
    titulo: { color: '#1D4F85', fontSize: 17, fontWeight: 'bold', marginBottom: 8 },
    texto: { color: '#3F5266', lineHeight: 21, marginBottom: 5 },
    boton: { alignItems: 'center', backgroundColor: '#4A90E2', borderRadius: 6, marginTop: 10, padding: 13 },
    botonPush: { alignItems: 'center', backgroundColor: '#1D4F85', borderRadius: 6, marginTop: 12, padding: 13 },
    botonSecundario: { alignItems: 'center', backgroundColor: '#1D4F85', borderRadius: 6, marginTop: 10, padding: 13 },
    textoBoton: { color: '#FFF', fontWeight: 'bold', textAlign: 'center' },
    token: { color: '#3F5266', fontSize: 12, marginTop: 4 },
    textoUltimo: { color: '#3F5266', fontSize: 13, marginTop: 12 },
});
