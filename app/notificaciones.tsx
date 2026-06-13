import { useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const NOTIFICACIONES = {
  todas: [
    { id: '1', texto: 'Tu tarea de Base de Datos vence mañana.', hora: '10:30 AM', tipo: 'sistema' },
    { id: '2', texto: 'Tu racha está por terminar ¡No la pierdas!', hora: '9:15 AM', tipo: 'sistema' },
    { id: '3', texto: 'Carlos comenzó a seguirte.', hora: '8:45 AM', tipo: 'interaccion' },
    { id: '4', texto: 'María reaccionó a tu publicación.', hora: '7:20 AM', tipo: 'interaccion' },
    { id: '5', texto: 'Examen de Programación en 2 días.', hora: 'Ayer', tipo: 'sistema' },
  ],
  interacciones: [
    { id: '3', texto: 'Carlos comenzó a seguirte.', hora: '8:45 AM' },
    { id: '4', texto: 'María reaccionó a tu publicación.', hora: '7:20 AM' },
  ],
  sistema: [
    { id: '1', texto: 'Tu tarea de Base de Datos vence mañana.', hora: '10:30 AM' },
    { id: '2', texto: 'Tu racha está por terminar ¡No la pierdas!', hora: '9:15 AM' },
    { id: '5', texto: 'Examen de Programación en 2 días.', hora: 'Ayer' },
  ],
};

export default function Notificaciones() {
  const [tab, setTab] = useState<'todas' | 'interacciones' | 'sistema'>('todas');
  const data = NOTIFICACIONES[tab];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notificaciones</Text>
      <View style={styles.tabBar}>
        <TouchableOpacity style={[styles.tab, tab === 'todas' && styles.activeTab]} onPress={() => setTab('todas')}><Text style={styles.tabText}>Todas</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === 'interacciones' && styles.activeTab]} onPress={() => setTab('interacciones')}><Text style={styles.tabText}>Interacciones</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === 'sistema' && styles.activeTab]} onPress={() => setTab('sistema')}><Text style={styles.tabText}>Sistema</Text></TouchableOpacity>
      </View>
      <FlatList data={data} renderItem={({ item }) => (
        <View style={styles.notificacion}>
          <Text style={styles.texto}>{item.texto}</Text>
          <Text style={styles.hora}>{item.hora}</Text>
        </View>
      )} keyExtractor={item => item.id} contentContainerStyle={{ paddingBottom: 20 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 60 },
  title: { color: '#FFF', fontSize: 24, fontWeight: 'bold', paddingHorizontal: 20, marginBottom: 20 },
  tabBar: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 20 },
  tab: { marginRight: 20, paddingBottom: 8 },
  activeTab: { borderBottomWidth: 2, borderBottomColor: '#FE2C55' },
  tabText: { color: '#AAA', fontSize: 16 },
  notificacion: { backgroundColor: '#1A1A1A', padding: 16, borderRadius: 12, marginHorizontal: 20, marginBottom: 12 },
  texto: { color: '#FFF', fontSize: 14 },
  hora: { color: '#666', fontSize: 12, marginTop: 6 },
});