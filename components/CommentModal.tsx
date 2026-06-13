import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from '../supabaseClient';

type Comment = {
  id: string;
  contenido: string;
  usuario_id: string;
  creado_en: string;
  perfiles?: { nombres: string; nombre_usuario: string };
};

type Props = {
  visible: boolean;
  onClose: () => void;
  postId: string;
  userId: string; // Usuario actual
  onCommentUpdate: (delta: number) => void;
};

export default function CommentModal({
  visible,
  onClose,
  postId,
  userId,
  onCommentUpdate,
}: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Cargar comentarios cuando se abre el modal
  useEffect(() => {
    if (visible) {
      fetchComments();
    }
  }, [visible]);

  const fetchComments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('comentarios')
      .select(`
        id,
        contenido,
        usuario_id,
        creado_en,
        perfiles ( nombres, nombre_usuario )
      `)
      .eq('publicacion_id', postId)
      .order('creado_en', { ascending: false });

    if (error) {
      console.error('Error cargando comentarios:', error);
      Alert.alert('Error', 'No se pudieron cargar los comentarios');
    } else {
      setComments(data || []);
    }
    setLoading(false);
  };

  const addComment = async () => {
    if (!newComment.trim()) return;
    setSubmitting(true);

    // Insertar en Supabase
    const { data, error } = await supabase
      .from('comentarios')
      .insert({
        publicacion_id: postId,
        usuario_id: userId,
        contenido: newComment.trim(),
      })
      .select(`
        id,
        contenido,
        usuario_id,
        creado_en,
        perfiles ( nombres, nombre_usuario )
      `)
      .single();

    if (error) {
      console.error('Error al comentar:', error);
      Alert.alert('Error', 'No se pudo enviar el comentario');
    } else {
      // Actualizar lista local con el nuevo comentario (arriba)
      setComments(prev => [data, ...prev]);
      setNewComment('');
      onCommentUpdate(1); // Incrementar contador de comentarios en el post
    }
    setSubmitting(false);
  };

  const deleteComment = async (commentId: string, commentUserId: string, createdAt: string) => {
    const minutesDiff = (new Date().getTime() - new Date(createdAt).getTime()) / 60000;
    if (commentUserId !== userId) {
      Alert.alert('No autorizado', 'Solo puedes eliminar tus propios comentarios');
      return;
    }
    if (minutesDiff > 5) {
      Alert.alert('No permitido', 'Solo puedes eliminar comentarios de los últimos 5 minutos');
      return;
    }

    const { error } = await supabase.from('comentarios').delete().eq('id', commentId);
    if (error) {
      Alert.alert('Error', 'No se pudo eliminar el comentario');
    } else {
      setComments(prev => prev.filter(c => c.id !== commentId));
      onCommentUpdate(-1);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Comentarios</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.close}>✕</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color="#FE2C55" style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={comments}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <View style={styles.commentRow}>
                  <Text style={styles.username}>
                    {item.perfiles?.nombres || item.perfiles?.nombre_usuario || 'Usuario'}
                  </Text>
                  <Text style={styles.commentText}>{item.contenido}</Text>
                  {item.usuario_id === userId && (
                    <TouchableOpacity
                      onPress={() => deleteComment(item.id, item.usuario_id, item.creado_en)}
                    >
                      <Text style={styles.delete}>Eliminar</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No hay comentarios. ¡Sé el primero!</Text>
              }
            />
          )}

          <View style={styles.inputArea}>
            <TextInput
              style={styles.input}
              placeholder="Escribe un comentario..."
              placeholderTextColor="#888"
              value={newComment}
              onChangeText={setNewComment}
              editable={!submitting}
            />
            <TouchableOpacity onPress={addComment} disabled={submitting}>
              <Text style={[styles.send, submitting && { opacity: 0.5 }]}>Enviar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  modalContent: {
    height: '70%',
    backgroundColor: '#1C1C1C',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  title: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  close: { color: '#FFF', fontSize: 22 },
  commentRow: {
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#333',
  },
  username: { color: '#AAA', fontSize: 12 },
  commentText: { color: '#FFF', fontSize: 14, marginVertical: 4 },
  delete: { color: '#FE2C55', fontSize: 12 },
  emptyText: { color: '#AAA', fontSize: 14, textAlign: 'center', marginTop: 20 },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#2E2E2E',
    color: '#FFF',
    padding: 10,
    borderRadius: 20,
  },
  send: { color: '#25F4EE', fontWeight: 'bold', marginLeft: 15 },
});