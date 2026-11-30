import { Alert, Text, View, StyleSheet, TextInput, Pressable} from "react-native";
import { useState } from "react";

export default function LoginScreen({ onLogin }){
    const [correo, setCorreo] = useState('');
    const [clave, setClave] = useState('');

    // credenciales de prueba sin BD

    const correoCorrecto = 'arquitecto@proyectos.com';
    const claveCorrecta = '12345678';

    //logica de negocio para el inicio de sesion
    const iniciarSesion = ()=>{
        if(!correo.trim() || !clave.trim()){
            Alert.alert('Datos incompletos', 'Ingrese Correo y Contraseña')
            return;
        }
        
        if(
            correo === correoCorrecto &&
            clave === claveCorrecta
        ){
            onLogin(); //redirigir a otra screen
        } else {
            Alert.alert('Datos incorrectos', 'Correo y contraseña incorrectos')
        }
    }

    return (
        <View style={styles.container}>
            <View>
                <Text style={styles.titulo}>
                    GP
                </Text>
            </View>
            <Text style={styles.subtitulo}>
                Gestion de proyectos
            </Text>
            <Text>
                Ingresa para administrar tus proyectos de arquitectura
            </Text>
            <TextInput style={styles.input}
                placeholder="Correo del arquitecto"
                value={correo}
                onChangeText={setCorreo}
                autoCapitalize="none"
            />

            <TextInput style={styles.input}
                placeholder="Contraseña"
                value={clave}
                onChangeText={setClave}
                secureTextEntry
            />

            <Pressable
                style={styles.boton}
                onPress={iniciarSesion}
            >
                <Text style={styles.textoBoton}>Iniciar sesión</Text>
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20
    },
    titulo: {
        fontSize: 25,
        fontWeight: 'bold', 
        color: '#000'
    },
    subtitulo: {
        fontSize: 16,
        color: '#000',
        fontStyle: 'italic',
        marginBottom: 25    
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 10,
        marginBottom: 10,
        borderRadius: 5
    },
    boton: {
        backgroundColor: '#4A90E2',
        padding: 15,
        borderRadius: 5,
        alignItems: 'center',
        marginTop: 10
    },
    textoBoton: {
        color: 'white',
        fontWeight: 'bold'
    }
});