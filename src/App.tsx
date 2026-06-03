import React, { useState, useEffect } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { HelmetProvider } from 'react-helmet-async';
import { Analytics } from '@vercel/analytics/react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MainContent from './components/MainContent';
import FloatingPlayer from './components/FloatingPlayer';
import RightSidebar from './components/RightSidebar';
import { MusicPlayerProvider, useMusicPlayer } from './context/MusicPlayerContext';
import { LanguageProvider } from './context/LanguageContext';
import { getCurrentUserIdentifier } from './utils/storage';

function AppLayout() {
  const {
    currentSong,
    likedSongs,
    toggleLike,
    queue,
    showRightSidebar,
    setShowRightSidebar,
  } = useMusicPlayer();

  const isLiked = currentSong ? likedSongs.includes(currentSong.id) : false;
  const nextTrack = queue.length > 0 ? queue[0] : null;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#121212] text-white font-sans selection:bg-white selection:text-black transition-colors duration-300">

      <div className="flex flex-1 overflow-hidden p-0 md:p-2 gap-2 transition-all duration-300">
        <Sidebar />

        <div className="flex-1 flex flex-col min-w-0 bg-[#121212] md:rounded-lg overflow-hidden md:border border-[#535353] pb-16 md:pb-0">
          <Header />
          <MainContent />
        </div>

        <RightSidebar
          currentTrack={currentSong}
          isOpen={showRightSidebar}
          onClose={() => setShowRightSidebar(false)}
          isLiked={isLiked}
          onLikeToggle={() => currentSong && toggleLike(currentSong.id)}
          nextTrack={nextTrack}
        />
      </div>

      <div
        id="yt-player-hidden-root"
        style={{
          position: 'absolute',
          width: '0px',
          height: '0px',
          overflow: 'hidden',
          opacity: 0,
          pointerEvents: 'none',
          visibility: 'hidden',
          bottom: 0,
          right: 0
        }}
      >
        <div
          id="yt-player-placeholder"
          className="absolute w-0 h-0 pointer-events-none opacity-0 invisible overflow-hidden"
          style={{ width: '0px', height: '0px' }}
        />
      </div>

      <FloatingPlayer />

    </div>
  );
}

export default function App() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
  const [userKey, setUserKey] = useState(() => getCurrentUserIdentifier() || 'guest');

  useEffect(() => {
    const handleUserChange = () => setUserKey(getCurrentUserIdentifier() || 'guest');
    window.addEventListener('user-changed', handleUserChange);
    return () => window.removeEventListener('user-changed', handleUserChange);
  }, []);

  return (
    <HelmetProvider>
      <Analytics />
      <GoogleOAuthProvider clientId={clientId}>
        <MusicPlayerProvider key={userKey}>
          <LanguageProvider>
            <AppLayout />
          </LanguageProvider>
        </MusicPlayerProvider>
      </GoogleOAuthProvider>
    </HelmetProvider>
  );
}