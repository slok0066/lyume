import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../context/MusicContext';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import SongRow from '../components/SongRow';

export default function LikedSongsScreen({ navigation }) {
  const { getLikedSongs, playSong, playShuffled, downloadSongs, removeDownloadedSongs, isDownloaded } = useMusic();
  const likedSongs = getLikedSongs();
  const likedSongIds = likedSongs.map(song => song.id);
  const downloadedLikedCount = likedSongs.filter(song => isDownloaded(song.id)).length;
  const [toastMessage, setToastMessage] = useState('');
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  const [isRemovingAll, setIsRemovingAll] = useState(false);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(''), 1600);
  };

  const handleDownloadAll = async () => {
    if (!likedSongIds.length) return;
    setIsDownloadingAll(true);
    await downloadSongs(likedSongIds);
    setIsDownloadingAll(false);
    showToast('All liked songs downloaded');
  };

  const handleRemoveDownloads = async () => {
    if (!likedSongIds.length) return;
    setIsRemovingAll(true);
    await removeDownloadedSongs(likedSongIds);
    setIsRemovingAll(false);
    showToast('Removed liked songs downloads');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={COLORS.gradientBackground} style={styles.gradient}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Hero Section */}
          <LinearGradient
            colors={['#E91E63', '#C2185B', COLORS.backgroundDark]}
            style={styles.heroSection}
          >
            <Ionicons name="heart" size={60} color={COLORS.white} />
            <Text style={styles.heroTitle}>Liked Songs</Text>
            <Text style={styles.heroSubtitle}>
              {likedSongs.length} song{likedSongs.length !== 1 ? 's' : ''}
            </Text>
            <Text style={styles.heroMeta}>{downloadedLikedCount} downloaded</Text>
          </LinearGradient>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.shuffleButton}
              onPress={() => playShuffled(likedSongs)}
            >
              <LinearGradient
                colors={COLORS.gradientAccent}
                style={styles.shuffleGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="shuffle" size={20} color={COLORS.white} />
                <Text style={styles.shuffleText}>Shuffle Play</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.secondaryActions}>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={handleDownloadAll}
                disabled={!likedSongs.length || isDownloadingAll || isRemovingAll}
              >
                <Ionicons name="download-outline" size={18} color={COLORS.textPrimary} />
                <Text style={styles.secondaryBtnText}>{isDownloadingAll ? 'Downloading...' : 'Download All'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={handleRemoveDownloads}
                disabled={!likedSongs.length || isDownloadingAll || isRemovingAll}
              >
                <Ionicons name="cloud-offline-outline" size={18} color={COLORS.textPrimary} />
                <Text style={styles.secondaryBtnText}>{isRemovingAll ? 'Removing...' : 'Remove Downloads'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Songs */}
          {likedSongs.length > 0 ? (
            likedSongs.map((song, index) => (
              <SongRow
                key={song.id}
                song={song}
                index={index + 1}
                onPress={() => playSong(song, likedSongs)}
                showIndex
              />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="heart-outline" size={60} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>No liked songs yet</Text>
              <Text style={styles.emptySubText}>
                Tap the heart icon on any song to add it here
              </Text>
            </View>
          )}

          <View style={{ height: 140 }} />
        </ScrollView>

        <Modal visible={!!toastMessage} transparent animationType="fade" onRequestClose={() => setToastMessage('')}>
          <View style={styles.toastWrap} pointerEvents="none">
            <View style={styles.toastPill}>
              <Text style={styles.toastText}>{toastMessage}</Text>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundDark,
  },
  gradient: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SIZES.lg,
    paddingTop: (StatusBar.currentHeight || 44) + SIZES.sm,
    zIndex: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: SIZES.xl,
    paddingBottom: SIZES.xxl,
    marginTop: -40,
    paddingTop: SIZES.xxl,
  },
  heroTitle: {
    fontSize: SIZES.fontHero,
    color: COLORS.white,
    fontWeight: '800',
    marginTop: SIZES.md,
  },
  heroSubtitle: {
    fontSize: SIZES.fontLg,
    color: 'rgba(255,255,255,0.7)',
    marginTop: SIZES.xs,
  },
  heroMeta: {
    fontSize: SIZES.fontSm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  actions: {
    paddingHorizontal: SIZES.lg,
    marginTop: -SIZES.lg,
    marginBottom: SIZES.lg,
    gap: SIZES.sm,
  },
  shuffleButton: {
    borderRadius: SIZES.radiusFull,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  shuffleGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.md,
    gap: SIZES.sm,
  },
  shuffleText: {
    fontSize: SIZES.fontLg,
    color: COLORS.white,
    fontWeight: '700',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: SIZES.sm,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceLight,
    borderRadius: SIZES.radiusLg,
    paddingVertical: 12,
  },
  secondaryBtnText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontSm,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: SIZES.xxl * 2,
    gap: SIZES.sm,
  },
  emptyText: {
    fontSize: SIZES.fontXl,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  emptySubText: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SIZES.xxl,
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
