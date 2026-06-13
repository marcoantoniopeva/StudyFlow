import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import CommentModal from '../components/CommentModal';
import SidebarActions from '../components/SidebarActions';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabaseClient';

const { height } = Dimensions.get('window');

type Publicacion = {
  id: string;
  usuario_id: string;
  nombre_usuario: string;
  nombres: string;
  foto_url: string | null;
  url_medio: string;
  tipo_medio: 'foto' | 'video';
  descripcion: string;
  etiquetas: string;
  creado_en: string;
  megusta: number;
  comentarios: number;
  guardados: number;
  compartidos: number;
  me_gusta: boolean;
  guardado: boolean;
};

export default function SiguiendoScreen() {
  const { userId } = useAuth();
  const [posts, setPosts] = useState<Publicacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const cargarPublicaciones = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase.rpc('obtener_feed_siguiendo', {
      p_usuario_id: userId,
    });
    if (error) {
      console.error('Error cargando feed siguiendo:', error);
    } else {
      setPosts(data || []);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    cargarPublicaciones();
  }, [userId]);

  const onRefresh = () => {
    setRefreshing(true);
    cargarPublicaciones();
  };

  const updatePostStats = (postId: string, field: 'megusta' | 'comentarios' | 'guardados', delta: number) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, [field]: p[field] + delta } : p));
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FE2C55" />
      </View>
    );
  }

  if (posts.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Aún no sigues a nadie</Text>
        <Text style={styles.emptySubtext}>Sigue a otros usuarios para ver sus publicaciones aquí</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        renderItem={({ item }) => (
          <PostItem 
            post={item} 
            userId={userId!} 
            updatePostStats={updatePostStats}
          />
        )}
        keyExtractor={item => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FE2C55" />
        }
      />
    </View>
  );
}

// Componente de cada publicación (igual que en ParaTi)
const PostItem = ({ post, userId, updatePostStats }: { post: Publicacion; userId: string; updatePostStats: any }) => {
  const [isLiked, setIsLiked] = useState(post.me_gusta);
  const [isSaved, setIsSaved] = useState(post.guardado);
  const [modalVisible, setModalVisible] = useState(false);
  const [stats, setStats] = useState({
    likes: post.megusta,
    comments: post.comentarios,
    saves: post.guardados,
  });

  const toggleLike = async () => {
    const newLiked = !isLiked;
    setIsLiked(newLiked);
    const delta = newLiked ? 1 : -1;
    setStats(prev => ({ ...prev, likes: prev.likes + delta }));
    updatePostStats(post.id, 'megusta', delta);

    if (newLiked) {
      await supabase.from('megusta').insert({ publicacion_id: post.id, usuario_id: userId });
    } else {
      await supabase.from('megusta').delete().match({ publicacion_id: post.id, usuario_id: userId });
    }
  };

  const toggleSave = async () => {
    const newSaved = !isSaved;
    setIsSaved(newSaved);
    const delta = newSaved ? 1 : -1;
    setStats(prev => ({ ...prev, saves: prev.saves + delta }));
    updatePostStats(post.id, 'guardados', delta);

    if (newSaved) {
      await supabase.from('publicaciones_guardadas').insert({ publicacion_id: post.id, usuario_id: userId });
    } else {
      await supabase.from('publicaciones_guardadas').delete().match({ publicacion_id: post.id, usuario_id: userId });
    }
  };

  const onCommentUpdate = (delta: number) => {
    setStats(prev => ({ ...prev, comments: prev.comments + delta }));
    updatePostStats(post.id, 'comentarios', delta);
  };

  return (
    <View style={styles.postContainer}>
      <View style={styles.postHeader}>
        <Text style={styles.userName}>{post.nombres || post.nombre_usuario}</Text>
      </View>
      <View style={styles.mediaPlaceholder}>
        {post.url_medio ? (
          <Text style={styles.mediaText}>[ {post.tipo_medio.toUpperCase()} ]</Text>
        ) : null}
        <Text style={styles.caption}>{post.descripcion}</Text>
        <Text style={styles.hashtags}>{post.etiquetas}</Text>
      </View>
      <SidebarActions
        stats={stats}
        isLiked={isLiked}
        isSaved={isSaved}
        toggleLike={toggleLike}
        toggleSave={toggleSave}
        onOpenComments={() => setModalVisible(true)}
      />
      <CommentModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        postId={post.id}
        userId={userId}
        onCommentUpdate={onCommentUpdate}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000', paddingHorizontal: 20 },
  emptyText: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  emptySubtext: { color: '#AAA', fontSize: 14, textAlign: 'center' },
  postContainer: { height: height - 65, width: '100%', justifyContent: 'center', alignItems: 'center', paddingBottom: 20 },
  postHeader: { position: 'absolute', top: 20, left: 20, zIndex: 10 },
  userName: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  mediaPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%' },
  mediaText: { color: '#AAA', fontSize: 12, marginBottom: 10 },
  caption: { color: '#FFF', fontSize: 18, textAlign: 'center', paddingHorizontal: 20 },
  hashtags: { color: '#25F4EE', fontSize: 14, marginTop: 10 },
});