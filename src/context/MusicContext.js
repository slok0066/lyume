import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  Event,
  RepeatMode,
  State,
} from 'react-native-track-player';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchTrending, searchSongs } from '../utils/api';
import SONGS, { PLAYLISTS } from '../data/songs';
import { shuffleArray } from '../utils/helpers';

const MusicContext = createContext();

const REPEAT_MODES = {
  OFF: 'off',
  ALL: 'all',
  ONE: 'one',
};

const DOWNLOAD_DIR = `${FileSystem.documentDirectory}downloads/`;

const PREVIEW_PLAYLIST_IDS = new Set(['pl1', 'pl2', 'pl3', 'pl4', 'pl5']);
const PREVIEW_PLAYLIST_NAMES = new Set([
  'Chill Vibes',
  'Synthwave Express',
  'Late Night Coding',
  'Energy Boost',
  'Dreamy Escape',
]);

const sanitizeUserPlaylists = (playlists = []) =>
  (Array.isArray(playlists) ? playlists : []).filter((playlist) => {
    if (!playlist || typeof playlist !== 'object') return false;
    if (PREVIEW_PLAYLIST_IDS.has(playlist.id)) return false;
    if (PREVIEW_PLAYLIST_NAMES.has(playlist.name)) return false;
    if (typeof playlist.id !== 'string') return false;
    return playlist.id.startsWith('user_pl_');
  });

const safeFileSegment = (value = '') =>
  String(value).replace(/[^a-zA-Z0-9-_]/g, '_');

const getFileExtensionFromUrl = (url = '') => {
  if (url.includes('.m4a')) return '.m4a';
  if (url.includes('.mp4')) return '.mp4';
  return '.mp3';
};

const initialState = {
  // Playback
  currentSong: null,
  isPlaying: false,
  position: 0,
  duration: 0,
  volume: 1.0,
  
  // Queue
  queue: [],
  originalQueue: [],
  currentIndex: -1,
  
  // Modes
  shuffle: false,
  repeat: REPEAT_MODES.OFF,
  
  // LIbrary
  songs: [],
  searchResults: [],
  songCache: {},
  playlists: PLAYLISTS,
  likedSongs: [],
  recentlyPlayed: [],
  userPlaylists: [],
  downloadedSongs: [],
  downloadedSongFiles: {},
  
  // Settings
  settings: {
    autoPlay: true,
    crossfade: false,
    notifications: true,
    darkMode: true,
    language: 'English',
    audioQuality: 'High',
  },

  // UI
  isLoading: false,
  isSearchLoading: false,
  miniPlayerVisible: false,
  error: null,
};

