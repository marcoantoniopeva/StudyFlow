import { Video } from 'expo-av';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CommentModal from '../../components/CommentModal';
import CustomAlert from '../../components/CustomAlert';
import SidebarActions from '../../components/SidebarActions';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../supabaseClient';

const { height, width } = Dimensions.get('window');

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

export default function Feed() {
  const { userId } = useAuth();
  const [posts, setPosts] = useState<Publicacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'parati' | 'siguiendo'>('parati');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const LIMIT = 5;
  const [currentVisibleIndex, setCurrentVisibleIndex] = useState(0);
  const [flatListHeight, setFlatListHeight] = useState(height - 65); // valor inicial
  const viewabilityConfig = { viewAreaCoveragePercentThreshold: 80 };

  const cargarPublicaciones = async (reset = false, newTab?: string) => {
    if (!userId) return;
    const currentPage = reset ? 0 : page;
    const currentTab = newTab !== undefined ? newTab : tab;
    const offset = reset ? 0 : currentPage * LIMIT;

    const rpcName = currentTab === 'parati' ? 'obtener_feed' : 'obtener_feed_siguiendo';
    const { data, error } = await supabase.rpc(rpcName, {
      p_usuario_id: userId,
      p_limit: LIMIT,
      p_offset: offset,
    });

    if (error) {
      console.error('Error cargando feed:', error);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (reset) {
      setPosts(data || []);
      setPage(1);
      setHasMore((data?.length || 0) === LIMIT);
    } else {
      if (data && data.length > 0) {
        setPosts(prev => [...prev, ...data]);
        setHasMore(data.length === LIMIT);
        setPage(prev => prev + 1);
      } else {
        setHasMore(false);
      }
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    setLoading(true);
    setPage(0);
    setHasMore(true);
    cargarPublicaciones(true);
  }, [tab, userId]);

  const onRefresh = () => {
    setRefreshing(true);
    cargarPublicaciones(true);
  };

  const loadMore = () => {
    if (!loading && hasMore && !refreshing) {
      cargarPublicaciones(false);
    }
  };

  const updatePostStats = (postId: string, field: 'megusta' | 'comentarios' | 'guardados' | 'compartidos', delta: number) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, [field]: p[field] + delta } : p));
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentVisibleIndex(viewableItems[0].index);
    }
  }).current;

  if (loading && posts.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FE2C55" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logoText}>StudyFlow</Text>
        <View style={{ width: 28 }} />
      </View>
      <View style={styles.tabBar}>
        <TouchableOpacity style={[styles.tab, tab === 'parati' && styles.activeTab]} onPress={() => { setTab('parati'); setPage(0); }}>
          <Text style={[styles.tabText, tab === 'parati' && styles.activeTabText]}>Para ti</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === 'siguiendo' && styles.activeTab]} onPress={() => { setTab('siguiendo'); setPage(0); }}>
          <Text style={[styles.tabText, tab === 'siguiendo' && styles.activeTabText]}>Siguiendo</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts}
        renderItem={({ item, index }) => (
          <PostItem
            post={item}
            userId={userId!}
            updatePostStats={updatePostStats}
            isVisible={index === currentVisibleIndex}
            itemHeight={flatListHeight}
          />
        )}
        keyExtractor={(item, index) => item.id + index}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FE2C55" />}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
        onLayout={(event) => {
          const { height: h } = event.nativeEvent.layout;
          setFlatListHeight(h);
        }}
      />
    </View>
  );
}

