import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Accelerometer } from 'expo-sensors';

const lecturaInicial = { x: 0, y: 0, z: 0 };

export default function SensorMovimiento() {
    const [lectura, setLectura] = useState(lecturaInicial);
    const [activo, setActivo] = useState(false);
    const [cargando, setCargando] = useState(false);

    const iniciarLectura = async () => {
        setCargando(true);

        try {
            const permiso = await Accelerometer.requestPermissionsAsync();
            if (permiso.status !== 'granted') {
                Alert.alert(
                    'Permiso requerido',
                    'Autoriza el acceso al acelerometro para capturar el movimiento del dispositivo.'
                );
                setActivo(false);
                return;
            }

            setActivo(true);
        } catch (error) {
            console.error('Error al solicitar permiso del acelerometro:', error);
            Alert.alert('Sensor no disponible', 'No se pudo acceder al acelerometro.');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        if (!activo) {
            return undefined;
        }

        Accelerometer.setUpdateInterval(250);
        const subscription = Accelerometer.addListener(setLectura);

        return () => subscription.remove();
    }, [activo]);

    const magnitud = Math.sqrt(
        lectura.x ** 2 + lectura.y ** 2 + lectura.z ** 2
    );

    return (
        <View style={styles.tarjeta}>
            <Text style={styles.titulo}>Lectura del acelerometro</Text>
            <Text style={styles.descripcion}>
                Se usa para identificar el movimiento del dispositivo durante el reporte.
            </Text>

            <View style={styles.contenedorValores}>
                <Text style={styles.valor}>X: {lectura.x.toFixed(3)}</Text>
                <Text style={styles.valor}>Y: {lectura.y.toFixed(3)}</Text>
                <Text style={styles.valor}>Z: {lectura.z.toFixed(3)}</Text>
            </View>
            <Text style={styles.magnitud}>
                Magnitud: {magnitud.toFixed(3)} g
            </Text>

            {!activo && (
                <Text style={styles.estado}>
                    El sensor esta detenido hasta autorizar su uso.
                </Text>
            )}

            <Pressable
                style={styles.boton}
                onPress={iniciarLectura}
                disabled={activo || cargando}
            >
                <Text style={styles.textoBoton}>
                    {cargando ? 'Solicitando permiso...' : activo ? 'Sensor activo' : 'Activar acelerometro'}
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    tarjeta: {
        backgroundColor: '#FFF7E6',
        borderColor: '#F0C36D',
        borderRadius: 8,
        borderWidth: 1,
        marginTop: 20,
        padding: 15,
    },
    titulo: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    descripcion: {
        color: '#5F5A4D',
        marginBottom: 12,
    },
    contenedorValores: {
        marginTop: 8,
    },
    valor: {
        fontWeight: '600',
    },
    magnitud: {
        marginTop: 10,
    },
    estado: {
        color: '#6B6252',
        fontSize: 13,
        marginTop: 8,
    },
    boton: {
        alignItems: 'center',
        backgroundColor: '#D88900',
        borderRadius: 5,
        marginTop: 12,
        padding: 12,
    },
    textoBoton: {
        color: '#FFF',
        fontWeight: 'bold',
    },
});
