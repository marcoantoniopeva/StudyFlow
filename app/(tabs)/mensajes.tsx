import { useRouter } from 'expo-router';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const CONVERSACIONES = [
  { id: '1', nombre: 'Ana González', tipo: 'individual', ultimoMsg: 'Te envió un mensaje', hora: '10:30 AM', avatar: 'AG' },
  { id: '2', nombre: 'Carlos Ramírez', tipo: 'individual', ultimoMsg: '¿Listo para el examen?', hora: 'Ayer', avatar: 'CR' },
  { id: '3', nombre: 'Programación Avanzada', tipo: 'grupo', ultimoMsg: 'María: Ya subí los apuntes', hora: 'Ayer', avatar: 'PA' },
  { id: '4', nombre: 'Luis Mendoza', tipo: 'individual', ultimoMsg: 'Gracias por tu ayuda', hora: '2d', avatar: 'LM' },
];

export default function Mensajes() {
  const router = useRouter();
  const openChat = (item: any) => router.push({ pathname: '../chat', params: { id: item.id, nombre: item.nombre, tipo: item.tipo } });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mensajes</Text>
        <TouchableOpacity onPress={() => router.push('../notificaciones')}>
          <Image source={require('../../assets/images/campana.png')} style={{ width: 26, height: 26, tintColor: '#FFF' }} />
        </TouchableOpacity>
      </View>
      <FlatList data={CONVERSACIONES} renderItem={({ item }) => (
        <TouchableOpacity style={styles.conversacion} onPress={() => openChat(item)}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{item.avatar}</Text></View>
          <View style={styles.info}><Text style={styles.nombre}>{item.nombre}</Text><Text style={styles.ultimoMsg}>{item.ultimoMsg}</Text></View>
          <Text style={styles.hora}>{item.hora}</Text>
        </TouchableOpacity>
      )} keyExtractor={item => item.id} contentContainerStyle={{ paddingBottom: 20 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 20 },
  title: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  conversacion: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', borderRadius: 12, padding: 12, marginHorizontal: 20, marginBottom: 12 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#25F4EE', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { color: '#000', fontSize: 20, fontWeight: 'bold' },
  info: { flex: 1 },
  nombre: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  ultimoMsg: { color: '#AAA', fontSize: 14 },
  hora: { color: '#666', fontSize: 12 },
});