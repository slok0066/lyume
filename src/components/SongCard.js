import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';

export default function SongCard({ song, onPress, variant = 'horizontal' }) {
  if (variant === 'horizontal') {
    return (
      <TouchableOpacity
        style={styles.horizontalCard}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Image source={{ uri: song.artwork }} style={styles.horizontalImage} />
        <View style={styles.horizontalOverlay}>
          <View style={styles.playIconSmall}>
            <Ionicons name="play" size={14} color={COLORS.white} style={{ marginLeft: 2 }} />
          </View>
        </View>
        <Text style={styles.horizontalTitle} numberOfLines={1}>
          {song.title}
        </Text>
        <Text style={styles.horizontalArtist} numberOfLines={1}>
          {song.artist}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.verticalCard}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Image source={{ uri: song.artwork }} style={styles.verticalImage} />
      <View style={styles.verticalInfo}>
        <Text style={styles.verticalTitle} numberOfLines={1}>
          {song.title}
        </Text>
        <Text style={styles.verticalArtist} numberOfLines={1}>
          {song.artist}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  horizontalCard: {
    width: 150,
  },
  horizontalImage: {
    width: 150,
    height: 150,
    borderRadius: SIZES.radiusMd,
    marginBottom: SIZES.sm,
  },
  horizontalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 150,
    borderRadius: SIZES.radiusMd,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: SIZES.sm,
  },
  playIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.small,
  },
  horizontalTitle: {
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  horizontalArtist: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  verticalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.md,
    paddingVertical: SIZES.sm,
  },
  verticalImage: {
    width: 56,
    height: 56,
    borderRadius: SIZES.radiusSm,
  },
  verticalInfo: {
    flex: 1,
  },
  verticalTitle: {
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  verticalArtist: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
