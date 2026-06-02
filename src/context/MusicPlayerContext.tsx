import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Song, Playlist, ViewState, PlayerControls } from '../types';
import { useYouTubePlayer } from '../hooks/useYouTubePlayer';
import { ALL_SONGS as SEED_SONGS, SEED_PLAYLISTS } from '../data/songs';
import { scopeKey } from '../utils/storage';

interface MusicPlayerContextType {
  // Navigation & View
  currentView: ViewState;
  setCurrentView: (view: ViewState) => void;
  goBack: () => void;
  goForward: () => void;
  canGoBack: boolean;
  canGoForward: boolean;

  // Search
  searchTerm: string;
  setSearchTerm: (term: string) => void;

  // Track State
  currentSong: Song | null;
  isPlaying: boolean;
  playSong: (song: Song, contextList?: Song[]) => void;
  stopPlayback: () => void;
  togglePlay: () => void;
  nextSong: () => void;
  prevSong: () => void;
  seek: (seconds: number) => void;

  // Controls
  controls: PlayerControls;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;

  // Playlist & Library
  playlists: Playlist[];
  createPlaylist: (name: string, description?: string) => string;
  deletePlaylist: (id: string) => void;
  addSongToPlaylist: (playlistId: string, songId: string) => void;
  removeSongFromPlaylist: (playlistId: string, songId: string) => void;
  renamePlaylist: (id: string, name: string) => void;
  updatePlaylistCover: (id: string, coverUrl: string) => void;
  likedSongs: string[]; // Song IDs
  toggleLike: (songId: string) => void;

  // Queue
  queue: Song[];
  playContext: Song[]; // Current playing pool (for skip track)
  addToQueue: (song: Song) => void;
  removeFromQueue: (songId: string) => void;
  setQueue: (songs: Song[]) => void;
  showQueuePanel: boolean;
  setShowQueuePanel: React.Dispatch<React.SetStateAction<boolean>>;

  // YouTube search integrations
  youtubeResults: any[];
  isSearchingYoutube: boolean;
  youtubeError: string | null;
  searchYoutube: (query: string) => Promise<void>;
  registerYoutubeSong: (song: Song) => void;
  allSongs: Song[];

  // YouTube Video Player state & controls
  isYtReady: boolean;
  ytPlayerRef: React.MutableRefObject<any>;

  // Right Sidebar
  showRightSidebar: boolean;
  setShowRightSidebar: React.Dispatch<React.SetStateAction<boolean>>;

  // Podcasts
  podcastResults: Record<string, any[]>;
  isSearchingPodcasts: boolean;
  searchPodcasts: (category: string, query: string) => Promise<void>;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;

  // Audio Output Device
  audioSinkId: string;
  setAudioSinkId: (id: string) => void;

  // Modal State (for layering)
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;

