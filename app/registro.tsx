import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity
} from 'react-native';
import CustomAlert from '../components/CustomAlert';
import { supabase } from '../supabaseClient';

export default function RegisterScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [paternalName, setPaternalName] = useState('');
  const [maternalName, setMaternalName] = useState('');
  const [age, setAge] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Estados para la alerta personalizada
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

  const handleRegister = async () => {
    // Validaciones
    if (!username.trim() || !email.trim() || !password.trim()) {
      showAlert('Error', 'Por favor completa todos los campos obligatorios (*)');
      return;
    }
    if (password.length < 6) {
      showAlert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }
    const ageNumber = parseInt(age);
    if (age && (isNaN(ageNumber) || ageNumber < 16)) {
      showAlert('Error', 'Debes tener al menos 16 años');
      return;
    }

    setLoading(true);

    // Metadatos para el perfil (el trigger los usará)
    const metadata = {
      nombre_usuario: username.trim().toLowerCase(),
      nombres: firstName.trim(),
      apellido_paterno: paternalName.trim(),
      apellido_materno: maternalName.trim(),
      edad: age ? ageNumber : null,
    };

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: metadata,
        emailRedirectTo: 'studyflow://confirm-email', // Asegúrate que coincida con la URL de redirección en Supabase
      },
    });

    setLoading(false);

    if (error) {
      console.error('Supabase error:', error);
      showAlert('Error al registrarse', `${error.message}\nCódigo: ${error.status || '?'}`);
      return;
    }

    if (data.user) {
      if (data.user.identities && data.user.identities.length === 0) {
        showAlert('Error', 'Este correo ya está registrado. Intenta con otro.');
      } else {
        showAlert(
          'Registro exitoso',
          'Te hemos enviado un correo de confirmación. Por favor verifica tu cuenta antes de iniciar sesión.',
          () => router.replace('/login')
        );
      }
    } else {
      showAlert('Error', 'Ocurrió un error inesperado. Intenta de nuevo.');
    }
  };

  return (
    <>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Crear cuenta</Text>
        <TextInput
          style={styles.input}
          placeholder="Nombre de usuario *"
          placeholderTextColor="#888"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Correo electrónico *"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Contraseña * (mínimo 6 caracteres)"
          placeholderTextColor="#888"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TextInput
          style={styles.input}
          placeholder="Nombre(s)"
          placeholderTextColor="#888"
          value={firstName}
          onChangeText={setFirstName}
        />
        <TextInput
          style={styles.input}
          placeholder="Apellido Paterno"
          placeholderTextColor="#888"
          value={paternalName}
          onChangeText={setPaternalName}
        />
        <TextInput
          style={styles.input}
          placeholder="Apellido Materno"
          placeholderTextColor="#888"
          value={maternalName}
          onChangeText={setMaternalName}
        />
        <TextInput
          style={styles.input}
          placeholder="Edad (mínimo 16)"
          placeholderTextColor="#888"
          value={age}
          onChangeText={setAge}
          keyboardType="numeric"
        />
        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Registrarme</Text>}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.replace('/login')}>
          <Text style={styles.link}>¿Ya tienes cuenta? Inicia sesión</Text>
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
  container: {
    flexGrow: 1,
    backgroundColor: '#000',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#1A1A1A',
    color: '#FFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  button: {
    backgroundColor: '#FE2C55',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: { color: '#FFF', fontWeight: 'bold' },
  link: { color: '#AAA', textAlign: 'center', marginTop: 20 },
});