function musicReducer(state, action) {
  switch (action.type) {
    case 'SET_CURRENT_SONG': {
      const s = action.payload.song;
      return {
        ...state,
        currentSong: s,
        currentIndex: action.payload.index,
        miniPlayerVisible: true,
        songCache: s ? { ...state.songCache, [s.id]: s } : state.songCache,
      };
    }
    case 'SET_SONGS': {
      const mapped = action.payload.map(s => ({ ...s, liked: state.likedSongs.includes(s.id) }));
      const newCache = { ...state.songCache };
      mapped.forEach(s => { newCache[s.id] = s; });
      return { ...state, songs: mapped, songCache: newCache, isLoading: false, error: null };
    }
    case 'SET_SEARCH_RESULTS': {
      const mapped = action.payload.map(s => ({ ...s, liked: state.likedSongs.includes(s.id) }));
      const newCache = { ...state.songCache };
      mapped.forEach(s => { newCache[s.id] = s; });
      return { ...state, searchResults: mapped, songCache: newCache, isSearchLoading: false, error: null };
    }
    case 'SET_SEARCH_LOADING':
      return { ...state, isSearchLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false, isSearchLoading: false };
    case 'SET_PLAYING':
      return { ...state, isPlaying: action.payload };
    case 'SET_POSITION':
      return { ...state, position: action.payload };
    case 'SET_DURATION':
      return { ...state, duration: action.payload };
    case 'SET_VOLUME':
      return { ...state, volume: action.payload };
    case 'SET_QUEUE':
      return {
        ...state,
        queue: action.payload.queue,
        originalQueue: action.payload.originalQueue || action.payload.queue,
      };
    case 'TOGGLE_SHUFFLE': {
      const newShuffle = !state.shuffle;
      let newQueue = state.queue;
      if (newShuffle) {
        const currentSong = state.queue[state.currentIndex];
        const rest = state.queue.filter((_, i) => i !== state.currentIndex);
        newQueue = [currentSong, ...shuffleArray(rest)];
        return { ...state, shuffle: newShuffle, queue: newQueue, currentIndex: 0 };
      } else {
        newQueue = [...state.originalQueue];
        const newIndex = newQueue.findIndex(s => s.id === state.currentSong?.id);
        return { ...state, shuffle: newShuffle, queue: newQueue, currentIndex: newIndex };
      }
    }
    case 'TOGGLE_REPEAT': {
      const modes = [REPEAT_MODES.OFF, REPEAT_MODES.ALL, REPEAT_MODES.ONE];
      const currentIdx = modes.indexOf(state.repeat);
      const nextMode = modes[(currentIdx + 1) % modes.length];
      return { ...state, repeat: nextMode };
    }
    case 'TOGGLE_LIKE': {
      const songId = action.payload;
      const wasLiked = state.likedSongs.includes(songId);
      const newLiked = wasLiked
        ? state.likedSongs.filter(id => id !== songId)
        : [...state.likedSongs, songId];
      const updatedSongs = state.songs.map(s =>
        s.id === songId ? { ...s, liked: !wasLiked } : s
      );
      const updatedSearch = state.searchResults.map(s =>
        s.id === songId ? { ...s, liked: !wasLiked } : s
      );
      const newCache = { ...state.songCache };
      if (newCache[songId]) newCache[songId] = { ...newCache[songId], liked: !wasLiked };
      return { ...state, likedSongs: newLiked, songs: updatedSongs, searchResults: updatedSearch, songCache: newCache };
    }
    case 'ADD_TO_RECENTLY_PLAYED': {
      const songId = action.payload;
      const filtered = state.recentlyPlayed.filter(id => id !== songId);
      return { ...state, recentlyPlayed: [songId, ...filtered].slice(0, 20) };
    }
    case 'ADD_TO_QUEUE': {
      const song = action.payload;
      const newQueue = [...state.queue, song];
      // If nothing playing/queue empty, play this song? No just add to queue.
      // If queue was empty but something playing (unlikely based on implementation), it's fine.
      return { 
         ...state, 
         queue: newQueue, 
         originalQueue: [...state.originalQueue, song] 
      };
    }
    case 'PLAY_NEXT': {
      const song = action.payload;
      const currentIdx = state.currentIndex;
      const newQueue = [
        ...state.queue.slice(0, currentIdx + 1),
        song,
        ...state.queue.slice(currentIdx + 1)
      ];
      return {
        ...state,
        queue: newQueue,
        originalQueue: [...state.originalQueue, song] // Adding to end of originalQueue is simplistic but keeps consistency
      };
    }
    case 'CREATE_PLAYLIST':
      return {
        ...state,
        userPlaylists: [...state.userPlaylists, action.payload],
      };
    case 'ADD_TO_PLAYLIST': {
      const { playlistId, songId } = action.payload;
      const updatedDefaultPlaylists = state.playlists.map(pl =>
        pl.id === playlistId && !pl.songs.includes(songId)
          ? { ...pl, songs: [...pl.songs, songId] }
          : pl
      );
      const updatedPlaylists = state.userPlaylists.map(pl =>
        pl.id === playlistId && !pl.songs.includes(songId)
          ? { ...pl, songs: [...pl.songs, songId] }
          : pl
      );
      return { ...state, playlists: updatedDefaultPlaylists, userPlaylists: updatedPlaylists };
    }
    case 'REMOVE_FROM_PLAYLIST': {
      const { playlistId: plId, songId: sId } = action.payload;
      const updatedDefaultPlaylists = state.playlists.map(pl =>
        pl.id === plId ? { ...pl, songs: pl.songs.filter(id => id !== sId) } : pl
      );
      const updated = state.userPlaylists.map(pl =>
        pl.id === plId ? { ...pl, songs: pl.songs.filter(id => id !== sId) } : pl
      );
      return { ...state, playlists: updatedDefaultPlaylists, userPlaylists: updated };
    }
    case 'DELETE_PLAYLIST':
      return {
        ...state,
        userPlaylists: state.userPlaylists.filter(pl => pl.id !== action.payload),
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'RESTORE_STATE': {
      const { likedSongs, songCache: restoredCache, settings: restoredSettings, downloadedSongFiles } = action.payload;
      const updatedSongs = state.songs.map(s => ({
        ...s,
        liked: (likedSongs || []).includes(s.id),
      }));
      return { 
        ...state, 
        ...action.payload, 
        songs: updatedSongs, 
        songCache: { ...state.songCache, ...(restoredCache || {}) },
        settings: { ...state.settings, ...(restoredSettings || {}) },
        downloadedSongFiles: downloadedSongFiles || {}
      };
    }
    case 'TOGGLE_SETTING': {
      const { key, value } = action.payload;
      return {
        ...state,
        settings: {
          ...state.settings,
          [key]: value !== undefined ? value : !state.settings[key],
        },
      };
    }
    case 'CLEAR_HISTORY':
      return { ...state, recentlyPlayed: [] };
    case 'CLEAR_CACHE':
      return { ...state, songCache: {} };
    case 'DOWNLOAD_SONG': {
      const payload = action.payload;
      const songId = typeof payload === 'string' ? payload : payload?.songId;
      const localUri = typeof payload === 'object' ? payload?.localUri : undefined;
      if (!songId) return state;
      const alreadyDownloaded = state.downloadedSongs.includes(songId);
      return {
        ...state,
        downloadedSongs: alreadyDownloaded ? state.downloadedSongs : [...state.downloadedSongs, songId],
        downloadedSongFiles: localUri
          ? { ...state.downloadedSongFiles, [songId]: localUri }
          : state.downloadedSongFiles,
      };
    }
    case 'REMOVE_DOWNLOADED_SONG': {
      const songId = action.payload;
      const { [songId]: _removed, ...remainingFiles } = state.downloadedSongFiles;
      return {
        ...state,
        downloadedSongs: state.downloadedSongs.filter(id => id !== songId),
        downloadedSongFiles: remainingFiles,
      };
    }
    case 'DOWNLOAD_SONGS': {
      const ids = Array.isArray(action.payload) ? action.payload : [];
      const merged = new Set([...state.downloadedSongs, ...ids.filter(Boolean)]);
      return { ...state, downloadedSongs: Array.from(merged) };
    }
    case 'REMOVE_PLAYLIST_DOWNLOADS': {
      const ids = new Set(Array.isArray(action.payload) ? action.payload : []);
      return { ...state, downloadedSongs: state.downloadedSongs.filter(id => !ids.has(id)) };
    }
    default:
      return state;
  }
}

export function MusicProvider({ children }) {
  const [state, dispatch] = useReducer(musicReducer, initialState);
  const stateRef = useRef(initialState);
  const playerReadyRef = useRef(false);
  const positionInterval = useRef(null);
  const playRequestIdRef = useRef(0);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const ensurePlayerReady = async () => {
    if (playerReadyRef.current) return;

    await TrackPlayer.setupPlayer();
    await TrackPlayer.updateOptions({
      android: {
        appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
      },
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
        Capability.SeekTo,
      ],
      compactCapabilities: [Capability.Play, Capability.Pause, Capability.SkipToNext],
      progressUpdateEventInterval: 0.5,
    });

    playerReadyRef.current = true;
  };

  const mapRepeatToPlayer = (mode) => {
    if (mode === REPEAT_MODES.ONE) return RepeatMode.Track;
    if (mode === REPEAT_MODES.ALL) return RepeatMode.Queue;
    return RepeatMode.Off;
  };

  // Load saved state + setup player listeners
  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      await loadSavedState();
      await ensurePlayerReady();

      const playbackStateSub = TrackPlayer.addEventListener(Event.PlaybackState, async ({ state: playbackState }) => {
        if (!mounted) return;
        const isPlaying = playbackState === State.Playing;
        dispatch({ type: 'SET_PLAYING', payload: isPlaying });
      });

      const progressSub = TrackPlayer.addEventListener(Event.PlaybackProgressUpdated, ({ position, duration }) => {
        if (!mounted) return;
        dispatch({ type: 'SET_POSITION', payload: position || 0 });
        dispatch({ type: 'SET_DURATION', payload: duration || 0 });
      });

      const activeTrackSub = TrackPlayer.addEventListener(Event.PlaybackActiveTrackChanged, ({ index }) => {
        if (!mounted || typeof index !== 'number' || index < 0) return;
        const queueSongs = stateRef.current.queue || [];
        const nextSong = queueSongs[index];
        if (!nextSong) return;

        dispatch({ type: 'SET_CURRENT_SONG', payload: { song: nextSong, index } });
        dispatch({ type: 'ADD_TO_RECENTLY_PLAYED', payload: nextSong.id });
      });

      const queueEndSub = TrackPlayer.addEventListener(Event.PlaybackQueueEnded, async () => {
        if (!mounted) return;
        const currentState = stateRef.current;
        if (currentState.repeat === REPEAT_MODES.OFF && currentState.settings.autoPlay) {
          const available = currentState.songs.filter(s => !currentState.queue.find(q => q.id === s.id));
          if (available.length > 0) {
            const randomSong = available[Math.floor(Math.random() * available.length)];
            const newQueue = [...currentState.queue, randomSong];
            await playSong(randomSong, newQueue);
            return;
          }
        }
        dispatch({ type: 'SET_PLAYING', payload: false });
      });

      await TrackPlayer.setRepeatMode(mapRepeatToPlayer(stateRef.current.repeat));

      return () => {
        playbackStateSub.remove();
        progressSub.remove();
        activeTrackSub.remove();
        queueEndSub.remove();
      };
    };

    let removeListeners = null;
    initialize().then((cleanup) => {
      removeListeners = cleanup;
    }).catch(() => {});

    return () => {
      mounted = false;
      if (positionInterval.current) clearInterval(positionInterval.current);
      if (removeListeners) removeListeners();
    };
  }, []);

  // Save state periodically
  useEffect(() => {
    const saveTimer = setTimeout(() => {
      saveState();
    }, 2000);
    return () => clearTimeout(saveTimer);
  }, [state.likedSongs, state.userPlaylists, state.recentlyPlayed, state.settings, state.downloadedSongs, state.downloadedSongFiles]);

  const loadSavedState = async () => {
    try {
      const saved = await AsyncStorage.getItem('musicPlayerState');
      if (saved) {
        const parsed = JSON.parse(saved);
        const sanitizedUserPlaylists = sanitizeUserPlaylists(parsed.userPlaylists);
        dispatch({
          type: 'RESTORE_STATE',
          payload: {
            likedSongs: parsed.likedSongs || [],
            recentlyPlayed: parsed.recentlyPlayed || [],
            playlists: PLAYLISTS,
            userPlaylists: sanitizedUserPlaylists,
            songCache: parsed.songCache || {},
            downloadedSongs: parsed.downloadedSongs || [],
            downloadedSongFiles: parsed.downloadedSongFiles || {},
            settings: parsed.settings || {},
          },
        });
      }
    } catch (e) {
      console.log('Error loading state:', e);
    }
  };

  const loadTrending = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const songs = await fetchTrending(50);
      const fallbackSongs = SONGS.slice(0, 50);
      const safeSongs = songs?.length ? songs : fallbackSongs;
      dispatch({ 
        type: 'SET_SONGS', 
        payload: safeSongs.map(s => ({
            ...s,
            liked: state.likedSongs.includes(s.id)
        }))
      });
    } catch (e) {
      console.error('Error fetching trending:', e);
      dispatch({ 
        type: 'SET_SONGS', 
        payload: SONGS.slice(0, 50).map(s => ({
          ...s,
          liked: state.likedSongs.includes(s.id),
        })),
      });
    }
  };

  const search = async (query) => {
    if (!query?.trim()) return;
    
    dispatch({ type: 'SET_SEARCH_LOADING', payload: true });
    try {
      const results = await searchSongs(query);
      const fallbackResults = state.songs.filter((song) => {
        const q = query.toLowerCase();
        return (
          (song.title || '').toLowerCase().includes(q) ||
          (song.artist || '').toLowerCase().includes(q) ||
          (song.album || '').toLowerCase().includes(q)
        );
      });
      dispatch({ 
        type: 'SET_SEARCH_RESULTS', 
        payload: results?.length ? results : fallbackResults
      });
    } catch (e) {
      console.error('Error searching:', e);
      const q = query.toLowerCase();
      const fallbackResults = state.songs.filter((song) =>
        (song.title || '').toLowerCase().includes(q) ||
        (song.artist || '').toLowerCase().includes(q) ||
        (song.album || '').toLowerCase().includes(q)
      );
      dispatch({ type: 'SET_SEARCH_RESULTS', payload: fallbackResults });
    } finally {
      dispatch({ type: 'SET_SEARCH_LOADING', payload: false });
    }
  };
  
  useEffect(() => {
    loadTrending();
  }, []);

  const saveState = async () => {
    try {
      const toSave = {
        likedSongs: state.likedSongs,
        recentlyPlayed: state.recentlyPlayed,
        playlists: state.playlists,
        userPlaylists: state.userPlaylists,
        settings: state.settings,
        songCache: state.songCache,
        downloadedSongs: state.downloadedSongs,
        downloadedSongFiles: state.downloadedSongFiles,
      };
      await AsyncStorage.setItem('musicPlayerState', JSON.stringify(toSave));
    } catch (e) {
      console.log('Error saving state:', e);
    }
  };

  const resolvePlaybackUri = async (song) => {
    const localUri = stateRef.current.downloadedSongFiles?.[song.id];
    if (!localUri) return song.url;

    try {
      const fileInfo = await FileSystem.getInfoAsync(localUri);
      return fileInfo.exists ? localUri : song.url;
    } catch (e) {
      return song.url;
    }
  };

  const buildPlayerTrack = async (song) => {
    const uri = await resolvePlaybackUri(song);
    return {
      id: String(song.id),
      url: uri,
      title: song.title,
      artist: song.artist,
      album: song.album,
      artwork: song.artwork,
      duration: song.duration || undefined,
    };
  };

  const startQueuePlayback = async (queueSongs, startIndex) => {
    const requestId = ++playRequestIdRef.current;
    await ensurePlayerReady();

    const tracks = [];
    for (const queueSong of queueSongs) {
      tracks.push(await buildPlayerTrack(queueSong));
    }

    if (requestId !== playRequestIdRef.current) return;

    await TrackPlayer.reset();
    if (tracks.length === 0) return;

    await TrackPlayer.add(tracks);
    await TrackPlayer.skip(startIndex);
    await TrackPlayer.setRepeatMode(mapRepeatToPlayer(stateRef.current.repeat));
    await TrackPlayer.setVolume(stateRef.current.volume);
    await TrackPlayer.play();
  };

  // ---- Public Actions ----

  const playSong = async (song, queue = null) => {
    let newQueue = queue || state.songs;
    const index = newQueue.findIndex(s => s.id === song.id);

    if (state.shuffle) {
      const rest = newQueue.filter(s => s.id !== song.id);
      newQueue = [song, ...shuffleArray(rest)];
    }

    const targetIndex = newQueue.findIndex(s => s.id === song.id);

    dispatch({
      type: 'SET_QUEUE',
      payload: { queue: newQueue, originalQueue: queue || state.songs },
    });
    dispatch({
      type: 'SET_CURRENT_SONG',
      payload: { song, index: targetIndex },
    });
    dispatch({ type: 'ADD_TO_RECENTLY_PLAYED', payload: song.id });

    try {
      await startQueuePlayback(newQueue, targetIndex);
    } catch (e) {
      console.log('Error starting playback:', e);
      dispatch({ type: 'SET_PLAYING', payload: false });
    }
  };

  const playSongFromQueue = async (index) => {
    if (index >= 0 && index < state.queue.length) {
      const song = state.queue[index];
      dispatch({ type: 'SET_CURRENT_SONG', payload: { song, index } });
      await ensurePlayerReady();
      try {
        await TrackPlayer.skip(index);
        await TrackPlayer.play();
      } catch (e) {
        await startQueuePlayback(state.queue, index);
      }
    }
  };

  const play = async () => {
    await ensurePlayerReady();
    await TrackPlayer.play();
    dispatch({ type: 'SET_PLAYING', payload: true });
  };

  const pause = async () => {
    await ensurePlayerReady();
    await TrackPlayer.pause();
    dispatch({ type: 'SET_PLAYING', payload: false });
  };

  const togglePlayPause = async () => {
    if (state.isPlaying) {
      await pause();
    } else {
      await play();
    }
  };

  const skipToNext = async () => {
    await ensurePlayerReady();
    try {
      await TrackPlayer.skipToNext();
      await TrackPlayer.play();
    } catch (e) {}
  };

  const skipToPrevious = async () => {
    // If more than 3 seconds in, restart current song
    if (state.position > 3) {
      await seekTo(0);
      return;
    }
    await ensurePlayerReady();
    try {
      await TrackPlayer.skipToPrevious();
      await TrackPlayer.play();
    } catch (e) {
      await seekTo(0);
    }
  };

  const seekTo = async (seconds) => {
    await ensurePlayerReady();
    await TrackPlayer.seekTo(seconds);
    dispatch({ type: 'SET_POSITION', payload: seconds });
  };

  const setVolume = async (vol) => {
    await ensurePlayerReady();
    await TrackPlayer.setVolume(vol);
    dispatch({ type: 'SET_VOLUME', payload: vol });
  };

  const toggleShuffle = () => {
    dispatch({ type: 'TOGGLE_SHUFFLE' });
  };

  const toggleRepeat = async () => {
    const modes = [REPEAT_MODES.OFF, REPEAT_MODES.ALL, REPEAT_MODES.ONE];
    const currentIdx = modes.indexOf(stateRef.current.repeat);
    const nextMode = modes[(currentIdx + 1) % modes.length];
    dispatch({ type: 'TOGGLE_REPEAT' });

    await ensurePlayerReady();
    await TrackPlayer.setRepeatMode(mapRepeatToPlayer(nextMode));
  };

  const toggleLike = (songId) => {
    dispatch({ type: 'TOGGLE_LIKE', payload: songId });
  };

  const isLiked = (songId) => {
    return state.likedSongs.includes(songId);
  };

  const addToQueue = (song) => {
    if (!song) return;
    dispatch({ type: 'ADD_TO_QUEUE', payload: song });
  };

  const playNext = (song) => {
    if (!song) return;
    dispatch({ type: 'PLAY_NEXT', payload: song });
  };

  const createPlaylist = (name, description = '') => {
    const newPlaylist = {
      id: `user_pl_${Date.now()}`,
      name,
      description,
      artwork: 'https://picsum.photos/seed/newpl/400/400',
      songs: [],
      createdAt: Date.now(),
    };
    dispatch({ type: 'CREATE_PLAYLIST', payload: newPlaylist });
    return newPlaylist;
  };

  const addToPlaylist = (playlistId, songId) => {
    dispatch({ type: 'ADD_TO_PLAYLIST', payload: { playlistId, songId } });
  };

  const removeFromPlaylist = (playlistId, songId) => {
    dispatch({ type: 'REMOVE_FROM_PLAYLIST', payload: { playlistId, songId } });
  };

  const deletePlaylist = (playlistId) => {
    dispatch({ type: 'DELETE_PLAYLIST', payload: playlistId });
  };

  const playShuffled = async (songs = null) => {
    const songsToShuffle = songs || state.songs;
    const shuffled = shuffleArray(songsToShuffle);
    if (shuffled.length > 0) {
      dispatch({
        type: 'SET_QUEUE',
        payload: { queue: shuffled, originalQueue: songsToShuffle },
      });
      dispatch({ type: 'TOGGLE_SHUFFLE' });
      await playSong(shuffled[0], shuffled);
    }
  };

  const findSong = (id) => state.songCache[id] || state.songs.find(s => s.id === id) || state.searchResults.find(s => s.id === id);

  const getSongById = (id) => findSong(id);

  const getLikedSongs = () =>
    state.likedSongs.map(id => findSong(id)).filter(Boolean);

  const getRecentlyPlayed = () =>
    state.recentlyPlayed.map(id => findSong(id)).filter(Boolean);

  const getPlaylistSongs = (playlist) =>
    playlist.songs.map(id => findSong(id)).filter(Boolean);

  const isDownloaded = (songId) => state.downloadedSongs.includes(songId);

  const ensureDownloadDirectory = async () => {
    const info = await FileSystem.getInfoAsync(DOWNLOAD_DIR);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(DOWNLOAD_DIR, { intermediates: true });
    }
  };

  const downloadSong = async (songId) => {
    const song = findSong(songId);
    if (!song?.url) return false;

    try {
      await ensureDownloadDirectory();

      const ext = getFileExtensionFromUrl(song.url);
      const fileUri = `${DOWNLOAD_DIR}${safeFileSegment(song.id)}${ext}`;
      const existing = await FileSystem.getInfoAsync(fileUri);

      if (!existing.exists) {
        await FileSystem.downloadAsync(song.url, fileUri);
      }

      dispatch({ type: 'DOWNLOAD_SONG', payload: { songId: song.id, localUri: fileUri } });
      return true;
    } catch (e) {
      console.log('Download failed:', e);
      return false;
    }
  };

  const removeDownloadedSong = async (songId) => {
    const localUri = state.downloadedSongFiles?.[songId];
    if (localUri) {
      try {
        const info = await FileSystem.getInfoAsync(localUri);
        if (info.exists) {
          await FileSystem.deleteAsync(localUri, { idempotent: true });
        }
      } catch (e) {}
    }

    dispatch({ type: 'REMOVE_DOWNLOADED_SONG', payload: songId });
  };

  const downloadPlaylist = async (playlist) => {
    if (!playlist?.songs?.length) return;
    for (const songId of playlist.songs) {
      await downloadSong(songId);
    }
  };

  const removePlaylistDownloads = async (playlist) => {
    if (!playlist?.songs?.length) return;
    for (const songId of playlist.songs) {
      await removeDownloadedSong(songId);
    }
  };

  const downloadSongs = async (songIds = []) => {
    for (const songId of songIds) {
      await downloadSong(songId);
    }
  };

  const removeDownloadedSongs = async (songIds = []) => {
    for (const songId of songIds) {
      await removeDownloadedSong(songId);
    }
  };

  const updateSetting = (key, value) => {
    dispatch({ type: 'TOGGLE_SETTING', payload: { key, value } });
  };
  
  const clearHistory = () => dispatch({ type: 'CLEAR_HISTORY' });
  const clearCache = () => dispatch({ type: 'CLEAR_CACHE' });

  const value = {
    ...state,
    loadTrending,
    search,
    REPEAT_MODES,
    playSong,
    play,
    pause,
    togglePlayPause,
    skipToNext,
    skipToPrevious,
    seekTo,
    setVolume,
    toggleShuffle,
    toggleRepeat,
    toggleLike,
    isLiked,
    createPlaylist,
    addToPlaylist,
    removeFromPlaylist,
    deletePlaylist,
    playShuffled,
    getSongById,
    getLikedSongs,
    getRecentlyPlayed,
    getPlaylistSongs,
    isDownloaded,
    downloadSong,
    removeDownloadedSong,
    downloadPlaylist,
    removePlaylistDownloads,
    downloadSongs,
    removeDownloadedSongs,
    updateSetting,
    clearHistory,
    clearCache,
    addToQueue,
    playNext,
  };

  return (
    <MusicContext.Provider value={value}>
      {children}
    </MusicContext.Provider>
  );
}

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
};

export default MusicContext;