  // Personalized Feed
  listeningHistory: { songId: string; timestamp: number }[];
  playCounts: Record<string, number>;
  recentlyPlayedSongs: Song[];
  topPicks: Song[];
  basedOnTasteSongs: Song[];
  favoriteArtistsSongs: Song[];
  topArtists: string[];
  topGenres: string[];
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(undefined);

export function MusicPlayerProvider({ children }: { children: React.ReactNode }) {
  // Navigation History
  const [viewHistory, setViewHistory] = useState<ViewState[]>([{ type: 'home' }]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Search State
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Dynamic Songs Catalog (seed + custom stream registrations)
  const [allSongs, setAllSongs] = useState<Song[]>(() => {
    try {
      const local = localStorage.getItem(scopeKey('spotify_bw_youtube_songs'));
      const saved = local ? JSON.parse(local) : [];
      const seeded = localStorage.getItem(scopeKey('spotify_bw_seeded'));
      if (seeded) return saved;
      const existingIds = new Set(saved.map((s: Song) => s.id));
      const newSongs = SEED_SONGS.filter((s) => !existingIds.has(s.id));
      return [...saved, ...newSongs];
    } catch {
      return [...SEED_SONGS];
    }
  });

  // YouTube Engine State
  const [youtubeResults, setYoutubeResults] = useState<any[]>([]);
  const [isSearchingYoutube, setIsSearchingYoutube] = useState<boolean>(false);
  const [youtubeError, setYoutubeError] = useState<string | null>(null);

  // Audio Library State (Load from localStorage if exists)
  const [likedSongs, setLikedSongs] = useState<string[]>(() => {
    const local = localStorage.getItem(scopeKey('spotify_bw_liked'));
    return local ? JSON.parse(local) : [];
  });

  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const local = localStorage.getItem(scopeKey('spotify_bw_playlists'));
    if (local) {
      const parsed = JSON.parse(local);
      const seeded = localStorage.getItem(scopeKey('spotify_bw_seeded'));
      if (seeded) return parsed;
      const existingIds = new Set(parsed.map((p: Playlist) => p.id));
      const newP = SEED_PLAYLISTS
        .filter((sp) => !existingIds.has(sp.id))
        .map((sp) => ({
          id: sp.id, name: sp.name, description: sp.description,
          coverUrl: sp.coverUrl, songs: sp.tracks.map((t) => t.id),
          isCustom: false, createdAt: Date.now(),
        }));
      return [...parsed, ...newP];
    }
    return SEED_PLAYLISTS.map((sp) => ({
      id: sp.id, name: sp.name, description: sp.description,
      coverUrl: sp.coverUrl, songs: sp.tracks.map((t) => t.id),
      isCustom: false, createdAt: Date.now(),
    }));
  });

