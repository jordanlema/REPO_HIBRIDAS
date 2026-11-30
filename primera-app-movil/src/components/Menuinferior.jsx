import { Text, View, StyleSheet, Pressable} from "react-native";

export default function MenuInferior(
    {
        pantallaActual,
        cambiarPantalla
    }
){
    return(
        <View style={styles.container}>
            <Pressable
                style={styles.opcion}
                onPress={() => cambiarPantalla('inicio')}
            >
                <Text style={styles.texto}>Inicio</Text>
            </Pressable>
            <Pressable
                style={styles.opcion}
                onPress={() => cambiarPantalla('solicitudes')}
            >
                <Text style={styles.texto}>Proyectos</Text>
            </Pressable>
            <Pressable
                style={styles.opcion}
                onPress={() => cambiarPantalla('solicitudesApi')}
            >
                <Text style={styles.texto}>API</Text>
            </Pressable>
            <Pressable
                style={styles.opcion}
                onPress={() => cambiarPantalla('perfil')}
            >
                <Text style={styles.texto}>Perfil</Text>
            </Pressable>
            <Pressable
                style={styles.opcion}
                onPress={() => cambiarPantalla('notificaciones')}
            >
                <Text style={styles.texto}>Avisos</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#FFFFFF',
        flexDirection: "row",
        paddingBottom: 18,
        paddingHorizontal: 12,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#E8ECE8',
    },
    opcion: {
        backgroundColor: '#244B3A',
        paddingVertical: 11,
        marginHorizontal: 3,
        marginVertical: 2,
        borderRadius: 12,
        flex: 1,
        alignItems: 'center',
        minHeight: 40,
        justifyContent: 'center',
    },
    texto: {
        color: 'white',
        fontSize: 11,
        fontWeight: '700'
    }
})
