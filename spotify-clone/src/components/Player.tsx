/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Heart,
  Mic2,
  ListMusic,
  Tv,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  ChevronUp,
} from 'lucide-react';
import { Track, ViewType } from '../types';

interface PlayerProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayPauseToggle: () => void;
  currentTime: number;
  onSeek: (time: number) => void;
  onNext: () => void;
  onPrev: () => void;
  isShuffle: boolean;
  onShuffleToggle: () => void;
  isRepeat: 'off' | 'all' | 'one';
  onRepeatToggle: () => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  isMuted: boolean;
  onMuteToggle: () => void;
  isLiked: boolean;
  onLikeToggle: () => void;
  isRightSidebarOpen: boolean;
  onRightSidebarToggle: () => void;
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  onOpenMobileModal?: () => void;
}

export default function Player({
  currentTrack,
  isPlaying,
  onPlayPauseToggle,
  currentTime,
  onSeek,
  onNext,
  onPrev,
  isShuffle,
  onShuffleToggle,
  isRepeat,
  onRepeatToggle,
  volume,
  onVolumeChange,
  isMuted,
  onMuteToggle,
  isLiked,
  onLikeToggle,
  isRightSidebarOpen,
  onRightSidebarToggle,
  currentView,
  setCurrentView,
}: PlayerProps) {
  const [isVolHovered, setIsVolHovered] = useState(false);
  const progressBarRef = useRef<HTMLInputElement>(null);

  const duration = currentTrack ? currentTrack.duration : 180;

  // Format seconds to MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSeek(Number(e.target.value));
  };

  const activeRepeatText = isRepeat === 'one' ? '1' : '';

  return (
    <footer
      id="spotify-footer-player"
      className="h-[96px] bg-black border-t border-neutral-900 px-4 flex items-center justify-between select-none font-sans z-50 text-gray-300"
    >
      {/* 1. Track Info (Left) */}
      <div className="flex items-center gap-3 w-[30%] min-w-[180px]">
        {currentTrack ? (
          <>
            <div className="w-[56px] h-[56px] rounded-md bg-neutral-800 overflow-hidden relative shadow-md cursor-pointer group active:scale-95 transition">
              <img
                src={currentTrack.coverUrl}
                alt={currentTrack.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div 
                onClick={() => onRightSidebarToggle()}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition"
                title="Expand View"
              >
                <ChevronUp className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="min-w-0 max-w-[130px] lg:max-w-[180px]">
              <p
                id="player-track-title"
                className="font-semibold text-[14px] text-white truncate hover:underline cursor-pointer"
                onClick={() => {
                  setCurrentView('lyrics');
                }}
              >
                {currentTrack.title}
              </p>
              <p className="text-xs text-gray-400 truncate hover:underline cursor-pointer hover:text-white">
                {currentTrack.artists.join(', ')}
              </p>
            </div>
            <button
              id="player-heart-btn"
              onClick={onLikeToggle}
              className={`p-1 hover:text-white transition cursor-pointer active:scale-90 ${
                isLiked ? 'text-emerald-500 hover:text-emerald-400' : 'text-gray-400'
              }`}
            >
              <Heart className={`w-[18px] h-[18px] ${isLiked ? 'fill-current' : ''}`} />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <div className="w-[56px] h-[56px] rounded bg-neutral-800 flex items-center justify-center">
              <span className="text-2xl text-gray-600 font-bold">♪</span>
            </div>
            <div>
              <p className="font-semibold text-sm text-neutral-400">Not Playing</p>
              <p className="text-xs text-gray-500">Select a song to rock</p>
            </div>
          </div>
        )}
      </div>

      {/* 2. Audio Control Block (Middle) */}
      <div className="flex flex-col items-center gap-2 max-w-[45%] flex-1">
        {/* Playback Buttons */}
        <div className="flex items-center gap-4 lg:gap-6">
          <button
            id="player-shuffle-btn"
            onClick={onShuffleToggle}
            className={`transition cursor-pointer ${
              isShuffle ? 'text-emerald-500 hover:text-emerald-400 scale-105 font-bold' : 'text-gray-400 hover:text-white'
            }`}
            title="Shuffle"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            id="player-prev-btn"
            onClick={onPrev}
            className="text-gray-400 hover:text-white transition cursor-pointer active:scale-90"
            title="Previous"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>

          <button
            id="player-play-pause-btn"
            onClick={onPlayPauseToggle}
            className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-lg cursor-pointer shrink-0"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-4.5 h-4.5 fill-current" />
            ) : (
              <Play className="w-4.5 h-4.5 fill-current translate-x-0.5" />
            )}
          </button>

          <button
            id="player-next-btn"
            onClick={onNext}
            className="text-gray-400 hover:text-white transition cursor-pointer active:scale-90"
            title="Next"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>

          <button
            id="player-repeat-btn"
            onClick={onRepeatToggle}
            className={`relative transition cursor-pointer ${
              isRepeat !== 'off' ? 'text-emerald-500 hover:text-emerald-400 scale-105 font-bold' : 'text-gray-400 hover:text-white'
            }`}
            title="Repeat"
          >
            <Repeat className="w-4 h-4" />
            {isRepeat === 'one' && (
              <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-black text-[8px] font-bold w-3 h-3 rounded-full flex items-center justify-center scale-95 border border-black">
                1
              </span>
            )}
          </button>
        </div>

        {/* Dynamic Progress Slider */}
        <div className="w-full flex items-center gap-2">
          <span className="text-[11px] font-medium text-gray-400 w-8 text-right font-mono">
            {formatTime(currentTime)}
          </span>
          
          <div className="relative group/progress flex-1 flex items-center">
            <input
              id="player-progress-bar"
              ref={progressBarRef}
              type="range"
              min="0"
              max={duration}
              value={currentTime}
              onChange={handleProgressChange}
              className="w-full h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer outline-none accent-white group-hover/progress:accent-emerald-500 group-hover/progress:h-1.5 transition-all duration-150"
              style={{
                background: `linear-gradient(to right, #1db954 0%, #1db954 ${(currentTime / duration) * 100}%, #404040 ${(currentTime / duration) * 100}%, #404040 100%)`,
              }}
            />
          </div>

          <span className="text-[11px] font-medium text-gray-400 w-8 font-mono">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* 3. Utility Widgets (Right) */}
      <div className="flex items-center gap-3 w-[30%] min-w-[180px] justify-end">
        {/* Lyrics Button */}
        <button
          id="player-lyrics-btn"
          onClick={() => {
            currentView === 'lyrics' ? setCurrentView('home') : setCurrentView('lyrics');
          }}
          className={`p-1.5 rounded-full transition cursor-pointer hover:text-white ${
            currentView === 'lyrics' ? 'text-emerald-500 hover:text-emerald-400 scale-105 bg-neutral-900' : 'text-gray-400 hover:bg-neutral-900'
          }`}
          title="Lyrics"
        >
          <Mic2 className="w-4 h-4" />
        </button>

        {/* Queue Button */}
        <button
          id="player-queue-btn"
          onClick={() => {
            currentView === 'queue' ? setCurrentView('home') : setCurrentView('queue');
          }}
          className={`p-1.5 rounded-full transition cursor-pointer hover:text-white ${
            currentView === 'queue' ? 'text-emerald-500 hover:text-emerald-400 scale-105 bg-neutral-900' : 'text-gray-400 hover:bg-neutral-900'
          }`}
          title="Play Queue"
        >
          <ListMusic className="w-4 h-4" />
        </button>

        {/* Right Sidebar toggle */}
        <button
          id="player-sidebar-btn"
          onClick={onRightSidebarToggle}
          className={`p-1.5 rounded-full transition cursor-pointer hover:text-white hidden lg:block ${
            isRightSidebarOpen ? 'text-emerald-500 bg-neutral-900 scale-105' : 'text-gray-400 hover:bg-neutral-900'
          }`}
          title="Now Playing details"
        >
          <Tv className="w-4 h-4" />
        </button>

        {/* Volume controls */}
        <div
          className="flex items-center gap-2"
          onMouseEnter={() => setIsVolHovered(true)}
          onMouseLeave={() => setIsVolHovered(false)}
        >
          <button
            id="player-volume-btn"
            onClick={onMuteToggle}
            className="text-gray-400 hover:text-white transition cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-[18px] h-[18px]" />
            ) : (
              <Volume2 className="w-[18px] h-[18px]" />
            )}
          </button>
          
          <input
            id="player-volume-bar"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="w-[70px] lg:w-[90px] h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer outline-none accent-white hover:accent-emerald-500 transition duration-150"
            style={{
              background: `linear-gradient(to right, #1db954 0%, #1db954 ${(isMuted ? 0 : volume) * 100}%, #404040 ${(isMuted ? 0 : volume) * 100}%, #404040 100%)`,
            }}
          />
        </div>
      </div>
    </footer>
  );
}
