import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../supabaseClient';

type Perfil = {
  id: string;
  nombre_usuario: string;
  nombres: string;
  apellido_paterno: string;
  apellido_materno: string;
  foto_url: string | null;
};

type AmigoConInfo = {
  id: string;
  nombre_usuario: string;
  nombres: string;
};

type Sugerencia = {
  id: string;
  nombre_usuario: string;
  nombres: string;
};

export default function AmigosScreen() {
  const { userId } = useAuth();
  const [siguiendo, setSiguiendo] = useState<AmigoConInfo[]>([]);
  const [sugerencias, setSugerencias] = useState<Sugerencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const cargarDatos = useCallback(async () => {
    if (!userId) return;

    // 1. Obtener lista de amigos (usuarios que sigo)
    const { data: amigosData, error: amigosError } = await supabase
      .from('amigos')
      .select(`
        amigo_id,
        perfiles_amigo:amigo_id (
          id,
          nombre_usuario,
          nombres,
          apellido_paterno,
          apellido_materno
        )
      `)
      .eq('usuario_id', userId)
      .eq('estado', 'aceptado');

    if (amigosError) {
      console.error('Error cargando amigos:', amigosError);
    } else {
      const amigos = (amigosData || []).map((item: any) => ({
        id: item.perfiles_amigo.id,
        nombre_usuario: item.perfiles_amigo.nombre_usuario,
        nombres: item.perfiles_amigo.nombres,
      }));
      setSiguiendo(amigos);
    }

    // 2. Obtener sugerencias (usuarios que NO sigo y no soy yo)
    // Primero obtener IDs de amigos
    const idsAmigos = (amigosData || []).map((item: any) => item.amigo_id);
    // Incluir también mi propio ID para excluirme
    const idsExcluir = [userId, ...idsAmigos];

    const { data: sugerenciasData, error: sugerenciasError } = await supabase
      .from('perfiles')
      .select('id, nombre_usuario, nombres, apellido_paterno, apellido_materno')
      .not('id', 'in', `(${idsExcluir.join(',')})`)
      .limit(20);

    if (sugerenciasError) {
      console.error('Error cargando sugerencias:', sugerenciasError);
    } else {
      setSugerencias(
        (sugerenciasData || []).map((p: any) => ({
          id: p.id,
          nombre_usuario: p.nombre_usuario,
          nombres: p.nombres,
        }))
      );
    }

    setLoading(false);
    setRefreshing(false);
  }, [userId]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const onRefresh = () => {
    setRefreshing(true);
    cargarDatos();
  };

  const seguirUsuario = async (usuarioId: string) => {
    if (!userId) return;
    const { error } = await supabase.from('amigos').insert({
      usuario_id: userId,
      amigo_id: usuarioId,
      estado: 'aceptado',
    });
    if (error) {
      console.error('Error al seguir:', error);
      alert('No se pudo seguir al usuario');
    } else {
      // Recargar listas
      cargarDatos();
    }
  };

  const dejarDeSeguir = async (usuarioId: string) => {
    if (!userId) return;
    const { error } = await supabase
      .from('amigos')
      .delete()
      .eq('usuario_id', userId)
      .eq('amigo_id', usuarioId);
    if (error) {
      console.error('Error al dejar de seguir:', error);
      alert('No se pudo dejar de seguir');
    } else {
      cargarDatos();
    }
  };

  const renderAmigo = ({ item }: { item: AmigoConInfo }) => (
    <View style={styles.usuarioCard}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{item.nombres?.charAt(0) || item.nombre_usuario?.charAt(0) || '?'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.nombre}>{item.nombres || item.nombre_usuario}</Text>
        <Text style={styles.username}>@{item.nombre_usuario}</Text>
      </View>
      <TouchableOpacity style={styles.followingBtn} onPress={() => dejarDeSeguir(item.id)}>
        <Text style={styles.followingText}>Siguiendo</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSugerencia = ({ item }: { item: Sugerencia }) => (
    <View style={styles.usuarioCard}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{item.nombres?.charAt(0) || item.nombre_usuario?.charAt(0) || '?'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.nombre}>{item.nombres || item.nombre_usuario}</Text>
        <Text style={styles.username}>@{item.nombre_usuario}</Text>
      </View>
      <TouchableOpacity style={styles.followBtn} onPress={() => seguirUsuario(item.id)}>
        <Text style={styles.followText}>Seguir</Text>
      </TouchableOpacity>
    </View>
  );

  const sections = [
    { title: 'Siguiendo', data: siguiendo, render: renderAmigo },
    { title: 'Sugerencias', data: sugerencias, render: renderSugerencia },
  ].filter(section => section.data.length > 0);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FE2C55" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Amigos</Text>
      <SectionList
        sections={sections}
        keyExtractor={(item, index) => item.id + index}
        renderItem={({ section, item }) => section.render({ item })}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.sectionHeader}>{title}</Text>
        )}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FE2C55" />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hay sugerencias</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 60 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  list: { paddingHorizontal: 20, paddingBottom: 20 },
  sectionHeader: {
    color: '#25F4EE',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
  },
  usuarioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FE2C55',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  info: { flex: 1 },
  nombre: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  username: { color: '#AAA', fontSize: 12 },
  followBtn: {
    backgroundColor: '#FE2C55',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  followingBtn: {
    backgroundColor: '#333',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  followText: { color: '#FFF', fontWeight: 'bold' },
  followingText: { color: '#AAA', fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', marginTop: 40 },
  emptyText: { color: '#AAA', fontSize: 16 },
});