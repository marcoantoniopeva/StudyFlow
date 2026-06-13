import { Tabs } from 'expo-router';
import { Image, StyleSheet } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#000',
          borderTopWidth: 0,
          height: 65,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: '#FFF',
        tabBarInactiveTintColor: '#666',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => (
            <Image source={require('../../assets/images/home.png')} style={[styles.icon, { tintColor: color }]} />
          ),
        }}
      />
      <Tabs.Screen
        name="amigos"
        options={{
          title: 'Amigos',
          tabBarIcon: ({ color }) => (
            <Image source={require('../../assets/images/amigos.png')} style={[styles.icon, { tintColor: color }]} />
          ),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: '',
          tabBarIcon: () => (
            <Image source={require('../../assets/images/publicar.png')} style={{ width: 45, height: 45 }} />
          ),
        }}
      />
      <Tabs.Screen
        name="mensajes"
        options={{
          title: 'Mensajes',
          tabBarIcon: ({ color }) => (
            <Image source={require('../../assets/images/mensajes.png')} style={[styles.icon, { tintColor: color }]} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => (
            <Image source={require('../../assets/images/perfil.png')} style={[styles.icon, { tintColor: color }]} />
          ),
        }}
      />
      {/* NUEVO: Calendario como sexta pestaña */}
      <Tabs.Screen
        name="calendario"
        options={{
          title: 'Calendario',
          tabBarIcon: ({ color }) => (
            <Image source={require('../../assets/images/calendario-tareas.png')} style={[styles.icon, { tintColor: color }]} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  icon: { width: 24, height: 24 },
});