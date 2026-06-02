import React, { useRef, useMemo, useState, useEffect } from 'react';
import { 
  Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, 
  Volume2, VolumeX, ListMusic, Heart, Repeat1, X, PanelRight, Monitor
} from 'lucide-react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { useLanguage } from '../context/LanguageContext';
import AudioDeviceSelector from './AudioDeviceSelector';

export default function Player() {
  const {
    currentSong,
    isPlaying,
    togglePlay,
    nextSong,
    prevSong,
    seek,
    controls,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    likedSongs,
    toggleLike,
    queue,
    removeFromQueue,
    showQueuePanel,
    setShowQueuePanel,
    setCurrentView,
    showRightSidebar,
    setShowRightSidebar
  } = useMusicPlayer();

  const { t } = useLanguage();
  const [minimized, setMinimized] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentSong || minimized) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (barRef.current && !barRef.current.contains(target)) {
        if (!target.closest('button, input, label, a, select, textarea, [role="slider"]')) {
          setMinimized(true);
        }
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [currentSong, minimized]);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    seek(parseFloat(e.target.value));
  };

  const formatTime = (sec: number) => {
    if (isNaN(sec)) return '0:00';
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progressRatio = useMemo(() => {
    if (!controls.duration) return 0;
    return (controls.progress / controls.duration) * 100;
  }, [controls.progress, controls.duration]);

  const volumeRatio = useMemo(() => {
    if (controls.isMuted) return 0;
    return controls.volume * 100;
  }, [controls.volume, controls.isMuted]);

  const isLiked = useMemo(() => {
    if (!currentSong) return false;
    return likedSongs.includes(currentSong.id);
  }, [currentSong, likedSongs]);

  if (!currentSong) {
    return <div className="h-24 bg-[#121212] border-t border-[#212121] z-30 shrink-0 transition-all duration-300" />;
  }

  if (minimized) {
    return (
      <>
        <div className="h-24 bg-[#121212] border-t border-[#212121] z-30 shrink-0" />
        <button
          onClick={() => setMinimized(false)}
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-14 h-14 rounded-full overflow-hidden shadow-2xl ring-2 ring-white/15 hover:ring-white/40 transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
        >
          <img src={currentSong.coverUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
            <Play size={16} className="fill-white text-white ml-0.5" />
          </div>
        </button>
      </>
    );
  }

  return (
    <div
      ref={barRef}
      className="h-24 bg-[#121212] border-t border-[#212121] px-6 grid grid-cols-3 items-center z-30 select-none shrink-0"
    >
      
      {/* LEFT */}
      <div className="flex items-center gap-4 cursor-default">
        <div className="w-14 h-14 rounded-md overflow-hidden bg-[#212121] relative group shrink-0 shadow-md">
          <img src={currentSong.coverUrl} className="w-full h-full object-cover grayscale brightness-90 transition-all duration-300 group-hover:brightness-100" alt="" referrerPolicy="no-referrer" />
        </div>

        <div className="min-w-0 flex-1">
          <h4 
            onClick={(e) => { e.stopPropagation(); setCurrentView({ type: 'home' }); }}
            className="text-white hover:underline text-sm font-semibold truncate cursor-pointer"
          >
            {currentSong.title}
          </h4>
          <p 
            onClick={(e) => { e.stopPropagation(); setCurrentView({ type: 'artist', targetId: currentSong.artist }); }}
            className="text-[#b3b3b3] hover:underline hover:text-white text-xs truncate mt-0.5 cursor-pointer"
          >
            {currentSong.artist}
          </p>
        </div>

        <button 
          onClick={(e) => { e.stopPropagation(); toggleLike(currentSong.id); }}
          className="text-[#b3b3b3] hover:text-white transition-colors shrink-0 p-1"
          title={t('player.save_liked')}
        >
          <Heart size={16} className={isLiked ? 'fill-white text-white' : ''} />
        </button>
      </div>

      {/* CENTER */}
      <div className="flex flex-col items-center cursor-default">
        <div className="flex items-center gap-5">
          <button 
            onClick={toggleShuffle}
            className={`transition-colors relative ${
              controls.isShuffle ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
            }`}
            title={t('player.shuffle')}
          >
            <Shuffle size={20} />
            {controls.isShuffle && (
              <span className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"></span>
            )}
          </button>
          
          <button 
            onClick={prevSong}
            className="text-[#b3b3b3] hover:text-white transition-colors flex items-center justify-center"
            title={t('player.prev')}
          >
            <SkipBack size={20} />
          </button>

          <button 
            onClick={togglePlay}
            className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md hover:bg-[#e6e6e6]"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause size={18} className="fill-black" />
            ) : (
              <Play size={18} className="fill-black ml-0.5" />
            )}
          </button>

          <button 
            onClick={nextSong}
            className="text-[#b3b3b3] hover:text-white transition-colors flex items-center justify-center"
            title={t('player.next')}
          >
            <SkipForward size={20} />
          </button>

          <button 
            onClick={toggleRepeat}
            className={`transition-colors relative ${
              controls.isRepeat !== 'none' ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
            }`}
            title={t('player.repeat')}
          >
            {controls.isRepeat === 'one' ? <Repeat1 size={20} /> : <Repeat size={20} />}
            {controls.isRepeat !== 'none' && (
              <span className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"></span>
            )}
          </button>
        </div>

        {/* Progress bar */}
        <div className="w-full flex items-center gap-3 mt-2">
          <span className="text-[10px] font-mono text-[#b3b3b3] w-8 text-right select-none">
            {formatTime(controls.progress)}
          </span>
          
          <div className="relative flex-1 group h-4 flex items-center">
            <div className="absolute left-0 right-0 h-1 rounded-full bg-[#535353]"></div>
            <div 
              className="absolute left-0 h-1 rounded-full bg-white"
              style={{ width: `${progressRatio}%` }}
            ></div>
            <input
              type="range"
              min={0}
              max={controls.duration || 100}
              step={0.1}
              value={controls.progress}
              onChange={handleProgressChange}
              className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
              title={t('player.seek')}
            />
          </div>

          <span className="text-[10px] font-mono text-[#b3b3b3] w-8 text-left select-none">
            {formatTime(controls.duration)}
          </span>
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-2 justify-end relative">
        <AudioDeviceSelector
          align="right"
          trigger={
            <span className="p-1 transition-colors block text-[#b3b3b3] hover:text-white">
              <Monitor size={18} />
            </span>
          }
        />

        <button
          onClick={() => setShowRightSidebar(!showRightSidebar)}
          className={`p-1 transition-colors hidden lg:block ${
            showRightSidebar ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
          }`}
          title="Now Playing View"
        >
          <PanelRight size={18} />
        </button>

        <button 
          onClick={() => setShowQueuePanel(!showQueuePanel)}
          className={`p-1 transition-colors relative ${
            showQueuePanel ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
          }`}
          title={t('player.see_queue')}
        >
          <ListMusic size={18} />
          {queue.length > 0 && (
            <span className="absolute top-[-5px] right-[-5px] bg-white text-black text-[9px] font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
              {queue.length}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2 group/volume w-32">
          <button 
            onClick={toggleMute}
            className="text-[#b3b3b3] hover:text-white p-1 transition-colors"
            title={controls.isMuted ? t('player.unmute') : t('player.mute')}
          >
            {controls.isMuted || controls.volume === 0 ? (
              <VolumeX size={18} />
            ) : (
              <Volume2 size={18} />
            )}
          </button>
          
          <div className="relative flex-1 h-4 flex items-center cursor-pointer">
            <div className="absolute left-0 right-0 h-1 rounded-full bg-[#535353]"></div>
            <div 
              className="absolute left-0 h-1 rounded-full bg-white"
              style={{ width: `${volumeRatio}%` }}
            ></div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={controls.isMuted ? 0 : controls.volume}
              onChange={handleVolumeChange}
              className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
              title={t('player.volume')}
            />
          </div>
        </div>

        {showQueuePanel && (
          <div className="absolute right-0 bottom-24 w-80 max-h-96 bg-[#212121] border border-[#535353] rounded-lg shadow-2xl p-4 text-white z-40 flex flex-col font-sans">
            <div className="flex items-center justify-between pb-3 border-b border-[#535353] mb-3">
              <h5 className="text-xs uppercase font-mono tracking-widest text-[#b3b3b3] font-bold">{t('player.queue_title')}</h5>
              <button 
                onClick={() => setShowQueuePanel(false)}
                className="text-[#b3b3b3] hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 custom-scrollbar pr-1 max-h-64">
              <div className="space-y-1">
                <p className="text-[10px] font-mono text-[#b3b3b3] uppercase tracking-wider mb-1.5">{t('player.now_streaming')}</p>
                <div className="flex items-center gap-3 p-2 bg-[#121212] rounded border border-[#535353] group">
                  <img src={currentSong.coverUrl} className="w-8 h-8 rounded shrink-0 grayscale brightness-90 transition-all duration-300 group-hover:brightness-100" alt="" referrerPolicy="no-referrer" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate text-white">{currentSong.title}</p>
                    <p className="text-[10px] text-[#b3b3b3] truncate">{currentSong.artist}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-mono text-[#b3b3b3] uppercase tracking-wider mt-3">{t('player.next_in_line')} ({queue.length})</p>
                {queue.map((song, i) => (
                  <div 
                    key={`${song.id}-${i}`}
                    className="flex items-center justify-between p-2 hover:bg-[#e6e6e6] hover:text-black rounded group/q transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-[10px] font-mono text-[#b3b3b3] w-4 text-center">{i + 1}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate text-white">{song.title}</p>
                        <p className="text-[10px] text-[#b3b3b3] truncate">{song.artist}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => removeFromQueue(song.id)}
                      className="opacity-0 group-hover/q:opacity-100 text-[#b3b3b3] hover:text-black transition-opacity p-1"
                      title={t('player.remove_queue')}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
                {queue.length === 0 && (
                  <p className="text-xs text-[#b3b3b3] italic py-2 text-center">{t('player.queue_empty')}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