  // Player Playback State
  const [currentSong, setCurrentSong] = useState<Song | null>(() => {
    const local = localStorage.getItem(scopeKey('spotify_bw_last_song'));
    if (local) {
      try {
        const parsed = JSON.parse(local);
        const ytSongs: Song[] = (() => {
          const s = localStorage.getItem(scopeKey('spotify_bw_youtube_songs'));
          return s ? JSON.parse(s) : [];
        })();
        const found = ytSongs.find((s) => s.id === parsed.id);
        return found || null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [queue, setQueue] = useState<Song[]>([]);
  const [playContext, setPlayContext] = useState<Song[]>([]);
  const [showQueuePanel, setShowQueuePanel] = useState<boolean>(false);

  const [controls, setControls] = useState<PlayerControls>({
    isPlaying: false,
    isShuffle: false,
    isRepeat: 'none',
    volume: 0.8,
    prevVolume: 0.8,
    progress: 0,
    duration: 0,
    isMuted: false
  });

  // Audio HTML5 Object Ref — created once on mount, never recreated
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(false);
  const controlsRef = useRef(controls);
  const queueRef = useRef<Song[]>([]);
  const playContextRef = useRef<Song[]>([]);
  const currentSongRef = useRef<Song | null>(null);

  // Seed data on first load
  useEffect(() => {
    const seeded = localStorage.getItem(scopeKey('spotify_bw_seeded'));
    if (!seeded) {
      setAllSongs((prev) => {
        const existingIds = new Set(prev.map((s) => s.id));
        const newSongs = SEED_SONGS.filter((s) => !existingIds.has(s.id));
        return newSongs.length > 0 ? [...prev, ...newSongs] : prev;
      });
      setPlaylists((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const newPlaylists = SEED_PLAYLISTS
          .filter((sp) => !existingIds.has(sp.id))
          .map((sp) => ({
            id: sp.id,
            name: sp.name,
            description: sp.description,
            coverUrl: sp.coverUrl,
            songs: sp.tracks.map((t) => t.id),
            isCustom: false,
            createdAt: Date.now(),
          }));
        return newPlaylists.length > 0 ? [...prev, ...newPlaylists] : prev;
      });
      localStorage.setItem(scopeKey('spotify_bw_seeded'), 'true');
    }
  }, []);

  // Sync Liked and Playlists to local storage
  useEffect(() => {
    localStorage.setItem(scopeKey('spotify_bw_liked'), JSON.stringify(likedSongs));
  }, [likedSongs]);

  useEffect(() => {
    localStorage.setItem(scopeKey('spotify_bw_playlists'), JSON.stringify(playlists));
  }, [playlists]);

  // Handle current song sync to local storage
  useEffect(() => {
    if (currentSong) {
      localStorage.setItem(scopeKey('spotify_bw_last_song'), JSON.stringify({ id: currentSong.id }));
    }
  }, [currentSong]);

  // Track end navigation (hoisted before hook call for closure capture)
  const handleTrackEnd = () => {
    if (controls.isRepeat === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      return;
    }

    if (queue.length > 0) {
      const nextFromQueue = queue[0];
      setQueue((prev) => prev.slice(1));
      setCurrentSong(nextFromQueue);
      setIsPlaying(true);
      return;
    }

    if (controls.isRepeat === 'all' || playContext.length > 0) {
      nextSong();
    } else {
      setIsPlaying(false);
    }
  };

  // Loaded video ID tracker for youtube idempotent loads
  const loadedVideoIdRef = useRef<string | null>(null);

  // YouTube IFrame Player core hook
  const {
    isReady: isYtReady,
    playerRef: ytPlayerRef,
    playTrack: ytPlayTrack,
    cueTrack: ytCueTrack,
    play: ytPlay,
    pause: ytPause,
    seekTo: ytSeekTo,
    setVolume: ytSetVolume,
    mute: ytMute,
    unMute: ytUnMute,
  } = useYouTubePlayer('yt-player-placeholder', {
    onStateChange: (data) => {
      if (data === 0) {
        handleTrackEndRef.current();
      } else if (data === 1) {
        setIsPlaying(true);
      } else if (data === 2) {
        setIsPlaying(false);
      }
    },
    onProgress: (currentTime, duration) => {
      setControls((prev) => ({
        ...prev,
        progress: currentTime,
        duration,
      }));
    },
  });

  // Keep refs in sync with latest state (avoids stale closures in event handlers)
  isPlayingRef.current = isPlaying;
  controlsRef.current = controls;
  queueRef.current = queue;
  playContextRef.current = playContext;
  currentSongRef.current = currentSong;

  // Audio HTML5 setup — created ONCE on mount, never recreated
  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => handleTrackEndRef.current();
    const onTimeUpdate = () => {
      if (!audio.paused && audio.duration) {
        setControls((prev) => ({
          ...prev,
          progress: audio.currentTime
        }));
      }
    };
    const onLoadedMetadata = () => {
      if (audio.duration) {
        setControls((prev) => ({
          ...prev,
          duration: audio.duration
        }));
      }
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);

    return () => {
      audio.pause();
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audioRef.current = null;
    };
  }, []); // empty deps = mount only

  // Ref-based handleTrackEnd (avoids stale closure in onEnded)
  const handleTrackEndRef = useRef(handleTrackEnd);
  handleTrackEndRef.current = handleTrackEnd;

  // Unified Mutual Exclusion Synchronization Effect
  useEffect(() => {
    if (!currentSong) return;

    const isYtTrack = !!currentSong.isYouTube;

    const playHtml5Audio = () => {
      if (isYtReady && ytPlayerRef.current) {
        try { ytPause(); } catch (_) {}
      }

      if (audioRef.current) {
        const streamUrl = currentSong.url || `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${((currentSong.title.length % 12) + 1)}.mp3`;
        const isSameSrc = audioRef.current.src === streamUrl;
        if (!isSameSrc) {
          audioRef.current.src = streamUrl;
          audioRef.current.load();
          setControls((prev) => ({ ...prev, progress: 0, duration: currentSong.duration }));
        }

        if (isPlaying) {
          audioRef.current.play().catch((err) => {
            console.warn('HTML5 Audio play failed:', err);
            setIsPlaying(false);
          });
        } else {
          audioRef.current.pause();
        }
      }
    };

    if (isYtTrack) {
      if (isYtReady && ytPlayerRef.current) {
        if (audioRef.current) audioRef.current.pause();

        const targetVideoId = currentSong.videoId || '';
        const isSameVideo = loadedVideoIdRef.current === targetVideoId;

        try {
          if (isPlaying) {
            if (!isSameVideo) {
              ytPlayTrack(targetVideoId, 0);
              loadedVideoIdRef.current = targetVideoId;
            } else {
              ytPlay();
            }
          } else {
            if (!isSameVideo) {
              ytCueTrack(targetVideoId, 0);
              loadedVideoIdRef.current = targetVideoId;
            } else {
              ytPause();
            }
          }
        } catch (e) {
          console.warn('YT player sync failed, fallback to HTML5:', e);
          playHtml5Audio();
        }
      }
    } else {
      playHtml5Audio();
    }
  }, [currentSong, isPlaying, isYtReady]);

  // Sync Volume to both audio sources
  useEffect(() => {
    const isMuted = controls.isMuted;
    const vol = controls.volume;

    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : vol;
    }

    if (isYtReady && ytPlayerRef.current) {
      try {
        if (isMuted) {
          ytMute();
        } else {
          ytUnMute();
          ytSetVolume(vol);
        }
      } catch (e) {
        console.warn('Sync volume/mute parameter to YouTube Player failed:', e);
      }
    }
  }, [controls.volume, controls.isMuted, isYtReady]);

  // View state controller
  const currentView = viewHistory[historyIndex];

  const setCurrentView = (view: ViewState) => {
    // Trim any future forward history if we are currently mid-tree
    const newHistory = viewHistory.slice(0, historyIndex + 1);
    setViewHistory([...newHistory, view]);
    setHistoryIndex(newHistory.length);
  };

  const goBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
    }
  };

  const goForward = () => {
    if (historyIndex < viewHistory.length - 1) {
      setHistoryIndex(historyIndex + 1);
    }
  };

  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < viewHistory.length - 1;

  // Automatically search YouTube when the search term changes
  useEffect(() => {
    if (!searchTerm.trim()) {
      setYoutubeResults([]);
      setYoutubeError(null);
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      searchYoutube(searchTerm);
    }, 600); // 600ms debounce of keystrokes to control API rate

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  // Actions
  const searchYoutube = async (query: string) => {
    if (!query.trim()) return;
    setIsSearchingYoutube(true);
    setYoutubeError(null);
    try {
      const response = await fetch('/api/youtube/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        throw new Error('Failed to retrieve song details from YouTube backend.');
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setYoutubeResults(data.results || []);
    } catch (err: any) {
      setYoutubeResults([]);
      setYoutubeError(err?.message || 'Search failed. Is the server running on port 3000?');
    } finally {
      setIsSearchingYoutube(false);
    }
  };

  const registerYoutubeSong = (song: Song) => {
    setAllSongs((prev) => {
      if (prev.some((s) => s.id === song.id)) return prev;
      const updated = [...prev, song];

      // Save custom registered tracks to localStorage for persistence
      const ytOnlyParts = updated.filter((s) => s.id.startsWith('yt-'));
      localStorage.setItem(scopeKey('spotify_bw_youtube_songs'), JSON.stringify(ytOnlyParts));
      return updated;
    });
  };

  const playSong = (song: Song, contextList?: Song[]) => {
    if (song.id.startsWith('yt-')) {
      registerYoutubeSong(song);
    }

    if (contextList && contextList.length > 0) {
      setPlayContext(contextList);
    } else if (playContext.length === 0 || !playContext.some(s => s.id === song.id)) {
      const sameArtist = allSongs.filter(
        s => s.artist === song.artist || s.artists?.includes(song.artist)
      );
      const ctx = [...sameArtist];
      if (!ctx.some(s => s.id === song.id)) ctx.push(song);
      setPlayContext(ctx.length > 1 ? ctx : [song]);
    }
    setCurrentSong(song);
    setIsPlaying(true);
  };

  const stopPlayback = () => {
    setCurrentSong(null);
    setIsPlaying(false);
    setPlayContext([]);
  };

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const nextSong = () => {
    if (!currentSong) return;

    if (queue.length > 0) {
      const nextFromQueue = queue[0];
      setQueue((prev) => prev.slice(1));
      setCurrentSong(nextFromQueue);
      setIsPlaying(true);
      return;
    }

    let ctx = playContext;
    let currentIdx = ctx.findIndex((s) => s.id === currentSong.id);
    if (currentIdx === -1) {
      const sameArtist = allSongs.filter(
        s => s.artist === currentSong.artist || s.artists?.includes(currentSong.artist)
      );
      ctx = [...sameArtist];
      if (!ctx.some(s => s.id === currentSong.id)) ctx.push(currentSong);
      if (ctx.length <= 1) { setIsPlaying(false); return; }
      currentIdx = ctx.findIndex((s) => s.id === currentSong.id);
      setPlayContext(ctx);
    }

    if (controls.isShuffle) {
      const randomIdx = Math.floor(Math.random() * ctx.length);
      playSong(ctx[randomIdx], ctx);
    } else {
      const nextIdx = currentIdx + 1;
      if (nextIdx < ctx.length) {
        playSong(ctx[nextIdx], ctx);
      } else if (controls.isRepeat === 'all') {
        playSong(ctx[0], ctx);
      } else {
        setIsPlaying(false);
      }
    }
  };

  const prevSong = () => {
    if (!currentSong) return;

    const currentProgress = currentSong.isYouTube ? controls.progress : (audioRef.current?.currentTime || 0);
    if (currentProgress > 3) {
      seek(0);
      return;
    }

    let ctx = playContext;
    let currentIdx = ctx.findIndex((s) => s.id === currentSong.id);
    if (currentIdx === -1) {
      const sameArtist = allSongs.filter(
        s => s.artist === currentSong.artist || s.artists?.includes(currentSong.artist)
      );
      ctx = [...sameArtist];
      if (!ctx.some(s => s.id === currentSong.id)) ctx.push(currentSong);
      if (ctx.length <= 1) { seek(0); return; }
      currentIdx = ctx.findIndex((s) => s.id === currentSong.id);
      setPlayContext(ctx);
    }

    if (controls.isShuffle) {
      const randomIdx = Math.floor(Math.random() * ctx.length);
      playSong(ctx[randomIdx], ctx);
    } else {
      const prevIdx = currentIdx - 1;
      if (prevIdx >= 0) {
        playSong(ctx[prevIdx], ctx);
      } else if (controls.isRepeat === 'all') {
        playSong(ctx[ctx.length - 1], ctx);
      } else {
        seek(0);
      }
    }
  };

  const seek = (seconds: number) => {
    if (currentSong?.isYouTube) {
      ytSeekTo(seconds);
    } else {
      if (audioRef.current) {
        audioRef.current.currentTime = seconds;
      }
    }
    setControls((prev) => ({ ...prev, progress: seconds }));
  };

  const setVolume = (vol: number) => {
    setControls((prev) => ({
      ...prev,
      volume: vol,
      isMuted: vol === 0 ? true : false
    }));
  };

  const toggleMute = () => {
    setControls((prev) => {
      const nextMute = !prev.isMuted;
      return {
        ...prev,
        isMuted: nextMute,
        prevVolume: !nextMute ? prev.volume : prev.volume || 0.8
      };
    });
  };

  const toggleShuffle = () => {
    setControls((prev) => ({ ...prev, isShuffle: !prev.isShuffle }));
  };

  const toggleRepeat = () => {
    setControls((prev) => {
      let nextRep: 'none' | 'all' | 'one' = 'none';
      if (prev.isRepeat === 'none') nextRep = 'all';
      else if (prev.isRepeat === 'all') nextRep = 'one';
      return { ...prev, isRepeat: nextRep };
    });
  };

  // Like Track Controller
  const toggleLike = (songId: string) => {
    setLikedSongs((prev) => {
      if (prev.includes(songId)) {
        return prev.filter((id) => id !== songId);
      } else {
        return [...prev, songId];
      }
    });
  };

  // Playlist Management
  const createPlaylist = (name: string, description = '') => {
    const id = `custom-playlist-${Date.now()}`;
    const newPlaylist: Playlist = {
      id,
      name,
      description,
      coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&q=80',
      songs: [],
      isCustom: true,
      createdAt: Date.now()
    };
    setPlaylists((prev) => [...prev, newPlaylist]);
    return id;
  };

  const deletePlaylist = (id: string) => {
    setPlaylists((prev) => prev.filter((p) => p.id !== id));
    if (currentView.type === 'playlist' && currentView.targetId === id) {
      setCurrentView({ type: 'home' });
    }
  };

  const addSongToPlaylist = (playlistId: string, songId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          if (pl.songs.includes(songId)) return pl; // Avoid duplication
          return { ...pl, songs: [...pl.songs, songId] };
        }
        return pl;
      })
    );
  };

  const removeSongFromPlaylist = (playlistId: string, songId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          return { ...pl, songs: pl.songs.filter((id) => id !== songId) };
        }
        return pl;
      })
    );
  };

  const renamePlaylist = (id: string, name: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => (pl.id === id ? { ...pl, name } : pl))
    );
  };

  const updatePlaylistCover = (id: string, coverUrl: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => (pl.id === id ? { ...pl, coverUrl } : pl))
    );
  };

  // Right Sidebar
  const [showRightSidebar, setShowRightSidebar] = useState<boolean>(false);

  // Podcasts
  const [podcastResults, setPodcastResults] = useState<Record<string, any[]>>({});
  const [isSearchingPodcasts, setIsSearchingPodcasts] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('tech');

  const searchPodcasts = async (category: string, query: string) => {
    if (!query.trim()) return;
    setIsSearchingPodcasts(true);
    try {
      const res = await fetch('/api/podcasts/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setPodcastResults((prev) => ({ ...prev, [category]: data.results || [] }));
    } catch {
      setPodcastResults((prev) => ({ ...prev, [category]: [] }));
    } finally {
      setIsSearchingPodcasts(false);
    }
  };

  // Modal State (for layering)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Personalized Feed Tracking
  const [listeningHistory, setListeningHistory] = useState<{ songId: string; timestamp: number }[]>(() => {
    try { return JSON.parse(localStorage.getItem(scopeKey('spotify_bw_history')) || '[]'); } catch { return []; }
  });
  const [playCounts, setPlayCounts] = useState<Record<string, number>>(() => {
    try { return JSON.parse(localStorage.getItem(scopeKey('spotify_bw_playcounts')) || '{}'); } catch { return {}; }
  });

  useEffect(() => { localStorage.setItem(scopeKey('spotify_bw_history'), JSON.stringify(listeningHistory)); }, [listeningHistory]);
  useEffect(() => { localStorage.setItem(scopeKey('spotify_bw_playcounts'), JSON.stringify(playCounts)); }, [playCounts]);

  const trackPlay = useCallback((songId: string) => {
    setListeningHistory(prev => {
      const filtered = prev.filter(e => e.songId !== songId);
      return [{ songId, timestamp: Date.now() }, ...filtered].slice(0, 200);
    });
    setPlayCounts(prev => ({ ...prev, [songId]: (prev[songId] || 0) + 1 }));
  }, []);

  const lastTrackedSongId = useRef<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  useEffect(() => { setIsHydrated(true); }, []);

  useEffect(() => {
    if (isHydrated && currentSong && isPlaying && lastTrackedSongId.current !== currentSong.id) {
      trackPlay(currentSong.id);
      lastTrackedSongId.current = currentSong.id;
    }
  }, [currentSong?.id, isPlaying, isHydrated]);

  const recentlyPlayedSongs = useMemo(() => {
    return listeningHistory
      .map(e => allSongs.find(s => s.id === e.songId))
      .filter(Boolean) as Song[];
  }, [listeningHistory, allSongs]);

  const topGenres = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.entries(playCounts).forEach(([id, c]) => {
      const s = allSongs.find(song => song.id === id);
      if (s) counts[s.genre] = (counts[s.genre] || 0) + (c as number);
    });
    return (Object.entries(counts) as [string, number][]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g]) => g);
  }, [playCounts, allSongs]);

  const topArtists = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.entries(playCounts).forEach(([id, c]) => {
      const s = allSongs.find(song => song.id === id);
      if (s) {
        const count = c as number;
        counts[s.artist] = (counts[s.artist] || 0) + count;
        s.artists?.forEach(a => { counts[a] = (counts[a] || 0) + count; });
      }
    });
    return (Object.entries(counts) as [string, number][]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([a]) => a);
  }, [playCounts, allSongs]);

  const playedIds = useMemo(() => new Set(listeningHistory.map(e => e.songId)), [listeningHistory]);
  const topGenreSet = useMemo(() => new Set(topGenres), [topGenres]);
  const topArtistSet = useMemo(() => new Set(topArtists), [topArtists]);

  const topPicks = useMemo(() => {
    const byPlays = (Object.entries(playCounts) as [string, number][])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([id]) => allSongs.find(s => s.id === id))
      .filter(Boolean) as Song[];
    if (byPlays.length >= 6) return byPlays;
    const fillers = allSongs.filter(s => topGenreSet.has(s.genre) && !playedIds.has(s.id));
    return [...byPlays, ...fillers].slice(0, 12);
  }, [playCounts, allSongs, topGenreSet, playedIds]);

  const basedOnTasteSongs = useMemo(() => {
    if (topGenres.length === 0) return allSongs.filter(s => !playedIds.has(s.id)).slice(0, 12);
    return allSongs.filter(s => topGenreSet.has(s.genre) && !playedIds.has(s.id)).slice(0, 12);
  }, [topGenres, allSongs, topGenreSet, playedIds]);

  const favoriteArtistsSongs = useMemo(() => {
    if (topArtists.length === 0) return allSongs.slice(0, 12);
    return allSongs.filter(s => topArtistSet.has(s.artist) || s.artists?.some(a => topArtistSet.has(a))).slice(0, 12);
  }, [topArtists, allSongs, topArtistSet]);

  // Audio Output Device (sink)
  const [audioSinkId, setAudioSinkIdState] = useState<string>(() => {
    return localStorage.getItem(scopeKey('spotify_bw_sink_id')) || '';
  });

  const setAudioSinkId = useCallback((id: string) => {
    setAudioSinkIdState(id);
    localStorage.setItem(scopeKey('spotify_bw_sink_id'), id);
    if (audioRef.current && typeof (audioRef.current as any).setSinkId === 'function') {
      (audioRef.current as any).setSinkId(id).catch(() => {});
    }
  }, []);

  // Apply sink to audio element when it loads
  useEffect(() => {
    if (audioSinkId && audioRef.current && typeof (audioRef.current as any).setSinkId === 'function') {
      (audioRef.current as any).setSinkId(audioSinkId).catch(() => {});
    }
  }, [audioSinkId, currentSong]);

  // Queue Controller
  const addToQueue = (song: Song) => {
    if (queue.some((s) => s.id === song.id)) return;
    setQueue((prev) => [...prev, song]);
  };

  const removeFromQueue = (songId: string) => {
    setQueue((prev) => prev.filter((s) => s.id !== songId));
  };

  return (
    <MusicPlayerContext.Provider
      value={{
        currentView,
        setCurrentView,
        goBack,
        goForward,
        canGoBack,
        canGoForward,
        searchTerm,
        setSearchTerm,
        currentSong,
        isPlaying,
        playSong,
        stopPlayback,
        togglePlay,
        nextSong,
        prevSong,
        seek,
        controls,
        setVolume,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
        playlists,
        createPlaylist,
        deletePlaylist,
        addSongToPlaylist,
        removeSongFromPlaylist,
        renamePlaylist,
        updatePlaylistCover,
        likedSongs,
        toggleLike,
        queue,
        playContext,
        addToQueue,
        removeFromQueue,
        setQueue,
        showQueuePanel,
        setShowQueuePanel,
        youtubeResults,
        isSearchingYoutube,
        youtubeError,
        searchYoutube,
        registerYoutubeSong,
        allSongs,
        isYtReady,
        ytPlayerRef,
        showRightSidebar,
        setShowRightSidebar,

        podcastResults,
        isSearchingPodcasts,
        searchPodcasts,
        selectedCategory,
        setSelectedCategory,

        audioSinkId,
        setAudioSinkId,

        isModalOpen,
        setIsModalOpen,

        listeningHistory,
        playCounts,
        recentlyPlayedSongs,
        topPicks,
        basedOnTasteSongs,
        favoriteArtistsSongs,
        topArtists,
        topGenres,
      }}
    >
      {children}
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (context === undefined) {
    throw new Error('useMusicPlayer must be used within a MusicPlayerProvider');
  }
  return context;
}
