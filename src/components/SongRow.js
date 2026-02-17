import React, { useMemo, useState } from 'react';
import { Alert } from 'react-native';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../context/MusicContext';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { formatTime } from '../utils/helpers';

export default function SongRow({ song, onPress, index, showIndex, isActive, dimmed }) {
  const {
    toggleLike,
    isLiked,
    playSong,
    isDownloaded,
    downloadSong,
    removeDownloadedSong,
    currentSong,
    playlists,
    userPlaylists,
    addToPlaylist,
    addToQueue,
    playNext,
  } = useMusic();
  const isCurrent = currentSong?.id === song.id;
  const liked = isLiked(song.id);
  const downloaded = isDownloaded(song.id);
  const [showMenu, setShowMenu] = useState(false);
  const [showPlaylistPicker, setShowPlaylistPicker] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const allPlaylists = useMemo(() => [...playlists, ...userPlaylists], [playlists, userPlaylists]);

  const handleMorePress = () => {
    setShowMenu(true);
  };

  const showPlaylistOptions = () => {
    if (allPlaylists.length === 0) {
      setShowMenu(false);
      Alert.alert('No Playlists', 'Create a playlist first in Library to add songs.');
      return;
    }
    setShowMenu(false);
    setShowPlaylistPicker(true);
  };

  const handleAddToPlaylist = (playlist) => {
    addToPlaylist(playlist.id, song.id);
    setShowPlaylistPicker(false);
    showToast(`Added to ${playlist.name}`);
  };

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(''), 1600);
  };

  const closeAllMenus = () => {
    setShowMenu(false);
    setShowPlaylistPicker(false);
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isActive && styles.activeContainer,
        dimmed && styles.dimmedContainer,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {showIndex && index ? (
        <Text style={[styles.index, isCurrent && styles.activeIndex]}>
          {isCurrent ? '♪' : index}
        </Text>
      ) : null}
      <Image source={{ uri: song.artwork }} style={styles.artwork} />
      <View style={styles.info}>
        <Text
          style={[styles.title, isCurrent && styles.activeTitle]}
          numberOfLines={1}
        >
          {song.title}
        </Text>
        <View style={styles.metaRow}>
          {liked && (
            <Ionicons name="heart" size={12} color={COLORS.accent} style={{ marginRight: 4 }} />
          )}
          <Text style={styles.artist} numberOfLines={1}>
            {song.artist}
          </Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.duration}>{formatTime(song.duration)}</Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.likeBtn}
        onPress={() => toggleLike(song.id)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons
          name={liked ? 'heart' : 'heart-outline'}
          size={20}
          color={liked ? COLORS.accent : COLORS.textMuted}
        />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.moreBtn}
        onPress={handleMorePress}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="ellipsis-vertical" size={18} color={COLORS.textMuted} />
      </TouchableOpacity>

      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={closeAllMenus}
      >
        <Pressable style={styles.backdrop} onPress={closeAllMenus}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHeader}>
              <Image source={{ uri: song.artwork }} style={styles.sheetArtwork} />
              <View style={styles.sheetTitleWrap}>
                <Text style={styles.sheetTitle} numberOfLines={1}>{song.title}</Text>
                <Text style={styles.sheetSubtitle} numberOfLines={1}>{song.artist}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.sheetAction}
              onPress={() => {
                closeAllMenus();
                playSong(song);
              }}
            >
              <Ionicons name="play" size={20} color={COLORS.textPrimary} />
              <Text style={styles.sheetActionText}>Play Now</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetAction}
              onPress={() => {
                closeAllMenus();
                playNext(song);
              }}
            >
              <Ionicons name="play-forward" size={20} color={COLORS.textPrimary} />
              <Text style={styles.sheetActionText}>Play Next</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetAction}
              onPress={() => {
                closeAllMenus();
                addToQueue(song);
                showToast('Added to queue');
              }}
            >
              <Ionicons name="list" size={20} color={COLORS.textPrimary} />
              <Text style={styles.sheetActionText}>Add to Queue</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetAction}
              onPress={() => {
                closeAllMenus();
                toggleLike(song.id);
                showToast(liked ? 'Removed from liked' : 'Added to liked');
              }}
            >
              <Ionicons
                name={liked ? 'heart-dislike-outline' : 'heart-outline'}
                size={20}
                color={COLORS.textPrimary}
              />
              <Text style={styles.sheetActionText}>{liked ? 'Remove from Liked' : 'Add to Liked'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.sheetAction} onPress={showPlaylistOptions}>
              <Ionicons name="add-circle-outline" size={20} color={COLORS.textPrimary} />
              <Text style={styles.sheetActionText}>Add to Playlist</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetAction}
              onPress={async () => {
                closeAllMenus();
                if (downloaded) {
                  await removeDownloadedSong(song.id);
                  showToast('Removed download');
                } else {
                  const ok = await downloadSong(song.id);
                  showToast(ok ? 'Song downloaded' : 'Download failed');
                }
              }}
            >
              <Ionicons
                name={downloaded ? 'cloud-done-outline' : 'download-outline'}
                size={20}
                color={COLORS.textPrimary}
              />
              <Text style={styles.sheetActionText}>{downloaded ? 'Remove Download' : 'Download Song'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sheetAction, styles.noBorderAction]}
              onPress={() => {
                closeAllMenus();
                showToast('Share coming soon');
              }}
            >
              <Ionicons name="share-social-outline" size={20} color={COLORS.textPrimary} />
              <Text style={styles.sheetActionText}>Share Song</Text>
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
            <ScrollView style={styles.playlistList} showsVerticalScrollIndicator={false}>
              {allPlaylists.map((playlist) => (
                <TouchableOpacity
                  key={playlist.id}
                  style={styles.playlistAction}
                  onPress={() => handleAddToPlaylist(playlist)}
                >
                  <Image source={{ uri: playlist.artwork }} style={styles.playlistThumb} />
                  <View style={styles.playlistActionTextWrap}>
                    <Text style={styles.playlistActionTitle} numberOfLines={1}>{playlist.name}</Text>
                    <Text style={styles.playlistActionSubtitle}>{playlist.songs.length} songs</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={!!toastMessage} transparent animationType="fade" onRequestClose={() => setToastMessage('')}>
        <View style={styles.toastWrap} pointerEvents="none">
          <View style={styles.toastPill}>
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        </View>
      </Modal>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.sm + 2,
    gap: SIZES.md,
  },
  activeContainer: {
    backgroundColor: COLORS.primary + '15',
    borderRadius: SIZES.radiusMd,
    marginHorizontal: SIZES.sm,
    paddingHorizontal: SIZES.md,
  },
  dimmedContainer: {
    opacity: 0.5,
  },
  index: {
    width: 20,
    fontSize: SIZES.fontMd,
    color: COLORS.textMuted,
    fontWeight: '600',
    textAlign: 'center',
  },
  activeIndex: {
    color: COLORS.primary,
    fontSize: SIZES.fontLg,
  },
  artwork: {
    width: 50,
    height: 50,
    borderRadius: SIZES.radiusSm,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: 3,
  },
  activeTitle: {
    color: COLORS.primary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  artist: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
  dot: {
    color: COLORS.textMuted,
    marginHorizontal: 4,
    fontSize: SIZES.fontXs,
  },
  duration: {
    fontSize: SIZES.fontSm,
    color: COLORS.textMuted,
  },
  likeBtn: {
    padding: 4,
  },
  moreBtn: {
    padding: 4,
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
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.lg,
    paddingBottom: SIZES.xl,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceLight,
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
  sheetTitleWrap: {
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
  playlistList: {
    maxHeight: 340,
  },
  playlistAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.sm,
  },
  playlistThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
    marginRight: SIZES.sm,
  },
  playlistActionTextWrap: {
    flex: 1,
  },
  playlistActionTitle: {
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  playlistActionSubtitle: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  toastWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 120,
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
