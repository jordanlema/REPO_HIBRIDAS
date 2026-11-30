import { View, Text, StyleSheet } from 'react-native';
import Titulo from "../components/Titulo";
import MenuInferior from "../components/Menuinferior";

export default function InicioScreen({ cambiarPantalla }) {
    return (
        <View style={style.container}>
            <Titulo
                texto="Mis proyectos"
                subtitulo="Gestion de proyectos para arquitectos"
            />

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
        backgroundColor: "#F5F7FA"
    },
    tarjeta: {
        backgroundColor: '#fff',
        padding: 18,
        marginBottom: 12,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#E1E5EA'
    },
    numero: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#4A90E2'
    },
    texto: {
        color: 'black',
        marginTop: 5,
        fontSize: 16,
    }
})
