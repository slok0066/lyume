// src/utils/api.js — JioSaavn API for full-length songs
const SAAVN_BASE = 'https://jiosaavn-api-privatecvc2.vercel.app';

async function fetchJson(url) {
  const response = await fetch(url);
  return response.json();
}

export async function fetchTrending(limit = 30) {
  try {
     // Use simpler endpoint or generic search because playlists often disappear
    const data = await fetchJson(`${SAAVN_BASE}/search/songs?query=trending&limit=${limit}`);
    if (data.data?.results) {
      return data.data.results.map(mapSaavnSong).filter(s => !!s.url);
    }
  } catch (e) {
    console.warn('Trending playlist failed:', e.message);
  }
  return [];
}

export async function searchSongs(query, limit = 30) {
  const trimmed = query?.trim();
  if (!trimmed) return [];
  try {
    const data = await fetchJson(
      `${SAAVN_BASE}/search/songs?query=${encodeURIComponent(trimmed)}&limit=${limit}`
    );
     if (data.data?.results) {
      return data.data.results.map(mapSaavnSong).filter(s => !!s.url);
    }
  } catch (e) {
    console.error('Search failed:', e.message);
  }
  return [];
}

export async function fetchByTag(tag, limit = 20) {
  return searchSongs(tag, limit);
}

function mapSaavnSong(item) {
  const downloadUrls = item.downloadUrl || [];
  const hq = downloadUrls.find(u => u.quality === '320kbps');
  const mid = downloadUrls.find(u => u.quality === '160kbps');
  const low = downloadUrls.find(u => u.quality === '96kbps');
  const audioUrl = (hq || mid || low || downloadUrls[downloadUrls.length - 1])?.link || '';

  const images = item.image || [];
  const img500 = images.find(i => i.quality === '500x500');
  const img150 = images.find(i => i.quality === '150x150');
  const artwork = img500?.link || img150?.link || images[images.length - 1]?.link || '';

  const cleanName = (item.name || 'Unknown')
    .replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#039;/g, "'");

  let artist = 'Unknown Artist';
  if (typeof item.primaryArtists === 'string') {
    artist = item.primaryArtists;
  } else if (Array.isArray(item.primaryArtists)) {
    artist = item.primaryArtists.map(a => a.name).join(', ');
  }

  return {
    id: `saavn-${item.id}`,
    title: cleanName,
    artist,
    album: item.album?.name || 'Unknown Album',
    duration: parseInt(item.duration) || 0,
    artwork,
    url: audioUrl,
    genre: item.language || '',
    year: parseInt(item.year) || new Date().getFullYear(),
    liked: false,
  };
}
