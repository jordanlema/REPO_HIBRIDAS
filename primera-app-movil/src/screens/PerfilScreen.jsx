import { useState } from 'react';
import { Modal, View, Text, StyleSheet, TextInput, Pressable } from 'react-native';
import Titulo from "../components/Titulo";
import MenuInferior from "../components/Menuinferior";

export default function PerfilScreen({ cambiarPantalla }) {
    const [mostrarProyectos, setMostrarProyectos] = useState(false);

    return (
        <View style={styles.container}>
            <Titulo
                texto="Mi perfil"
                subtitulo="Informacion del arquitecto"
            />

            <Text style={styles.etiqueta}>Nombre completo</Text>
            <TextInput style={styles.input} value="Carlos Mendoza" editable={false} />

            <Text style={styles.etiqueta}>Especialidad</Text>
            <TextInput style={styles.input} value="Arquitectura residencial" editable={false} />

            <Text style={styles.etiqueta}>Proyectos completados</Text>
            <TextInput style={styles.input} value="2 proyectos" editable={false} />

            <Text style={styles.etiqueta}>Proyectos en revision</Text>
            <TextInput style={styles.input} value="1 proyecto" editable={false} />

            <Pressable style={styles.boton} onPress={() => setMostrarProyectos(true)}>
                <Text style={styles.textoBoton}>Ver mis proyectos</Text>
            </Pressable>

            <MenuInferior cambiarPantalla={cambiarPantalla} />

            <Modal
                visible={mostrarProyectos}
                transparent
                animationType="slide"
                onRequestClose={() => setMostrarProyectos(false)}
            >
                <View style={styles.fondoModal}>
                    <View style={styles.contenidoModal}>
                        <Text style={styles.tituloModal}>Proyectos completados</Text>

                        <View style={styles.proyectoCompletado}>
                            <Text style={styles.nombreProyecto}>Parque La Esperanza</Text>
                            <Text>Diseno de espacio publico</Text>
                            <Text style={styles.estado}>Completado</Text>
                        </View>

                        <View style={styles.proyectoCompletado}>
                            <Text style={styles.nombreProyecto}>Casa en el campo</Text>
                            <Text>Diseno de espacio rural</Text>
                            <Text style={styles.estado}>Completado</Text>
                        </View>

                        <Pressable
                            style={styles.botonCerrar}
                            onPress={() => setMostrarProyectos(false)}
                        >
                            <Text style={styles.textoBoton}>Cerrar</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 25,
        paddingTop: 60,
        backgroundColor: '#F5F7FA'
    },
    etiqueta: {
        fontWeight: 'bold',
        marginBottom: 5
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 10,
        marginBottom: 12,
        borderRadius: 5,
        backgroundColor: '#fff'
    },
    boton: {
        backgroundColor: '#4A90E2',
        padding: 15,
        borderRadius: 5,
        alignItems: 'center',
        marginTop: 5,
        marginBottom: 15
    },
    textoBoton: {
        color: 'white',
        fontWeight: 'bold'
    },
    fondoModal: {
        flex: 1,
        justifyContent: 'center',
        padding: 25,
        backgroundColor: 'rgba(0, 0, 0, 0.5)'
    },
    contenidoModal: {
        backgroundColor: '#F5F7FA',
        padding: 20,
        borderRadius: 5
    },
    tituloModal: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15
    },
    proyectoCompletado: {
        backgroundColor: '#fff',
        padding: 15,
        marginBottom: 12,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#E1E5EA'
    },
    nombreProyecto: {
        fontSize: 17,
        fontWeight: 'bold',
        marginBottom: 6
    },
    estado: {
        color: '#4A90E2',
        marginTop: 8
    },
    botonCerrar: {
        backgroundColor: '#4A90E2',
        padding: 15,
        borderRadius: 5,
        alignItems: 'center',
        marginTop: 5
    }
});