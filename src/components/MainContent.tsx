import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { Play, Pause, Heart, Clock, Music, Youtube, X, Search, Loader, MoreHorizontal, ListMusic, Plus, Podcast, Trash2, Upload, Shuffle, Headphones } from 'lucide-react';
import FeaturesBento from './MagicBento';
import { PrivacyPage, TermsPage, AboutPage, ContactPage, FAQPage } from './LegalPages';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { useLanguage } from '../context/LanguageContext';
import { Song } from '../types';
import { HomeCardItem } from '../data/homeData';
import { SEED_PLAYLISTS } from '../data/songs';

export default function MainContent() {
  const {
    currentView,
    setCurrentView,
    currentSong,
    isPlaying,
    playSong,
    likedSongs,
    toggleLike,
    playlists,
    removeSongFromPlaylist,
    allSongs,
    youtubeResults,
    isSearchingYoutube,
    youtubeError,
    searchTerm,
    searchYoutube,
    registerYoutubeSong,
    addToQueue,
    createPlaylist,
    addSongToPlaylist,
    deletePlaylist,
    renamePlaylist,
    updatePlaylistCover,
    podcastResults,
    isSearchingPodcasts,
    searchPodcasts,
    selectedCategory,
    setSelectedCategory,
    setIsModalOpen,
    recentlyPlayedSongs,
    topPicks,
    basedOnTasteSongs,
    favoriteArtistsSongs,
    topArtists,
    toggleShuffle,
    controls,
  } = useMusicPlayer();

  const { t } = useLanguage();
  const [activeYoutubeUrlId, setActiveYoutubeUrlId] = useState<string | null>(null);
  const [contextMenuSongId, setContextMenuSongId] = useState<string | null>(null);
  const [contextMenuSong, setContextMenuSong] = useState<Song | null>(null);
  const [editingPlaylistName, setEditingPlaylistName] = useState(false);
  const [playlistNameDraft, setPlaylistNameDraft] = useState('');
  const [showSearchSongs, setShowSearchSongs] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [playlistSearchResults, setPlaylistSearchResults] = useState<any[]>([]);
  const [isSearchingPlaylistSongs, setIsSearchingPlaylistSongs] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [playlistToDelete, setPlaylistToDelete] = useState<string | null>(null);

  // Playlist search: YouTube search when typing in "Search songs" modal
  useEffect(() => {
    if (!searchQuery.trim()) {
      setPlaylistSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearchingPlaylistSongs(true);
      try {
        const res = await fetch('/api/youtube/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: searchQuery }),
        });
        const data = await res.json();
        setPlaylistSearchResults(data.results || []);
      } catch {
        setPlaylistSearchResults([]);
      } finally {
        setIsSearchingPlaylistSongs(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const greeting = useMemo(() => {
    const hours = new Date().getHours();
    if (hours < 12) return t('greeting.morning');
    if (hours < 18) return t('greeting.afternoon');
    return t('greeting.evening');
  }, [t]);

  const userName = useState(() => localStorage.getItem('feel_user_name') || 'Guest')[0];

  const likedSongsList = useMemo(() => {
    return allSongs.filter((s) => likedSongs.includes(s.id));
  }, [likedSongs, allSongs]);

  const handleRowClick = (song: Song, contextList: Song[]) => playSong(song, contextList);

  const handleHomeCardClick = (item: HomeCardItem) => {
    if (item.type === 'artist') {
      const artistSongs = allSongs.filter((s) => s.artist === item.title || s.artists?.includes(item.title));
      if (artistSongs.length > 0) playSong(artistSongs[0], artistSongs);
      return;
    }
    const song = allSongs.find((s) => s.id === item.id);
    if (song) { playSong(song); return; }
    if (item.id === 'liked-songs') {
      setCurrentView({ type: 'liked' });
    } else {
      const existingPlaylist = playlists.find((p) => p.id === item.id);
      const seedPlaylist = SEED_PLAYLISTS.find((sp) => sp.id === item.id);
      if (existingPlaylist || seedPlaylist) {
        setCurrentView({ type: 'playlist', targetId: item.id });
      } else {
        setCurrentView({ type: 'search' });
      }
    }
  };

  const songToCard = useCallback((song: Song): HomeCardItem => ({
    id: song.id, title: song.title, subtitle: song.artist, imageUrl: song.coverUrl, type: 'album',
  }), []);

  const recentlyPlayedCards = useMemo(() => recentlyPlayedSongs.slice(0, 12).map(songToCard), [recentlyPlayedSongs, songToCard]);
  const topPicksCards = useMemo(() => topPicks.slice(0, 12).map(songToCard), [topPicks, songToCard]);
  const basedOnTasteCards = useMemo(() => basedOnTasteSongs.slice(0, 12).map(songToCard), [basedOnTasteSongs, songToCard]);

  const favoriteArtistCards = useMemo(() => {
    const artists = topArtists.length > 0 ? topArtists
      : [...new Set(allSongs.map(s => s.artist))].slice(0, 10);
    return artists.slice(0, 12).map(artist => {
      const song = allSongs.find(s => s.artist === artist || s.artists?.includes(artist));
      return { id: `artist-${artist.replace(/\s+/g, '-')}`, title: artist, subtitle: 'Artist', imageUrl: song?.coverUrl || '', type: 'artist' as const };
    });
  }, [topArtists, allSongs]);

  const artistPlaylistCards = useMemo(() => {
    const favSet = new Set(topArtists);
    return SEED_PLAYLISTS
      .filter(p => favSet.has(p.creator))
      .slice(0, 10)
      .map(p => ({ id: p.id, title: p.name, subtitle: p.creator, imageUrl: p.coverUrl, type: 'playlist' as const }));
  }, [topArtists]);

  // Track modal state for player layering
  useEffect(() => {
    setIsModalOpen(!!(showSearchSongs || showDeleteConfirm || activeYoutubeUrlId || contextMenuSongId));
  }, [showSearchSongs, showDeleteConfirm, activeYoutubeUrlId, contextMenuSongId]);

  // Auto-fetch all podcast categories when podcasts view opens
  useEffect(() => {
    if (currentView.type === 'podcasts') {
      PODCAST_CATEGORIES.forEach((cat) => {
        if (!podcastResults[cat.id]) {
          searchPodcasts(cat.id, cat.query);
        }
      });
    }
  }, [currentView.type]);

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const formatAlbum = (album: string | undefined) => {
    if (!album) return 'Stream';
    return album.toLowerCase().includes('youtube') ? 'Stream' : album;
  };

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar scroll-smooth-custom text-white flex flex-col font-sans select-none pb-4 relative bg-[#121212] transition-colors duration-300">

      <div key={currentView.type} className="flex flex-col min-h-full animate-view-enter">

      <Helmet>
        <title>Feel Music — Free Music Streaming & Playlist Creator | Listen Online</title>
        <meta name="description" content="Feel Music is a free music streaming app where you can search, play, and organize your favorite songs. Create custom playlists, discover new music, and enjoy a premium listening experience." />
        <meta property="og:title" content="Feel Music — Free Music Streaming & Playlist Creator" />
        <meta property="og:description" content="Search, play, and organize your favorite songs. Create custom playlists and discover new music with Feel Music." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://feelmusic.app/" />
      </Helmet>

      {/* HOME VIEW */}
      {currentView.type === 'home' && (
        <div className="flex flex-col bg-gradient-to-b from-white/[0.08] to-transparent relative min-h-full pb-8">
          <div className="px-4 md:px-6 pt-6 md:pt-10 pb-4 md:pb-6">
            <p className="text-2xl md:text-4xl font-black text-white tracking-tight animate-fade-in">
              {greeting}{userName !== 'Guest' ? `, ${userName}` : ''}
            </p>
          </div>

          <div className="flex flex-col gap-6 md:gap-10 px-3 md:px-6 flex-1">
            {recentlyPlayedCards.length < 6 && (
              <section className="animate-section-in">
                <h2 className="text-lg md:text-xl font-bold text-white mb-3 md:mb-4 tracking-tight">{t('home.discover_title')}</h2>
                <FeaturesBento />
              </section>
            )}

            {/* Section 1: Recently Played */}
{recentlyPlayedCards.length > 0 && (
              <section className="animate-section-in" style={{ animationDelay: '0s' }}>
                <h2 className="text-lg md:text-xl font-bold text-white mb-3 md:mb-4 tracking-tight">{t('home.recently_played')}</h2>
                <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory scroll-smooth" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                  {recentlyPlayedCards.map((item) => (
                    <div key={item.id} onClick={() => handleHomeCardClick(item)} className="snap-start shrink-0 w-[160px] md:w-[180px] group cursor-pointer card-hover">
                      <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-2 shadow-lg">
                        <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover object-center grayscale brightness-75 transition-all duration-500 group-hover:brightness-100 group-hover:scale-[1.03]" loading="lazy" />
                        <div className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:scale-105">
                          <Play size={15} className="fill-black text-black ml-0.5" />
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-white truncate leading-tight">{item.title}</p>
                      <p className="text-xs text-[#b3b3b3] truncate">{item.subtitle}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Section 2: Based on Your Taste */}
{basedOnTasteCards.length > 0 && (
            <section className="animate-section-in" style={{ animationDelay: '0.1s' }}>
              <h2 className="text-lg md:text-xl font-bold text-white mb-3 md:mb-4 tracking-tight">{t('home.based_on_taste')}</h2>
              <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory scroll-smooth" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {basedOnTasteCards.map((item) => (
                  <div key={item.id} onClick={() => handleHomeCardClick(item)} className="snap-start shrink-0 w-[160px] md:w-[180px] group cursor-pointer card-hover">
                    <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-2 shadow-lg">
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover object-center grayscale brightness-75 transition-all duration-500 group-hover:brightness-100 group-hover:scale-[1.03]" loading="lazy" />
                      <div className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:scale-105">
                        <Play size={15} className="fill-black text-black ml-0.5" />
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-white truncate leading-tight">{item.title}</p>
                    <p className="text-xs text-[#b3b3b3] truncate">{item.subtitle}</p>
                  </div>
                ))}
              </div>
            </section>
            )}

            {/* Section 3: Top Picks for You */}
{topPicksCards.length > 0 && (
            <section className="animate-section-in" style={{ animationDelay: '0.2s' }}>
              <h2 className="text-lg md:text-xl font-bold text-white mb-3 md:mb-4 tracking-tight">{t('home.top_picks')}</h2>
              <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory scroll-smooth" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {topPicksCards.map((item) => (
                  <div key={item.id} onClick={() => handleHomeCardClick(item)} className="snap-start shrink-0 w-[160px] md:w-[180px] group cursor-pointer card-hover">
                    <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-2 shadow-lg">
<img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover object-center grayscale brightness-90 transition-all duration-300 group-hover:brightness-100 group-hover:scale-[1.03]" loading="lazy" />
                        <div className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:scale-105">
                          <Play size={15} className="fill-black text-black ml-0.5" />
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-white truncate leading-tight">{item.title}</p>
                      <p className="text-xs text-[#b3b3b3] truncate">{item.subtitle}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Section 4: Your Favorite Artists */}
            {favoriteArtistCards.length > 0 && (
              <section className="animate-section-in" style={{ animationDelay: '0.3s' }}>
                <h2 className="text-lg md:text-xl font-bold text-white mb-3 md:mb-4 tracking-tight">{t('home.favorite_artists')}</h2>
                <div className="flex gap-3 md:gap-5 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory scroll-smooth" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                  {favoriteArtistCards.map((item) => (
                    <div key={item.id} onClick={() => handleHomeCardClick(item)} className="snap-start shrink-0 w-[80px] md:w-[100px] group cursor-pointer text-center card-hover">
                      <div className="w-[72px] h-[72px] md:w-[92px] md:h-[92px] rounded-full overflow-hidden mx-auto mb-2 md:mb-3 bg-[#212121] ring-1 ring-white/5 group-hover:ring-white/20 transition-all duration-300">
                        <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover object-center grayscale brightness-90 transition-all duration-300 group-hover:brightness-100 group-hover:scale-105" loading="lazy" />
                      </div>
                      <p className="text-sm font-semibold text-white truncate leading-tight">{item.title}</p>
                      <p className="text-[10px] text-[#b3b3b3] uppercase tracking-wider mt-0.5 font-medium">{t('home.artist_label')}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Section 5: Artist Playlists */}
            {artistPlaylistCards.length > 0 && (
              <section className="animate-section-in" style={{ animationDelay: '0.4s' }}>
                <h2 className="text-lg md:text-xl font-bold text-white mb-3 md:mb-4 tracking-tight">{t('home.artist_playlists')}</h2>
                <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory scroll-smooth" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                  {artistPlaylistCards.map((item) => (
                    <div key={item.id} onClick={() => handleHomeCardClick(item)} className="snap-start shrink-0 w-[160px] md:w-[180px] group cursor-pointer card-hover">
                      <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-2 shadow-lg">
                        <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover object-center grayscale brightness-75 transition-all duration-300 group-hover:brightness-100 group-hover:scale-105" loading="lazy" />
                        <div className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:scale-105">
                          <Play size={15} className="fill-black text-black ml-0.5" />
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-white truncate leading-tight">{item.title}</p>
                      <p className="text-xs text-[#b3b3b3] truncate">{item.subtitle}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
          {/* Footer with legal links */}
          <footer className="mt-auto px-3 md:px-6 pb-8 border-t border-white/[0.06] pt-6">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#535353]">
              <span className="text-white/30 font-semibold tracking-wider text-[10px] uppercase">{t('app.name')}</span>
              <button onClick={() => setCurrentView({ type: 'about' })} className="hover:text-white transition-colors btn-press">{t('footer.about')}</button>
              <button onClick={() => setCurrentView({ type: 'privacy' })} className="hover:text-white transition-colors btn-press">{t('footer.privacy')}</button>
              <button onClick={() => setCurrentView({ type: 'terms' })} className="hover:text-white transition-colors btn-press">{t('footer.terms')}</button>
              <button onClick={() => setCurrentView({ type: 'contact' })} className="hover:text-white transition-colors btn-press">{t('footer.contact')}</button>
              <button onClick={() => setCurrentView({ type: 'search' })} className="hover:text-white transition-colors btn-press">{t('nav.search')}</button>
              <button onClick={() => setCurrentView({ type: 'home' })}
                className="md:hidden text-white/60 hover:text-white transition-colors btn-press">{t('nav.home')}</button>
              <span className="text-white/20 ml-auto">{t('footer.copyright')}</span>
            </div>
          </footer>
        </div>
      )}

      {/* SEARCH RESULTS VIEW */}
      {currentView.type === 'search' && (
        <div className="animate-fade-in flex flex-col px-3 md:px-6 pt-4 md:pt-8 pb-8">
          <h2 className="text-xl md:text-2xl font-bold text-white">{t('search.results')}</h2>
          <p className="text-xs md:text-sm text-white/70 tracking-[0.5px] mt-1 mb-4 md:mb-6">{t('search.tagline')}</p>

          {!searchTerm.trim() && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
              <Search size={48} className="text-[#535353] mb-4" />
              <p className="text-sm text-[#b3b3b3]">{t('search.hint')}</p>
            </div>
          )}

          {searchTerm.trim() && isSearchingYoutube && (
            <div className="flex items-center justify-center py-20">
              <Loader size={24} className="text-white animate-spin mr-3" />
              <span className="text-sm text-[#b3b3b3]">{t('searching.text')}</span>
            </div>
          )}

          {searchTerm.trim() && youtubeError && !isSearchingYoutube && (
            <div className="flex flex-col items-center justify-center py-20">
              <p className="text-sm text-[#b3b3b3] mb-2">{youtubeError}</p>
              <p className="text-xs text-[#b3b3b3]">{t('search.try_again')}</p>
            </div>
          )}

          {searchTerm.trim() && !isSearchingYoutube && !youtubeError && youtubeResults.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20">
              <Music size={32} className="text-[#535353] mb-4" />
              <p className="text-sm text-white font-semibold">{t('search.no_match')}</p>
              <p className="text-xs text-[#b3b3b3] mt-1">{t('search.try_again')}</p>
            </div>
          )}

          {searchTerm.trim() && youtubeResults.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 md:gap-4">
              {youtubeResults.map((result: any, idx: number) => (
                  <div
                    key={result.videoId || idx}
                    className="group cursor-pointer card-hover"
                    onClick={() => {
                        const song: Song = {
                          id: result.videoId ? `yt-${result.videoId}` : `yt-${Date.now()}-${idx}`,
                          title: result.title || 'Unknown Track',
                          artist: result.artist || '',
                          album: 'Stream',
                          duration: result.duration || 0,
                          url: '',
                          coverUrl: result.coverUrl || '',
                          genre: 'stream',
                          plays: 0,
                          isYouTube: true,
                          ...(result.videoId ? { videoId: result.videoId } : {}),
                        };
                        registerYoutubeSong(song);
                      playSong(song);
                    }}
                  >
                    <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-2 shadow-lg">
                      <img
                        src={result.coverUrl}
                        alt={result.title}
className="w-full h-full object-cover object-center grayscale brightness-75 transition-all duration-500 group-hover:brightness-100 group-hover:scale-[1.03]"
                        referrerPolicy="no-referrer"
                        onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/300x300/212121/666666?text=${encodeURIComponent((result.title || '?')[0])}`; }}
                      />
                      <div className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-white text-black flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:scale-105">
                        <Play size={15} className="fill-black text-black ml-0.5" />
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-white truncate leading-tight">{result.title}</p>
                    <p className="text-xs text-[#b3b3b3] truncate">{result.artist}</p>
                  </div>
                ))}
              </div>
          )}
        </div>
      )}

      {/* LIKED SONGS VIEW */}
      {currentView.type === 'liked' && (
        <div className="animate-fade-in flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-b from-[#212121] to-[#121212] px-4 md:px-8 pt-6 pb-6 md:py-10 flex flex-col md:flex-row items-center gap-4 md:gap-6 border-b border-[#535353] relative">
            <div className="relative w-28 h-28 md:w-48 md:h-48 rounded shadow-2xl bg-[#212121] border border-[#535353] overflow-hidden shrink-0">
              {likedSongsList.length >= 4 ? (
                <div className="w-full h-full grid grid-cols-2 grid-rows-2">
                  {likedSongsList.slice(0, 4).map((song, i) => (
                    <img key={song.id} src={song.coverUrl} alt=""
                      className="w-full h-full object-cover object-center grayscale"
                      referrerPolicy="no-referrer" />
                  ))}
                </div>
              ) : likedSongsList.length > 0 ? (
                <img src={likedSongsList[0].coverUrl} alt=""
                  className="w-full h-full object-cover object-center grayscale"
                  referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full flex items-center justify-center"
                  style={{ background: 'linear-gradient(145deg, #1a1a1a, #0d0d0d)' }}>
                  <Heart size={40} className="text-white/20" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0 text-center md:text-left text-white space-y-2">
              <span className="text-[11px] font-mono tracking-widest font-bold border border-white/60 text-[#b3b3b3] px-2.5 py-1 rounded-full uppercase">{t('playlist.badge')}</span>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight truncate leading-none uppercase pt-2">{t('liked.title')}</h2>
              <p className="text-sm text-[#b3b3b3] font-sans tracking-wide leading-relaxed">{t('liked.desc')}</p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-2 text-xs text-[#b3b3b3]">
                <span className="font-semibold text-white">{userName}</span>
                <span>&bull; {likedSongsList.length} {t('liked.tracks')}</span>
                {likedSongsList.length > 0 && (
                  <span>&bull; {formatTime(likedSongsList.reduce((acc, s) => acc + (s.duration || 0), 0))}</span>
                )}
              </div>
            </div>
          </div>

          {/* Actions bar */}
          <div className="px-4 md:px-8 py-4 md:py-6 flex items-center gap-3 md:gap-4">
            {likedSongsList.length > 0 && (
              <>
                <button onClick={() => playSong(likedSongsList[0], likedSongsList)}
                  className="w-11 h-11 md:w-14 md:h-14 bg-white hover:bg-[#e6e6e6] text-black flex items-center justify-center rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all btn-press">
                  {likedSongsList.some((s) => s.id === currentSong?.id) && isPlaying ? <Pause size={20} className="fill-black" /> : <Play size={20} className="fill-black ml-0.5" />}
                </button>
                <button onClick={toggleShuffle}
                  className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all btn-press ${controls.isShuffle ? 'bg-white/20 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'}`}
                >
                  <Shuffle size={14} />
                </button>
              </>
            )}
          </div>

          {/* Song list */}
          <div className="px-3 md:px-8 pb-8">
            {likedSongsList.length === 0 ? (
              <div className="h-64 border border-dashed border-[#535353] rounded-lg flex flex-col items-center justify-center text-center p-6">
                <Heart size={32} className="text-[#535353] mb-4" />
                <p className="text-sm text-white font-semibold font-sans">{t('liked.empty_title')}</p>
                <p className="text-xs text-[#b3b3b3] max-w-sm mt-1 leading-normal">{t('liked.empty_desc')}</p>
                <button onClick={() => setCurrentView({ type: 'search' })}
                  className="mt-5 text-xs font-mono bg-white hover:bg-[#e6e6e6] text-black px-4 py-2 rounded-full font-bold transition-all border border-white">{t('liked.search_btn')}</button>
              </div>
            ) : (
              <div className="border border-[#535353] rounded-xl md:p-4">
                <div className="grid grid-cols-12 px-3 md:px-4 py-2 border-b border-[#535353] text-xs font-mono text-[#b3b3b3] uppercase">
                  <span className="col-span-1">{t('table.num')}</span>
                  <span className="col-span-8 sm:col-span-4">{t('table.title')}</span>
                  <span className="col-span-3 hidden sm:block">{t('table.album')}</span>
                  <span className="col-span-2 hidden sm:block">{t('table.artist')}</span>
                  <span className="hidden sm:block col-span-1 text-right"><Clock size={14} className="inline-block" /></span>
                  <span className="col-span-3 sm:col-span-1"></span>
                </div>
                <div className="divide-y divide-white/10 mt-2">
                  {likedSongsList.map((song, i) => {
                    const isCurrent = currentSong?.id === song.id;
                    const isLikedSong = likedSongs.includes(song.id);
                    return (
                      <div key={song.id} onDoubleClick={() => handleRowClick(song, likedSongsList)}
                        className="grid grid-cols-12 px-2 md:px-4 py-2 md:py-3 text-sm items-center hover:bg-[#212121] rounded transition-all duration-150 group cursor-pointer relative">
                        <span className="col-span-1 text-[#b3b3b3] font-mono text-xs">
                          {isCurrent && isPlaying ? (
                            <span className="h-3 w-3 flex items-center justify-center relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white"></span>
                            </span>
                          ) : (i + 1)}
                        </span>
                        <div className="col-span-8 sm:col-span-4 flex items-center gap-2 md:gap-3 pr-2">
                          <div className="w-9 h-9 md:w-10 md:h-10 bg-[#212121] rounded overflow-hidden relative grow-0 shrink-0">
                            <img src={song.coverUrl} className="w-full h-full object-cover object-center grayscale brightness-90 transition-all duration-300 group-hover:brightness-100" alt="" referrerPolicy="no-referrer" />
                            <button onClick={() => playSong(song, likedSongsList)}
                              className="absolute inset-0 bg-black/60 items-center justify-center hidden group-hover:flex">
                              {isCurrent && isPlaying ? <Pause size={14} /> : <Play size={14} className="fill-white" />}
                            </button>
                          </div>
                          <div className="min-w-0">
                            <p className={`font-semibold truncate text-xs md:text-sm ${isCurrent ? 'text-white' : 'text-white'}`}>{song.title}</p>
                            <p className="text-[10px] md:text-xs text-[#b3b3b3] truncate">{song.artist}</p>
                          </div>
                        </div>
                        <span className="col-span-3 hidden sm:block text-[#b3b3b3] truncate pr-2">{formatAlbum(song.album)}</span>
                        <span className="col-span-2 hidden sm:block text-[#b3b3b3] truncate">{song.artist}</span>
                        <span className="hidden sm:block col-span-1 text-right text-xs font-mono text-[#b3b3b3] pr-1">{formatTime(song.duration)}</span>
                        <div className="col-span-3 sm:col-span-1 flex items-center justify-end gap-1">
                          <button onClick={(e) => { e.stopPropagation(); toggleLike(song.id); }}
                            className={`transition-colors p-1 ${isLikedSong ? 'text-white' : 'text-[#b3b3b3] hover:text-white'}`}>
                            <Heart size={13} fill={isLikedSong ? 'currentColor' : 'none'} />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); setContextMenuSongId(song.id); setContextMenuSong(song); }}
                            className="text-[#b3b3b3] hover:text-white transition-colors p-1 opacity-0 group-hover:opacity-100">
                            <MoreHorizontal size={14} />
                          </button>
                        </div>
                        {contextMenuSongId === song.id && contextMenuSong && (
                          <>
                            <div className="fixed inset-0 z-[9998]" onClick={() => { setContextMenuSongId(null); setContextMenuSong(null); }} />
                            <div className="absolute top-full right-0 mt-2 z-[9999] bg-[#1a1a1a] border border-white/[0.08] rounded-xl shadow-[0_16px_48px_rgba(0,0,0,0.6),0_4px_12px_rgba(0,0,0,0.3)] py-1.5 min-w-[200px] animate-scale-in origin-top-right"
                              style={{ backdropFilter: 'blur(24px) saturate(1.4)' }}
                              onClick={(e) => e.stopPropagation()}>
                              <button onClick={() => { addToQueue(contextMenuSong); setContextMenuSongId(null); setContextMenuSong(null); }}
                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#e0e0e0] hover:text-white hover:bg-white/10 transition-all duration-150 cursor-pointer btn-press">
                                <ListMusic size={15} className="shrink-0 text-[#b3b3b3]" />
                                <span>{t('player.add_to_queue')}</span>
                              </button>
                              {playlists.filter((p) => p.isCustom).length > 0 && (
                                <div className="h-px bg-white/[0.06] mx-3 my-1"></div>
                              )}
                              {playlists.filter((p) => p.isCustom).map((pl) => (
                                <button key={pl.id}
                                  onClick={() => { addSongToPlaylist(pl.id, contextMenuSong.id); setContextMenuSongId(null); setContextMenuSong(null); }}
                                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#e0e0e0] hover:text-white hover:bg-white/10 transition-all duration-150 cursor-pointer btn-press">
                                  <Plus size={15} className="shrink-0 text-[#b3b3b3]" />
                                  <span className="truncate">{t('playlist.add_to')} &ldquo;{pl.name}&rdquo;</span>
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PLAYLIST VIEW */}
      {currentView.type === 'playlist' && currentView.targetId && (() => {
        const playlist = playlists.find((p) => p.id === currentView.targetId);
        if (!playlist) return null;
        const playlistSongs = allSongs.filter((s) => playlist.songs.includes(s.id));
        const seedPlaylist = SEED_PLAYLISTS.find((sp) => sp.id === currentView.targetId);
        const isCustom = playlist.isCustom;

        const handleRenameSubmit = () => {
          const name = playlistNameDraft.trim();
          if (name && currentView.targetId) {
            renamePlaylist(currentView.targetId, name);
          }
          setEditingPlaylistName(false);
        };

        const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
          const file = e.target.files?.[0];
          if (file && currentView.targetId) {
            const reader = new FileReader();
            reader.onload = (ev) => {
              const dataUrl = ev.target?.result as string;
              updatePlaylistCover(currentView.targetId!, dataUrl);
            };
            reader.readAsDataURL(file);
          }
        };

        return (
          <div className="animate-fade-in flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-b from-[#212121] to-[#121212] px-4 md:px-8 pt-6 pb-6 md:py-10 flex flex-col md:flex-row items-center gap-4 md:gap-6 border-b border-[#535353] relative">
              {/* Delete button */}
              {isCustom && (
                <button
                  onClick={() => { setPlaylistToDelete(currentView.targetId!); setShowDeleteConfirm(true); }}
                  className="absolute top-3 right-3 md:top-6 md:right-8 text-[#b3b3b3] hover:text-white transition-all duration-200 p-1.5 md:p-2 hover:bg-white/5 rounded-full btn-press"
                  title={t('playlist.delete_title')}
                >
                  <Trash2 size={16} />
                </button>
              )}
              <div className="relative w-28 h-28 md:w-48 md:h-48 rounded shadow-2xl bg-[#212121] border border-[#535353] group overflow-hidden">
                <img src={playlist.coverUrl} alt="" className="w-full h-full object-cover object-center shadow-2xl grayscale brightness-90 transition-all duration-300 group-hover:brightness-100" referrerPolicy="no-referrer" />
                {isCustom && (
                  <label className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <Upload size={24} className="text-white" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
                  </label>
                )}
              </div>
              <div className="flex-1 min-w-0 text-center md:text-left text-white space-y-2">
                <span className="text-[11px] font-mono tracking-widest font-bold border border-white/60 text-[#b3b3b3] px-2.5 py-1 rounded-full uppercase">{t('playlist.badge')}</span>
                {editingPlaylistName && isCustom ? (
                  <input
                    autoFocus
                    value={playlistNameDraft}
                    onChange={(e) => setPlaylistNameDraft(e.target.value)}
                    onBlur={handleRenameSubmit}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleRenameSubmit(); if (e.key === 'Escape') setEditingPlaylistName(false); }}
                    className="text-3xl md:text-5xl font-extrabold tracking-tight leading-none uppercase pt-2 bg-transparent border-b-2 border-white text-white w-full outline-none"
                  />
                ) : (
                  <h2
                    onClick={() => { if (isCustom) { setPlaylistNameDraft(playlist.name); setEditingPlaylistName(true); } }}
                    className={`text-3xl md:text-5xl font-extrabold tracking-tight truncate leading-none uppercase pt-2 ${isCustom ? 'cursor-pointer hover:text-white/80' : ''}`}
                  >
                    {playlist.name}
                  </h2>
                )}
                <p className="text-sm text-[#b3b3b3] font-sans tracking-wide leading-relaxed">{playlist.description}</p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-2 text-xs text-[#b3b3b3]">
                  {seedPlaylist && <span className="font-semibold text-white">{seedPlaylist.creator}</span>}
                  {seedPlaylist?.releaseYear && <span>&bull; {seedPlaylist.releaseYear}</span>}
                  {seedPlaylist?.likesCount && <span>&bull; {seedPlaylist.likesCount}</span>}
                  <span>&bull; {playlistSongs.length} {t('playlist.tracks')}</span>
                </div>
              </div>
            </div>

            {/* Actions bar */}
            <div className="px-4 md:px-8 py-4 md:py-6 flex items-center gap-3 md:gap-4">
              {playlistSongs.length > 0 && (
                <>
                  <button onClick={() => playSong(playlistSongs[0], playlistSongs)}
                    className="w-11 h-11 md:w-14 md:h-14 bg-white hover:bg-[#e6e6e6] text-black flex items-center justify-center rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all btn-press">
                    {playlistSongs.some((s) => s.id === currentSong?.id) && isPlaying ? <Pause size={20} className="fill-black" /> : <Play size={20} className="fill-black ml-0.5" />}
                  </button>
                  <button onClick={toggleShuffle}
                    className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all btn-press ${controls.isShuffle ? 'bg-white/20 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'}`}
                  >
                    <Shuffle size={14} />
                  </button>
                </>
              )}
              {isCustom && (
                <button
                  onClick={() => setShowSearchSongs(true)}
                  className="flex items-center gap-1.5 md:gap-2 text-[10px] md:text-xs font-bold bg-white/10 hover:bg-white/20 text-white px-3 md:px-4 py-2 md:py-2.5 rounded-full transition-all btn-press"
                >
                  <Plus size={12} />
                  <span className="hidden sm:inline">Search Songs</span>
                </button>
              )}
            </div>

            {/* Song list */}
            <div className="px-3 md:px-8 pb-8">
              {playlistSongs.length === 0 ? (
                <div className="h-64 border border-dashed border-[#535353] rounded-lg flex flex-col items-center justify-center text-center p-6">
                  <Music size={32} className="text-[#535353] mb-4" />
                  <p className="text-sm text-white font-semibold font-sans">{t('playlist.empty_title')}</p>
                  <p className="text-xs text-[#b3b3b3] max-w-sm mt-1 leading-normal">{t('playlist.empty_desc')}</p>
                  {isCustom && (
                    <button onClick={() => setShowSearchSongs(true)}
                      className="mt-5 text-xs font-mono bg-white hover:bg-[#e6e6e6] text-black px-4 py-2 rounded-full font-bold transition-all border border-white btn-press">{t('playlist.search_btn')}</button>
                  )}
                </div>
              ) : (
                <div className="border border-[#535353] rounded-xl md:p-4">
                  <div className="grid grid-cols-12 px-3 md:px-4 py-2 border-b border-[#535353] text-xs font-mono text-[#b3b3b3] uppercase">
                    <span className="col-span-1">{t('table.num')}</span>
                    <span className="col-span-8 sm:col-span-4">{t('table.title')}</span>
                    <span className="col-span-3 hidden sm:block">{t('table.album')}</span>
                    <span className="col-span-2 hidden sm:block">{t('table.artist')}</span>
                    <span className="hidden sm:block col-span-1 text-right"><Clock size={14} className="inline-block" /></span>
                    <span className="col-span-3 sm:col-span-1"></span>
                  </div>
                  <div className="divide-y divide-white/10 mt-2">
                    {playlistSongs.map((song, i) => {
                      const isCurrent = currentSong?.id === song.id;
                      const isLiked = likedSongs.includes(song.id);
                      return (
                        <div key={song.id} onDoubleClick={() => handleRowClick(song, playlistSongs)}
                          className="grid grid-cols-12 px-2 md:px-4 py-2 md:py-3 text-sm items-center hover:bg-[#212121] rounded transition-all duration-150 group cursor-pointer relative">
                          <span className="col-span-1 text-[#b3b3b3] font-mono text-xs">
                            {isCurrent && isPlaying ? (
                              <span className="h-3 w-3 flex items-center justify-center relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white"></span>
                              </span>
                            ) : (i + 1)}
                          </span>
                          <div className="col-span-8 sm:col-span-4 flex items-center gap-2 md:gap-3 pr-2">
                            <div className="w-9 h-9 md:w-10 md:h-10 bg-[#212121] rounded overflow-hidden relative grow-0 shrink-0">
                              <img src={song.coverUrl} className="w-full h-full object-cover object-center grayscale brightness-90 transition-all duration-300 group-hover:brightness-100" alt="" referrerPolicy="no-referrer" />
                              <button onClick={() => playSong(song, playlistSongs)}
                                className="absolute inset-0 bg-black/60 items-center justify-center hidden group-hover:flex">
                                {isCurrent && isPlaying ? <Pause size={14} /> : <Play size={14} className="fill-white" />}
                              </button>
                            </div>
                            <div className="min-w-0">
                              <p className={`font-semibold truncate text-xs md:text-sm ${isCurrent ? 'text-white' : 'text-white'}`}>{song.title}</p>
                              <p className="text-[10px] md:text-xs text-[#b3b3b3] truncate">{song.artist}</p>
                            </div>
                          </div>
                          <span className="col-span-3 hidden sm:block text-[#b3b3b3] truncate pr-2">{formatAlbum(song.album)}</span>
                          <span className="col-span-2 hidden sm:block text-[#b3b3b3] truncate">{song.artist}</span>
                          <span className="hidden sm:block col-span-1 text-right text-xs font-mono text-[#b3b3b3] pr-1">{formatTime(song.duration)}</span>
                          <div className="col-span-3 sm:col-span-1 flex items-center justify-end gap-1 px-1">
                            <button onClick={(e) => { e.stopPropagation(); toggleLike(song.id); }}
                              className="hover:text-white transition-colors p-1">
                              <Heart size={14} className={isLiked ? 'fill-white text-white' : 'text-[#b3b3b3] hover:text-white'} />
                            </button>
                            {isCustom && (
                              <button onClick={(e) => { e.stopPropagation(); removeSongFromPlaylist(playlist.id, song.id); }}
                                className="text-[#b3b3b3] hover:text-white p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Remove from playlist"
                              >
                                <X size={14} />
                              </button>
                            )}
                            <button onClick={(e) => { e.stopPropagation(); setContextMenuSongId(song.id); setContextMenuSong(song); }}
                              className="text-[#b3b3b3] hover:text-white p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreHorizontal size={14} />
                            </button>
                          </div>
                          {contextMenuSongId === song.id && contextMenuSong && (
                            <>
                              <div className="fixed inset-0 z-[9998]" onClick={() => { setContextMenuSongId(null); setContextMenuSong(null); }} />
                              <div className="absolute top-full right-0 mt-2 z-[9999] bg-[#1a1a1a] border border-white/[0.08] rounded-xl shadow-[0_16px_48px_rgba(0,0,0,0.6),0_4px_12px_rgba(0,0,0,0.3)] py-1.5 min-w-[200px] animate-scale-in origin-top-right"
                                style={{ backdropFilter: 'blur(24px) saturate(1.4)' }}
                                onClick={(e) => e.stopPropagation()}>
                                <button onClick={() => { addToQueue(contextMenuSong); setContextMenuSongId(null); setContextMenuSong(null); }}
                                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#e0e0e0] hover:text-white hover:bg-white/10 transition-all duration-150 cursor-pointer btn-press">
                                  <ListMusic size={15} className="shrink-0 text-[#b3b3b3]" />
                                  <span>{t('player.add_to_queue')}</span>
                                </button>
                                {playlists.filter((p) => p.isCustom).length > 0 && (
                                  <div className="h-px bg-white/[0.06] mx-3 my-1"></div>
                                )}
                                {playlists.filter((p) => p.isCustom).map((pl) => (
                                  <button key={pl.id}
                                    onClick={() => { addSongToPlaylist(pl.id, contextMenuSong.id); setContextMenuSongId(null); setContextMenuSong(null); }}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#e0e0e0] hover:text-white hover:bg-white/10 transition-all duration-150 cursor-pointer btn-press">
                                    <Plus size={15} className="shrink-0 text-[#b3b3b3]" />
                                    <span className="truncate">{t('playlist.add_to')} &ldquo;{pl.name}&rdquo;</span>
                                  </button>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Search Songs Modal */}
            {showSearchSongs && (
              <div className="fixed inset-0 bg-black/80 z-[9000] flex items-center justify-center p-4 animate-fade-in" onClick={() => { setShowSearchSongs(false); setSearchQuery(''); }}>
                <div className="bg-[#121212] border border-[#535353] rounded-xl max-w-lg w-full max-h-[70vh] flex flex-col shadow-2xl z-[9999]" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between p-4 border-b border-[#535353]">
                    <h3 className="text-lg font-bold text-white">{t('playlist.add_songs_title')}</h3>
                    <button onClick={() => { setShowSearchSongs(false); setSearchQuery(''); }} className="text-[#b3b3b3] hover:text-white transition-colors">
                      <X size={18} />
                    </button>
                  </div>
                  <div className="p-4">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#b3b3b3]" />
                      <input
                        autoFocus
                        type="text"
                        placeholder="Search songs..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#212121] text-white text-sm pl-10 pr-4 py-2.5 rounded-full border-0 focus:outline-none focus:ring-1 focus:ring-white transition-all placeholder-[#b3b3b3]"
                      />
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-1">
                    {isSearchingPlaylistSongs && (
                      <div className="flex items-center justify-center py-8">
                        <Loader size={20} className="text-white animate-spin mr-2" />
                        <span className="text-sm text-[#b3b3b3]">Searching...</span>
                      </div>
                    )}
                    {!isSearchingPlaylistSongs && playlistSearchResults.length === 0 && searchQuery.trim() && (
                      <p className="text-sm text-[#b3b3b3] text-center py-8">No songs found</p>
                    )}
                    {searchQuery.trim() === '' && (
                      <p className="text-sm text-[#b3b3b3] text-center py-8">Type to search songs</p>
                    )}
                    {playlistSearchResults.map((result: any, idx: number) => {
                      const songId = result.videoId ? `yt-${result.videoId}` : `yt-${Date.now()}-${idx}`;
                      const alreadyAdded = playlist.songs.includes(songId);
                      return (
                        <div key={songId} className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${alreadyAdded ? 'opacity-50' : 'hover:bg-[#212121]'}`}>
                          <div className="w-10 h-10 rounded overflow-hidden bg-[#212121] shrink-0">
                            <img src={result.coverUrl} className="w-full h-full object-cover object-center grayscale" alt="" referrerPolicy="no-referrer" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{result.title}</p>
                            <p className="text-xs text-[#b3b3b3] truncate">{result.artist}</p>
                          </div>
                          <span className="text-xs font-mono text-[#b3b3b3]">{formatTime(result.duration)}</span>
                          {alreadyAdded ? (
                            <span className="text-xs text-[#b3b3b3] px-2">Added</span>
                          ) : (
                            <button
                              onClick={() => {
                                const song: Song = {
                                  id: songId,
                                  title: result.title || 'Unknown Track',
                                  artist: result.artist || '',
                                  album: 'Stream',
                                  duration: result.duration || 0,
                                  url: '',
                                  coverUrl: result.coverUrl || '',
                                  genre: 'stream',
                                  plays: 0,
                                  isYouTube: true,
                                  ...(result.videoId ? { videoId: result.videoId } : {}),
                                };
                                registerYoutubeSong(song);
                                addSongToPlaylist(playlist.id, song.id);
                              }}
                              className="text-xs font-bold bg-white hover:bg-[#e6e6e6] text-black px-3 py-1.5 rounded-full transition-all shrink-0"
                            >
                              Add
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Delete Confirmation */}
            {showDeleteConfirm && (
              <div className="fixed inset-0 bg-black/80 z-[9000] flex items-center justify-center p-4 animate-fade-in" onClick={() => setShowDeleteConfirm(false)}>
                <div className="bg-[#121212] border border-[#535353] rounded-xl max-w-sm w-full p-6 shadow-2xl z-[9999]" onClick={(e) => e.stopPropagation()}>
                  <h3 className="text-lg font-bold text-white mb-2">Delete Playlist</h3>
                  <p className="text-sm text-[#b3b3b3] mb-6">Are you sure you want to delete this playlist? This action cannot be undone.</p>
                  <div className="flex gap-3 justify-end">
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="text-xs font-bold text-white bg-transparent border border-[#535353] px-4 py-2 rounded-full hover:bg-white/10 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        if (playlistToDelete) deletePlaylist(playlistToDelete);
                        setShowDeleteConfirm(false);
                        setPlaylistToDelete(null);
                      }}
                      className="text-xs font-bold bg-[#535353] hover:bg-[#6b6b6b] text-white px-4 py-2 rounded-full transition-all"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* PODCASTS VIEW */}
      {currentView.type === 'podcasts' && (
        <div className="animate-fade-in flex flex-col px-3 md:px-6 pt-4 md:pt-8 pb-8">
          <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
            <Podcast size={22} className="text-white" />
            <h2 className="text-xl md:text-2xl font-bold text-white">{t('nav.podcasts')}</h2>
          </div>

          {/* Global loading indicator */}
          {isSearchingPodcasts && (
            <div className="flex items-center gap-2 mb-4 text-sm text-[#b3b3b3]">
              <Loader size={16} className="animate-spin" />
              {t('podcasts.loading')}
            </div>
          )}

          {/* Category chips */}
          <div className="flex flex-wrap gap-1.5 md:gap-2 mb-4 md:mb-6">
            {PODCAST_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 md:px-4 py-1.5 md:py-2 rounded-full text-[10px] md:text-xs font-bold transition-all btn-press ${
                  selectedCategory === cat.id
                    ? 'bg-white text-black'
                    : 'bg-[#212121] text-[#b3b3b3] hover:bg-[#2a2a2a] hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Results */}
          {selectedCategory && (
            <div>
              {podcastResults[selectedCategory]?.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 md:gap-3">
                  {podcastResults[selectedCategory].map((result: any, idx: number) => (
                    <div
                      key={result.audioUrl || result.videoId || idx}
                      className="bg-[#181818] hover:bg-[#282828] rounded-lg p-3 transition-all duration-200 group cursor-pointer card-hover"
                      onClick={() => {
                        const isStream = !!result.audioUrl;
                        const song: Song = {
                          id: isStream ? `pod-${Date.now()}-${idx}` : `yt-${result.videoId}`,
                          title: result.title || 'Unknown Podcast',
                          artist: result.author || '',
                          album: 'Podcast',
                          duration: result.duration || 0,
                          url: result.audioUrl || '',
                          coverUrl: result.coverUrl || '',
                          genre: 'podcast',
                          plays: 0,
                          isYouTube: !isStream,
                          ...(result.videoId ? { videoId: result.videoId } : {}),
                        };
                        if (isStream) registerYoutubeSong(song);
                        playSong(song);
                      }}
                    >
                      <div className="relative w-full aspect-[4/3] rounded-md overflow-hidden mb-3 bg-[#212121]">
                        <img
                          src={result.coverUrl}
                          alt={result.title}
                          className="w-full h-full object-cover object-center grayscale brightness-90 transition-all duration-300 group-hover:brightness-100"
                          referrerPolicy="no-referrer"
                          onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/300x300/212121/666666?text=${encodeURIComponent((result.title || '?')[0])}`; }}
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform">
                            <Play size={18} className="fill-black text-black ml-0.5" />
                          </div>
                        </div>
                        {result.duration > 0 && (
                          <div className="absolute bottom-2 right-2 bg-black/70 text-[10px] text-white font-mono px-1.5 py-0.5 rounded">
                            {formatTime(result.duration)}
                          </div>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-white truncate">{result.title}</p>
                      {result.author && (
                        <p className="text-xs text-[#b3b3b3] truncate mt-0.5">{result.author}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {(!podcastResults[selectedCategory] || podcastResults[selectedCategory].length === 0) && (
                <div className="flex flex-col items-center justify-center py-16">
                  <Podcast size={36} className="text-[#535353] mb-4" />
                  <p className="text-sm text-[#b3b3b3]">{t('podcasts.select_category')}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* LEGAL & INFO PAGES */}
      {currentView.type === 'privacy' && <PrivacyPage />}
      {currentView.type === 'terms' && <TermsPage />}
      {currentView.type === 'about' && <AboutPage />}
      {currentView.type === 'contact' && <ContactPage />}

      {/* YOUTUBE EMBED MODAL */}
      {activeYoutubeUrlId && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-[9000] animate-fade-in">
          <div className="bg-[#212121] border border-[#535353] rounded-lg max-w-2xl w-full overflow-hidden shadow-2xl z-[9999]">
            <div className="flex justify-between items-center p-4 border-b border-[#535353]">
              <span className="text-xs font-mono text-[#b3b3b3] uppercase tracking-widest flex items-center gap-1.5">
                <Youtube size={14} /> {t('video.label')}
              </span>
              <button onClick={() => setActiveYoutubeUrlId(null)} className="text-[#b3b3b3] hover:text-white transition-colors cursor-pointer"><X size={18} /></button>
            </div>
            <div className="relative aspect-video bg-black">
              <iframe src={`https://www.youtube.com/embed/${activeYoutubeUrlId}?autoplay=1`} title="Video Player" frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="w-full h-full" />
            </div>
          </div>
        </div>
      )}

      </div>

      {/* Developer footer */}
      <div className="flex flex-col items-center justify-center gap-2 py-6 mt-4 border-t border-white/[0.04]">
        <p className="text-[#b3b3b3] text-xs tracking-wide">
          Developed by <span className="text-white/70 font-medium">Cvam</span>
          <span className="mx-1 text-white/20">❤️</span>
        </p>
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/shivamonly"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#535353] hover:text-white transition-colors duration-200"
            title="GitHub"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
            </svg>
          </a>
          <a
            href="https://linkedin.com/in/shlvxm"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#535353] hover:text-white transition-colors duration-200"
            title="LinkedIn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
              <rect x="2" y="9" width="4" height="12" />
              <circle cx="4" cy="4" r="2" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}

const PODCAST_CATEGORIES = [
  { id: 'tech', label: 'Technology', query: 'Technology podcast' },
  { id: 'music', label: 'Music', query: 'Music podcast interview' },
  { id: 'comedy', label: 'Comedy', query: 'Comedy podcast' },
  { id: 'science', label: 'Science', query: 'Science podcast' },
  { id: 'business', label: 'Business', query: 'Business podcast' },
  { id: 'health', label: 'Health', query: 'Health wellness podcast' },
  { id: 'sports', label: 'Sports', query: 'Sports podcast' },
  { id: 'news', label: 'News', query: 'News politics podcast' },
  { id: 'crime', label: 'True Crime', query: 'True crime podcast' },
  { id: 'education', label: 'Education', query: 'Educational podcast' },
];


