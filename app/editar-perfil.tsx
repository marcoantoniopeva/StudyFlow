// app/editar-perfil.tsx
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import CustomAlert from '../components/CustomAlert';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabaseClient';

export default function EditarPerfil() {
  const { userId } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [nombres, setNombres] = useState('');
  const [apellidoPaterno, setApellidoPaterno] = useState('');
  const [apellidoMaterno, setApellidoMaterno] = useState('');
  const [biografia, setBiografia] = useState('');
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const [nuevaFoto, setNuevaFoto] = useState<string | null>(null);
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

  useEffect(() => {
    if (!userId) return;
    cargarPerfil();
  }, [userId]);

  const cargarPerfil = async () => {
    const { data, error } = await supabase
      .from('perfiles')
      .select('nombres, apellido_paterno, apellido_materno, biografia, foto_url')
      .eq('id', userId)
      .single();
    if (error) {
      showAlert('Error', 'No se pudo cargar el perfil');
    } else if (data) {
      setNombres(data.nombres || '');
      setApellidoPaterno(data.apellido_paterno || '');
      setApellidoMaterno(data.apellido_materno || '');
      setBiografia(data.biografia || '');
      setFotoUrl(data.foto_url);
    }
    setLoading(false);
  };

  const seleccionarFoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAlert('Permiso denegado', 'Necesitamos acceso a tu galería');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setNuevaFoto(result.assets[0].uri);
    }
  };

  const subirFoto = async (): Promise<string | null> => {
    if (!nuevaFoto) return fotoUrl;
    const fileExt = nuevaFoto.split('.').pop();
    const fileName = `${userId}/perfil_${Date.now()}.${fileExt}`;
    const formData = new FormData();
    formData.append('file', {
      uri: nuevaFoto,
      name: fileName,
      type: 'image/jpeg',
    } as any);
    const { error } = await supabase.storage.from('perfiles').upload(fileName, formData, { upsert: true });
    if (error) throw error;
    const { data: publicUrl } = supabase.storage.from('perfiles').getPublicUrl(fileName);
    return publicUrl.publicUrl;
  };

  const guardarCambios = async () => {
    if (!userId) return;
    setSaving(true);
    try {
      let fotoFinal = fotoUrl;
      if (nuevaFoto) {
        fotoFinal = await subirFoto();
      }
      const { error } = await supabase
        .from('perfiles')
        .update({
          nombres: nombres.trim(),
          apellido_paterno: apellidoPaterno.trim(),
          apellido_materno: apellidoMaterno.trim(),
          biografia: biografia.trim(),
          foto_url: fotoFinal,
        })
        .eq('id', userId);
      if (error) throw error;
      showAlert('Éxito', 'Perfil actualizado', () => router.back());
    } catch (err: any) {
      showAlert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FE2C55" />
      </View>
    );
  }

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Editar perfil</Text>
        <TouchableOpacity onPress={seleccionarFoto} style={styles.avatarContainer}>
          {nuevaFoto ? (
            <Image source={{ uri: nuevaFoto }} style={styles.avatar} />
          ) : fotoUrl ? (
            <Image source={{ uri: fotoUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {nombres.charAt(0) || '?'}
              </Text>
            </View>
          )}
          <Text style={styles.cambiarFoto}>Cambiar foto</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Nombre(s)</Text>
        <TextInput style={styles.input} value={nombres} onChangeText={setNombres} placeholder="Tu nombre" />

        <Text style={styles.label}>Apellido Paterno</Text>
        <TextInput style={styles.input} value={apellidoPaterno} onChangeText={setApellidoPaterno} />

        <Text style={styles.label}>Apellido Materno</Text>
        <TextInput style={styles.input} value={apellidoMaterno} onChangeText={setApellidoMaterno} />

        <Text style={styles.label}>Biografía</Text>
        <TextInput style={[styles.input, styles.textArea]} value={biografia} onChangeText={setBiografia} multiline />

        <TouchableOpacity style={styles.saveButton} onPress={guardarCambios} disabled={saving}>
          {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveText}>Guardar cambios</Text>}
        </TouchableOpacity>
      </ScrollView>

      <CustomAlert visible={alertVisible} title={alertConfig.title} message={alertConfig.message} onClose={handleAlertClose} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
  content: { padding: 20, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#FFF', marginBottom: 20, textAlign: 'center' },
  avatarContainer: { alignItems: 'center', marginBottom: 20 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#333' },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#FE2C55', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontSize: 40, fontWeight: 'bold' },
  cambiarFoto: { color: '#25F4EE', marginTop: 8 },
  label: { color: '#AAA', marginBottom: 5, marginTop: 10 },
  input: { backgroundColor: '#1A1A1A', color: '#FFF', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#333' },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  saveButton: { backgroundColor: '#FE2C55', padding: 15, borderRadius: 30, alignItems: 'center', marginTop: 20 },
  saveText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});