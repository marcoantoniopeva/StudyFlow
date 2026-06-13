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

export default function LoginScreen() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [secureText, setSecureText] = useState(true);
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

  const handleLogin = async () => {
    if (!identifier.trim() || !password) {
      showAlert('Error', 'Por favor ingresa tu correo o usuario y contraseña.');
      return;
    }

    setLoading(true);
    let email = identifier.trim().toLowerCase();

    // Convertir nombre de usuario a email si es necesario
    if (!email.includes('@')) {
      const { data, error } = await supabase.rpc('obtener_email_por_nombre_usuario', {
        p_nombre_usuario: email,
      });
      if (error || !data) {
        setLoading(false);
        showAlert('Error', 'Nombre de usuario no encontrado. Intenta con tu correo electrónico.');
        return;
      }
      email = data;
    }

    // Iniciar sesión
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      if (error.message.includes('Email not confirmed')) {
        showAlert('Correo no confirmado', 'Revisa tu bandeja de entrada y confirma tu cuenta antes de iniciar sesión.');
      } else {
        showAlert('Error', 'Credenciales incorrectas');
      }
      return;
    }

    // --- Login exitoso ---
    const userId = authData.user.id;

    // Registrar sesión en la base de datos (no bloqueante)
    const { error: sesionError } = await supabase.rpc('registrar_sesion', {
      p_usuario_id: userId,
    });
    if (sesionError) {
      console.error('Error al registrar sesión:', sesionError);
    }

    // Actualizar racha del usuario
    const { error: rachaError } = await supabase.rpc('actualizar_racha', {
      p_usuario_id: userId,
    });
    if (rachaError) {
      console.error('Error al actualizar racha:', rachaError);
    }

    setLoading(false);
    router.replace('/(tabs)/');
  };

  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.content}>
          <Text style={styles.welcome}>¡Bienvenido!</Text>
          <Text style={styles.subtitle}>Inicia sesión para continuar</Text>

          <TextInput
            style={styles.input}
            placeholder="Correo electrónico o nombre de usuario"
            placeholderTextColor="#888"
            value={identifier}
            onChangeText={setIdentifier}
            autoCapitalize="none"
          />

          <View style={styles.passwordWrapper}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Contraseña"
              placeholderTextColor="#888"
              secureTextEntry={secureText}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setSecureText(!secureText)} style={styles.eyeButton}>
              <Text style={styles.eyeIcon}>{secureText ? '👁️' : '🙈'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/forgot-password')}
            style={styles.forgotContainer}
          >
            <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.loginButtonText}>Iniciar sesión</Text>}
          </TouchableOpacity>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>¿No tienes cuenta? </Text>
            <TouchableOpacity onPress={() => router.push('/registro')}>
              <Text style={styles.registerLink}>Regístrate</Text>
            </TouchableOpacity>
          </View>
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
  welcome: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#AAA',
    marginBottom: 40,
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
    marginBottom: 16,
  },
  passwordWrapper: {
    flexDirection: 'row',
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  passwordInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#FFF',
  },
  eyeButton: { paddingHorizontal: 16 },
  eyeIcon: { fontSize: 20, color: '#AAA' },
  forgotContainer: { alignItems: 'flex-end', marginBottom: 30 },
  forgotText: { color: '#FE2C55', fontSize: 14 },
  loginButton: {
    backgroundColor: '#FE2C55',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  loginButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
  },
  registerText: { color: '#AAA', fontSize: 14 },
  registerLink: { color: '#FE2C55', fontWeight: 'bold', fontSize: 14 },
});