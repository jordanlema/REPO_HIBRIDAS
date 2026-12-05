import { Pressable, View, Text, StyleSheet } from 'react-native';
import Titulo from "../components/Titulo";
import MenuInferior from "../components/Menuinferior";
import { useAuth } from "../context/AuthContext";

export default function InicioScreen({ cambiarPantalla }) {
    const { usuario } = useAuth();

    return (
        <View style={style.container}>
            <Titulo
                texto="Mis proyectos"
                subtitulo="Gestion de proyectos para arquitectos"
            />

            <View style={style.tarjetaSesion}>
                <View style={style.datosSesion}>
                    <Text style={style.etiquetaSesion}>Sesion iniciada</Text>
                    <Text style={style.nombreSesion}>{usuario?.name ?? 'Usuario'}</Text>
                    <Text style={style.correoSesion}>{usuario?.email ?? ''}</Text>
                </View>
                <Pressable
                    style={style.botonSesion}
                    onPress={() => cambiarPantalla('recursoProtegido')}
                >
                    <Text style={style.textoBotonSesion}>Abrir recurso protegido</Text>
                </Pressable>
            </View>

            <View style={style.tarjeta}>
                <Text style={style.numero}> 4 </Text>
                <Text style={style.texto}> Proyectos asignados </Text>
            </View>

            <View style={style.tarjeta}>
                <Text style={style.numero}> 2 </Text>
                <Text style={style.texto}> Proyectos completados </Text>
            </View>

            <View style={style.tarjeta}>
                <Text style={style.numero}> 68% </Text>
                <Text style={style.texto}> Avance general </Text>
            </View>

            <MenuInferior cambiarPantalla={cambiarPantalla} />
        </View>
    );
}

const style = StyleSheet.create({
    container: {
        flex: 1,
        padding: 25,
        paddingTop: 60,
        backgroundColor: "#F3F5F2"
    },
    tarjetaSesion: {
        backgroundColor: '#fff',
        padding: 18,
        marginBottom: 12,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#DCE7DF'
    },
    datosSesion: {
        marginBottom: 12
    },
    etiquetaSesion: {
        color: '#718078',
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.5,
        textTransform: 'uppercase'
    },
    nombreSesion: {
        color: '#24352D',
        fontSize: 17,
        fontWeight: '700',
        marginTop: 4
    },
    correoSesion: {
        color: '#52645A',
        fontSize: 14,
        marginTop: 2
    },
    botonSesion: {
        alignItems: 'center',
        backgroundColor: '#244B3A',
        borderRadius: 10,
        justifyContent: 'center',
        minHeight: 44,
        paddingHorizontal: 14,
        paddingVertical: 11
    },
    textoBotonSesion: {
        color: '#fff',
        fontWeight: '700'
    },
    tarjeta: {
        backgroundColor: '#fff',
        padding: 18,
        marginBottom: 12,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#DCE7DF'
    },
    numero: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#244B3A'
    },
    texto: {
        color: 'black',
        marginTop: 5,
        fontSize: 16,
    }
})
