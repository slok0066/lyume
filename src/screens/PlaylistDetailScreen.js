import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../context/MusicContext';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { getPlaylistDuration } from '../utils/helpers';
import { PLAYLISTS } from '../data/songs';
import SongRow from '../components/SongRow';

export default function PlaylistDetailScreen({ navigation, route }) {
  const { playlist: routePlaylist } = route.params;
  const {
    songs,
    playlists,
    userPlaylists,
    playSong,
    playShuffled,
    getPlaylistSongs,
    deletePlaylist,
    downloadPlaylist,
    removePlaylistDownloads,
    isDownloaded,
  } = useMusic();

  const currentPlaylist = [...PLAYLISTS, ...playlists, ...userPlaylists].find(
    (item) => item.id === routePlaylist.id
  ) || routePlaylist;

  const playlistSongs = getPlaylistSongs(currentPlaylist);
  const isUserPlaylist = currentPlaylist.id?.startsWith('user_pl_');
  const downloadedCount = playlistSongs.filter(song => isDownloaded(song.id)).length;

  const handlePlaylistMenu = () => {
    const buttons = [
      {
        text: 'Download All Songs',
        onPress: () => {
          downloadPlaylist(currentPlaylist);
          Alert.alert('Done', 'Playlist songs downloaded');
        },
      },
      {
        text: 'Remove All Downloads',
        onPress: () => {
          removePlaylistDownloads(currentPlaylist);
          Alert.alert('Done', 'Playlist downloads removed');
        },
      },
      {
        text: 'Shuffle Play',
        onPress: () => playShuffled(playlistSongs),
      },
    ];

    if (isUserPlaylist) {
      buttons.push({
        text: 'Delete Playlist',
        style: 'destructive',
        onPress: () => {
          Alert.alert('Delete Playlist', `Delete "${currentPlaylist.name}"?`, [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => {
                deletePlaylist(currentPlaylist.id);
                navigation.goBack();
              },
            },
          ]);
        },
      });
    }

    buttons.push({ text: 'Cancel', style: 'cancel' });

    Alert.alert(currentPlaylist.name, `${playlistSongs.length} songs • ${downloadedCount} downloaded`, buttons);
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
            <TouchableOpacity
              style={styles.backBtn}
              onPress={handlePlaylistMenu}
            >
              <Ionicons name="ellipsis-horizontal" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Playlist Art */}
          <View style={styles.artContainer}>
            <Image
              source={{ uri: currentPlaylist.artwork }}
              style={styles.artwork}
            />
            <View style={styles.artOverlay} />
          </View>

          {/* Playlist Info */}
          <View style={styles.infoContainer}>
            <Text style={styles.playlistName}>{currentPlaylist.name}</Text>
            {currentPlaylist.description ? (
              <Text style={styles.playlistDesc}>{currentPlaylist.description}</Text>
            ) : null}
            <Text style={styles.playlistMeta}>
              {playlistSongs.length} songs • {getPlaylistDuration(playlistSongs)} • {downloadedCount} downloaded
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.shuffleButton}
              onPress={() => playShuffled(playlistSongs)}
            >
              <LinearGradient
                colors={COLORS.gradientPrimary}
                style={styles.shuffleGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="shuffle" size={20} color={COLORS.white} />
                <Text style={styles.shuffleText}>Shuffle</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.playButton}
              onPress={() => {
                if (playlistSongs.length > 0) {
                  playSong(playlistSongs[0], playlistSongs);
                }
              }}
            >
              <View style={styles.playCircle}>
                <Ionicons name="play" size={24} color={COLORS.white} style={{ marginLeft: 3 }} />
              </View>
            </TouchableOpacity>
          </View>

          {/* Songs */}
          <View style={styles.songsList}>
            {playlistSongs.map((song, index) => (
              <SongRow
                key={song.id}
                song={song}
                index={index + 1}
                onPress={() => playSong(song, playlistSongs)}
                showIndex
              />
            ))}
          </View>

          <View style={{ height: 140 }} />
        </ScrollView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingTop: (StatusBar.currentHeight || 44) + SIZES.sm,
    zIndex: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  artContainer: {
    alignItems: 'center',
    marginTop: -20,
    marginBottom: SIZES.lg,
  },
  artwork: {
    width: 220,
    height: 220,
    borderRadius: SIZES.radiusXl,
    ...SHADOWS.large,
  },
  artOverlay: {
    position: 'absolute',
    bottom: -10,
    width: 180,
    height: 20,
    backgroundColor: COLORS.primary + '20',
    borderRadius: 100,
    filter: 'blur(10)',
  },
  infoContainer: {
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    marginBottom: SIZES.lg,
  },
  playlistName: {
    fontSize: SIZES.fontTitle,
    color: COLORS.textPrimary,
    fontWeight: '800',
    textAlign: 'center',
  },
  playlistDesc: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
    marginTop: SIZES.xs,
    textAlign: 'center',
  },
  playlistMeta: {
    fontSize: SIZES.fontSm,
    color: COLORS.textMuted,
    marginTop: SIZES.sm,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SIZES.lg,
    marginBottom: SIZES.xl,
    paddingHorizontal: SIZES.lg,
  },
  shuffleButton: {
    flex: 1,
    borderRadius: SIZES.radiusFull,
    overflow: 'hidden',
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
    fontWeight: '600',
  },
  playButton: {
    ...SHADOWS.glow,
  },
  playCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  songsList: {
    paddingTop: SIZES.sm,
  },
});
