import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../context/MusicContext';
import { COLORS, SIZES, SHADOWS } from '../utils/theme';
import { getGreeting } from '../utils/helpers';
import { PLAYLISTS, GENRES } from '../data/songs';
import SongCard from '../components/SongCard';
import PlaylistCard from '../components/PlaylistCard';

const { width } = Dimensions.get('window');
const APP_LOGO = require('../../assets/icon.png');

export default function HomeScreen({ navigation }) {
  const { playSong, playShuffled, songs, getRecentlyPlayed, recentlyPlayed, isLoading } = useMusic();

  const recentSongs = recentlyPlayed.length > 0
    ? getRecentlyPlayed()
    : songs.slice(0, 10);

  const topCharts = songs.slice(0, 20);

  if (isLoading && songs.length === 0) {
     return (
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
            <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
     );
  }

  const renderSectionHeader = (title, onSeeAll) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderQuickPlay = () => (
    <View style={styles.quickPlayContainer}>
      {songs.slice(0, 4).map((song) => (
        <TouchableOpacity
          key={song.id}
          style={styles.quickPlayItem}
          onPress={() => playSong(song)}
          activeOpacity={0.7}
        >
          <Image source={{ uri: song.artwork }} style={styles.quickPlayImage} />
          <View style={styles.quickPlayInfo}>
            <Text style={styles.quickPlayTitle} numberOfLines={1}>{song.title}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderGenres = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.genreScroll}>
      {GENRES.map((genre) => (
        <TouchableOpacity
          key={genre.id}
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Search', { genre: genre.name })}
        >
          <LinearGradient
            colors={[genre.color, genre.color + '88']}
            style={styles.genreCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name={genre.icon} size={24} color={COLORS.white} />
            <Text style={styles.genreName}>{genre.name}</Text>
          </LinearGradient>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.backgroundDark} />
      <LinearGradient
        colors={COLORS.gradientBackground}
        style={styles.gradient}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <View style={styles.brandRow}>
                <Image source={APP_LOGO} style={styles.brandLogo} />
                <Text style={styles.brandName}>Lyume</Text>
              </View>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.headerTitle}>Discover Music</Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.headerButton}
                onPress={() => navigation.navigate('Search')}
              >
                <Ionicons name="notifications-outline" size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerButton}
                onPress={() => navigation.navigate('Settings')}
              >
                <Ionicons name="settings-outline" size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Featured Card */}
          <TouchableOpacity
            style={styles.featuredContainer}
            activeOpacity={0.85}
            onPress={() => playShuffled()}
          >
            <LinearGradient
              colors={['#E91E63', '#C2185B', '#880E4F']}
              style={styles.featuredCard}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.featuredContent}>
                <Text style={styles.featuredLabel}>DAILY MIX</Text>
                <Text style={styles.featuredTitle}>Your Personal{'\n'}Playlist</Text>
                <Text style={styles.featuredDesc}>
                  {songs.length} songs • Made for you
                </Text>
                <View style={styles.featuredButton}>
                  <Ionicons name="shuffle" size={18} color={COLORS.white} />
                  <Text style={styles.featuredButtonText}>Shuffle Play</Text>
                </View>
              </View>
              <View style={styles.featuredArt}>
                <View style={styles.featuredArtInner}>
                  <Ionicons name="musical-notes" size={60} color="rgba(255,255,255,0.3)" />
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Quick Play Grid */}
          {renderSectionHeader('Quick Picks')}
          {renderQuickPlay()}

          {/* Recently Played */}
          {renderSectionHeader('Recently Played', () => {})}
          <FlatList
            horizontal
            data={recentSongs}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <SongCard
                song={item}
                onPress={() => playSong(item, recentSongs)}
                variant="horizontal"
              />
            )}
          />

          {/* Genres */}
          {renderSectionHeader('Browse Genres')}
          {renderGenres()}

          {/* Featured Playlists */}
          {renderSectionHeader('Featured Playlists', () => navigation.navigate('Library'))}
          <FlatList
            horizontal
            data={PLAYLISTS}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <PlaylistCard
                playlist={item}
                onPress={() => navigation.navigate('PlaylistDetail', { playlist: item })}
              />
            )}
          />

          {/* Top Charts */}
          {renderSectionHeader('Top Charts', () => {})}
          <View style={styles.chartList}>
            {topCharts.slice(0, 5).map((song, index) => (
              <TouchableOpacity
                key={song.id}
                style={styles.chartItem}
                onPress={() => playSong(song, topCharts)}
                activeOpacity={0.7}
              >
                <Text style={styles.chartNumber}>{index + 1}</Text>
                <Image source={{ uri: song.artwork }} style={styles.chartImage} />
                <View style={styles.chartInfo}>
                  <Text style={styles.chartTitle} numberOfLines={1}>{song.title}</Text>
                  <Text style={styles.chartArtist} numberOfLines={1}>{song.artist}</Text>
                </View>
                <Ionicons name="play-circle" size={28} color={COLORS.primary} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Spacer for mini player */}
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
  greeting: {
    fontSize: SIZES.fontMd,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: SIZES.fontTitle,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    gap: SIZES.sm,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredContainer: {
    paddingHorizontal: SIZES.lg,
    marginTop: SIZES.md,
  },
  featuredCard: {
    borderRadius: SIZES.radiusXl,
    padding: SIZES.lg,
    flexDirection: 'row',
    overflow: 'hidden',
    minHeight: 180,
    ...SHADOWS.large,
  },
  featuredContent: {
    flex: 1,
    justifyContent: 'center',
  },
  featuredLabel: {
    fontSize: SIZES.fontXs,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
    letterSpacing: 2,
    marginBottom: SIZES.sm,
  },
  featuredTitle: {
    fontSize: SIZES.fontXxl,
    color: COLORS.white,
    fontWeight: '800',
    lineHeight: 30,
    marginBottom: SIZES.sm,
  },
  featuredDesc: {
    fontSize: SIZES.fontSm,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: SIZES.md,
  },
  featuredButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radiusFull,
    alignSelf: 'flex-start',
    gap: 6,
  },
  featuredButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: SIZES.fontSm,
  },
  featuredArt: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
  },
  featuredArtInner: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    marginTop: SIZES.xl,
    marginBottom: SIZES.md,
  },
  sectionTitle: {
    fontSize: SIZES.fontXl,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  seeAll: {
    fontSize: SIZES.fontMd,
    color: COLORS.primary,
    fontWeight: '600',
  },
  quickPlayContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SIZES.lg,
    gap: SIZES.sm,
  },
  quickPlayItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusSm,
    width: (width - SIZES.lg * 2 - SIZES.sm) / 2,
    overflow: 'hidden',
    height: 56,
  },
  quickPlayImage: {
    width: 56,
    height: 56,
  },
  quickPlayInfo: {
    flex: 1,
    paddingHorizontal: SIZES.sm,
  },
  quickPlayTitle: {
    fontSize: SIZES.fontSm,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  horizontalList: {
    paddingHorizontal: SIZES.lg,
    gap: SIZES.md,
  },
  genreScroll: {
    paddingHorizontal: SIZES.lg,
  },
  genreCard: {
    width: 110,
    height: 70,
    borderRadius: SIZES.radiusMd,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.sm,
    gap: 4,
  },
  genreName: {
    fontSize: SIZES.fontXs,
    color: COLORS.white,
    fontWeight: '600',
  },
  chartList: {
    paddingHorizontal: SIZES.lg,
  },
  chartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.sm,
    gap: SIZES.md,
  },
  chartNumber: {
    fontSize: SIZES.fontXl,
    color: COLORS.textMuted,
    fontWeight: '700',
    width: 24,
    textAlign: 'center',
  },
  chartImage: {
    width: 50,
    height: 50,
    borderRadius: SIZES.radiusSm,
  },
  chartInfo: {
    flex: 1,
  },
  chartTitle: {
    fontSize: SIZES.fontMd,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  chartArtist: {
    fontSize: SIZES.fontSm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  brandLogo: {
    width: 26,
    height: 26,
    borderRadius: 6,
    marginRight: 8,
  },
  brandName: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontLg,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
