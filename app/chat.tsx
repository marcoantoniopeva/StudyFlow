import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const MENSAJES_INICIALES = {
  individual: [
    { id: '1', texto: '¿Ya viste el archivo del proyecto?', hora: '10:30 AM', propio: false },
    { id: '2', texto: 'Sí, lo estoy revisando ahora mismo', hora: '10:31 AM', propio: true },
    { id: '3', texto: 'Te comparto mis apuntes de la clase', hora: '10:32 AM', propio: false },
  ],
  grupo: [
    { id: '1', texto: 'Subí la actividad 3, por favor revisen el archivo.', hora: '11:20 AM', propio: true, usuario: 'Juan Pérez' },
    { id: '2', texto: 'Gracias Juan, ya lo reviso', hora: '11:22 AM', propio: false, usuario: 'Ana González' },
  ],
};

export default function Chat() {
  const { id, nombre, tipo } = useLocalSearchParams();
  const router = useRouter();
  const [mensajes, setMensajes] = useState(MENSAJES_INICIALES[tipo as string] || []);
  const [texto, setTexto] = useState('');

  const enviar = () => {
    if (!texto.trim()) return;
    const nuevo = { id: Date.now().toString(), texto, hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), propio: true };
    setMensajes(prev => [...prev, nuevo]);
    setTexto('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={styles.back}>←</Text></TouchableOpacity>
        <Text style={styles.nombre}>{nombre}</Text>
        <View style={{ width: 30 }} />
      </View>
      <FlatList data={mensajes} keyExtractor={item => item.id} style={styles.chatList} contentContainerStyle={{ padding: 16 }} renderItem={({ item }) => (
        <View style={[styles.burbuja, item.propio ? styles.propia : styles.ajena]}>
          {!item.propio && tipo === 'grupo' && <Text style={styles.usuarioMsg}>{item.usuario}</Text>}
          <Text style={styles.textoMsg}>{item.texto}</Text>
          <Text style={styles.horaMsg}>{item.hora}</Text>
        </View>
      )} />
      <View style={styles.inputArea}>
        <TextInput style={styles.input} placeholder="Escribe un mensaje..." placeholderTextColor="#888" value={texto} onChangeText={setTexto} />
        <TouchableOpacity onPress={enviar}><Text style={styles.enviar}>Enviar</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10, backgroundColor: '#111' },
  back: { color: '#FE2C55', fontSize: 28 },
  nombre: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  chatList: { flex: 1 },
  burbuja: { maxWidth: '80%', padding: 12, borderRadius: 20, marginBottom: 12 },
  propia: { alignSelf: 'flex-end', backgroundColor: '#FE2C55' },
  ajena: { alignSelf: 'flex-start', backgroundColor: '#1A1A1A' },
  usuarioMsg: { color: '#25F4EE', fontSize: 12, marginBottom: 4 },
  textoMsg: { color: '#FFF', fontSize: 14 },
  horaMsg: { color: '#AAA', fontSize: 10, marginTop: 4, alignSelf: 'flex-end' },
  inputArea: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#1A1A1A' },
  input: { flex: 1, backgroundColor: '#2E2E2E', color: '#FFF', padding: 12, borderRadius: 25 },
  enviar: { color: '#25F4EE', fontWeight: 'bold', marginLeft: 12 },
});