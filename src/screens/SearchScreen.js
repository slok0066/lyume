import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StatusBar,
  ActivityIndicator,
  Dimensions,
  Image,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useMusic } from '../context/MusicContext';
import { COLORS, SIZES } from '../utils/theme';
import SongRow from '../components/SongRow';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 10;
const CARD_WIDTH = (SCREEN_WIDTH - SIZES.lg * 2 - CARD_GAP) / 2;

// ── Premium genre / mood / category data ────────────────────────────
const BROWSE_GENRES = [
  { id: 'g1',  name: 'Pop',         gradient: ['#E91E63', '#880E4F'], icon: 'musical-notes' },
  { id: 'g2',  name: 'Hip-Hop',     gradient: ['#FF6D00', '#BF360C'], icon: 'mic' },
  { id: 'g3',  name: 'Rock',        gradient: ['#D50000', '#B71C1C'], icon: 'flame' },
  { id: 'g4',  name: 'R&B',         gradient: ['#AA00FF', '#6200EA'], icon: 'heart' },
  { id: 'g5',  name: 'Electronic',  gradient: ['#00BCD4', '#006064'], icon: 'flash' },
  { id: 'g6',  name: 'Jazz',        gradient: ['#FFD600', '#F57F17'], icon: 'cafe' },
  { id: 'g7',  name: 'Classical',   gradient: ['#5C6BC0', '#283593'], icon: 'book' },
  { id: 'g8',  name: 'Lo-fi',       gradient: ['#26A69A', '#004D40'], icon: 'headset' },
  { id: 'g9',  name: 'Country',     gradient: ['#8D6E63', '#4E342E'], icon: 'sunny' },
  { id: 'g10', name: 'Reggaeton',   gradient: ['#F44336', '#C62828'], icon: 'radio' },
  { id: 'g11', name: 'Bollywood',   gradient: ['#E91E63', '#AD1457'], icon: 'film' },
  { id: 'g12', name: 'K-Pop',       gradient: ['#EC407A', '#7B1FA2'], icon: 'sparkles' },
];

const MOODS = [
  { id: 'm1', name: 'Chill',        query: 'chill relax',   icon: 'leaf',          color: '#00BFA5' },
  { id: 'm2', name: 'Workout',      query: 'workout gym',   icon: 'barbell',       color: '#FF6D00' },
  { id: 'm3', name: 'Party',        query: 'party dance',   icon: 'beer',          color: '#D500F9' },
  { id: 'm4', name: 'Sad',          query: 'sad emotional',  icon: 'rainy',         color: '#448AFF' },
  { id: 'm5', name: 'Romance',      query: 'romantic love',  icon: 'heart-circle',  color: '#FF1744' },
  { id: 'm6', name: 'Focus',        query: 'focus study',    icon: 'glasses',       color: '#00E5FF' },
];

const QUICK_SEARCHES = [
  'Arijit Singh', 'Taylor Swift', 'Drake', 'The Weeknd',
  'Dua Lipa', 'BTS', 'Ed Sheeran', 'Bad Bunny',
];

