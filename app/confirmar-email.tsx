import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import CustomAlert from '../components/CustomAlert';
import { supabase } from '../supabaseClient';

export default function ConfirmarEmail() {
  const { token, type } = useLocalSearchParams();
  const router = useRouter();

  // Estado para la alerta personalizada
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
    if (token) {
      supabase.auth.verifyOtp({ token_hash: token, type: 'email' })
        .then(({ error }) => {
          if (error) {
            showAlert('Error', `No se pudo confirmar el correo: ${error.message}`, () => router.replace('/login'));
          } else {
            showAlert('Éxito', 'Correo confirmado. Ya puedes iniciar sesión.', () => router.replace('/login'));
          }
        });
    } else {
      // Si no hay token, el enlace es inválido
      showAlert('Error', 'Enlace de confirmación inválido', () => router.replace('/login'));
    }
  }, [token]);

  return (
    <>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator size="large" color="#FE2C55" />
        <Text style={{ color: '#FFF', marginTop: 20 }}>Confirmando tu correo...</Text>
      </View>

      <CustomAlert
        visible={alertVisible}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={handleAlertClose}
      />
    </>
  );
}