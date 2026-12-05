import { useRef, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
    const { iniciarSesion, mensajeErrorLogin, motivoSesion, limpiarMotivoSesion } = useAuth();
    const [correo, setCorreo] = useState('');
    const [clave, setClave] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);
    const claveRef = useRef(null);

    const enviar = async () => {
        const email = correo.trim();
        if (!email || !clave) {
            setError('Ingrese correo y contraseña.');
            return;
        }

        setError('');
        limpiarMotivoSesion();
        setCargando(true);
        try {
            await iniciarSesion(email, clave);
        } catch (errorLogin) {
            setError(mensajeErrorLogin(errorLogin));
        } finally {
            setCargando(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.fondo}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
                <View style={styles.tarjeta}>
                    <View style={styles.logo}>
                        <Text style={styles.logoTexto}>GP</Text>
                    </View>
                    <Text style={styles.titulo}>Gestión de proyectos</Text>
                    <Text style={styles.subtitulo}>Acceso seguro con token</Text>

                    <Text style={styles.etiqueta}>Correo</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="arquitecto@proyectos.com"
                        placeholderTextColor="#9AA79E"
                        value={correo}
                        onChangeText={setCorreo}
                        autoCapitalize="none"
                        autoComplete="email"
                        keyboardType="email-address"
                        returnKeyType="next"
                        onSubmitEditing={() => claveRef.current?.focus()}
                    />

                    <Text style={styles.etiqueta}>Contraseña</Text>
                    <TextInput
                        ref={claveRef}
                        style={styles.input}
                        placeholder="••••••••"
                        placeholderTextColor="#9AA79E"
                        value={clave}
                        onChangeText={setClave}
                        secureTextEntry
                        autoComplete="password"
                        returnKeyType="go"
                        onSubmitEditing={enviar}
                    />

                    {motivoSesion ? (
                        <View style={styles.aviso}>
                            <Text style={styles.textoAviso}>{motivoSesion}</Text>
                        </View>
                    ) : null}
                    {error ? (
                        <View style={styles.panelError}>
                            <Text style={styles.textoError}>{error}</Text>
                        </View>
                    ) : null}

                    <Pressable
                        style={[styles.boton, cargando && styles.botonDeshabilitado]}
                        onPress={enviar}
                        disabled={cargando}
                        accessibilityRole="button"
                    >
                        {cargando ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.textoBoton}>Iniciar sesión</Text>
                        )}
                    </Pressable>

                    <Text style={styles.nota}>API Laravel · Bearer token</Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    fondo: {
        flex: 1,
        backgroundColor: '#F3F5F2',
    },
    contenedor: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    tarjeta: {
        backgroundColor: '#FFFFFF',
        borderColor: '#DCE7DF',
        borderRadius: 18,
        borderWidth: 1,
        padding: 24,
        maxWidth: 460,
        width: '100%',
        alignSelf: 'center',
    },
    logo: {
        alignItems: 'center',
        backgroundColor: '#244B3A',
        borderRadius: 14,
        height: 56,
        justifyContent: 'center',
        marginBottom: 16,
        width: 56,
    },
    logoTexto: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: '800',
    },
    titulo: {
        color: '#24352D',
        fontSize: 22,
        fontWeight: '700',
        textAlign: 'center',
    },
    subtitulo: {
        color: '#718078',
        fontSize: 14,
        marginBottom: 20,
        marginTop: 4,
        textAlign: 'center',
    },
    etiqueta: {
        color: '#52645A',
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    input: {
        backgroundColor: '#F3F5F2',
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
    panelError: {
        backgroundColor: '#FCEBE8',
        borderRadius: 10,
        marginBottom: 12,
        padding: 12,
    },
    textoError: {
        color: '#8A2C24',
        fontSize: 14,
        textAlign: 'center',
    },
    boton: {
        alignItems: 'center',
        backgroundColor: '#244B3A',
        borderRadius: 12,
        justifyContent: 'center',
        minHeight: 50,
        marginTop: 4,
    },
    botonDeshabilitado: {
        opacity: 0.7,
    },
    textoBoton: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    nota: {
        color: '#9AA79E',
        fontSize: 12,
        marginTop: 16,
        textAlign: 'center',
    },
});