export default function SearchScreen({ navigation, route }) {
  const { songs, searchResults, playSong, search, isSearchLoading } = useMusic();
  const [searchQuery, setSearchQuery] = useState(route?.params?.genre || '');
  const [activeFilter, setActiveFilter] = useState('all');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'songs', label: 'Songs' },
    { key: 'artists', label: 'Artists' },
    { key: 'albums', label: 'Albums' },
  ];

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);

  // Debounced search — fires API call after 400ms
  useEffect(() => {
    const timer = setTimeout(() => {
      const q = searchQuery.trim();
      if (q.length > 0) {
        search(q);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const filteredResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    if (activeFilter === 'all') return searchResults;

    const query = searchQuery.toLowerCase();
    return searchResults.filter(song => {
      switch (activeFilter) {
        case 'songs':   return (song.title  || '').toLowerCase().includes(query);
        case 'artists': return (song.artist || '').toLowerCase().includes(query);
        case 'albums':  return (song.album  || '').toLowerCase().includes(query);
        default: return true;
      }
    });
  }, [searchQuery, activeFilter, searchResults]);

  /* ── Browse All (no query) ──────────────────────────────────── */
  const renderBrowse = () => (
    <Animated.ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 150 }}
      style={{ opacity: fadeAnim }}
    >
      {/* Quick search chips */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Quick Picks</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {QUICK_SEARCHES.map((name) => (
          <TouchableOpacity
            key={name}
            style={styles.quickChip}
            activeOpacity={0.7}
            onPress={() => setSearchQuery(name)}
          >
            <Ionicons name="search" size={14} color={COLORS.primary} />
            <Text style={styles.quickChipText}>{name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Moods & Vibes */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Moods & Vibes</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.moodRow}
      >
        {MOODS.map((mood) => (
          <TouchableOpacity
            key={mood.id}
            activeOpacity={0.7}
            onPress={() => setSearchQuery(mood.query)}
            style={[styles.moodCard, { borderColor: mood.color + '40' }]}
          >
            <View style={[styles.moodIcon, { backgroundColor: mood.color + '20' }]}>
              <Ionicons name={mood.icon} size={22} color={mood.color} />
            </View>
            <Text style={styles.moodName}>{mood.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Browse All Genres */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Browse All</Text>
      </View>
      <View style={styles.genreGrid}>
        {BROWSE_GENRES.map((genre) => (
          <TouchableOpacity
            key={genre.id}
            activeOpacity={0.75}
            onPress={() => setSearchQuery(genre.name)}
          >
            <LinearGradient
              colors={genre.gradient}
              style={styles.genreCard}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.genreName}>{genre.name}</Text>
              <Ionicons
                name={genre.icon}
                size={38}
                color="rgba(255,255,255,0.25)"
                style={styles.genreIcon}
              />
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>

      {/* Trending Now — top 8 songs */}
      {songs.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Trending Now</Text>
            <Ionicons name="trending-up" size={20} color={COLORS.primary} />
          </View>
          {songs.slice(0, 8).map((song, index) => (
            <SongRow
              key={song.id}
              song={song}
              onPress={() => playSong(song, songs)}
              showIndex
              index={index + 1}
            />
          ))}
        </>
      )}
    </Animated.ScrollView>
  );

  /* ── Search results ─────────────────────────────────────────── */
  const renderResultItem = ({ item }) => (
    <SongRow song={item} onPress={() => playSong(item, filteredResults)} />
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={COLORS.gradientBackground} style={styles.gradient}>
        <View style={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Search</Text>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
              <Ionicons name="search" size={20} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="What do you want to listen to?"
                placeholderTextColor={COLORS.textMuted}
                value={searchQuery}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  setActiveFilter('all');
                }}
                returnKeyType="search"
                autoCorrect={false}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color={COLORS.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Filters (visible only when searching) */}
          {searchQuery.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filtersContainer}
              contentContainerStyle={styles.filtersContent}
            >
              {filters.map((filter) => (
                <TouchableOpacity
                  key={filter.key}
                  style={[
                    styles.filterChip,
                    activeFilter === filter.key && styles.activeFilterChip,
                  ]}
                  onPress={() => setActiveFilter(filter.key)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      activeFilter === filter.key && styles.activeFilterText,
                    ]}
                  >
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {/* Results or Browse */}
          {searchQuery.length > 0 ? (
            <View style={styles.resultsContainer}>
              {isSearchLoading ? (
                <View style={styles.loadingWrap}>
                  <ActivityIndicator color={COLORS.primary} size="large" />
                  <Text style={styles.loadingText}>Searching…</Text>
                </View>
              ) : filteredResults.length > 0 ? (
                <View style={{ flex: 1 }}>
                  <Text style={styles.resultsCount}>
                    {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''}
                  </Text>
                  <FlatList
                    data={filteredResults}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderResultItem}
                    initialNumToRender={10}
                    maxToRenderPerBatch={10}
                    windowSize={5}
                    removeClippedSubviews
                    contentContainerStyle={{ paddingBottom: 150 }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                  />
                </View>
              ) : (
                <View style={styles.noResults}>
                  <View style={styles.noResultsIconWrap}>
                    <Ionicons name="search-outline" size={48} color={COLORS.textMuted} />
                  </View>
                  <Text style={styles.noResultsTitle}>No results found</Text>
                  <Text style={styles.noResultsText}>
                    Try different keywords or check the spelling
                  </Text>
                </View>
              )}
            </View>
          ) : (
            renderBrowse()
          )}
        </View>
      </LinearGradient>
    </View>
  );
}

/* ── Styles ─────────────────────────────────────────────────────── */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundDark,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
    paddingTop: StatusBar.currentHeight || 44,
  },
  header: {
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.md,
    paddingBottom: SIZES.xs,
  },
  headerTitle: {
    fontSize: 28,
    color: COLORS.textPrimary,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  /* Search bar */
  searchContainer: {
    paddingHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.surfaceLight,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 15,
  },

  /* Filters */
  filtersContainer: {
    marginBottom: SIZES.sm,
    maxHeight: 40,
  },
  filtersContent: {
    paddingHorizontal: SIZES.lg,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceLight,
  },
  activeFilterChip: {
    backgroundColor: COLORS.primary + '25',
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  activeFilterText: {
    color: COLORS.primary,
  },

  /* Section titles */
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.lg,
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    color: COLORS.textPrimary,
    fontWeight: '700',
    letterSpacing: -0.3,
  },

  /* Quick-pick chips */
  chipsRow: {
    paddingHorizontal: SIZES.lg,
    gap: 8,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  quickChipText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },

  /* Mood cards */
  moodRow: {
    paddingHorizontal: SIZES.lg,
    gap: 10,
  },
  moodCard: {
    alignItems: 'center',
    width: 80,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
  },
  moodIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  moodName: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },

  /* Genre grid */
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SIZES.lg,
    gap: CARD_GAP,
  },
  genreCard: {
    width: CARD_WIDTH,
    height: 88,
    borderRadius: 14,
    paddingLeft: 14,
    paddingBottom: 12,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  genreName: {
    fontSize: 16,
    color: COLORS.white,
    fontWeight: '800',
    letterSpacing: -0.3,
    zIndex: 1,
  },
  genreIcon: {
    position: 'absolute',
    right: -4,
    top: -2,
    opacity: 0.8,
  },

  /* Results */
  resultsContainer: {
    flex: 1,
    paddingTop: SIZES.xs,
  },
  resultsCount: {
    fontSize: 13,
    color: COLORS.textMuted,
    paddingHorizontal: SIZES.lg,
    marginBottom: 6,
  },
  loadingWrap: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 12,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  noResults: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 10,
  },
  noResultsIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  noResultsTitle: {
    fontSize: 18,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  noResultsText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
