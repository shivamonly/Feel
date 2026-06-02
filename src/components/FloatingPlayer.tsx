import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import {
  Play, Pause, SkipBack, SkipForward,
  Volume2, VolumeX, Shuffle, Repeat, Repeat1
} from 'lucide-react';
import { useMusicPlayer } from '../context/MusicPlayerContext';

type Corner = 'bottom-left' | 'bottom-center' | 'bottom-right' | 'top-left' | 'top-right';

const CORNER_STYLES: Record<Corner, React.CSSProperties> = {
  'bottom-left': { left: '20px', bottom: '20px', transform: 'none' },
  'bottom-center': { left: '50%', bottom: '28px', transform: 'translateX(-50%)' },
  'bottom-right': { right: '20px', bottom: '20px', left: 'auto', transform: 'none' },
  'top-left': { left: '20px', top: '20px', bottom: 'auto', transform: 'none' },
  'top-right': { right: '20px', top: '20px', left: 'auto', bottom: 'auto', transform: 'none' },
};

function snapCorner(x: number, y: number, vw: number, vh: number): Corner {
  const left = x < vw / 2;
  const top = y < vh / 2;
  if (top && left) return 'top-left';
  if (top && !left) return 'top-right';
  if (!top && left) return 'bottom-left';
  return 'bottom-right';
}

