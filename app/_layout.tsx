import { Stack } from 'expo-router';
import { AuthProvider } from '../context/AuthContext';

export default function RootLayout() {
  return (
  <AuthProvider>
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="registro" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="reset-password" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="chat" />
      <Stack.Screen name="notificaciones" />
      <Stack.Screen name="tareas" />
      <Stack.Screen name="retos" />
      <Stack.Screen name="confirmar-email" /> 
      <Stack.Screen name="verify-code" />
      <Stack.Screen name="editar-perfil" options={{ headerShown: false }} />
    </Stack>
  </AuthProvider>
  );
}