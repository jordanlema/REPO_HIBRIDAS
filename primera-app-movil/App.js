import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import * as Notifications from 'expo-notifications';

import LoginScreen from './src/screens/LoginScreen';
import InicioScreen from './src/screens/InicioScreen';
import PerfilScreen from './src/screens/PerfilScreen';
import SolicitudesScreen from './src/screens/SolicitudesScreen';
import SolicitudesAPIScreen from './src/screens/SolicitudesAPI';
import PublicacionesAPIScreen from './src/screens/PublicacionesAPI';
import NotificacionesPushScreen from './src/screens/NotificacionesPushScreen';
import RecursoProtegidoScreen from './src/screens/RecursoProtegidoScreen';
import ConfigScreen from './src/screens/ConfigScreen';
import { SolicitudesProvider } from './src/context/SolicitudesContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function AppContent() {
  const { token, cargandoSesion } = useAuth();
  const [pantallaActiva, setPantallaActiva] = useState('inicio');

  if (cargandoSesion) {
    return (
      <View style={styles.cargando}>
        <ActivityIndicator color="#244B3A" size="large" />
      </View>
    );
  }

  if (!token) {
    return <LoginScreen />;
  }

  const pantallas = {
    inicio: <InicioScreen cambiarPantalla={setPantallaActiva} />,
    solicitudes: <SolicitudesScreen cambiarPantalla={setPantallaActiva} />,
    solicitudesApi: <SolicitudesAPIScreen cambiarPantalla={setPantallaActiva} />,
    publicacionesApi: <PublicacionesAPIScreen cambiarPantalla={setPantallaActiva} />,
    recursoProtegido: <RecursoProtegidoScreen cambiarPantalla={setPantallaActiva} />,
    perfil: <PerfilScreen cambiarPantalla={setPantallaActiva} />,
    notificaciones: <NotificacionesPushScreen cambiarPantalla={setPantallaActiva} />,
    config: <ConfigScreen cambiarPantalla={setPantallaActiva} />,
  };

  return (
    <SolicitudesProvider>
    <View style={styles.container}>
      {pantallas[pantallaActiva] ?? pantallas.inicio}
    </View>
    </SolicitudesProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F5F2',
  },
  cargando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F5F2',
  },
});