const formatTime = (sec: number) => {
  if (isNaN(sec)) return '0:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

export default function FloatingPlayer() {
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
  } = useMusicPlayer();

  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [corner, setCorner] = useState<Corner>('bottom-center');
  const toggleRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ startX: number; startY: number; moved: boolean; initLeft: number; initTop: number; initW: number; initH: number } | null>(null);

  const prevSongId = useRef<string | null>(null);

  useEffect(() => {
    if (currentSong && currentSong.id !== prevSongId.current) {
      setDismissed(false);
      prevSongId.current = currentSong.id;
    }
  }, [currentSong]);

  const progressRatio = useMemo(() => {
    if (!controls.duration) return 0;
    return (controls.progress / controls.duration) * 100;
  }, [controls.progress, controls.duration]);

  const volumeRatio = useMemo(() => {
    if (controls.isMuted) return 0;
    return controls.volume * 100;
  }, [controls.volume, controls.isMuted]);

  const handleProgressChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    seek(parseFloat(e.target.value));
  }, [seek]);

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
  }, [setVolume]);

  const handleDragStart = useCallback((e: React.DragEvent) => {
    if (!currentSong) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, input, label, a')) {
      e.preventDefault();
      return;
    }
    const json = JSON.stringify(currentSong);
    e.dataTransfer.setData('application/json', json);
    e.dataTransfer.setData('text/plain', json);
    e.dataTransfer.effectAllowed = 'copy';
  }, [currentSong]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    const el = toggleRef.current;
    if (!el) return;
    el.setPointerCapture(e.pointerId);
    const rect = el.getBoundingClientRect();
    dragState.current = { startX: e.clientX, startY: e.clientY, moved: false, initLeft: rect.left, initTop: rect.top, initW: rect.width, initH: rect.height };
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const ds = dragState.current;
    if (!ds) return;
    const dx = e.clientX - ds.startX;
    const dy = e.clientY - ds.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      ds.moved = true;
      const el = toggleRef.current;
      if (!el) return;
      el.style.position = 'fixed';
      el.style.left = `${ds.initLeft + dx}px`;
      el.style.top = `${ds.initTop + dy}px`;
      el.style.bottom = 'auto';
      el.style.right = 'auto';
      el.style.transform = 'none';
      el.style.transition = 'none';
    }
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    const ds = dragState.current;
    dragState.current = null;
    const el = toggleRef.current;
    if (!el) return;
    el.style.transition = '';
    el.style.position = '';
    el.style.left = '';
    el.style.top = '';
    el.style.bottom = '';
    el.style.right = '';
    el.style.transform = '';
    if (ds && ds.moved) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const newCorner = snapCorner(e.clientX, e.clientY, vw, vh);
      setCorner(newCorner);
    } else if (ds) {
      setOpen(true);
    }
  }, []);

  const showToggle = !open && !dismissed && currentSong;

  return (
    <>
      <style>{`
        .player-popup {
          position: fixed;
          left: 50%;
          bottom: 80px;
          transform: translateX(-50%) translateY(40px);
          opacity: 0;
          width: min(300px, calc(100vw - 32px));
          padding: 16px;
          border-radius: 20px;
          background: rgba(20,20,20,0.7);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 20px 50px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04) inset;
          transition: all 0.4s cubic-bezier(0.32, 0.72, 0, 1);
          z-index: 9999;
          pointer-events: none;
        }
        .player-popup.active {
          transform: translateX(-50%) translateY(0);
          opacity: 1;
          pointer-events: auto;
        }
        .player-popup input[type="range"] {
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          cursor: pointer;
          height: 20px;
          margin: 0;
        }
        .player-popup input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        }
        .popup-ctrl {
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          cursor: pointer;
          opacity: 0.35;
        }
        .popup-ctrl:hover { opacity: 0.7; }
        .popup-ctrl:active { transform: scale(0.92); }
        .popup-ctrl.active { opacity: 1; }
        .toggle-btn {
          position: fixed;
          width: 55px;
          height: 55px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: grab;
          z-index: 9998;
          transition: all 0.35s cubic-bezier(0.32, 0.72, 0, 1);
          box-shadow: 0 8px 32px rgba(0,0,0,0.4);
          touch-action: none;
        }
        .toggle-btn:active { cursor: grabbing; }
        .toggle-btn.hidden {
          opacity: 0;
          pointer-events: none;
        }
        .drag-area {
          cursor: grab;
        }
        .drag-area:active {
          cursor: grabbing;
        }
        @media (max-width: 767px) {
          .player-popup {
            width: calc(100vw - 24px);
            bottom: 72px;
            padding: 14px;
            border-radius: 16px;
          }
          .toggle-btn {
            width: 48px;
            height: 48px;
          }
        }
      `}</style>

      {/* Toggle button */}
      <div
        ref={toggleRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        className={`toggle-btn ${showToggle ? '' : 'hidden'}`}
        style={showToggle ? CORNER_STYLES[corner] : undefined}
      >
        <div className="relative w-full h-full rounded-full overflow-hidden">
          {currentSong && (
            <img
              src={currentSong.coverUrl}
              alt=""
              className="w-full h-full object-cover rounded-full grayscale"
              draggable={false}
              referrerPolicy="no-referrer"
            />
          )}
          <div className="absolute inset-0 rounded-full ring-1 ring-white/20 pointer-events-none" />
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); setDismissed(true); }}
          className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#282828] border border-[#3a3a3a] flex items-center justify-center hover:bg-[#3a3a3a] transition-colors z-10 shadow-md"
        >
          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-white/70">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Popup player */}
      <div
        className={`player-popup ${open ? 'active' : ''}`}
        onDragStart={handleDragStart}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (!target.closest('button, input, label, a, select, textarea, [role="slider"]')) {
            setOpen(false);
          }
        }}
      >
        {/* Album art (draggable, circular) */}
        <div
          draggable="true"
          onDragStart={handleDragStart}
          className="drag-area mb-3 w-full"
        >
          <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden shadow-lg">
            <img
              src={currentSong?.coverUrl}
              alt={currentSong?.title}
              className="absolute inset-0 w-full h-full object-cover grayscale"
              draggable={false}
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Song info */}
        <div className="mb-3 text-center">
          <p className="text-white font-bold text-[14px] leading-tight truncate">{currentSong?.title}</p>
          <p className="text-white/70 text-[11px] truncate mt-0.5">{currentSong?.artist}</p>
        </div>

        {/* Progress */}
        <div className="mb-3">
          <div className="relative h-4 flex items-center cursor-pointer">
            <div className="absolute left-0 right-0 h-[3px] rounded-full bg-white/10" />
            <div
              className="absolute left-0 h-[3px] rounded-full bg-white/80"
              style={{ width: `${progressRatio}%` }}
            />
            <input
              type="range"
              min={0}
              max={controls.duration || 100}
              step={0.1}
              value={controls.progress}
              onChange={handleProgressChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
          </div>
          <div className="flex justify-between text-[9px] text-white/35 mt-0.5">
            <span>{formatTime(controls.progress)}</span>
            <span>{formatTime(controls.duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-5 mb-3">
          <button onClick={toggleShuffle} className={`popup-ctrl ${controls.isShuffle ? 'active' : ''}`}>
            <Shuffle size={20} />
          </button>
          <button onClick={prevSong} className="popup-ctrl">
            <SkipBack size={20} />
          </button>
          <button
            onClick={togglePlay}
            className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-200"
            style={{ boxShadow: '0 8px 32px rgba(255,255,255,0.1)' }}
          >
            {isPlaying ? (
              <Pause size={18} className="fill-black" />
            ) : (
              <Play size={18} className="fill-black ml-0.5" />
            )}
          </button>
          <button onClick={nextSong} className="popup-ctrl">
            <SkipForward size={20} />
          </button>
          <button onClick={toggleRepeat} className={`popup-ctrl ${controls.isRepeat !== 'none' ? 'active' : ''}`}>
            {controls.isRepeat === 'one' ? <Repeat1 size={20} /> : <Repeat size={20} />}
          </button>
        </div>

        {/* Volume */}
        <div className="flex items-center gap-2">
          <button onClick={toggleMute} className="text-white/20 hover:text-white/50 transition-colors shrink-0">
            {controls.isMuted || controls.volume === 0 ? (
              <VolumeX size={12} />
            ) : (
              <Volume2 size={12} />
            )}
          </button>
          <div className="relative flex-1 h-4 flex items-center cursor-pointer">
            <div className="absolute left-0 right-0 h-[2px] rounded-full bg-white/8" />
            <div
              className="absolute left-0 h-[2px] rounded-full bg-white/40"
              style={{ width: `${volumeRatio}%` }}
            />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={controls.isMuted ? 0 : controls.volume}
              onChange={handleVolumeChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
          </div>
        </div>
      </div>
    </>
  );
}
