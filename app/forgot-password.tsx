import { useRouter } from 'expo-router';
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
import { sendRecoveryCode } from '../utils/sendEmail';

export default function ForgotPasswordScreen() {
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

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

  const handleSendCode = async () => {
    const input = identifier.trim();
    if (!input) {
      showAlert('Error', 'Ingresa tu correo o nombre de usuario');
      return;
    }

    setLoading(true);
    let email = input.toLowerCase();

    // Si no contiene '@', asumimos que es nombre de usuario
    if (!email.includes('@')) {
      const { data, error } = await supabase.rpc('obtener_email_por_nombre_usuario', {
        p_nombre_usuario: email,
      });

      if (error || !data) {
        setLoading(false);
        showAlert('Error', 'No se encontró un usuario con ese nombre. Verifica el nombre de usuario.');
        return;
      }
      email = data;
    }

    // 1. Generar código en la base de datos (RPC)
    const { data, error } = await supabase.rpc('generar_codigo_recuperacion', {
      p_identifier: email, // pasamos el email ya resuelto
    });

    console.log('Respuesta RPC:', JSON.stringify(data, null, 2), error);


    if (error || !data || data.error) {
  setLoading(false);
  showAlert('Error', data?.error || 'No se pudo generar el código');
  return;
}

    const { codigo } = data; // data contiene { email, codigo }
    if (!codigo) {
  console.error('Código no presente en la respuesta', data);
  showAlert('Error', 'Error interno: no se recibió el código');
  setLoading(false);
  return;
}
    // 2. Enviar el código por correo usando SendGrid
    try {
      await sendRecoveryCode(email, codigo);
      // 3. Navegar a la pantalla de verificación
      router.push({ pathname: '/verify-code', params: { identifier: input, email } });
    } catch (err) {
      console.error('Error al enviar correo:', err);
      showAlert('Error', 'No se pudo enviar el código. Revisa tu conexión o intenta más tarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Recuperar contraseña</Text>
          <Text style={styles.subtitle}>
            Ingresa tu correo electrónico o nombre de usuario. Te enviaremos un código de verificación.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Correo o nombre de usuario"
            placeholderTextColor="#888"
            value={identifier}
            onChangeText={setIdentifier}
            autoCapitalize="none"
          />
          <TouchableOpacity style={styles.resetButton} onPress={handleSendCode} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.resetButtonText}>Enviar código</Text>}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.replace('/login')}>
            <Text style={styles.backLink}>← Volver al inicio de sesión</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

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
  content: { flex: 1, paddingHorizontal: 24, justifyContent: 'center' },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#AAA',
    marginBottom: 30,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFF',
    marginBottom: 20,
  },
  resetButton: {
    backgroundColor: '#FE2C55',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  resetButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  backLink: { color: '#FE2C55', textAlign: 'center', fontSize: 14 },
  backButton: {
    backgroundColor: '#25F4EE',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  backButtonText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  message: {
    color: '#AAA',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
});