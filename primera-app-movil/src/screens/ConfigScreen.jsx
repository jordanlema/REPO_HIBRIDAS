import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { guardarUrlApi, leerUrlApi } from '../services/sesionStorage';

export default function ConfigScreen({ cambiarPantalla }) {
    const [url, setUrl] = useState('');
    const [guardado, setGuardado] = useState(false);

    const cargarUrl = async () => {
        const urlGuardada = await leerUrlApi();
        if (urlGuardada) setUrl(urlGuardada);
    };

    cargarUrl();

    const guardar = async () => {
        const urlNormalizada = url.replace(/\/$/, '');
        await guardarUrlApi(urlNormalizada);
        setGuardado(true);
        setTimeout(() => setGuardado(false), 2000);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>Configuración de API</Text>
            <Text style={styles.subtitulo}>URL base de Laravel (ej: http://192.168.1.100:8000/api)</Text>

            <TextInput
                style={styles.input}
                placeholder="http://192.168.1.100:8000/api"
                value={url}
                onChangeText={setUrl}
                autoCapitalize="none"
            />

            {guardado ? (
                <View style={styles.aviso}>
                    <Text style={styles.textoAviso}>URL guardada</Text>
                </View>
            ) : null}

            <Pressable style={styles.boton} onPress={guardar}>
                <Text style={styles.textoBoton}>Guardar</Text>
            </Pressable>

            <Pressable style={styles.botonSecundario} onPress={() => cambiarPantalla('inicio')}>
                <Text style={styles.textoBotonSecundario}>Volver</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 25,
        paddingTop: 60,
        backgroundColor: '#F3F5F2',
    },
    titulo: {
        color: '#24352D',
        fontSize: 25,
        fontWeight: '700',
    },
    subtitulo: {
        color: '#718078',
        fontSize: 14,
        marginBottom: 20,
        marginTop: 5,
    },
    input: {
        backgroundColor: '#FFFFFF',
        borderColor: '#DCE7DF',
        borderRadius: 12,
        borderWidth: 1,
        color: '#24352D',
        marginBottom: 14,
        paddingHorizontal: 14,
        paddingVertical: 13,
    },
    aviso: {
        backgroundColor: '#E3F3E9',
        borderRadius: 10,
        marginBottom: 12,
        padding: 12,
    },
    textoAviso: {
        color: '#24633D',
        fontSize: 14,
        textAlign: 'center',
    },
    boton: {
        alignItems: 'center',
        backgroundColor: '#244B3A',
        borderRadius: 12,
        justifyContent: 'center',
        minHeight: 50,
        marginBottom: 10,
    },
    textoBoton: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    botonSecundario: {
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderColor: '#244B3A',
        borderRadius: 12,
        borderWidth: 1,
        justifyContent: 'center',
        minHeight: 50,
    },
    textoBotonSecundario: {
        color: '#244B3A',
        fontSize: 16,
        fontWeight: '700',
    },
});
