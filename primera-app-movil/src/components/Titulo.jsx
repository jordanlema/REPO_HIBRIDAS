import { StyleSheet, Text, View } from "react-native";

export default function Titulo({texto, subtitulo}) {
    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>{texto}</Text>
            <Text style={styles.subtitulo}>
                {subtitulo && (
                    <Text>{subtitulo}</Text>
                )}
            </Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 18,
        paddingTop: 4,
    },
    titulo: {
        fontSize: 29,
        fontWeight: '800',
        color: '#20382C',
        letterSpacing: -0.6,
    },
    subtitulo: {
        fontSize: 14,
        color: '#738078',
        marginTop: 5,
        marginBottom: 8,
    }
});
