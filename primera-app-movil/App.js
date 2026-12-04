import { StyleSheet, View } from 'react-native';
import { useState } from 'react';
import * as Notifications from 'expo-notifications';

import LoginScreen from './src/screens/LoginScreen';
import InicioScreen from './src/screens/InicioScreen';
import PerfilScreen from './src/screens/PerfilScreen';
import SolicitudesScreen from './src/screens/SolicitudesScreen';
import SolicitudesAPIScreen from './src/screens/SolicitudesAPI';
import PublicacionesAPIScreen from './src/screens/PublicacionesAPI';
import NotificacionesPushScreen from './src/screens/NotificacionesPushScreen';
import { SolicitudesProvider } from './src/context/SolicitudesContext';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function App() {
  const [usuarioAutenticado, setUsuarioAutenticado] = useState(false);
  const [pantallaActiva, setPantallaActiva] = useState('inicio');

  if (!usuarioAutenticado) {
    return <LoginScreen onLogin={() => setUsuarioAutenticado(true)} />;
  }

  const pantallas = {
    inicio: <InicioScreen cambiarPantalla={setPantallaActiva} />,
    solicitudes: <SolicitudesScreen cambiarPantalla={setPantallaActiva} />,
    solicitudesApi: <SolicitudesAPIScreen cambiarPantalla={setPantallaActiva} />,
    publicacionesApi: <PublicacionesAPIScreen cambiarPantalla={setPantallaActiva} />,
    perfil: <PerfilScreen cambiarPantalla={setPantallaActiva} />,
    notificaciones: <NotificacionesPushScreen cambiarPantalla={setPantallaActiva} />,
  };

  return (
    <SolicitudesProvider>
    <View style={styles.container}>
      {pantallas[pantallaActiva]}
    </View>
    </SolicitudesProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7F4',
  },
});
