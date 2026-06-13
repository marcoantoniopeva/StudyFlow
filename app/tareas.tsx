// app/tareas.tsx
import { useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type Tarea = {
  id: string;
  titulo: string;
  subtitulo: string;
  fecha: string;
  completada: boolean;
};

const TAREAS_INICIALES: Tarea[] = [
  { id: '1', titulo: 'Base de Datos', subtitulo: 'Modelo ER', fecha: 'Mañana', completada: false },
  { id: '2', titulo: 'Programación', subtitulo: 'Algoritmos', fecha: '2 días', completada: false },
  { id: '3', titulo: 'Matemáticas', subtitulo: 'Ejercicios', fecha: '3 días', completada: false },
  { id: '4', titulo: 'Proyecto Integrador', subtitulo: 'Entrega final', fecha: '5 días', completada: false },
  { id: '5', titulo: 'Base de Datos', subtitulo: 'Revisar diagrama', fecha: 'Completada', completada: true },
  { id: '6', titulo: 'Programación', subtitulo: 'Practicar recursión', fecha: 'Completada', completada: true },
];

export default function TareasScreen() {
  const [tareas, setTareas] = useState<Tarea[]>(TAREAS_INICIALES);
  const [tab, setTab] = useState<'pendientes' | 'completadas' | 'todas'>('pendientes');

  const filtrarTareas = () => {
    if (tab === 'pendientes') return tareas.filter(t => !t.completada);
    if (tab === 'completadas') return tareas.filter(t => t.completada);
    return tareas;
  };

  const toggleCompletada = (id: string) => {
    setTareas(prev =>
      prev.map(t =>
        t.id === id ? { ...t, completada: !t.completada } : t
      )
    );
  };

  const agregarTarea = () => {
    // Simulación de agregar tarea - en una app real se abriría un modal
    Alert.alert('Agregar tarea', 'Aquí se abriría un formulario para nueva tarea', [{ text: 'OK' }]);
  };

  const renderTarea = ({ item }: { item: Tarea }) => (
    <TouchableOpacity
      style={styles.tareaCard}
      onPress={() => toggleCompletada(item.id)}
      activeOpacity={0.7}
    >
      <View style={styles.tareaInfo}>
        <Text style={[styles.tareaTitulo, item.completada && styles.completadaText]}>
          {item.titulo}
        </Text>
        <Text style={[styles.tareaSubtitulo, item.completada && styles.completadaText]}>
          {item.subtitulo}
        </Text>
      </View>
      <View style={styles.fechaContainer}>
        <Text style={[styles.fecha, item.completada && styles.completadaText]}>
          {item.fecha}
        </Text>
        {!item.completada && <View style={styles.badge} />}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mis tareas</Text>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, tab === 'pendientes' && styles.activeTab]}
          onPress={() => setTab('pendientes')}
        >
          <Text style={[styles.tabText, tab === 'pendientes' && styles.activeTabText]}>
            Pendientes
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'completadas' && styles.activeTab]}
          onPress={() => setTab('completadas')}
        >
          <Text style={[styles.tabText, tab === 'completadas' && styles.activeTabText]}>
            Completadas
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'todas' && styles.activeTab]}
          onPress={() => setTab('todas')}
        >
          <Text style={[styles.tabText, tab === 'todas' && styles.activeTabText]}>
            Todas
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtrarTareas()}
        renderItem={renderTarea}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity style={styles.floatingButton} onPress={agregarTarea}>
        <Text style={styles.floatingButtonText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  title: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  tab: {
    marginRight: 24,
    paddingBottom: 10,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#FE2C55',
  },
  tabText: {
    color: '#AAA',
    fontSize: 16,
    fontWeight: '500',
  },
  activeTabText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  lista: {
    paddingHorizontal: 20,
    paddingBottom: 80,
  },
  tareaCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tareaInfo: {
    flex: 1,
  },
  tareaTitulo: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  tareaSubtitulo: {
    color: '#AAA',
    fontSize: 14,
  },
  fechaContainer: {
    alignItems: 'flex-end',
  },
  fecha: {
    color: '#FE2C55',
    fontSize: 14,
    fontWeight: 'bold',
  },
  badge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#25F4EE',
    marginTop: 6,
  },
  completadaText: {
    color: '#666',
    textDecorationLine: 'line-through',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: '#FE2C55',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  floatingButtonText: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 40,
  },
});