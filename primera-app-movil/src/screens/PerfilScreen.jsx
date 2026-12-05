import { useState } from 'react';
import { Modal, View, Text, StyleSheet, TextInput, Pressable } from 'react-native';
import Titulo from "../components/Titulo";
import MenuInferior from "../components/Menuinferior";
import { useAuth } from "../context/AuthContext";

export default function PerfilScreen({ cambiarPantalla }) {
    const { usuario, cerrarSesion } = useAuth();
    const [mostrarProyectos, setMostrarProyectos] = useState(false);
    const [confirmarCierre, setConfirmarCierre] = useState(false);
    const [cerrando, setCerrando] = useState(false);

    const confirmarYCerrar = async () => {
        setCerrando(true);
        try {
            await cerrarSesion();
        } finally {
            setCerrando(false);
            setConfirmarCierre(false);
        }
    };

    return (
        <View style={styles.container}>
            <Titulo
                texto="Mi perfil"
                subtitulo="Informacion del arquitecto"
            />

            <Text style={styles.etiqueta}>Nombre completo</Text>
            <TextInput style={styles.input} value={usuario?.name ?? ''} editable={false} />

            <Text style={styles.etiqueta}>Correo</Text>
            <TextInput style={styles.input} value={usuario?.email ?? ''} editable={false} />

            <Text style={styles.etiqueta}>Sesion</Text>
            <TextInput style={styles.input} value="Activa" editable={false} />

            <Text style={styles.etiqueta}>Especialidad</Text>
            <TextInput style={styles.input} value="Arquitectura residencial" editable={false} />

            <Text style={styles.etiqueta}>Proyectos completados</Text>
            <TextInput style={styles.input} value="2 proyectos" editable={false} />

            <Text style={styles.etiqueta}>Proyectos en revision</Text>
            <TextInput style={styles.input} value="1 proyecto" editable={false} />

            <Pressable style={styles.boton} onPress={() => setMostrarProyectos(true)}>
                <Text style={styles.textoBoton}>Ver mis proyectos</Text>
            </Pressable>

            <Pressable
                style={styles.botonSecundario}
                onPress={() => cambiarPantalla('recursoProtegido')}
            >
                <Text style={styles.textoBotonSecundario}>Ver recurso protegido</Text>
            </Pressable>

            <Pressable
                style={styles.botonCerrarSesion}
                onPress={() => setConfirmarCierre(true)}
            >
                <Text style={styles.textoBotonCerrarSesion}>Cerrar sesión</Text>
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

            <Modal
                visible={confirmarCierre}
                transparent
                animationType="fade"
                onRequestClose={() => setConfirmarCierre(false)}
            >
                <View style={styles.fondoModal}>
                    <View style={styles.contenidoModal}>
                        <Text style={styles.tituloModal}>Cerrar sesión</Text>
                        <Text style={styles.textoConfirmacion}>
                            Se cerrará tu sesión y se revocará el token en el servidor. ¿Deseas continuar?
                        </Text>
                        <View style={styles.filaBotonesModal}>
                            <Pressable
                                style={[styles.botonModal, styles.botonModalSecundario]}
                                onPress={() => setConfirmarCierre(false)}
                                disabled={cerrando}
                            >
                                <Text style={styles.textoBotonModalSecundario}>Cancelar</Text>
                            </Pressable>
                            <Pressable
                                style={[styles.botonModal, styles.botonModalPeligro]}
                                onPress={confirmarYCerrar}
                                disabled={cerrando}
                            >
                                <Text style={styles.textoBotonModalPeligro}>
                                    {cerrando ? 'Cerrando...' : 'Cerrar sesión'}
                                </Text>
                            </Pressable>
                        </View>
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
        backgroundColor: '#F3F5F2'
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
        backgroundColor: '#244B3A',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 5,
        marginBottom: 10
    },
    botonSecundario: {
        backgroundColor: '#FFFFFF',
        borderColor: '#244B3A',
        borderWidth: 1,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 10
    },
    textoBoton: {
        color: 'white',
        fontWeight: 'bold'
    },
    textoBotonSecundario: {
        color: '#244B3A',
        fontWeight: 'bold'
    },
    botonCerrarSesion: {
        backgroundColor: '#FFFFFF',
        borderColor: '#B4433A',
        borderWidth: 1,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 5,
        marginBottom: 15
    },
    textoBotonCerrarSesion: {
        color: '#B4433A',
        fontWeight: 'bold'
    },
    fondoModal: {
        flex: 1,
        justifyContent: 'center',
        padding: 25,
        backgroundColor: 'rgba(0, 0, 0, 0.5)'
    },
    contenidoModal: {
        backgroundColor: '#F3F5F2',
        padding: 20,
        borderRadius: 12
    },
    tituloModal: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#24352D'
    },
    textoConfirmacion: {
        color: '#52645A',
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 18
    },
    filaBotonesModal: {
        flexDirection: 'row',
        gap: 10
    },
    botonModal: {
        borderRadius: 10,
        flex: 1,
        alignItems: 'center',
        paddingVertical: 13
    },
    botonModalSecundario: {
        backgroundColor: '#FFFFFF',
        borderColor: '#244B3A',
        borderWidth: 1
    },
    botonModalPeligro: {
        backgroundColor: '#B4433A'
    },
    textoBotonModalSecundario: {
        color: '#244B3A',
        fontWeight: 'bold'
    },
    textoBotonModalPeligro: {
        color: 'white',
        fontWeight: 'bold'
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
        backgroundColor: '#244B3A',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 5
    }
});
