import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const DAYS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];
const TAREAS = [
  { hora: '8:00 AM', titulo: 'Programación', subtitulo: 'Examen' },
  { hora: '11:30 AM', titulo: 'Base de Datos', subtitulo: 'Tarea - Modelo ER' },
  { hora: '2:00 PM', titulo: 'Matemáticas', subtitulo: 'Clase' },
  { hora: '5:00 PM', titulo: 'Proyecto Integrador', subtitulo: 'Entrega' },
];

export default function Calendar() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(15);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={styles.back}>←</Text></TouchableOpacity>
        <Text style={styles.title}>Calendario</Text>
        <View style={{ width: 30 }} />
      </View>
      <Text style={styles.month}>Mayo</Text>
      <View style={styles.weekDays}>
        {DAYS.map(day => <Text key={day} style={styles.dayName}>{day}</Text>)}
      </View>
      <View style={styles.daysGrid}>
        {[12,13,14,15,16,17,18].map(day => (
          <TouchableOpacity key={day} style={[styles.dayCell, selectedDate === day && styles.selectedDay]} onPress={() => setSelectedDate(day)}>
            <Text style={[styles.dayNumber, selectedDate === day && styles.selectedDayText]}>{day}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.todayTitle}>Jueves {selectedDate} de mayo</Text>
      <ScrollView style={styles.tareasList}>
        {TAREAS.map((t, i) => (
          <View key={i} style={styles.tareaCard}>
            <Text style={styles.tareaHora}>{t.hora}</Text>
            <View><Text style={styles.tareaTitulo}>{t.titulo}</Text><Text style={styles.tareaSubtitulo}>{t.subtitulo}</Text></View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 20 },
  back: { color: '#FE2C55', fontSize: 28 },
  title: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  month: { color: '#FFF', fontSize: 18, marginLeft: 20, marginBottom: 10 },
  weekDays: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 },
  dayName: { color: '#AAA', width: 40, textAlign: 'center' },
  daysGrid: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  dayCell: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 20 },
  selectedDay: { backgroundColor: '#FE2C55' },
  dayNumber: { color: '#FFF', fontSize: 16 },
  selectedDayText: { fontWeight: 'bold' },
  todayTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginLeft: 20, marginBottom: 15 },
  tareasList: { flex: 1, paddingHorizontal: 20 },
  tareaCard: { flexDirection: 'row', backgroundColor: '#1A1A1A', borderRadius: 12, padding: 16, marginBottom: 12 },
  tareaHora: { color: '#25F4EE', fontSize: 14, fontWeight: 'bold', width: 80 },
  tareaTitulo: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  tareaSubtitulo: { color: '#AAA', fontSize: 14 },
});