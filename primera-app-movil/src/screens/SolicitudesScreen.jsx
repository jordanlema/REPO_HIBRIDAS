import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View, FlatList } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as SQLite from 'expo-sqlite';

import MenuInferior from '../components/Menuinferior';
import SensorMovimiento from '../components/SensorMovimiento';
import Titulo from '../components/Titulo';
import { useSolicitudes } from '../context/SolicitudesContext';

function ItemSolicitud({ solicitud, onEditar, onEliminar, onResolver }) {
    return (
        <View style={styles.tarjetaSolicitud}>
            <View style={styles.encabezadoTarjeta}>
                <Text style={styles.asuntoSolicitud}>{solicitud.asunto}</Text>
                <View style={[styles.badgeSincronizado, solicitud.pendiente ? styles.badgePendiente : styles.badgeResuelta]}>
                    <Text style={[styles.textoBadge, solicitud.pendiente ? styles.textoPendiente : styles.textoResuelta]}>{solicitud.pendiente ? 'Por resolver' : 'Resuelta'}</Text>
                </View>
            </View>
            <Text style={styles.descripcionSolicitud}>{solicitud.descripcion}</Text>
            <View style={styles.filaBotonesTarjeta}>
                {solicitud.pendiente && <Pressable style={[styles.botonTarjeta, styles.botonResolver]} onPress={() => onResolver(solicitud)}><Text style={styles.textoBotonTarjeta}>Resolver</Text></Pressable>}
                <Pressable style={styles.botonTarjeta} onPress={() => onEditar(solicitud)}><Text style={styles.textoBotonTarjeta}>Editar</Text></Pressable>
                <Pressable style={[styles.botonTarjeta, styles.botonEliminar]} onPress={() => onEliminar(solicitud.id)}><Text style={styles.textoBotonTarjeta}>Eliminar</Text></Pressable>
            </View>
        </View>
    );
}

const MemoItemSolicitud = React.memo(ItemSolicitud);

function MemoResumenSolicitudes() {
    const { solicitudes } = useSolicitudes();
    const pendientes = solicitudes.filter((solicitud) => solicitud.pendiente).length;
    return (
        <View style={styles.resumen}>
            <View><Text style={styles.resumenLabel}>TOTAL REGISTRADAS</Text><Text style={styles.resumenTotal}>{solicitudes.length}</Text></View>
            <View style={styles.resumenDivider} />
            <View><Text style={styles.resumenLabel}>POR RESOLVER</Text><Text style={styles.resumenPendientes}>{pendientes}</Text></View>
        </View>
    );
}

