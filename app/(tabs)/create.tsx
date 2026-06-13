import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import CustomAlert from '../../components/CustomAlert';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../supabaseClient';

type TipoContenido = 'foto' | 'video';
type Visibilidad = 'publico' | 'amigos' | 'privado';

export default function CreateScreen() {
  const { userId } = useAuth();
  const [tipoSeleccionado, setTipoSeleccionado] = useState<TipoContenido>('foto');
  const [visibilidad, setVisibilidad] = useState<Visibilidad>('publico');
  const [descripcion, setDescripcion] = useState('');
  const [etiquetas, setEtiquetas] = useState('');
  const [mediaUri, setMediaUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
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

  const seleccionarMedia = async () => {
    // Pedir permisos
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAlert('Permiso denegado', 'Necesitamos acceso a tu galería para subir fotos/videos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: tipoSeleccionado === 'foto' 
    ? ImagePicker.MediaTypeOptions.Images 
    : ImagePicker.MediaTypeOptions.Videos,
  allowsEditing: false,
  quality: 0.8,
});

    if (!result.canceled && result.assets[0]) {
      setMediaUri(result.assets[0].uri);
    }
  };

  const subirMediaYPublicar = async () => {
    if (!userId) {
      showAlert('Error', 'Debes iniciar sesión');
      return;
    }
    if (!mediaUri) {
      showAlert('Error', 'Selecciona una foto o video');
      return;
    }
    if (!descripcion.trim()) {
      showAlert('Aviso', 'Escribe una descripción para tu publicación');
      return;
    }

    setUploading(true);
    try {
      // 1. Subir archivo a Supabase Storage
      const fileExt = mediaUri.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;
      const fileType = tipoSeleccionado === 'foto' ? 'image/jpeg' : 'video/mp4';
      const formData = new FormData();
      formData.append('file', {
        uri: mediaUri,
        name: fileName,
        type: fileType,
      } as any);

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('publicaciones')
        .upload(fileName, formData, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Obtener URL pública
      const { data: publicUrlData } = supabase.storage
        .from('publicaciones')
        .getPublicUrl(fileName);
      const urlMedia = publicUrlData.publicUrl;

      // 2. Insertar registro en publicaciones
      const { error: insertError } = await supabase.from('publicaciones').insert({
        usuario_id: userId,
        url_medio: urlMedia,
        tipo_medio: tipoSeleccionado,
        descripcion: descripcion.trim(),
        visibilidad: visibilidad,
        etiquetas: etiquetas.trim(),
      });

      if (insertError) throw insertError;

      // Éxito
      showAlert('Publicado', 'Tu contenido ha sido compartido', () => {
        // Limpiar formulario
        setMediaUri(null);
        setDescripcion('');
        setEtiquetas('');
        setTipoSeleccionado('foto');
        setVisibilidad('publico');
      });
    } catch (error: any) {
      console.error(error);
      showAlert('Error', `No se pudo publicar: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const tipos = [
    { id: 'foto', label: 'Foto', icono: '📷' },
    { id: 'video', label: 'Video', icono: '🎥' },
  ];

  const visibilidades = [
    { id: 'publico', label: 'Público', descripcion: 'Cualquiera puede ver' },
    { id: 'amigos', label: 'Amigos', descripcion: 'Solo tus amigos' },
    { id: 'privado', label: 'Solo yo', descripcion: 'Privado' },
  ];

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>¿Qué quieres compartir?</Text>

        {/* Selector de tipo (foto/video) */}
        <View style={styles.tipoContainer}>
          {tipos.map((tipo) => (
            <TouchableOpacity
              key={tipo.id}
              style={[
                styles.tipoButton,
                tipoSeleccionado === tipo.id && styles.tipoButtonActive,
              ]}
              onPress={() => setTipoSeleccionado(tipo.id as TipoContenido)}
            >
              <Text style={styles.tipoIcono}>{tipo.icono}</Text>
              <Text
                style={[
                  styles.tipoLabel,
                  tipoSeleccionado === tipo.id && styles.tipoLabelActive,
                ]}
              >
                {tipo.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Botón para seleccionar archivo */}
        <TouchableOpacity style={styles.seleccionarButton} onPress={seleccionarMedia}>
          <Text style={styles.seleccionarText}>
            {mediaUri ? 'Cambiar archivo' : `Seleccionar ${tipoSeleccionado === 'foto' ? 'foto' : 'video'}`}
          </Text>
        </TouchableOpacity>

        {/* Vista previa del medio seleccionado */}
        {mediaUri && (
          <View style={styles.previewContainer}>
            {tipoSeleccionado === 'foto' ? (
              <Image source={{ uri: mediaUri }} style={styles.previewImage} />
            ) : (
              <Text style={styles.previewText}>Video seleccionado: {mediaUri.split('/').pop()}</Text>
            )}
          </View>
        )}

        {/* Descripción */}
        <View style={styles.descripcionContainer}>
          <Text style={styles.sectionTitle}>Descripción</Text>
          <TextInput
            style={styles.input}
            placeholder="Escribe una descripción..."
            placeholderTextColor="#888"
            value={descripcion}
            onChangeText={setDescripcion}
            multiline
          />
        </View>

        {/* Selector de visibilidad */}
        <View style={styles.visibilidadContainer}>
          <Text style={styles.sectionTitle}>Visibilidad</Text>
          <View style={styles.visibilidadOpciones}>
            {visibilidades.map((op) => (
              <TouchableOpacity
                key={op.id}
                style={[
                  styles.visibilidadCard,
                  visibilidad === op.id && styles.visibilidadActive,
                ]}
                onPress={() => setVisibilidad(op.id as Visibilidad)}
              >
                <Text
                  style={[
                    styles.visibilidadLabel,
                    visibilidad === op.id && styles.visibilidadLabelActive,
                  ]}
                >
                  {op.label}
                </Text>
                <Text style={styles.visibilidadDesc}>{op.descripcion}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Etiquetas */}
        <View style={styles.etiquetasContainer}>
          <Text style={styles.sectionTitle}>Etiquetas</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: #Estudio #Programación"
            placeholderTextColor="#888"
            value={etiquetas}
            onChangeText={setEtiquetas}
          />
        </View>

        {/* Botón publicar */}
        <TouchableOpacity
          style={styles.publicarButton}
          onPress={subirMediaYPublicar}
          disabled={uploading}
        >
          {uploading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.publicarText}>Publicar</Text>}
        </TouchableOpacity>
      </ScrollView>

      <CustomAlert
        visible={alertVisible}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={handleAlertClose}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  content: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 40 },
  title: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  tipoContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  tipoButton: {
    width: '40%',
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    paddingVertical: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  tipoButtonActive: { borderColor: '#FE2C55', backgroundColor: '#2A1A1F' },
  tipoIcono: { fontSize: 48, marginBottom: 12 },
  tipoLabel: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  tipoLabelActive: { color: '#FE2C55' },
  seleccionarButton: {
    backgroundColor: '#333',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  seleccionarText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  previewContainer: { alignItems: 'center', marginBottom: 20 },
  previewImage: { width: '100%', height: 200, borderRadius: 12, backgroundColor: '#1A1A1A' },
  previewText: { color: '#AAA', fontSize: 14 },
  descripcionContainer: { marginBottom: 20 },
  sectionTitle: { color: '#AAA', fontSize: 14, fontWeight: 'bold', marginBottom: 12 },
  input: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 16,
    color: '#FFF',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  visibilidadContainer: { marginBottom: 30 },
  visibilidadOpciones: { flexDirection: 'row', justifyContent: 'space-between' },
  visibilidadCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 12,
    width: '31%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  visibilidadActive: { borderColor: '#FE2C55', backgroundColor: '#2A1A1F' },
  visibilidadLabel: { color: '#FFF', fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  visibilidadLabelActive: { color: '#FE2C55' },
  visibilidadDesc: { color: '#AAA', fontSize: 10, textAlign: 'center' },
  etiquetasContainer: { marginBottom: 30 },
  publicarButton: {
    backgroundColor: '#FE2C55',
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  publicarText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
});