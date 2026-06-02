/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Heart, Users, Calendar, Sparkles } from 'lucide-react';
import { Track } from '../types';

interface RightSidebarProps {
  currentTrack: Track | null;
  isOpen: boolean;
  onClose: () => void;
  isLiked: boolean;
  onLikeToggle: () => void;
  nextTrack: Track | null;
}

export default function RightSidebar({
  currentTrack,
  isOpen,
  onClose,
  isLiked,
  onLikeToggle,
  nextTrack,
}: RightSidebarProps) {
  if (!isOpen) return null;

  return (
    <aside
      id="spotify-right-sidebar"
      className="hidden lg:flex flex-col w-[280px] xl:w-[320px] bg-black p-2 shrink-0 h-full overflow-hidden text-gray-300 font-sans border-l border-neutral-900 select-none"
    >
      <div className="bg-neutral-900 rounded-xl flex-1 flex flex-col overflow-y-auto custom-scrollbar p-4 gap-4 h-full">
        {/* Header section */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
          <span className="font-bold text-[15px] text-white">Now Playing</span>
          <button
            id="close-right-sidebar-btn"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-neutral-800 text-gray-400 hover:text-white transition cursor-pointer"
            title="Close panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {currentTrack ? (
          <>
            {/* Album Cover Card */}
            <div className="flex flex-col gap-2">
              <div className="w-full aspect-square bg-neutral-800 rounded-lg overflow-hidden shadow-lg border border-neutral-800 group relative">
                <img
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
              
              <div className="flex items-start justify-between mt-1">
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-lg text-white hover:underline cursor-pointer truncate">
                    {currentTrack.title}
                  </h3>
                  <p className="text-sm text-gray-400 hover:underline cursor-pointer hover:text-white truncate">
                    {currentTrack.artists.join(', ')}
                  </p>
                </div>

                <button
                  onClick={onLikeToggle}
                  className={`p-1.5 hover:bg-neutral-800 rounded-full transition cursor-pointer ${
                    isLiked ? 'text-emerald-500' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            {/* About the Artist Card */}
            <div className="bg-neutral-800/50 rounded-xl overflow-hidden mt-2 border border-neutral-800/40 hover:bg-neutral-800/75 transition relative group/bio">
              {/* Fake header photo */}
              <div className="h-[120px] relative bg-neutral-900 overflow-hidden">
                <img
                  src={currentTrack.coverUrl}
                  alt={currentTrack.artists[0]}
                  className="w-full h-full object-cover opacity-40 group-hover/bio:scale-110 blur-sm transition duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 to-transparent"></div>
                <div className="absolute bottom-3 left-4">
                  <span className="text-[10px] uppercase font-extrabold tracking-widest bg-emerald-500 text-black px-1.5 py-0.5 rounded flex items-center gap-1 w-max">
                    <Sparkles className="w-3 h-3 fill-current" /> Verified Artist
                  </span>
                  <h4 className="font-extrabold text-lg text-white mt-1 drop-shadow-md">
                    {currentTrack.artists[0]}
                  </h4>
                </div>
              </div>

              {/* Artist Bios & Details */}
              <div className="p-4 flex flex-col gap-3">
                <p className="text-xs text-neutral-300 leading-relaxed font-normal">
                  {currentTrack.biography}
                </p>

                <div className="flex items-center gap-2 mt-1 border-t border-neutral-800/60 pt-3">
                  <Users className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="text-xs">
                    <p className="font-semibold text-white">{currentTrack.fansCount}</p>
                    <p className="text-gray-500 text-[10px]">Active Fans Worldwide</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Next song glimpse */}
            {nextTrack && (
              <div className="bg-neutral-800/30 p-3 rounded-lg border border-neutral-800/40 mt-1">
                <p className="text-[10px] uppercase font-extrabold tracking-wider text-gray-500 mb-2">
                  Next In Queue
                </p>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded bg-neutral-800 overflow-hidden shrink-0">
                    <img
                      src={nextTrack.coverUrl}
                      alt={nextTrack.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-xs text-white truncate">{nextTrack.title}</p>
                    <p className="text-[10px] text-gray-400 truncate">{nextTrack.artists.join(', ')}</p>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-500 mt-[50%]">
            <Users className="w-12 h-12 stroke-1 mb-3 text-neutral-600 animate-pulse" />
            <p className="text-sm font-semibold">Artist Desk is Empty</p>
            <p className="text-xs mt-1 text-center">Start a synthesizer session to view bios, statistics, and lyrics updates.</p>
          </div>
        )}
      </div>
    </aside>
  );
}
