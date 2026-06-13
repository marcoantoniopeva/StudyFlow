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

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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

  const handleReset = async () => {
    if (!newPassword || !confirmPassword) {
      showAlert('Error', 'Completa ambos campos');
      return;
    }
    if (newPassword !== confirmPassword) {
      showAlert('Error', 'Las contraseñas no coinciden');
      return;
    }
    if (newPassword.length < 6) {
      showAlert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (!userId) {
      showAlert('Error', 'No se pudo identificar al usuario. Vuelve a iniciar el proceso.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.rpc('actualizar_contrasena', {
      p_usuario_id: userId,
      p_nueva_contrasena: newPassword,
    });
    setLoading(false);

    if (error) {
      console.error('Error al actualizar contraseña:', error);
      showAlert('Error', `No se pudo actualizar la contraseña: ${error.message}`);
    } else {
      showAlert('Éxito', 'Tu contraseña ha sido actualizada. Inicia sesión con tu nueva contraseña.', () => {
        router.replace('/login');
      });
    }
  };

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Nueva contraseña</Text>
          <Text style={styles.subtitle}>Ingresa tu nueva contraseña</Text>
          <TextInput
            style={styles.input}
            placeholder="Nueva contraseña (mínimo 6 caracteres)"
            placeholderTextColor="#888"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <TextInput
            style={styles.input}
            placeholder="Confirmar contraseña"
            placeholderTextColor="#888"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <TouchableOpacity style={styles.button} onPress={handleReset} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Actualizar contraseña</Text>}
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
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#AAA',
    textAlign: 'center',
    marginBottom: 30,
  },
  input: {
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFF',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#FE2C55',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});