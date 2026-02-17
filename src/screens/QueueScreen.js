import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../context/MusicContext';
import { COLORS, SIZES } from '../utils/theme';
import SongRow from '../components/SongRow';

export default function QueueScreen({ navigation }) {
  const { queue, currentIndex, currentSong, playSong } = useMusic();

  const upNext = queue.slice(currentIndex + 1);
  const played = queue.slice(0, currentIndex);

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
              <Ionicons name="chevron-down" size={28} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Queue</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Now Playing */}
          {currentSong && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Now Playing</Text>
              <SongRow
                song={currentSong}
                onPress={() => {}}
                isActive
              />
            </View>
          )}

          {/* Up Next */}
          {upNext.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Up Next ({upNext.length})
              </Text>
              {upNext.map((song, index) => (
                <SongRow
                  key={`next-${song.id}-${index}`}
                  song={song}
                  index={index + 1}
                  onPress={() => playSong(song, queue)}
                  showIndex
                />
              ))}
            </View>
          )}

          {/* Previously Played */}
          {played.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Previously Played ({played.length})
              </Text>
              {played.map((song, index) => (
                <SongRow
                  key={`prev-${song.id}-${index}`}
                  song={song}
                  onPress={() => playSong(song, queue)}
                  dimmed
                />
              ))}
            </View>
          )}

          {queue.length === 0 && (
            <View style={styles.emptyContainer}>
              <Ionicons name="list-outline" size={60} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>Queue is empty</Text>
              <Text style={styles.emptySubText}>
                Play a song to build your queue
              </Text>
            </View>
          )}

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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.lg,
    paddingTop: (StatusBar.currentHeight || 44) + SIZES.sm,
    paddingBottom: SIZES.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: SIZES.fontXl,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  section: {
    marginBottom: SIZES.lg,
  },
  sectionTitle: {
    fontSize: SIZES.fontLg,
    color: COLORS.textSecondary,
    fontWeight: '600',
    paddingHorizontal: SIZES.lg,
    marginBottom: SIZES.sm,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: SIZES.xxl * 3,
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
  },
});