const PostItem = ({ post, userId, updatePostStats, isVisible, itemHeight }: { post: Publicacion; userId: string; updatePostStats: any; isVisible: boolean; itemHeight: number }) => {
  const [isLiked, setIsLiked] = useState(post.me_gusta);
  const [isSaved, setIsSaved] = useState(post.guardado);
  const [modalVisible, setModalVisible] = useState(false);
  const [stats, setStats] = useState({
    likes: post.megusta,
    comments: post.comentarios,
    saves: post.guardados,
    shares: post.compartidos,
  });
  const [isFollowing, setIsFollowing] = useState<boolean | null>(null);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ title: '', message: '', onOk: () => {} });
  const videoRef = useRef<Video>(null);

  const showAlert = (title: string, message: string, onOk?: () => void) => {
    setAlertConfig({ title, message, onOk: onOk || (() => {}) });
    setAlertVisible(true);
  };

  const handleAlertClose = () => {
    setAlertVisible(false);
    if (alertConfig.onOk) alertConfig.onOk();
  };

  useEffect(() => {
    const checkFollow = async () => {
      const { data, error } = await supabase
        .from('amigos')
        .select('id')
        .eq('usuario_id', userId)
        .eq('amigo_id', post.usuario_id)
        .eq('estado', 'aceptado')
        .maybeSingle();
      if (!error) setIsFollowing(!!data);
    };
    checkFollow();
  }, [post.usuario_id, userId]);

  useEffect(() => {
    if (post.tipo_medio === 'video' && videoRef.current) {
      if (isVisible) {
        videoRef.current.playAsync();
      } else {
        videoRef.current.pauseAsync();
      }
    }
  }, [isVisible, post.tipo_medio]);

  const toggleFollow = async () => {
    const wasFollowing = isFollowing;
    setIsFollowing(!wasFollowing);
    try {
      if (wasFollowing) {
        await supabase.from('amigos').delete().eq('usuario_id', userId).eq('amigo_id', post.usuario_id);
      } else {
        await supabase.from('amigos').insert({ usuario_id: userId, amigo_id: post.usuario_id, estado: 'aceptado' });
      }
    } catch (error: any) {
      setIsFollowing(wasFollowing);
      showAlert('Error', `No se pudo ${wasFollowing ? 'dejar de seguir' : 'seguir'}: ${error.message}`);
    }
  };

  const toggleLike = async () => {
    const newLiked = !isLiked;
    setIsLiked(newLiked);
    const delta = newLiked ? 1 : -1;
    setStats(prev => ({ ...prev, likes: prev.likes + delta }));
    updatePostStats(post.id, 'megusta', delta);
    try {
      if (newLiked) {
        await supabase.from('megusta').insert({ publicacion_id: post.id, usuario_id: userId });
      } else {
        await supabase.from('megusta').delete().match({ publicacion_id: post.id, usuario_id: userId });
      }
    } catch (error: any) {
      setIsLiked(!newLiked);
      setStats(prev => ({ ...prev, likes: prev.likes - delta }));
      updatePostStats(post.id, 'megusta', -delta);
      showAlert('Error', `No se pudo ${newLiked ? 'dar like' : 'quitar like'}: ${error.message}`);
    }
  };

  const toggleSave = async () => {
    const newSaved = !isSaved;
    setIsSaved(newSaved);
    const delta = newSaved ? 1 : -1;
    setStats(prev => ({ ...prev, saves: prev.saves + delta }));
    updatePostStats(post.id, 'guardados', delta);
    try {
      if (newSaved) {
        await supabase.from('publicaciones_guardadas').insert({ publicacion_id: post.id, usuario_id: userId });
      } else {
        await supabase.from('publicaciones_guardadas').delete().match({ publicacion_id: post.id, usuario_id: userId });
      }
    } catch (error: any) {
      setIsSaved(!newSaved);
      setStats(prev => ({ ...prev, saves: prev.saves - delta }));
      updatePostStats(post.id, 'guardados', -delta);
      showAlert('Error', `No se pudo ${newSaved ? 'guardar' : 'quitar de guardados'}: ${error.message}`);
    }
  };

  const onCommentUpdate = (delta: number) => {
    setStats(prev => ({ ...prev, comments: prev.comments + delta }));
    updatePostStats(post.id, 'comentarios', delta);
  };

  const handleShare = async () => {
    const url = `studyflow://post?id=${post.id}`;
    try {
      await Share.share({
        message: `Mira esta publicación de ${post.nombres || post.nombre_usuario} en StudyFlow: ${post.descripcion}\n${url}`,
        url: url,
      });
      await supabase.from('compartidos').insert({ publicacion_id: post.id, usuario_id: userId });
      setStats(prev => ({ ...prev, shares: prev.shares + 1 }));
      updatePostStats(post.id, 'compartidos', 1);
    } catch (error: any) {
      showAlert('Error', `No se pudo compartir: ${error.message}`);
    }
  };

  return (
    <>
      <View style={[styles.postContainer, { height: itemHeight }]}>
        <View style={styles.postHeader}>
          <Text style={styles.userName}>{post.nombres || post.nombre_usuario}</Text>
          {post.usuario_id !== userId && (
            <TouchableOpacity style={styles.followButton} onPress={toggleFollow}>
              <Text style={styles.followText}>{isFollowing ? 'Siguiendo' : 'Seguir'}</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.mediaWrapper}>
          <View style={styles.mediaContainer}>
            {post.tipo_medio === 'foto' ? (
              <Image source={{ uri: post.url_medio }} style={styles.media} resizeMode="contain" />
            ) : (
              <Video
                ref={videoRef}
                source={{ uri: post.url_medio }}
                rate={1.0}
                volume={1.0}
                isMuted={false}
                resizeMode="contain"
                shouldPlay={false}
                isLooping
                style={styles.media}
                useNativeControls
                onLoad={() => {
                  if (isVisible) videoRef.current?.playAsync();
                }}
              />
            )}
          </View>
          <View style={styles.captionContainer}>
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
            onShare={handleShare}
          />
        </View>
      </View>

      <CommentModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        postId={post.id}
        userId={userId}
        onCommentUpdate={onCommentUpdate}
      />

      <CustomAlert visible={alertVisible} title={alertConfig.title} message={alertConfig.message} onClose={handleAlertClose} />
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
  header: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 10 },
  logoText: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  tabBar: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 10 },
  tab: { marginRight: 20, paddingBottom: 8 },
  activeTab: { borderBottomWidth: 2, borderBottomColor: '#FE2C55' },
  tabText: { color: '#AAA', fontSize: 16 },
  activeTabText: { color: '#FFF', fontWeight: 'bold' },

  postContainer: {
    width: width,
    backgroundColor: '#000',
  },
  postHeader: {
    position: 'absolute',
    top: 15,
    left: 20,
    right: 20,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userName: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  followButton: { backgroundColor: '#FE2C55', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  followText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },

  mediaWrapper: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#000',
  },
  mediaContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  media: {
    width: '100%',
    height: '100%',
  },
  captionContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 100,
    zIndex: 10,
  },
  caption: { color: '#FFF', fontSize: 14, marginBottom: 4 },
  hashtags: { color: '#25F4EE', fontSize: 12 },
});