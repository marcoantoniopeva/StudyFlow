import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomAlert from '../../components/CustomAlert';
import { supabase } from '../../supabaseClient';

type Insignia = {
  id: string;
  nombre: string;
  descripcion: string;
  icono_url: string | null;
};

const getInsigniaIcon = (nombre: string): { icon: string; bgColor: string } => {
  const lower = nombre.toLowerCase();
  if (lower.includes('programación') || lower.includes('código')) return { icon: '💻', bgColor: '#4CAF50' };
  if (lower.includes('racha')) return { icon: '🔥', bgColor: '#FF9800' };
  if (lower.includes('ayudó') || lower.includes('colaborador')) return { icon: '🤝', bgColor: '#2196F3' };
  if (lower.includes('matemáticas')) return { icon: '📐', bgColor: '#9C27B0' };
  if (lower.includes('estudiante')) return { icon: '📚', bgColor: '#3F51B5' };
  if (lower.includes('experto')) return { icon: '🏅', bgColor: '#FFC107' };
  if (lower.includes('maestro')) return { icon: '🎓', bgColor: '#607D8B' };
  if (lower.includes('dedicado')) return { icon: '⭐', bgColor: '#E91E63' };
  return { icon: '🏆', bgColor: '#9E9E9E' };
};

export default function Perfil() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [perfil, setPerfil] = useState<any>(null);
  const [siguiendo, setSiguiendo] = useState(0);
  const [seguidores, setSeguidores] = useState(0);
  const [publicaciones, setPublicaciones] = useState(0);
  const [insignias, setInsignias] = useState<Insignia[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ title: '', message: '', onOk: () => {} });

  const showAlert = (title: string, message: string, onOk?: () => void) => {
    setAlertConfig({ title, message, onOk: onOk || (() => {}) });
    setAlertVisible(true);
  };

  const handleAlertClose = () => {
    setAlertVisible(false);
    if (alertConfig.onOk) alertConfig.onOk();
  };

  const cargarDatos = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) {
        setError('No hay usuario autenticado. Inicia sesión nuevamente.');
        setLoading(false);
        return;
      }

      const userId = user.id;

      const { data: perfilData, error: perfilError } = await supabase
        .from('perfiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();
      if (perfilError) throw perfilError;
      if (!perfilData) {
        setError('Perfil no encontrado. Por favor, cierra sesión y vuelve a iniciar.');
        setLoading(false);
        return;
      }
      setPerfil(perfilData);

      const { count: siguiendoCount } = await supabase
        .from('amigos')
        .select('*', { count: 'exact', head: true })
        .eq('usuario_id', userId)
        .eq('estado', 'aceptado');
      setSiguiendo(siguiendoCount || 0);

      const { count: seguidoresCount } = await supabase
        .from('amigos')
        .select('*', { count: 'exact', head: true })
        .eq('amigo_id', userId)
        .eq('estado', 'aceptado');
      setSeguidores(seguidoresCount || 0);

      const { count: pubCount } = await supabase
        .from('publicaciones')
        .select('*', { count: 'exact', head: true })
        .eq('usuario_id', userId);
      setPublicaciones(pubCount || 0);

      const { data: insigniasData, error: insigniasError } = await supabase
        .from('insignias_usuario')
        .select(`
          insignia_id,
          insignias ( id, nombre, descripcion, icono_url )
        `)
        .eq('usuario_id', userId)
        .order('obtenido_en', { ascending: false })
        .limit(3);
      if (!insigniasError && insigniasData) {
        const mapped = insigniasData.map(item => item.insignias as Insignia);
        setInsignias(mapped);
      }
    } catch (err) {
      console.error(err);
      setError('Error al cargar los datos. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  // Recargar datos cada vez que la pantalla obtiene el foco (al volver de editar perfil)
  useFocusEffect(
    useCallback(() => {
      cargarDatos();
    }, [])
  );

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/login');
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FE2C55" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={cargarDatos}>
          <Text style={styles.retryText}>Reintentar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutButtonError} onPress={handleLogout}>
          <Text style={styles.logoutTextError}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const xp = perfil?.xp || 0;
  const nivel = Math.floor(xp / 100) + 1;
  const xpActual = xp % 100;
  const xpNecesario = 100;
  const porcentaje = (xpActual / xpNecesario) * 100;

  const nombreCompleto = `${perfil?.nombres || ''} ${perfil?.apellido_paterno || ''} ${perfil?.apellido_materno || ''}`.trim();
  const iniciales = (perfil?.nombres?.charAt(0) || '') + (perfil?.apellido_paterno?.charAt(0) || '');

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.headerContainer}>
        <View style={styles.avatarContainer}>
          {perfil?.foto_url ? (
            <Image source={{ uri: perfil.foto_url }} style={styles.avatar} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{iniciales || '?'}</Text>
            </View>
          )}
          <TouchableOpacity onPress={() => router.push('/editar-perfil')} style={styles.editButton}>
            <Text style={styles.editText}>Editar perfil</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Cerrar sesión</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.name}>{nombreCompleto || 'Sin nombre'}</Text>
        <Text style={styles.username}>@{perfil?.nombre_usuario || 'usuario'}</Text>
        <Text style={styles.bio}>{perfil?.biografia || 'Sin biografía'}</Text>
      </View>

      {/* Estadísticas con iconos estilo TikTok */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Ionicons name="person-add-outline" size={24} color="#FFF" />
          <Text style={styles.statNumber}>{siguiendo}</Text>
          <Text style={styles.statLabel}>Siguiendo</Text>
        </View>
        <View style={styles.stat}>
          <Ionicons name="people-outline" size={24} color="#FFF" />
          <Text style={styles.statNumber}>{seguidores}</Text>
          <Text style={styles.statLabel}>Seguidores</Text>
        </View>
        <View style={styles.stat}>
          <Ionicons name="film-outline" size={24} color="#FFF" />
          <Text style={styles.statNumber}>{publicaciones}</Text>
          <Text style={styles.statLabel}>Publicaciones</Text>
        </View>
      </View>

      {/* Tarjeta de nivel y XP */}
      <View style={styles.xpCard}>
        <View style={styles.xpHeader}>
          <Text style={styles.xpTitle}>Nivel {nivel}</Text>
          <FontAwesome5 name="crown" size={20} color="#FFD700" />
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${porcentaje}%` }]} />
        </View>
        <Text style={styles.xpText}>{xpActual} / {xpNecesario} XP</Text>
      </View>

      {/* Métricas con iconos (XP total, Racha, Insignias) */}
      <View style={styles.metricsRow}>
        <View style={styles.metric}>
          <MaterialCommunityIcons name="star-circle" size={28} color="#FFD700" />
          <Text style={styles.metricValue}>{xp}</Text>
          <Text style={styles.metricLabel}>XP total</Text>
        </View>
        <View style={styles.metric}>
          <MaterialCommunityIcons name="fire" size={28} color="#FF9800" />
          <Text style={styles.metricValue}>{perfil?.streak || 0}</Text>
          <Text style={styles.metricLabel}>Racha (días)</Text>
        </View>
        <View style={styles.metric}>
          <MaterialCommunityIcons name="medal" size={28} color="#4CAF50" />
          <Text style={styles.metricValue}>{insignias.length}</Text>
          <Text style={styles.metricLabel}>Insignias</Text>
        </View>
      </View>

      {/* Insignias recientes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Insignias recientes</Text>
        <View style={styles.badgesContainer}>
          {insignias.map((ins) => {
            const { icon, bgColor } = getInsigniaIcon(ins.nombre);
            return (
              <View key={ins.id} style={[styles.badge, { backgroundColor: bgColor }]}>
                <Text style={styles.badgeIcon}>{icon}</Text>
                <Text style={styles.badgeText}>{ins.nombre}</Text>
              </View>
            );
          })}
          {insignias.length === 0 && <Text style={styles.emptyBadges}>Aún no tienes insignias</Text>}
        </View>
      </View>

      {/* Botones de navegación */}
      <View style={styles.buttons}>
        <TouchableOpacity style={styles.button} onPress={() => router.push('/tareas')}>
          <Text style={styles.buttonText}>Mis Tareas</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => router.push('/retos')}>
          <Text style={styles.buttonText}>Retos Activos</Text>
        </TouchableOpacity>
      </View>

      <CustomAlert visible={alertVisible} title={alertConfig.title} message={alertConfig.message} onClose={handleAlertClose} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000', paddingHorizontal: 20 },
  errorText: { color: '#FFF', fontSize: 16, textAlign: 'center', marginBottom: 20 },
  retryButton: { backgroundColor: '#FE2C55', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 30, marginBottom: 10 },
  retryText: { color: '#FFF', fontWeight: 'bold' },
  logoutButtonError: { backgroundColor: '#333', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 30 },
  logoutTextError: { color: '#AAA', fontWeight: 'bold' },
  headerContainer: { alignItems: 'center', marginTop: 60, marginBottom: 20 },
  avatarContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingHorizontal: 20, marginBottom: 12 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#FE2C55', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: 'bold' },
  editButton: { backgroundColor: '#1A1A1A', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20 },
  editText: { color: '#25F4EE', fontSize: 14, fontWeight: 'bold' },
  logoutButton: { backgroundColor: '#1A1A1A', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20 },
  logoutText: { color: '#FE2C55', fontSize: 14, fontWeight: 'bold' },
  name: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginTop: 8 },
  username: { color: '#AAA', fontSize: 14, marginTop: 4 },
  bio: { color: '#CCC', fontSize: 14, marginTop: 6, textAlign: 'center', paddingHorizontal: 20 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 16, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#222', marginBottom: 20 },
  stat: { alignItems: 'center' },
  statNumber: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginTop: 4 },
  statLabel: { color: '#AAA', fontSize: 12, marginTop: 4 },
  xpCard: { backgroundColor: '#1A1A1A', marginHorizontal: 20, padding: 16, borderRadius: 16, marginBottom: 20 },
  xpHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  xpTitle: { color: '#25F4EE', fontSize: 16, fontWeight: 'bold' },
  progressBar: { height: 8, backgroundColor: '#333', borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: '#FE2C55', borderRadius: 4 },
  xpText: { color: '#AAA', fontSize: 12 },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  metric: { alignItems: 'center' },
  metricValue: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginTop: 4 },
  metricLabel: { color: '#AAA', fontSize: 12, marginTop: 4 },
  section: { marginHorizontal: 20, marginBottom: 20 },
  sectionTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  badgesContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  badge: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 30, gap: 6 },
  badgeIcon: { fontSize: 14, color: '#FFF' },
  badgeText: { color: '#FFF', fontSize: 12, fontWeight: '500' },
  emptyBadges: { color: '#AAA', fontSize: 14 },
  buttons: { marginHorizontal: 20, gap: 12 },
  button: { backgroundColor: '#FE2C55', paddingVertical: 14, borderRadius: 30, alignItems: 'center' },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});