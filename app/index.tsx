import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Image, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();
  const barAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animación de la barra de progreso
    Animated.loop(
      Animated.sequence([
        Animated.timing(barAnimation, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(barAnimation, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    ).start();

    // Redirección después de 2.5 segundos
    const timer = setTimeout(() => {
      router.replace('/login');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const translateX = barAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/images/logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>
        <Text style={styles.white}>Study</Text>
        <Text style={styles.red}>Flow</Text>
      </Text>
      <Text style={styles.subtitle}>
        Organiza, Aprende y{"\n"}Supera tus metas.
      </Text>

      <View style={styles.barContainer}>
        <Animated.View style={[styles.movingBar, { transform: [{ translateX }] }]}>
          <LinearGradient
            colors={['#25F4EE', '#FE2C55', '#FFD700', '#1877F2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradient}
          />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  white: { color: '#FFF' },
  red: { color: '#FE2C55' },
  subtitle: {
    color: '#AAA',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 100,
  },
  barContainer: {
    position: 'absolute',
    bottom: 40,
    width: width - 40,
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    overflow: 'hidden',
  },
  movingBar: {
    width: width - 40,
    height: '100%',
  },
  gradient: { flex: 1 },
});