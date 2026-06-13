import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import CustomAlert from '../components/CustomAlert';
import { supabase } from '../supabaseClient';

export default function VerifyCodeScreen() {
  const router = useRouter();
  const { identifier, email } = useLocalSearchParams();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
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

  const verifyCode = async () => {
    if (!code.trim() || code.length !== 6) {
      showAlert('Error', 'Ingresa el código de 6 dígitos');
      return;
    }

    setLoading(true);
    // Llamar a la función RPC para verificar el código
    const { data, error } = await supabase.rpc('verificar_codigo_recuperacion', {
      p_codigo: code,
    });

    if (error || !data?.valido) {
      setLoading(false);
      showAlert('Error', data?.error || 'Código inválido o expirado');
      return;
    }

    // Código válido: navegar a reset-password con el userId
    router.push({ pathname: '/reset-password', params: { userId: data.usuario_id } });
    setLoading(false);
  };

  return (
    <>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Verificar código</Text>
          <Text style={styles.subtitle}>Ingresa el código de 6 dígitos que enviamos a tu correo</Text>
          <TextInput
            style={styles.input}
            placeholder="Código"
            placeholderTextColor="#888"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
          />
          <TouchableOpacity style={styles.button} onPress={verifyCode} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Verificar</Text>}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>← Volver</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <CustomAlert visible={alertVisible} title={alertConfig.title} message={alertConfig.message} onClose={handleAlertClose} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  content: { flex: 1, paddingHorizontal: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFF', marginBottom: 12, textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#AAA', marginBottom: 30, textAlign: 'center' },
  input: { backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#333', borderRadius: 12, padding: 16, fontSize: 16, color: '#FFF', marginBottom: 20, textAlign: 'center' },
  button: { backgroundColor: '#FE2C55', borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 20 },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  backLink: { color: '#FE2C55', textAlign: 'center', fontSize: 14 },
});