import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMusic } from '../context/MusicContext';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';

const { width } = Dimensions.get('window');

export default function MiniPlayer({ onPress }) {
  const {
    currentSong,
    isPlaying,
    togglePlayPause,
    skipToNext,
    position,
    duration,
    miniPlayerVisible,
  } = useMusic();

  const slideAnim = useRef(new Animated.Value(100)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (currentSong && miniPlayerVisible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 60,
        friction: 10,
      }).start();
    }
  }, [currentSong, miniPlayerVisible]);

  useEffect(() => {
    const progress = duration > 0 ? (position / duration) * 100 : 0;
    progressAnim.setValue(progress);
  }, [position, duration]);

  if (!currentSong || !miniPlayerVisible) return null;

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ translateY: slideAnim }] },
      ]}
    >
      {/* Progress bar on top */}
      <View style={styles.progressBarContainer}>
        <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
      </View>

      <TouchableOpacity
        style={styles.content}
        onPress={onPress}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={[COLORS.surface, COLORS.backgroundCard]}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          {/* Song Info */}
          <View style={styles.songInfo}>
            <Image source={{ uri: currentSong.artwork }} style={styles.artwork} />
            <View style={styles.textInfo}>
              <Text style={styles.title} numberOfLines={1}>
                {currentSong.title}
              </Text>
              <Text style={styles.artist} numberOfLines={1}>
                {currentSong.artist}
              </Text>
            </View>
          </View>

          {/* Controls */}
          <View style={styles.controls}>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                togglePlayPause();
              }}
              style={styles.playBtn}
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={26}
                color={COLORS.textPrimary}
                style={isPlaying ? {} : { marginLeft: 2 }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                skipToNext();
              }}
              style={styles.nextBtn}
            >
              <Ionicons name="play-skip-forward" size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: SIZES.tabBarHeight,
    left: SIZES.sm,
    right: SIZES.sm,
    borderRadius: SIZES.radiusMd,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  progressBarContainer: {
    height: 2,
    backgroundColor: COLORS.backgroundDark,
    zIndex: 1,
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  content: {
    borderRadius: SIZES.radiusMd,
    overflow: 'hidden',
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    height: SIZES.miniPlayerHeight,
  },
  songInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: SIZES.md,
  },
  artwork: {
    width: 46,
    height: 46,
    borderRadius: SIZES.radiusSm,
  },
  textInfo: {
    flex: 1,
  },
  title: {
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  artist: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
  },
  playBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
