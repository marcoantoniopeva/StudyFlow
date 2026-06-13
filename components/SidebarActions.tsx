import React from 'react';
import { Image, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  stats: { likes: number; comments: number; saves: number };
  isLiked: boolean;
  isSaved: boolean;
  toggleLike: () => void;
  toggleSave: () => void;
  onOpenComments: () => void;
  onShare?: () => void;
};

export default function SidebarActions({
  stats,
  isLiked,
  isSaved,
  toggleLike,
  toggleSave,
  onOpenComments,
  onShare,
}: Props) {
  const defaultShare = async () => {
    await Share.share({ message: 'Mira este contenido en StudyFlow' });
  };

  return (
    <View style={styles.sidebar}>
      <TouchableOpacity onPress={toggleLike} style={styles.btn}>
        <Image
          source={require('../assets/images/corazon.png')}
          style={[styles.icon, { tintColor: isLiked ? '#FE2C55' : '#FFF' }]}
        />
        <Text style={styles.count}>{stats.likes}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onOpenComments} style={styles.btn}>
        <Image
          source={require('../assets/images/comentarios.png')}
          style={[styles.icon, { tintColor: '#FFF' }]}
        />
        <Text style={styles.count}>{stats.comments}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={toggleSave} style={styles.btn}>
        <Image
          source={require('../assets/images/guardar.png')}
          style={[styles.icon, { tintColor: isSaved ? '#FFD700' : '#FFF' }]}
        />
        <Text style={styles.count}>{stats.saves}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onShare || defaultShare} style={styles.btn}>
        <Image
          source={require('../assets/images/compartir.png')}
          style={[styles.icon, { tintColor: '#FFF' }]}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    position: 'absolute',
    right: 15,
    top: '50%',
    transform: [{ translateY: -50 }],
    alignItems: 'center',
  },
  btn: {
    alignItems: 'center',
    marginVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 30,
    padding: 8,
  },
  icon: { width: 32, height: 32 },
  count: { color: '#FFF', fontSize: 12, marginTop: 4 },
});