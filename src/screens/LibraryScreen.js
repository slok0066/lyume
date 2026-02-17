import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  TextInput,
  Modal,
  StatusBar,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../context/MusicContext';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import SongRow from '../components/SongRow';
import PlaylistCard from '../components/PlaylistCard';

export default function LibraryScreen({ navigation }) {
  const {
    songs,
    playlists,
    likedSongs,
    getLikedSongs,
    playSong,
    playShuffled,
    userPlaylists,
    createPlaylist,
    deletePlaylist,
    getRecentlyPlayed,
    recentlyPlayed,
    getPlaylistSongs,
  } = useMusic();

  const [activeTab, setActiveTab] = useState('playlists');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');

  const liked = getLikedSongs();
  const allPlaylists = [...playlists, ...userPlaylists];

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      createPlaylist(newPlaylistName.trim(), newPlaylistDesc.trim());
      setNewPlaylistName('');
      setNewPlaylistDesc('');
      setShowCreateModal(false);
    }
  };

  const handleDeletePlaylist = (playlist) => {
    Alert.alert(
      'Delete Playlist',
      `Are you sure you want to delete "${playlist.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deletePlaylist(playlist.id),
        },
      ]
    );
  };

  const tabs = [
    { key: 'playlists', label: 'Playlists', icon: 'musical-notes' },
    { key: 'songs', label: 'Songs', icon: 'disc' },
    { key: 'artists', label: 'Artists', icon: 'people' },
    { key: 'albums', label: 'Albums', icon: 'albums' },
  ];

  const renderTabs = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.tabsContainer}
      contentContainerStyle={styles.tabsContent}
    >
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[styles.tab, activeTab === tab.key && styles.activeTab]}
          onPress={() => setActiveTab(tab.key)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={tab.icon}
            size={16}
            color={activeTab === tab.key ? COLORS.white : COLORS.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === tab.key && styles.activeTabText,
            ]}
          >
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderLikedSongsCard = () => (
    <TouchableOpacity
      style={styles.likedSongsCard}
      onPress={() => navigation.navigate('LikedSongs')}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={COLORS.gradientAccent}
        style={styles.likedSongsGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Ionicons name="heart" size={32} color={COLORS.white} />
        <View style={styles.likedSongsInfo}>
          <Text style={styles.likedSongsTitle}>Liked Songs</Text>
          <Text style={styles.likedSongsCount}>{liked.length} songs</Text>
        </View>
        <TouchableOpacity
          style={styles.shuffleBtn}
          onPress={() => playShuffled(liked)}
        >
          <Ionicons name="shuffle" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderPlaylists = () => (
    <View>
      {renderLikedSongsCard()}
      <TouchableOpacity
        style={styles.createPlaylistBtn}
        onPress={() => setShowCreateModal(true)}
      >
        <View style={styles.createPlaylistIcon}>
          <Ionicons name="add" size={28} color={COLORS.primary} />
        </View>
        <Text style={styles.createPlaylistText}>Create Playlist</Text>
      </TouchableOpacity>
      {allPlaylists.map((playlist) => (
        <TouchableOpacity
          key={playlist.id}
          style={styles.playlistRow}
          onPress={() => navigation.navigate('PlaylistDetail', { playlist })}
          onLongPress={() => {
            if (playlist.id.startsWith('user_')) {
              handleDeletePlaylist(playlist);
            }
          }}
          activeOpacity={0.7}
        >
          <Image source={{ uri: playlist.artwork }} style={styles.playlistRowImage} />
          <View style={styles.playlistRowInfo}>
            <Text style={styles.playlistRowName} numberOfLines={1}>{playlist.name}</Text>
            <Text style={styles.playlistRowCount}>
              {playlist.songs.length} songs • Playlist
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderSongs = () => (
    <View>
      <TouchableOpacity
        style={styles.shuffleAllBtn}
        onPress={() => playShuffled()}
      >
        <LinearGradient
          colors={COLORS.gradientPrimary}
          style={styles.shuffleAllGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Ionicons name="shuffle" size={20} color={COLORS.white} />
          <Text style={styles.shuffleAllText}>Shuffle All ({songs.length} songs)</Text>
        </LinearGradient>
      </TouchableOpacity>
      {songs.map((song) => (
        <SongRow
          key={song.id}
          song={song}
          onPress={() => playSong(song)}
        />
      ))}
    </View>
  );

  const getArtists = () => {
    const artistMap = {};
    songs.forEach(song => {
      if (!artistMap[song.artist]) {
        artistMap[song.artist] = {
          name: song.artist,
          songs: [],
          artwork: song.artwork,
        };
      }
      artistMap[song.artist].songs.push(song);
    });
    return Object.values(artistMap);
  };

  const getAlbums = () => {
    const albumMap = {};
    songs.forEach(song => {
      if (!albumMap[song.album]) {
        albumMap[song.album] = {
          name: song.album,
          artist: song.artist,
          songs: [],
          artwork: song.artwork,
        };
      }
      albumMap[song.album].songs.push(song);
    });
    return Object.values(albumMap);
  };

  const renderArtists = () => (
    <View>
      {getArtists().map((artist, index) => (
        <TouchableOpacity
          key={index}
          style={styles.artistRow}
          activeOpacity={0.7}
          onPress={() => playSong(artist.songs[0], artist.songs)}
        >
          <Image
            source={{ uri: artist.artwork }}
            style={styles.artistAvatar}
          />
          <View style={styles.artistInfo}>
            <Text style={styles.artistName}>{artist.name}</Text>
            <Text style={styles.artistSongCount}>
              {artist.songs.length} song{artist.songs.length > 1 ? 's' : ''}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => playShuffled(artist.songs)}
          >
            <Ionicons name="play-circle" size={32} color={COLORS.primary} />
          </TouchableOpacity>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderAlbums = () => (
    <View style={styles.albumGrid}>
      {getAlbums().map((album, index) => (
        <TouchableOpacity
          key={index}
          style={styles.albumCard}
          activeOpacity={0.7}
          onPress={() => playSong(album.songs[0], album.songs)}
        >
          <Image source={{ uri: album.artwork }} style={styles.albumImage} />
          <Text style={styles.albumName} numberOfLines={1}>{album.name}</Text>
          <Text style={styles.albumArtist} numberOfLines={1}>{album.artist}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'playlists':
        return renderPlaylists();
      case 'songs':
        return renderSongs();
      case 'artists':
        return renderArtists();
      case 'albums':
        return renderAlbums();
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={COLORS.gradientBackground} style={styles.gradient}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Your Library</Text>
            <TouchableOpacity style={styles.headerBtn}>
              <Ionicons name="search" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          {renderTabs()}
          {renderContent()}

          <View style={{ height: 140 }} />
        </ScrollView>
      </LinearGradient>

      {/* Create Playlist Modal */}
      <Modal
        visible={showCreateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create Playlist</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Playlist name"
              placeholderTextColor={COLORS.textMuted}
              value={newPlaylistName}
              onChangeText={setNewPlaylistName}
              autoFocus
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Description (optional)"
              placeholderTextColor={COLORS.textMuted}
              value={newPlaylistDesc}
              onChangeText={setNewPlaylistDesc}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalCreateBtn,
                  !newPlaylistName.trim() && styles.modalCreateBtnDisabled,
                ]}
                onPress={handleCreatePlaylist}
                disabled={!newPlaylistName.trim()}
              >
                <Text style={styles.modalCreateText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  scrollContent: {
    paddingTop: StatusBar.currentHeight || 44,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.md,
    paddingBottom: SIZES.sm,
  },
  headerTitle: {
    fontSize: SIZES.fontTitle,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabsContainer: {
    marginBottom: SIZES.md,
  },
  tabsContent: {
    paddingHorizontal: SIZES.lg,
    gap: SIZES.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radiusFull,
    backgroundColor: COLORS.surface,
    gap: 6,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: SIZES.fontSm,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  activeTabText: {
    color: COLORS.white,
  },
  likedSongsCard: {
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
    borderRadius: SIZES.radiusLg,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  likedSongsGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SIZES.lg,
    gap: SIZES.md,
  },
  likedSongsInfo: {
    flex: 1,
  },
  likedSongsTitle: {
    fontSize: SIZES.fontXl,
    color: COLORS.white,
    fontWeight: '700',
  },
  likedSongsCount: {
    fontSize: SIZES.fontSm,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  shuffleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  createPlaylistBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
    gap: SIZES.md,
  },
  createPlaylistIcon: {
    width: 56,
    height: 56,
    borderRadius: SIZES.radiusSm,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createPlaylistText: {
    fontSize: SIZES.fontLg,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  playlistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.sm,
    gap: SIZES.md,
  },
  playlistRowImage: {
    width: 56,
    height: 56,
    borderRadius: SIZES.radiusSm,
  },
  playlistRowInfo: {
    flex: 1,
  },
  playlistRowName: {
    fontSize: SIZES.fontLg,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  playlistRowCount: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  shuffleAllBtn: {
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
    borderRadius: SIZES.radiusFull,
    overflow: 'hidden',
  },
  shuffleAllGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.md,
    gap: SIZES.sm,
  },
  shuffleAllText: {
    fontSize: SIZES.fontMd,
    color: COLORS.white,
    fontWeight: '600',
  },
  artistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.sm,
    gap: SIZES.md,
  },
  artistAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  artistInfo: {
    flex: 1,
  },
  artistName: {
    fontSize: SIZES.fontLg,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  artistSongCount: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  albumGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SIZES.lg,
    gap: SIZES.md,
  },
  albumCard: {
    width: '47%',
    marginBottom: SIZES.md,
  },
  albumImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: SIZES.radiusMd,
    marginBottom: SIZES.sm,
  },
  albumName: {
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  albumArtist: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.lg,
  },
  modalContent: {
    width: '100%',
    backgroundColor: COLORS.backgroundCard,
    borderRadius: SIZES.radiusXl,
    padding: SIZES.xl,
  },
  modalTitle: {
    fontSize: SIZES.fontXxl,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: SIZES.lg,
    textAlign: 'center',
  },
  modalInput: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMd,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.md,
    color: COLORS.textPrimary,
    fontSize: SIZES.fontLg,
    marginBottom: SIZES.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SIZES.md,
    marginTop: SIZES.md,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: SIZES.md,
    borderRadius: SIZES.radiusFull,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  modalCancelText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
    fontSize: SIZES.fontLg,
  },
  modalCreateBtn: {
    flex: 1,
    paddingVertical: SIZES.md,
    borderRadius: SIZES.radiusFull,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  modalCreateBtnDisabled: {
    opacity: 0.5,
  },
  modalCreateText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: SIZES.fontLg,
  },
});
