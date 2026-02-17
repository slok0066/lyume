import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
  StatusBar,
  Modal,
  Pressable,
  ScrollView,
  Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../context/MusicContext';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { formatTime } from '../utils/helpers';

const { width, height } = Dimensions.get('window');
const ARTWORK_SIZE = width * 0.65;

export default function NowPlayingScreen({ navigation }) {
  const {
    currentSong,
    isPlaying,
    position,
    duration,
    shuffle,
    repeat,
    REPEAT_MODES,
    togglePlayPause,
    skipToNext,
    skipToPrevious,
    seekTo,
    toggleShuffle,
    toggleRepeat,
    toggleLike,
    isLiked,
    playlists,
    userPlaylists,
    addToPlaylist,
    playNext,
    addToQueue,
    isDownloaded,
    downloadSong,
    removeDownloadedSong,
    queue,
    currentIndex,
  } = useMusic();

  const spinValue = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(1)).current;
  const rotationRef = useRef(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showPlaylistPicker, setShowPlaylistPicker] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const allPlaylists = useMemo(() => [...playlists, ...userPlaylists], [playlists, userPlaylists]);

  useEffect(() => {
    if (isPlaying) {
      startRotation();
    } else {
      stopRotation();
    }
    return () => {
      if (rotationRef.current) rotationRef.current.stop();
    };
  }, [isPlaying]);

  const startRotation = () => {
    rotationRef.current = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 10000,
        useNativeDriver: true,
      })
    );
    rotationRef.current.start();
  };

  const stopRotation = () => {
    if (rotationRef.current) rotationRef.current.stop();
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressPercent = duration > 0 ? (position / duration) * 100 : 0;

  const handleSeek = (evt) => {
    const touchX = evt.nativeEvent.locationX;
    const barWidth = width - SIZES.lg * 2;
    const pct = Math.max(0, Math.min(1, touchX / barWidth));
    seekTo(pct * duration);
  };

  const onPressPlay = () => {
    Animated.sequence([
      Animated.timing(scaleValue, { toValue: 0.85, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleValue, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    togglePlayPause();
  };

  const getRepeatColor = () =>
    repeat !== REPEAT_MODES.OFF ? COLORS.primary : COLORS.textMuted;

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(''), 1700);
  };

  const closeAllMenus = () => {
    setShowMenu(false);
    setShowPlaylistPicker(false);
  };

  const handleSongShare = async () => {
    if (!currentSong) return;
    try {
      await Share.share({
        message: `Listening to ${currentSong.title} by ${currentSong.artist}`,
      });
    } catch (error) {
      showToast('Share not available');
    }
  };

  /* ── 3-dot menu ─────────────────────────── */
  const handleMorePress = () => {
    if (!currentSong) return;
    setShowMenu(true);
  };

  const openPlaylistPicker = () => {
    setShowMenu(false);
    setShowPlaylistPicker(true);
  };

  const handleAddToPlaylist = (playlist) => {
    if (!currentSong) return;
    addToPlaylist(playlist.id, currentSong.id);
    setShowPlaylistPicker(false);
    showToast(`Added to ${playlist.name}`);
  };

  if (!currentSong) {
    return (
      <LinearGradient colors={COLORS.gradientPlayer} style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.emptyContainer}>
          <Ionicons name="musical-notes-outline" size={80} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>No song playing</Text>
          <Text style={styles.emptySubText}>Select a song to start listening</Text>
          <TouchableOpacity style={styles.emptyButton} onPress={() => navigation.goBack()}>
            <Text style={styles.emptyButtonText}>Browse Music</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={COLORS.gradientPlayer} style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* ── Header ──────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Ionicons name="chevron-down" size={28} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerLabel}>NOW PLAYING</Text>
          <Text style={styles.headerAlbum} numberOfLines={1}>{currentSong.album}</Text>
        </View>
        <TouchableOpacity style={styles.headerBtn} onPress={handleMorePress}>
          <Ionicons name="ellipsis-horizontal" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* ── Artwork (centered) ──────────────── */}
      <View style={styles.artworkContainer}>
        <Animated.View style={[styles.artworkWrapper, { transform: [{ rotate: spin }] }]}>
          <Image source={{ uri: currentSong.artwork }} style={styles.artwork} />
          <View style={styles.artworkCenter} />
        </Animated.View>
        <View style={styles.artworkGlow} />
      </View>

      {/* ── Bottom section (info + progress + controls) ── */}
      <View style={styles.bottomSection}>
        {/* Song Info */}
        <View style={styles.songInfo}>
          <View style={styles.songInfoText}>
            <Text style={styles.songTitle} numberOfLines={1}>{currentSong.title}</Text>
            <Text style={styles.songArtist} numberOfLines={1}>{currentSong.artist}</Text>
          </View>
          <TouchableOpacity
            onPress={() => toggleLike(currentSong.id)}
            style={styles.likeButton}
          >
            <Ionicons
              name={isLiked(currentSong.id) ? 'heart' : 'heart-outline'}
              size={26}
              color={isLiked(currentSong.id) ? COLORS.accent : COLORS.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {/* Progress */}
        <View style={styles.progressSection}>
          <TouchableOpacity style={styles.progressBar} onPress={handleSeek} activeOpacity={1}>
            <View style={styles.progressTrack}>
              <LinearGradient
                colors={COLORS.gradientPrimary}
                style={[styles.progressFill, { width: `${progressPercent}%` }]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
              <View style={[styles.progressThumb, { left: `${progressPercent}%` }]} />
            </View>
          </TouchableOpacity>
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(position)}</Text>
            <Text style={styles.timeText}>{formatTime(duration)}</Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={toggleShuffle} style={styles.sideBtn}>
            <Ionicons name="shuffle" size={22} color={shuffle ? COLORS.primary : COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity onPress={skipToPrevious} style={styles.skipBtn}>
            <Ionicons name="play-skip-back" size={28} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
            <TouchableOpacity onPress={onPressPlay} style={styles.playButton}>
              <LinearGradient colors={COLORS.gradientPrimary} style={styles.playGrad}>
                <Ionicons
                  name={isPlaying ? 'pause' : 'play'}
                  size={34}
                  color={COLORS.white}
                  style={isPlaying ? {} : { marginLeft: 4 }}
                />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity onPress={skipToNext} style={styles.skipBtn}>
            <Ionicons name="play-skip-forward" size={28} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <TouchableOpacity onPress={toggleRepeat} style={styles.sideBtn}>
            <Ionicons name="repeat" size={22} color={getRepeatColor()} />
            {repeat === REPEAT_MODES.ONE && (
              <View style={styles.repeatBadge}>
                <Text style={styles.repeatBadgeText}>1</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Bottom row */}
        <View style={styles.bottomRow}>
          <TouchableOpacity style={styles.bottomBtn} onPress={handleMorePress}>
            <Ionicons name="add-circle-outline" size={22} color={COLORS.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomBtn} onPress={() => navigation.navigate('Queue')}>
            <Ionicons name="list" size={22} color={COLORS.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.bottomBtn} onPress={handleSongShare}>
            <Ionicons name="share-outline" size={22} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={closeAllMenus}
      >
        <Pressable style={styles.backdrop} onPress={closeAllMenus}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHeader}>
              <Image source={{ uri: currentSong.artwork }} style={styles.sheetArtwork} />
              <View style={styles.sheetInfo}>
                <Text style={styles.sheetTitle} numberOfLines={1}>{currentSong.title}</Text>
                <Text style={styles.sheetSubtitle} numberOfLines={1}>{currentSong.artist}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.sheetAction}
              onPress={() => {
                closeAllMenus();
                playNext(currentSong);
                showToast('Will play next');
              }}
            >
              <Ionicons name="play-forward-outline" size={20} color={COLORS.textPrimary} />
              <Text style={styles.sheetActionText}>Play Next</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetAction}
              onPress={() => {
                closeAllMenus();
                addToQueue(currentSong);
                showToast('Added to queue');
              }}
            >
              <Ionicons name="list-outline" size={20} color={COLORS.textPrimary} />
              <Text style={styles.sheetActionText}>Add to Queue</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetAction}
              onPress={() => {
                closeAllMenus();
                toggleLike(currentSong.id);
                showToast(isLiked(currentSong.id) ? 'Removed from liked' : 'Added to liked');
              }}
            >
              <Ionicons
                name={isLiked(currentSong.id) ? 'heart-dislike-outline' : 'heart-outline'}
                size={20}
                color={COLORS.textPrimary}
              />
              <Text style={styles.sheetActionText}>
                {isLiked(currentSong.id) ? 'Remove from Liked' : 'Add to Liked'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetAction}
              onPress={async () => {
                closeAllMenus();
                if (isDownloaded(currentSong.id)) {
                  await removeDownloadedSong(currentSong.id);
                  showToast('Removed download');
                } else {
                  const ok = await downloadSong(currentSong.id);
                  showToast(ok ? 'Song downloaded' : 'Download failed');
                }
              }}
            >
              <Ionicons
                name={isDownloaded(currentSong.id) ? 'cloud-done-outline' : 'download-outline'}
                size={20}
                color={COLORS.textPrimary}
              />
              <Text style={styles.sheetActionText}>
                {isDownloaded(currentSong.id) ? 'Remove Download' : 'Download Song'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.sheetAction} onPress={openPlaylistPicker}>
              <Ionicons name="add-circle-outline" size={20} color={COLORS.textPrimary} />
              <Text style={styles.sheetActionText}>Add to Playlist</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sheetAction, styles.noBorderAction]}
              onPress={() => {
                closeAllMenus();
                navigation.navigate('Queue');
              }}
            >
              <Ionicons name="reorder-three-outline" size={20} color={COLORS.textPrimary} />
              <Text style={styles.sheetActionText}>View Queue ({queue.length})</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={showPlaylistPicker}
        transparent
        animationType="fade"
        onRequestClose={closeAllMenus}
      >
        <Pressable style={styles.backdrop} onPress={closeAllMenus}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.pickerTitle}>Add to Playlist</Text>
            {allPlaylists.length === 0 ? (
              <View style={styles.emptyPickerState}>
                <Ionicons name="musical-notes-outline" size={22} color={COLORS.textMuted} />
                <Text style={styles.emptyPickerText}>No playlists yet. Create one in Library.</Text>
              </View>
            ) : (
              <ScrollView style={styles.playlistList} showsVerticalScrollIndicator={false}>
                {allPlaylists.map((playlist) => (
                  <TouchableOpacity
                    key={playlist.id}
                    style={styles.playlistAction}
                    onPress={() => handleAddToPlaylist(playlist)}
                  >
                    <Image source={{ uri: playlist.artwork }} style={styles.playlistThumb} />
                    <View style={styles.playlistTextWrap}>
                      <Text style={styles.playlistName} numberOfLines={1}>{playlist.name}</Text>
                      <Text style={styles.playlistCount}>{playlist.songs.length} songs</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={!!toastMessage}
        transparent
        animationType="fade"
        onRequestClose={() => setToastMessage('')}
      >
        <View style={styles.toastWrap} pointerEvents="none">
          <View style={styles.toastPill}>
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: StatusBar.currentHeight || 44,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SIZES.md,
  },
  emptyText: {
    fontSize: SIZES.fontXxl,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  emptySubText: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
  },
  emptyButton: {
    marginTop: SIZES.md,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.md,
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radiusFull,
  },
  emptyButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: SIZES.fontLg,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES.sm,
  },
  headerBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: { alignItems: 'center' },
  headerLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '700',
    letterSpacing: 2,
  },
  headerAlbum: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    maxWidth: width * 0.5,
  },

  /* Artwork */
  artworkContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkWrapper: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    borderRadius: ARTWORK_SIZE / 2,
    overflow: 'hidden',
    ...SHADOWS.glow,
  },
  artwork: {
    width: '100%',
    height: '100%',
    borderRadius: ARTWORK_SIZE / 2,
  },
  artworkCenter: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.backgroundDark,
    top: ARTWORK_SIZE / 2 - 14,
    left: ARTWORK_SIZE / 2 - 14,
    borderWidth: 3,
    borderColor: COLORS.surface,
  },
  artworkGlow: {
    position: 'absolute',
    width: ARTWORK_SIZE + 40,
    height: ARTWORK_SIZE + 40,
    borderRadius: (ARTWORK_SIZE + 40) / 2,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(233, 30, 99, 0.15)',
  },

  /* Bottom section — pushed to bottom */
  bottomSection: {
    paddingHorizontal: SIZES.lg,
    paddingBottom: 30,
  },

  /* Song info */
  songInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  songInfoText: { flex: 1 },
  songTitle: {
    fontSize: 22,
    color: COLORS.textPrimary,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  songArtist: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  likeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* Progress */
  progressSection: {
    marginBottom: 8,
  },
  progressBar: {
    height: 28,
    justifyContent: 'center',
  },
  progressTrack: {
    height: 4,
    backgroundColor: COLORS.surface,
    borderRadius: 2,
    overflow: 'visible',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressThumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
    top: -5,
    marginLeft: -7,
    ...SHADOWS.small,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
  },

  /* Controls */
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  sideBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipBtn: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    ...SHADOWS.glow,
  },
  playGrad: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },
  repeatBadge: {
    position: 'absolute',
    top: 6,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  repeatBadgeText: {
    fontSize: 8,
    color: COLORS.white,
    fontWeight: '700',
  },

  /* Bottom row */
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
    paddingTop: 6,
  },
  bottomBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },

  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceLight,
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.lg,
    paddingBottom: SIZES.xl,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.md,
  },
  sheetArtwork: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: SIZES.sm,
  },
  sheetInfo: {
    flex: 1,
  },
  sheetTitle: {
    fontSize: SIZES.fontLg,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  sheetSubtitle: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  sheetAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    paddingVertical: SIZES.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceLight,
  },
  sheetActionText: {
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  noBorderAction: {
    borderBottomWidth: 0,
  },
  pickerTitle: {
    fontSize: SIZES.fontLg,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: SIZES.md,
  },
  emptyPickerState: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    paddingVertical: SIZES.md,
  },
  emptyPickerText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontMd,
  },
  playlistList: {
    maxHeight: 320,
  },
  playlistAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.sm,
  },
  playlistThumb: {
    width: 42,
    height: 42,
    borderRadius: 8,
    marginRight: SIZES.sm,
  },
  playlistTextWrap: {
    flex: 1,
  },
  playlistName: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontMd,
    fontWeight: '600',
  },
  playlistCount: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontSm,
    marginTop: 1,
  },
  toastWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 110,
  },
  toastPill: {
    backgroundColor: COLORS.surfaceHighlight,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.surfaceLight,
  },
  toastText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontSm,
    fontWeight: '600',
  },
});