export default function SolicitudesScreen({ cambiarPantalla }) {
    const { solicitudes, cargarSolicitudes: actualizarContexto, agregarSolicitud, resolverSolicitud } = useSolicitudes();
    const [asunto, setAsunto] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [image, setImage] = useState(null);
    const [ubicacion, setUbicacion] = useState(null);
    const [consultandoUbicacion, setConsultandoUbicacion] = useState(false);
    const [db, setDb] = useState(null);
    const [editandoId, setEditandoId] = useState(null);
    const [pendientes, setPendientes] = useState(0);

    useEffect(() => {
        inicializarBaseDeDatos();
    }, []);

    const inicializarBaseDeDatos = async () => {
        try {
            const database = await SQLite.openDatabaseAsync('solicitudes.db');
            setDb(database);

            await database.execAsync(`
                PRAGMA journal_mode = WAL;
                CREATE TABLE IF NOT EXISTS solicitudes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    asunto TEXT NOT NULL,
                    descripcion TEXT NOT NULL,
                    sincronizado INTEGER DEFAULT 0,
                    estado TEXT NOT NULL DEFAULT 'pendiente'
                );
            `);

            const columnas = await database.getAllAsync('PRAGMA table_info(solicitudes)');
            if (!columnas.some((columna) => columna.name === 'estado')) {
                await database.execAsync("ALTER TABLE solicitudes ADD COLUMN estado TEXT NOT NULL DEFAULT 'pendiente'");
            }

            cargarSolicitudes(database);
        } catch (error) {
            console.error('Error al inicializar la base de datos:', error);
            Alert.alert('Error', 'No se pudo inicializar la base de datos local.');
        }
    };

    const cargarSolicitudes = useCallback(async (database = db) => {
        try {
            const rows = await database.getAllAsync('SELECT * FROM solicitudes ORDER BY id DESC');
            actualizarContexto(rows.map((row) => ({ ...row, pendiente: row.estado !== 'resuelta' })));

            const count = await database.getFirstAsync('SELECT COUNT(*) as count FROM solicitudes WHERE sincronizado = 0');
            setPendientes(count.count);
        } catch (error) {
            console.error('Error al cargar solicitudes:', error);
        }
    }, [db, actualizarContexto]);

    const resolver = useCallback(async (solicitud) => {
        try {
            await db.runAsync("UPDATE solicitudes SET estado = 'resuelta' WHERE id = ?", solicitud.id);
            resolverSolicitud(solicitud.id);
        } catch (error) {
            console.error('Error al resolver solicitud:', error);
            Alert.alert('Error', 'No se pudo actualizar el estado de la solicitud.');
        }
    }, [db, resolverSolicitud]);

    const guardarSolicitud = useCallback(async () => {
        if (!asunto.trim() || !descripcion.trim()) {
            Alert.alert('Datos incompletos', 'Ingrese el asunto y la descripcion del proyecto.');
            return;
        }

        try {
            if (editandoId) {
                await db.runAsync(
                    "UPDATE solicitudes SET asunto = ?, descripcion = ?, sincronizado = 0, estado = 'pendiente' WHERE id = ?",
                    asunto.trim(),
                    descripcion.trim(),
                    editandoId
                );
                Alert.alert('Solicitud actualizada', 'La solicitud fue actualizada correctamente.');
                cargarSolicitudes();
            } else {
                const resultado = await db.runAsync(
                    'INSERT INTO solicitudes (asunto, descripcion, sincronizado) VALUES (?, ?, 0)',
                    asunto.trim(),
                    descripcion.trim()
                );
                agregarSolicitud({ id: resultado.lastInsertRowId, asunto: asunto.trim(), descripcion: descripcion.trim(), sincronizado: 0, estado: 'pendiente', pendiente: true });
                const count = await db.getFirstAsync('SELECT COUNT(*) as count FROM solicitudes WHERE sincronizado = 0');
                setPendientes(count.count);
                Alert.alert('Solicitud guardada', 'La solicitud fue registrada localmente.');
            }

            setAsunto('');
            setDescripcion('');
            setImage(null);
            setUbicacion(null);
            setEditandoId(null);
        } catch (error) {
            console.error('Error al guardar solicitud:', error);
            Alert.alert('Error', 'No se pudo guardar la solicitud.');
        }
    }, [db, agregarSolicitud, cargarSolicitudes, asunto, descripcion, editandoId]);

    const editarSolicitud = useCallback((solicitud) => {
        setAsunto(solicitud.asunto);
        setDescripcion(solicitud.descripcion);
        setEditandoId(solicitud.id);
        setImage(null);
        setUbicacion(null);
    }, []);

    const eliminarSolicitud = useCallback(async (id) => {
        Alert.alert(
            'Eliminar solicitud',
            '¿Está seguro de que desea eliminar esta solicitud?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await db.runAsync('DELETE FROM solicitudes WHERE id = ?', id);
                            cargarSolicitudes();
                            Alert.alert('Eliminado', 'La solicitud fue eliminada.');
                        } catch (error) {
                            console.error('Error al eliminar solicitud:', error);
                            Alert.alert('Error', 'No se pudo eliminar la solicitud.');
                        }
                    },
                },
            ]
        );
    }, [db, cargarSolicitudes]);

    const cancelarEdicion = useCallback(() => {
        setAsunto('');
        setDescripcion('');
        setImage(null);
        setUbicacion(null);
        setEditandoId(null);
    }, []);

    const limpiarTodasSolicitudes = useCallback(async () => {
        Alert.alert(
            'Limpiar todas las solicitudes',
            '¿Está seguro de que desea eliminar TODAS las solicitudes?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar todo',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await db.runAsync('DELETE FROM solicitudes');
                            cargarSolicitudes();
                            Alert.alert('Limpiado', 'Todas las solicitudes fueron eliminadas.');
                        } catch (error) {
                            console.error('Error al limpiar solicitudes:', error);
                            Alert.alert('Error', 'No se pudo limpiar las solicitudes.');
                        }
                    },
                },
            ]
        );
    }, [db, cargarSolicitudes]);

    const generarDatosPrueba = useCallback(async () => {
        if (!db) {
            Alert.alert('Error', 'La base de datos no está inicializada.');
            return;
        }

        try {
            const tipos = ['Remodelación', 'Diseño', 'Construcción', 'Renovación', 'Instalación', 'Ampliación', 'Reforma'];
            const espacios = ['cocina', 'sala', 'baño', 'terraza', 'garaje', 'jardín', 'fachada', 'dormitorio', 'oficina', 'quincho'];
            const detalles = ['materiales de alta calidad', 'iluminación natural', 'ventilación cruzada', 'espacios integrados', 'diseño moderno', 'acabados premium', 'tecnología smart home', 'sustentabilidad', 'eficiencia energética', 'confort térmico'];

            let insertados = 0;
            for (let i = 0; i < 100; i++) {
                const tipo = tipos[Math.floor(Math.random() * tipos.length)];
                const espacio = espacios[Math.floor(Math.random() * espacios.length)];
                const detalle = detalles[Math.floor(Math.random() * detalles.length)];

                const asunto = `${tipo} de ${espacio} #${i + 1}`;
                const descripcion = `Proyecto de ${tipo.toLowerCase()} en ${espacio} con ${detalle}. Incluye planificación detallada y ejecución profesional.`;

                await db.runAsync(
                    'INSERT INTO solicitudes (asunto, descripcion, sincronizado, estado) VALUES (?, ?, 0, ?)',
                    asunto,
                    descripcion,
                    Math.random() > 0.5 ? 'pendiente' : 'resuelta'
                );
                insertados++;
            }

            await cargarSolicitudes();
            Alert.alert('Datos generados', `Se insertaron ${insertados} solicitudes de prueba.`);
        } catch (error) {
            console.error('Error al generar datos de prueba:', error);
            Alert.alert('Error', 'No se pudieron generar los datos de prueba.');
        }
    }, [db, cargarSolicitudes]);

    const seleccionarImagen = async () => {
        try {
            const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permiso.granted) {
                Alert.alert('Permiso necesario', 'Permite el acceso a la galeria para adjuntar una imagen.');
                return;
            }

            const resultado = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                quality: 0.8,
            });

            const asset = resultado.assets?.[0];
            if (!resultado.canceled && asset?.uri) {
                setImage(asset);
            }
        } catch (error) {
            console.error('Error al abrir la galeria:', error);
            Alert.alert('Error', 'No se pudo abrir la galeria.');
        }
    };

    const tomarFoto = async () => {
        try {
            const permiso = await ImagePicker.requestCameraPermissionsAsync();
            if (!permiso.granted) {
                Alert.alert('Permiso necesario', 'Permite el acceso a la camara para tomar una foto.');
                return;
            }

            const resultado = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                quality: 0.8,
            });

            const asset = resultado.assets?.[0];
            if (!resultado.canceled && asset?.uri) {
                setImage(asset);
            }
        } catch (error) {
            console.error('Error al abrir la camara:', error);
            Alert.alert('Error', 'No se pudo abrir la camara.');
        }
    };

    const obtenerUbicacion = async () => {
        setConsultandoUbicacion(true);

        try {
            const serviciosActivos = await Location.hasServicesEnabledAsync();
            if (!serviciosActivos) {
                Alert.alert(
                    'Activa la ubicacion',
                    'Enciende la ubicacion/GPS del telefono y vuelve a intentar. El permiso de la aplicacion ya es independiente de este ajuste.'
                );
                return;
            }

            const permiso = await Location.requestForegroundPermissionsAsync();
            if (permiso.status !== 'granted') {
                Alert.alert('Permiso requerido', 'Autoriza el acceso a tu ubicacion para agregarla al reporte.');
                return;
            }

            const posicion = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
                mayShowUserSettingsDialog: true,
            });

            setUbicacion({
                latitud: posicion.coords.latitude,
                longitud: posicion.coords.longitude,
                precision: posicion.coords.accuracy,
            });
        } catch (error) {
            console.error('Error al obtener la ubicacion:', error);
            const mensaje = error?.message?.toLowerCase() || '';
            if (mensaje.includes('location is unavailable') || mensaje.includes('location services')) {
                Alert.alert(
                    'Ubicacion no disponible',
                    'Android no encontro una señal de ubicacion. Verifica que el GPS este encendido, que tengas buena señal y vuelve a intentarlo.'
                );
            } else {
                Alert.alert('Ubicacion no disponible', 'No se puede obtener la ubicacion en este momento.');
            }
        } finally {
            setConsultandoUbicacion(false);
        }
    };

    const renderCabecera = useCallback(() => (
        <>
            <Titulo texto="Solicitudes" subtitulo="Registra y organiza tus proyectos de arquitectura" />

            <MemoResumenSolicitudes />

            <View style={styles.seccionFormulario}>
                <Text style={styles.tituloLista}>{editandoId ? 'Editar solicitud' : 'Nueva solicitud'}</Text>

                <Text style={styles.etiqueta}>Asunto del proyecto</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Ej. Remodelacion de vivienda"
                    value={asunto}
                    onChangeText={setAsunto}
                />

                <Text style={styles.etiqueta}>Descripcion</Text>
                <TextInput
                    style={[styles.input, styles.inputDescripcion]}
                    placeholder="Describe los detalles del proyecto"
                    value={descripcion}
                    onChangeText={setDescripcion}
                    multiline
                    numberOfLines={4}
                />

                <Text style={styles.etiqueta}>Imagen de referencia</Text>
                <View style={styles.filaBotones}>
                    <Pressable style={styles.botonSecundario} onPress={tomarFoto}>
                        <Text style={styles.textoBotonSecundario}>Tomar foto</Text>
                    </Pressable>
                    <Pressable style={styles.botonSecundario} onPress={seleccionarImagen}>
                        <Text style={styles.textoBotonSecundario}>Abrir galería</Text>
                    </Pressable>
                </View>

                {image && (
                    <View style={styles.previsualizacion}>
                        <Text style={styles.etiqueta}>Imagen seleccionada</Text>
                        <Image source={{ uri: image.uri }} style={styles.imagen} />
                    </View>
                )}

                <Text style={styles.etiqueta}>Ubicacion del proyecto</Text>
                <Pressable style={styles.boton} onPress={obtenerUbicacion} disabled={consultandoUbicacion}>
                    <Text style={styles.textoBoton}>
                        {consultandoUbicacion ? 'Consultando ubicacion...' : 'Obtener ubicacion'}
                    </Text>
                </Pressable>

                {ubicacion && (
                    <View style={styles.tarjetaUbicacion}>
                        <Text style={styles.subtituloTarjeta}>Ubicacion capturada</Text>
                        <Text>Latitud: {ubicacion.latitud.toFixed(6)}</Text>
                        <Text>Longitud: {ubicacion.longitud.toFixed(6)}</Text>
                        <Text>
                            Precision aproximada: {ubicacion.precision == null ? 'No disponible' : `${Math.round(ubicacion.precision)} m`}
                        </Text>
                    </View>
                )}

                <SensorMovimiento />

                <View style={styles.filaBotones}>
                    <Pressable style={[styles.boton, styles.botonPrimario]} onPress={guardarSolicitud}>
                        <Text style={styles.textoBoton}>{editandoId ? 'Actualizar solicitud' : 'Guardar solicitud'}</Text>
                    </Pressable>
                    {editandoId && (
                        <Pressable style={[styles.boton, styles.botonCancelar]} onPress={cancelarEdicion}>
                            <Text style={styles.textoBoton}>Cancelar</Text>
                        </Pressable>
                    )}
                </View>
            </View>

            <View style={styles.separador} />

            <Text style={styles.notaSync}>Pendientes de sincronización en este dispositivo: {pendientes}</Text>

            <Text style={styles.tituloLista}>Solicitudes guardadas</Text>
            <View style={styles.filaBotonesDatos}>
                <Pressable style={styles.botonGenerarDatos} onPress={generarDatosPrueba}>
                    <Text style={styles.textoBotonGenerarDatos}>Generar 100 datos</Text>
                </Pressable>
                <Pressable style={styles.botonLimpiarDatos} onPress={limpiarTodasSolicitudes}>
                    <Text style={styles.textoBotonLimpiarDatos}>Limpiar todo</Text>
                </Pressable>
            </View>

            <View style={styles.separador} />
            <View style={styles.tarjetaConsultaApi}>
                <Text style={styles.tituloLista}>Publicaciones de una API pública</Text>
                <Text style={styles.descripcionSolicitud}>
                    Ejemplo de consulta externa con estados de carga, actualización y manejo de errores.
                </Text>
                <Pressable
                    accessibilityRole="button"
                    style={styles.botonAbrirApi}
                    onPress={() => cambiarPantalla('publicacionesApi')}
                >
                    <Text style={styles.textoBotonAbrirApi}>Ver publicaciones</Text>
                </Pressable>
            </View>

            <View style={[styles.tarjetaConsultaApi, styles.tarjetaServidor]}>
                <Text style={styles.tituloLista}>Solicitudes del servidor</Text>
                <Text style={styles.descripcionSolicitud}>Consulta los registros servidos por la API de Laravel.</Text>
                <Pressable
                    accessibilityRole="button"
                    style={styles.botonAbrirApi}
                    onPress={() => cambiarPantalla('solicitudesApi')}
                >
                    <Text style={styles.textoBotonAbrirApi}>Abrir consulta de la API</Text>
                </Pressable>
            </View>
        </>
    ), [asunto, descripcion, image, ubicacion, consultandoUbicacion, editandoId, pendientes, guardarSolicitud, cancelarEdicion, tomarFoto, seleccionarImagen, obtenerUbicacion, generarDatosPrueba, limpiarTodasSolicitudes, cambiarPantalla]);

    const renderItem = useCallback(({ item }) => (
        <MemoItemSolicitud
            solicitud={item}
            onEditar={editarSolicitud}
            onEliminar={eliminarSolicitud}
            onResolver={resolver}
        />
    ), [editarSolicitud, eliminarSolicitud, resolver]);

    const keyExtractor = useCallback((item) => String(item.id), []);

    return (
        <View style={styles.container}>
            <FlatList
                data={solicitudes}
                keyExtractor={keyExtractor}
                renderItem={renderItem}
                ItemSeparatorComponent={() => <View style={styles.separadorLista} />}
                ListHeaderComponent={renderCabecera}
                ListEmptyComponent={
                    <View style={styles.contenedorVacio}>
                        <Text style={styles.textoVacio}>No hay solicitudes guardadas</Text>
                    </View>
                }
                removeClippedSubviews
                initialNumToRender={10}
                maxToRenderPerBatch={5}
                windowSize={10}
                contentContainerStyle={styles.contenidoLista}
            />
            <MenuInferior cambiarPantalla={cambiarPantalla} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#F3F5F2',
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 54,
    },
    contenidoLista: {
        paddingBottom: 100,
    },
    separadorLista: {
        height: 1,
        backgroundColor: '#DCE4DE',
        marginVertical: 8,
    },
    contenedorVacio: {
        alignItems: 'center',
        marginTop: 40,
    },
    etiqueta: {
        color: '#34443D', fontWeight: '700', marginBottom: 7, fontSize: 13,
    },
    input: {
        backgroundColor: '#F8FAF8',
        borderColor: '#DCE4DE',
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 16,
        padding: 14,
        color: '#24352D',
    },
    inputDescripcion: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    filaBotones: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    boton: {
        alignItems: 'center',
        backgroundColor: '#244B3A',
        borderRadius: 12,
        marginTop: 10,
        padding: 15,
    },
    botonSecundario: {
        alignItems: 'center',
        backgroundColor: '#E8EFEA',
        borderRadius: 10,
        flex: 1,
        marginRight: 6,
        padding: 12,
    },
    botonPrimario: {
        flex: 2,
    },
    botonCancelar: {
        flex: 1,
        backgroundColor: '#999',
    },
    separador: {
        height: 1,
        backgroundColor: '#DCE4DE',
        marginVertical: 20,
    },
    contenedorPendientes: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        flexWrap: 'wrap',
    },
    textoPendientes: {
        fontSize: 16,
    },
    numeroPendientes: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#E74C3C',
        marginLeft: 5,
    },
    tituloLista: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    textoVacio: {
        fontStyle: 'italic',
        color: '#999',
        textAlign: 'center',
        marginTop: 20,
    },
    tarjetaSolicitud: {
        backgroundColor: '#FFF',
        borderRadius: 16, padding: 17, marginBottom: 12,
        borderWidth: 1, borderColor: '#E3E9E4',
    },
    tarjetaConsultaApi: {
        backgroundColor: '#F7FAF8',
        borderRadius: 14,
        borderColor: '#DCE7DF',
        borderWidth: 1,
        padding: 15,
    },
    tarjetaServidor: {
        marginTop: 10,
    },
    botonAbrirApi: {
        alignItems: 'center',
        backgroundColor: '#244B3A',
        borderRadius: 10,
        marginTop: 8,
        padding: 12,
    },
    textoBotonAbrirApi: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    encabezadoTarjeta: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    asuntoSolicitud: {
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
    },
    badgeSincronizado: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 20,
    },
    badgePendiente: { backgroundColor: '#FFF1D6' },
    badgeResuelta: { backgroundColor: '#E4F2E8' },
    textoPendiente: { color: '#8A5A0A' },
    textoResuelta: { color: '#28613D' },
    textoBadge: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    descripcionSolicitud: {
        color: '#666',
        marginBottom: 12,
        lineHeight: 20,
    },
    filaBotonesTarjeta: {
        flexDirection: 'row',
    },
    botonTarjeta: {
        backgroundColor: '#244B3A',
        padding: 9,
        borderRadius: 9,
        marginRight: 8,
        paddingHorizontal: 16,
    },
    botonEliminar: {
        backgroundColor: '#A64F45',
    },
    botonResolver: { backgroundColor: '#477858' },
    textoBotonTarjeta: {
        color: 'white',
        fontSize: 14,
        fontWeight: 'bold',
    },
    textoBoton: {
        color: 'white',
        fontWeight: 'bold',
    },
    textoBotonSecundario: { color: '#315340', fontWeight: '700' },
    imagen: {
        borderRadius: 5,
        height: 180,
        marginBottom: 12,
        resizeMode: 'cover',
        width: '100%',
    },
    previsualizacion: {
        marginBottom: 12,
    },
    tarjetaUbicacion: {
        backgroundColor: '#E5F0E7',
        borderRadius: 12,
        marginTop: 15,
        padding: 15,
    },
    subtituloTarjeta: {
        fontWeight: 'bold',
        marginBottom: 5,
    },
    resumen: { backgroundColor: '#244B3A', borderRadius: 18, padding: 20, marginBottom: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
    resumenLabel: { color: '#C8D9CE', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
    resumenTotal: { color: '#FFF', fontSize: 30, fontWeight: '800', marginTop: 4 },
    resumenPendientes: { color: '#F2C879', fontSize: 30, fontWeight: '800', marginTop: 4 },
    resumenDivider: { width: 1, height: 42, backgroundColor: '#557565' },
    seccionFormulario: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E3E9E4', marginBottom: 10 },
    notaSync: { color: '#718078', fontSize: 12, marginBottom: 16, textAlign: 'center' },
    botonGenerarDatos: {
        backgroundColor: '#E74C3C',
        borderRadius: 10,
        padding: 12,
        alignItems: 'center',
        flex: 1,
        marginRight: 8,
    },
    textoBotonGenerarDatos: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    filaBotonesDatos: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    botonLimpiarDatos: {
        backgroundColor: '#95A5A6',
        borderRadius: 10,
        padding: 12,
        alignItems: 'center',
        flex: 1,
    },
    textoBotonLimpiarDatos: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
});
