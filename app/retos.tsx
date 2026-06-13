// app/retos.tsx
import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

type Reto = {
  id: string;
  titulo: string;
  descripcion: string;
  progreso: string;
  icono: string;
};

const RETOS_ACTIVOS: Reto[] = [
  {
    id: '1',
    titulo: 'Estudia 2 horas diarias',
    descripcion: '5 / 7 días',
    progreso: '5 / 7 días',
    icono: '🔥',
  },
  {
    id: '2',
    titulo: 'Entrega puntual',
    descripcion: 'Entrega todas tus tareas',
    progreso: '6 / 10 tareas',
    icono: '⏰',
  },
  {
    id: '3',
    titulo: 'Sin distracciones',
    descripcion: 'Estudia sin abrir redes',
    progreso: '3 / 5 días',
    icono: '👤',
  },
];

export default function RetosScreen() {
  const [retos] = useState<Reto[]>(RETOS_ACTIVOS);

  const renderReto = ({ item }: { item: Reto }) => (
    <View style={styles.retoCard}>
      <View style={styles.retoHeader}>
        <Text style={styles.retoIcono}>{item.icono}</Text>
        <View style={styles.retoInfo}>
          <Text style={styles.retoTitulo}>{item.titulo}</Text>
          <Text style={styles.retoDescripcion}>{item.descripcion}</Text>
        </View>
      </View>
      <View style={styles.progresoContainer}>
        <Text style={styles.progresoTexto}>{item.progreso}</Text>
        <View style={styles.progresoBarra}>
          <View
            style={[
              styles.progresoFill,
              { width: calcularPorcentaje(item.progreso) },
            ]}
          />
        </View>
      </View>
    </View>
  );

  const calcularPorcentaje = (progreso: string) => {
    // Ejemplo: "5 / 7 días" -> 5/7 ≈ 71%
    const match = progreso.match(/(\d+)\s*\/\s*(\d+)/);
    if (match) {
      const actual = parseInt(match[1], 10);
      const total = parseInt(match[2], 10);
      return `${(actual / total) * 100}%`;
    }
    return '0%';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Retos</Text>
      </View>
      <Text style={styles.subtitle}>Activos</Text>
      <FlatList
        data={retos}
        renderItem={renderReto}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
      />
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
  subtitle: {
    color: '#AAA',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 20,
    marginBottom: 16,
  },
  lista: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  retoCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  retoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  retoIcono: {
    fontSize: 32,
    marginRight: 12,
  },
  retoInfo: {
    flex: 1,
  },
  retoTitulo: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  retoDescripcion: {
    color: '#AAA',
    fontSize: 14,
  },
  progresoContainer: {
    marginTop: 8,
  },
  progresoTexto: {
    color: '#25F4EE',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  progresoBarra: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progresoFill: {
    height: '100%',
    backgroundColor: '#FE2C55',
    borderRadius: 4,
  },
});