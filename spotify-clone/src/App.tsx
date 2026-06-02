/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Playlist, Track, ViewType } from './types';
import Sidebar from './components/Sidebar';
import Player from './components/Player';
import RightSidebar from './components/RightSidebar';
import Navbar from './components/Navbar';
import MainContent from './components/MainContent';
import SignupModal from './components/SignupModal';
import LoginModal from './components/LoginModal';
import { mockTracks, mockPlaylists } from './mockData';
import { audioSynth } from './utils/audioSynth';
import { Home, Search, Library, Mic2, X, Plus, Music, Play, Pause } from 'lucide-react';

export default function App() {
  // CENTRAL MUSIC PLAYER STATES
  const [currentTrack, setCurrentTrack] = useState<Track | null>(mockTracks[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [isRepeat, setIsRepeat] = useState<'off' | 'all' | 'one'>('off');

  // VIEW NAVIGATION STATES
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // QUEUE & HISTORY STATES
  const [queue, setQueue] = useState<Track[]>([]);
  const [originalQueue, setOriginalQueue] = useState<Track[]>([]);
  const [currentPlayingPlaylistId, setCurrentPlayingPlaylistId] = useState<string | null>('p1');

  // PERSISTED LOCAL STORAGE STATES
  const [likedTrackIds, setLikedTrackIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('spotify-studio-liked-tracks');
    return saved ? JSON.parse(saved) : ['t1', 't2']; // pre-heart a couple of tracks for life
  });

  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(() => {
    const saved = localStorage.getItem('spotify-studio-custom-playlists');
    return saved ? JSON.parse(saved) : [];
  });

  // Persist liked tracks & custom playlists to storage on mutation
  useEffect(() => {
    localStorage.setItem('spotify-studio-liked-tracks', JSON.stringify(likedTrackIds));
  }, [likedTrackIds]);

  useEffect(() => {
    localStorage.setItem('spotify-studio-custom-playlists', JSON.stringify(customPlaylists));
  }, [customPlaylists]);

  // LAZY SYNTH INITIALIZER
  useEffect(() => {
    audioSynth.setVolume(isMuted ? 0 : volume);
  }, [volume, isMuted]);

  // SYNC AUDIO CONTROL TICK
  useEffect(() => {
    let tickId: any = null;
    if (isPlaying && currentTrack) {
      tickId = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= currentTrack.duration) {
            clearInterval(tickId);
            handleTrackCompleted();
            return currentTrack.duration;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => {
      if (tickId) clearInterval(tickId);
    };
  }, [isPlaying, currentTrack]);

  // MANAGE SONG SELECTION CHANGE & SYNTH SEQUENCING
  const handlePlayTrack = async (track: Track, playlistId: string) => {
    setCurrentTrack(track);
    setCurrentTime(0);
    setIsPlaying(true);
    setCurrentPlayingPlaylistId(playlistId);

    // Add remaining tracks of the current playlist/album to upcoming queue automatically (if applicable)
    populateQueueFromPlaylist(track, playlistId);

    // Boot up the real-time synth matching the track's target synthGenre!
    try {
      await audioSynth.start(track.synthGenre);
    } catch (e) {
      console.warn('AudioContext failed to start cleanly.', e);
    }
  };

  const populateQueueFromPlaylist = (activeTrack: Track, playlistId: string) => {
    let tracksList: Track[] = [];

    if (playlistId === 'liked') {
      tracksList = mockTracks.filter((t) => likedTrackIds.includes(t.id));
    } else if (playlistId === 'search' || playlistId === 'all') {
      tracksList = mockTracks;
    } else if (playlistId.startsWith('c-')) {
      const parentP = customPlaylists.find((p) => p.id === playlistId);
      if (parentP) tracksList = parentP.tracks;
    } else {
      const parentP = mockPlaylists.find((p) => p.id === playlistId);
      if (parentP) tracksList = parentP.tracks;
    }

    const activeIdx = tracksList.findIndex((t) => t.id === activeTrack.id);
    if (activeIdx !== -1) {
      // Squeeze all trailing tracks in order inside Player Queue
      const trailing = tracksList.slice(activeIdx + 1);
      setQueue(trailing);
      setOriginalQueue(trailing);
    }
  };

  // PLAY & PAUSE TOGGLE CONTROL WITH GRAPHICAL AND SYNTH STATES
  const handlePlayPauseToggle = async () => {
    if (!currentTrack) return;

    if (isPlaying) {
      setIsPlaying(false);
      audioSynth.stop();
    } else {
      setIsPlaying(true);
      try {
        await audioSynth.start(currentTrack.synthGenre);
      } catch (e) {
        console.warn('Synth trigger failed:', e);
      }
    }
  };

  // HANDLE COMPLETED TRACK & SEQUENCE CYCLES
  const handleTrackCompleted = () => {
    if (isRepeat === 'one') {
      // Repeat track: reset timer and restart synth
      setCurrentTime(0);
      if (currentTrack) {
        audioSynth.start(currentTrack.synthGenre);
      }
    } else {
      handleNext();
    }
  };

  // SKIP TO NEXT TRACK LOGIC IN PIPELINE
  const handleNext = async () => {
    if (queue.length > 0) {
      const nextSong = queue[0];
      const revisedQueue = queue.slice(1);
      setQueue(revisedQueue);
      
      setCurrentTrack(nextSong);
      setCurrentTime(0);
      setIsPlaying(true);
      try {
        await audioSynth.start(nextSong.synthGenre);
      } catch (e) {
        // Fallback
      }
    } else {
      // No songs left in the queue.
      if (isRepeat === 'all' && currentPlayingPlaylistId) {
        // If Repeat All, reload current playlist from scratch
        let freshTracks: Track[] = [];
        if (currentPlayingPlaylistId === 'liked') {
          freshTracks = mockTracks.filter((t) => likedTrackIds.includes(t.id));
        } else if (currentPlayingPlaylistId.startsWith('c-')) {
          const cp = customPlaylists.find((p) => p.id === currentPlayingPlaylistId);
          if (cp) freshTracks = cp.tracks;
        } else {
          const mp = mockPlaylists.find((p) => p.id === currentPlayingPlaylistId);
          if (mp) freshTracks = mp.tracks;
        }

        if (freshTracks.length > 0) {
          handlePlayTrack(freshTracks[0], currentPlayingPlaylistId);
        }
      } else {
        // Stop playing
        setIsPlaying(false);
        setCurrentTime(0);
        audioSynth.stop();
      }
    }
  };

  // SKIP TO PREVIOUS TRACK IN TIMELINE
  const handlePrev = () => {
    // If we have played > 3 seconds, previous simply seeks back to 0
    if (currentTime > 3) {
      handleSeek(0);
    } else {
      // Otherwise, cycle backwards based on playing playlist
      let playingTracks: Track[] = [];
      if (currentPlayingPlaylistId === 'liked') {
        playingTracks = mockTracks.filter((t) => likedTrackIds.includes(t.id));
      } else if (currentPlayingPlaylistId && currentPlayingPlaylistId.startsWith('c-')) {
        const cp = customPlaylists.find((p) => p.id === currentPlayingPlaylistId);
        if (cp) playingTracks = cp.tracks;
      } else if (currentPlayingPlaylistId) {
        const mp = mockPlaylists.find((p) => p.id === currentPlayingPlaylistId);
        if (mp) playingTracks = mp.tracks;
      }

      if (playingTracks.length > 0 && currentTrack) {
        const myIndex = playingTracks.findIndex((t) => t.id === currentTrack.id);
        if (myIndex > 0) {
          const prevSong = playingTracks[myIndex - 1];
          handlePlayTrack(prevSong, currentPlayingPlaylistId || 'all');
        } else {
          // Wrap around or keep current 0:00
          handleSeek(0);
        }
      } else {
        handleSeek(0);
      }
    }
  };

  // RESCRIPT SEEK HEAD AT TARGET TIMESTAMP
  const handleSeek = (time: number) => {
    setCurrentTime(time);
  };

  // SHUFFLE TRACK PILES EXCHANGING ORDER STATES
  const handleShuffleToggle = () => {
    if (!isShuffle) {
      setIsShuffle(true);
      // Copy current queue and shuffle randomly
      const shuffled = [...queue].sort(() => Math.random() - 0.5);
      setQueue(shuffled);
    } else {
      setIsShuffle(false);
      // Restore the backup original order
      setQueue(originalQueue);
    }
  };

  // CYCLE REPEATER PARAMETER MODIFIER
  const handleRepeatToggle = () => {
    if (isRepeat === 'off') setIsRepeat('all');
    else if (isRepeat === 'all') setIsRepeat('one');
    else setIsRepeat('off');
  };

  // VOLUME SET WITH COMPLIANT SYNTH HARD GAIN ALIGNMENT
  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    setIsMuted(vol === 0);
  };

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
  };

  // HEART TOGGLES PERSISTING PREFERENCES DYNAMICALLY
  const handleLikeToggle = (track: Track) => {
    if (likedTrackIds.includes(track.id)) {
      setLikedTrackIds(likedTrackIds.filter((id) => id !== track.id));
    } else {
      setLikedTrackIds([...likedTrackIds, track.id]);
    }
  };

  // SECTOR PLAYLIST SELECTIONS (Normal, Liked Songs or Custom)
  const getActiveSelectedPlaylist = (): Playlist | null => {
    if (selectedPlaylistId === 'liked') {
      const likedTracks = mockTracks.filter((t) => likedTrackIds.includes(t.id));
      return {
        id: 'liked',
        name: 'Liked Songs',
        description: 'Your personal collection of heavy synth chords and calming lofi tracks, managed in browser memory.',
        coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?q=80&w=400&h=400&fit=crop',
        creator: 'You',
        type: 'liked',
        tracks: likedTracks,
        accentColor: '#1a237e',
        likesCount: `${likedTracks.length} songs`,
      };
    }

    if (selectedPlaylistId && selectedPlaylistId.startsWith('c-')) {
      return customPlaylists.find((p) => p.id === selectedPlaylistId) || null;
    }

    return mockPlaylists.find((p) => p.id === selectedPlaylistId) || null;
  };

  // CREATE CUSTOM BLANK PLAYLIST
  const handleCreatePlaylist = () => {
    const nextNum = customPlaylists.length + 1;
    const unsplashCovers = [
      'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1518173946687-a4c8a3833923?q=80&w=400&h=400&fit=crop',
    ];
    const randomCover = unsplashCovers[customPlaylists.length % unsplashCovers.length];

    const newPlaylist: Playlist = {
      id: `c-${Date.now()}`,
      name: `My Custom Beats #${nextNum}`,
      description: 'Handcrafted selection of procedural electronic synthesizer waves.',
      coverUrl: randomCover,
      creator: 'You',
      type: 'playlist',
      tracks: [mockTracks[0]], // Start it containing Neon Skyline so it is not completely empty and lets them play it instantly!
      accentColor: '#1b5e20',
      likesCount: '0 likes',
    };

    setCustomPlaylists([...customPlaylists, newPlaylist]);
    setSelectedPlaylistId(newPlaylist.id);
    setCurrentView('playlist');
  };

  // REMOVE CUSTOM PLAYLIST BY ID
  const handleDeletePlaylist = (playlistId: string) => {
    setCustomPlaylists(customPlaylists.filter((p) => p.id !== playlistId));
    if (selectedPlaylistId === playlistId) {
      setSelectedPlaylistId(null);
      setCurrentView('home');
    }
  };

  // ADD TRACK TO CUSTOM PLAYLIST INDEX
  const handleAddToCustomPlaylist = (playlistId: string, track: Track) => {
    setCustomPlaylists(
      customPlaylists.map((p) => {
        if (p.id === playlistId) {
          // Avoid duplicate additions
          if (p.tracks.some((t) => t.id === track.id)) return p;
          return {
            ...p,
            tracks: [...p.tracks, track],
          };
        }
        return p;
      })
    );
  };

  // REMOVE TRACK FROM CUSTOM PLAYLIST ARRAY
  const handleRemoveFromCustomPlaylist = (playlistId: string, trackId: string) => {
    setCustomPlaylists(
      customPlaylists.map((p) => {
        if (p.id === playlistId) {
          return {
            ...p,
            tracks: p.tracks.filter((t) => t.id !== trackId),
          };
        }
        return p;
      })
    );
  };

  // APPEND TRACK TO RECURRABLE PLAY QUEUE LIST
  const handleAddToQueue = (track: Track) => {
    setQueue([...queue, track]);
    setOriginalQueue([...originalQueue, track]);
  };

  const handleClearQueue = () => {
    setQueue([]);
    setOriginalQueue([]);
  };

  // AUTH MODAL STATE
  const [activeModal, setActiveModal] = useState<'login' | 'signup' | null>(null);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (activeModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [activeModal]);

  // QUICKLY RESET VIEW TO HOME DESK WITH BACK CHEVRONS
  const handleBackToHome = () => {
    if (selectedPlaylistId) {
      setSelectedPlaylistId(null);
      setCurrentView('playlist'); // fallback if they want to browse previous playlist, but typically we want to return back to home/search view depending on what is active
      setCurrentView('home');
    } else if (currentView !== 'home') {
      setCurrentView('home');
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-black text-gray-400 select-none antialiased">
      {/* Dynamic top wrapper: Sidebar | Main Viewport Area | Info Right Sidebar */}
      <div className="flex flex-1 min-h-0 relative">
        
        {/* Responsive Mobile Drawer Menu */}
        {isMobileSidebarOpen && (
          <div className="fixed inset-0 bg-black/80 z-[60] flex md:hidden" id="mobile-sidebar-drawer">
            <div className="w-[80%] max-w-[300px] h-full bg-neutral-900 border-r border-neutral-800 p-4 flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <span className="text-white font-extrabold text-lg flex items-center gap-2">
                  <svg viewBox="0 0 24 24" className="w-6 h-6 text-emerald-500 fill-current">
                    <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.564.387-.86.207-2.377-1.454-5.37-1.783-8.894-.98-.336.075-.668-.135-.744-.47-.077-.337.135-.67.47-.746 3.856-.88 7.15-.502 9.822 1.13.296.18.387.563.206.86zm1.224-2.72c-.226.367-.71.486-1.077.26-2.72-1.672-6.87-2.157-10.08-1.182-.413.125-.847-.11-.972-.522-.125-.413.11-.847.522-.972 3.67-1.114 8.243-.573 11.35 1.34.367.227.487.71.26 1.076zm.106-2.833C14.385 8.8 8.51 8.61 5.122 9.638a1.002 1.002 0 11-.577-1.92c3.896-1.182 10.39-.966 14.477 1.46a1 1 0 11-1.03 1.714z" />
                  </svg>
                  Spotify Studio
                </span>
                <button
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-1 rounded-full bg-neutral-800 text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation list */}
              <button
                onClick={() => {
                  setCurrentView('home');
                  setSelectedPlaylistId(null);
                  setIsMobileSidebarOpen(false);
                }}
                className={`flex items-center gap-4 py-2 font-bold hover:text-white text-sm text-left px-2 rounded-lg ${
                  currentView === 'home' ? 'bg-neutral-800 text-white' : ''
                }`}
              >
                <Home className="w-[18px] h-[18px]" />
                <span>Home</span>
              </button>

              <button
                onClick={() => {
                  setCurrentView('search');
                  setSelectedPlaylistId(null);
                  setIsMobileSidebarOpen(false);
                }}
                className={`flex items-center gap-4 py-2 font-bold hover:text-white text-sm text-left px-2 rounded-lg ${
                  currentView === 'search' ? 'bg-neutral-800 text-white' : ''
                }`}
              >
                <Search className="w-[18px] h-[18px]" />
                <span>Search</span>
              </button>

              <button
                onClick={() => {
                  setSelectedPlaylistId('liked');
                  setCurrentView('playlist');
                  setIsMobileSidebarOpen(false);
                }}
                className={`flex items-center gap-4 py-2 font-bold hover:text-white text-sm text-left px-2 rounded-lg ${
                  selectedPlaylistId === 'liked' ? 'bg-neutral-800 text-white' : ''
                }`}
              >
                <Library className="w-[18px] h-[18px]" />
                <span>Your Liked Songs ({likedTrackIds.length})</span>
              </button>

              <div className="border-t border-neutral-800 my-2"></div>
              
              <div className="flex items-center justify-between px-2">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-extrabold font-mono">Custom Playlists</span>
                <button
                  onClick={() => {
                    handleCreatePlaylist();
                    setIsMobileSidebarOpen(false);
                  }}
                  className="p-1 rounded-full bg-neutral-800 hover:text-white"
                  title="Create Playlist"
                >
                  <Plus className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 px-2">
                {customPlaylists.map((cp) => (
                  <button
                    key={cp.id}
                    onClick={() => {
                      setSelectedPlaylistId(cp.id);
                      setCurrentView('playlist');
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`text-left text-xs py-1.5 truncate text-neutral-350 hover:text-white ${
                      selectedPlaylistId === cp.id ? 'text-emerald-400 font-bold' : ''
                    }`}
                  >
                    • {cp.name}
                  </button>
                ))}
              </div>
            </div>
            {/* Click backdrop to close */}
            <div className="flex-1" onClick={() => setIsMobileSidebarOpen(false)}></div>
          </div>
        )}

        {/* 1. Sidebar desktop component panel */}
        <Sidebar
          currentView={currentView}
          setCurrentView={setCurrentView}
          playlists={mockPlaylists}
          customPlaylists={customPlaylists}
          selectedPlaylistId={selectedPlaylistId}
          setSelectedPlaylistId={setSelectedPlaylistId}
          onCreatePlaylist={handleCreatePlaylist}
          onDeletePlaylist={handleDeletePlaylist}
          likedCount={likedTrackIds.length}
        />

        {/* 2. Main content viewport section */}
        <div className="flex-1 flex flex-col min-w-0" id="spotify-main-pane-wrapper">
          <Navbar
            currentView={currentView}
            setCurrentView={setCurrentView}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedPlaylistId={selectedPlaylistId}
            onBackToHome={handleBackToHome}
            onToggleMobileSidebar={() => setIsMobileSidebarOpen(true)}
            onOpenLogin={() => setActiveModal('login')}
            onOpenSignup={() => setActiveModal('signup')}
          />

          <MainContent
            currentView={currentView}
            setCurrentView={setCurrentView}
            playlists={mockPlaylists}
            customPlaylists={customPlaylists}
            selectedPlaylist={getActiveSelectedPlaylist()}
            setSelectedPlaylistId={setSelectedPlaylistId}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            currentTime={currentTime}
            onPlayTrack={handlePlayTrack}
            onPlayPauseToggle={handlePlayPauseToggle}
            onAddToQueue={handleAddToQueue}
            onRemoveFromCustomPlaylist={handleRemoveFromCustomPlaylist}
            onAddToCustomPlaylist={handleAddToCustomPlaylist}
            likedTrackIds={likedTrackIds}
            onLikeToggle={handleLikeToggle}
            searchQuery={searchQuery}
            allTracks={mockTracks}
            onSeek={handleSeek}
            onClearQueue={handleClearQueue}
            queue={queue}
          />
        </div>

        {/* 3. Now Playing Detail Sidebar */}
        <RightSidebar
          currentTrack={currentTrack}
          isOpen={isRightSidebarOpen}
          onClose={() => setIsRightSidebarOpen(false)}
          isLiked={currentTrack ? likedTrackIds.includes(currentTrack.id) : false}
          onLikeToggle={() => currentTrack && handleLikeToggle(currentTrack)}
          nextTrack={queue.length > 0 ? queue[0] : null}
        />
      </div>

      {/* 4. Mini persistent player card for Mobile viewport width checks */}
      {currentTrack && !activeModal && (
        <div
          id="mobile-mini-player-bar"
          onClick={() => setCurrentView('lyrics')}
          className="flex md:hidden items-center justify-between p-2 mx-2 mb-1.5 bg-neutral-900 border border-neutral-850 rounded-lg shadow-lg justify-self-end cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0 max-w-[70%]">
            <img src={currentTrack.coverUrl} alt={currentTrack.title} className="w-9 h-9 rounded object-cover" />
            <div className="min-w-0">
              <p className="text-xs text-white font-bold truncate leading-snug">{currentTrack.title}</p>
              <p className="text-[10px] text-gray-400 truncate mt-0.5">{currentTrack.artists.join(', ')}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 font-bold">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handlePlayPauseToggle();
              }}
              className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shrink-0 shadow-md"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current text-black" /> : <Play className="w-4 h-4 fill-current text-black translate-x-0.5" />}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="text-white hover:text-gray-300 transform active:scale-95 transition"
            >
              ➔
            </button>
          </div>
        </div>
      )}

      {/* Mobile structural persistent tabs switcher */}
      {!activeModal && (
        <nav id="mobile-bottom-tabs-bar" className="flex md:hidden bg-neutral-950 border-t border-neutral-900/80 p-2 justify-around text-gray-500 z-50 text-xs text-center font-semibold font-sans">
        <button
          onClick={() => {
            setCurrentView('home');
            setSelectedPlaylistId(null);
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer py-1 ${
            currentView === 'home' && !selectedPlaylistId ? 'text-white' : 'text-gray-400'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </button>
        <button
          onClick={() => {
            setCurrentView('search');
            setSelectedPlaylistId(null);
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer py-1 ${
            currentView === 'search' && !selectedPlaylistId ? 'text-white' : 'text-gray-400'
          }`}
        >
          <Search className="w-5 h-5" />
          <span>Search</span>
        </button>
        <button
          onClick={() => {
            setSelectedPlaylistId('liked');
            setCurrentView('playlist');
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer py-1 ${
            selectedPlaylistId === 'liked' ? 'text-white' : 'text-gray-400'
          }`}
        >
          <Library className="w-5 h-5" />
          <span>Library</span>
        </button>
        <button
          onClick={() => {
            setCurrentView('lyrics');
          }}
          className={`flex flex-col items-center gap-1 cursor-pointer py-1 ${
            currentView === 'lyrics' ? 'text-white' : 'text-gray-400'
          }`}
        >
          <Mic2 className="w-5 h-5" />
          <span>Lyrics</span>
        </button>
        </nav>
      )}

      {/* 5. Bottom Player panel desktop bar */}
      {!activeModal && (
        <Player
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlayPauseToggle={handlePlayPauseToggle}
          currentTime={currentTime}
          onSeek={handleSeek}
          onNext={handleNext}
          onPrev={handlePrev}
          isShuffle={isShuffle}
          onShuffleToggle={handleShuffleToggle}
          isRepeat={isRepeat}
          onRepeatToggle={handleRepeatToggle}
          volume={volume}
          onVolumeChange={handleVolumeChange}
          isMuted={isMuted}
          onMuteToggle={handleMuteToggle}
          isLiked={currentTrack ? likedTrackIds.includes(currentTrack.id) : false}
          onLikeToggle={() => currentTrack && handleLikeToggle(currentTrack)}
          isRightSidebarOpen={isRightSidebarOpen}
          onRightSidebarToggle={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
          currentView={currentView}
          setCurrentView={setCurrentView}
        />
      )}

      {/* Auth Modals */}
      <SignupModal
        isOpen={activeModal === 'signup'}
        onClose={() => setActiveModal(null)}
        onSwitchToLogin={() => setActiveModal('login')}
      />
      <LoginModal
        isOpen={activeModal === 'login'}
        onClose={() => setActiveModal(null)}
        onSwitchToSignup={() => setActiveModal('signup')}
      />
    </div>
  );
}
