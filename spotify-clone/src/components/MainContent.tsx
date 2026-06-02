/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Play,
  Pause,
  Heart,
  Clock,
  Music,
  Plus,
  Volume2,
  Trash2,
  ListMusic,
  Mic2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Playlist, Track, ViewType, LyricLine } from '../types';
import { categories } from '../mockData';

interface MainContentProps {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  playlists: Playlist[];
  customPlaylists: Playlist[];
  selectedPlaylist: Playlist | null;
  setSelectedPlaylistId: (id: string | null) => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  onPlayTrack: (track: Track, playlistId: string) => void;
  onPlayPauseToggle: () => void;
  onAddToQueue: (track: Track) => void;
  onRemoveFromCustomPlaylist?: (playlistId: string, trackId: string) => void;
  onAddToCustomPlaylist: (playlistId: string, track: Track) => void;
  likedTrackIds: string[];
  onLikeToggle: (track: Track) => void;
  searchQuery: string;
  allTracks: Track[];
  onSeek: (time: number) => void;
  onClearQueue: () => void;
  queue: Track[];
}

export default function MainContent({
  currentView,
  setCurrentView,
  playlists,
  customPlaylists,
  selectedPlaylist,
  setSelectedPlaylistId,
  currentTrack,
  isPlaying,
  currentTime,
  onPlayTrack,
  onPlayPauseToggle,
  onAddToQueue,
  onRemoveFromCustomPlaylist,
  onAddToCustomPlaylist,
  likedTrackIds,
  onLikeToggle,
  searchQuery,
  allTracks,
  onSeek,
  onClearQueue,
  queue,
}: MainContentProps) {
  const [activeDropdownRow, setActiveDropdownRow] = useState<string | null>(null);

  // Time based greeting
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good morning';
    if (hours < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Format seconds to MM:SS
  const formatSeconds = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Sound Wave Spectrum (Animated indicator)
  const renderSpectrumBars = () => {
    return (
      <div className="flex items-end gap-[2px] h-[14px] w-[14px]" style={{ transform: 'rotate(180deg)' }}>
        <div className={`w-[2px] bg-emerald-500 rounded-sm ${isPlaying ? 'animate-spectrum-bar-1' : 'h-[6px]'}`}></div>
        <div className={`w-[2px] bg-emerald-500 rounded-sm ${isPlaying ? 'animate-spectrum-bar-2' : 'h-[10px]'}`}></div>
        <div className={`w-[2px] bg-emerald-500 rounded-sm ${isPlaying ? 'animate-spectrum-bar-3' : 'h-[4px]'}`}></div>
        <div className={`w-[2px] bg-emerald-500 rounded-sm ${isPlaying ? 'animate-spectrum-bar-4' : 'h-[8px]'}`}></div>
      </div>
    );
  };

  // SEARCH LOGIC
  const searchResults = searchQuery
    ? allTracks.filter(
        (t) =>
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.artists.some((artist) => artist.toLowerCase().includes(searchQuery.toLowerCase())) ||
          t.album.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const topSearchResult = searchResults.length > 0 ? searchResults[0] : null;

  // RENDER SECTIONS
  return (
    <main
      id="spotify-main-content"
      className="flex-1 bg-gradient-to-b from-neutral-900 to-neutral-950 overflow-y-auto custom-scrollbar flex flex-col p-4 md:p-6 select-none relative min-w-0"
    >
      {/* 1. HOME VIEW */}
      {currentView === 'home' && !selectedPlaylist && (
        <section className="flex flex-col gap-6 animate-fade-in">
          {/* Greeting banner */}
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight font-sans">
            {getGreeting()}
          </h1>

          {/* Quick grid list (6 items) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {playlists.slice(0, 6).map((p) => {
              const isCurrentPlaylistPlaying =
                isPlaying &&
                currentTrack &&
                p.tracks.some((tRef) => tRef.id === currentTrack.id);

              return (
                <div
                  key={p.id}
                  id={`home-quick-item-${p.id}`}
                  className="flex items-center bg-neutral-800/40 hover:bg-neutral-800/80 rounded-md overflow-hidden cursor-pointer group/quick relative shadow transition duration-300 pr-4"
                  onClick={() => {
                    setSelectedPlaylistId(p.id);
                    setCurrentView('playlist');
                  }}
                >
                  <img
                    src={p.coverUrl}
                    alt={p.name}
                    className="w-16 h-16 md:w-20 md:h-20 object-cover shrink-0 shadow"
                    referrerPolicy="no-referrer"
                  />
                  <div className="pl-4 flex-1 min-w-0">
                    <p className="font-bold text-sm text-white truncate">{p.name}</p>
                    <p className="text-gray-400 text-xs mt-0.5 capitalize truncate">
                      {p.type} • {p.creator}
                    </p>
                  </div>

                  {/* Play circle button appearing on hover */}
                  <button
                    id={`home-quick-play-btn-${p.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isCurrentPlaylistPlaying) {
                        onPlayPauseToggle();
                      } else if (p.tracks.length > 0) {
                        onPlayTrack(p.tracks[0], p.id);
                      }
                    }}
                    className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg flex items-center justify-center translate-x-4 opacity-0 scale-90 group-hover/quick:translate-x-0 group-hover/quick:opacity-100 group-hover/quick:scale-100 transition duration-300 absolute right-4 cursor-pointer shrink-0"
                  >
                    {isCurrentPlaylistPlaying ? (
                      <Pause className="w-5 h-5 fill-current" />
                    ) : (
                      <Play className="w-5 h-5 fill-current translate-x-0.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Recently Played / Featured Section */}
          <div className="flex flex-col gap-3 mt-4">
            <div className="flex justify-between items-end border-b border-neutral-900 pb-2">
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">Recently Played</h2>
              <span className="text-xs text-gray-400 font-semibold hover:underline cursor-pointer flex items-center gap-1">
                Show all <ArrowRight className="w-3 h-3" />
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {playlists.map((p) => {
                const isCurrentPlaylistPlaying =
                  isPlaying &&
                  currentTrack &&
                  p.tracks.some((tRef) => tRef.id === currentTrack.id);

                return (
                  <div
                    key={p.id}
                    id={`home-playlist-card-${p.id}`}
                    onClick={() => {
                      setSelectedPlaylistId(p.id);
                      setCurrentView('playlist');
                    }}
                    className="bg-neutral-900/40 hover:bg-neutral-900/90 shadow-md p-4 rounded-xl flex flex-col gap-3 cursor-pointer group transition duration-300 relative border border-neutral-800/20"
                  >
                    {/* Art section with floating button */}
                    <div className="relative aspect-square w-full rounded-lg overflow-hidden shrink-0 shadow-lg bg-neutral-800">
                      <img
                        src={p.coverUrl}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        referrerPolicy="no-referrer"
                      />

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isCurrentPlaylistPlaying) {
                            onPlayPauseToggle();
                          } else if (p.tracks.length > 0) {
                            onPlayTrack(p.tracks[0], p.id);
                          }
                        }}
                        className="w-11 h-11 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg flex items-center justify-center translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition duration-300 absolute right-3 bottom-3 cursor-pointer select-none"
                      >
                        {isCurrentPlaylistPlaying ? (
                          <Pause className="w-5 h-5 fill-current" />
                        ) : (
                          <Play className="w-5 h-5 fill-current translate-x-0.5" />
                        )}
                      </button>
                    </div>

                    <div className="min-w-0 flex flex-col gap-1">
                      <p className="text-sm font-bold text-white truncate">{p.name}</p>
                      <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed h-8">
                        {p.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ambient synth feature details band */}
          <div className="bg-gradient-to-r from-emerald-950/40 via-neutral-900 to-indigo-950/30 rounded-xl p-5 border border-emerald-500/20 flex flex-col sm:flex-row items-center gap-4 justify-between mt-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg shrink-0 border border-emerald-500/10">
                <Sparkles className="w-6 h-6 animate-spin" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-white text-md">Procedural Synth Player Active</h4>
                <p className="text-xs text-neutral-400 leading-relaxed mt-0.5">
                  Our Web Audio synthesizer dynamically generates melody steps, snare rhythms, and pad sweeps in real-time. No static buffers required. Exquisite lo-fi, space ambient and synthwave beats await.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                onPlayTrack(allTracks[0], 'all');
              }}
              className="px-4 py-2 bg-white text-black hover:bg-neutral-200 transition text-xs font-extrabold rounded-full whitespace-nowrap cursor-pointer shrink-0"
            >
              Start Synth Session
            </button>
          </div>
        </section>
      )}

      {/* 2. SEARCH VIEW */}
      {currentView === 'search' && (
        <section className="flex flex-col gap-6 animate-fade-in">
          {searchQuery === '' ? (
            <>
              {/* Browse All categories */}
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">Browse all</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {categories.map((cat, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      alert(`Browse category "${cat.name}" is simulated. Explore categories with filter inputs inside Top Search Bar!`);
                    }}
                    className="aspect-[4/3] rounded-xl cursor-pointer overflow-hidden p-4 relative group hover:scale-[1.02] transition duration-300 shadow-md"
                    style={{ backgroundColor: cat.color }}
                  >
                    <span className="font-extrabold text-white text-base md:text-lg leading-tight tracking-tight block max-w-[80%]">
                      {cat.name}
                    </span>
                    <img
                      src={cat.img}
                      alt={cat.name}
                      className="w-20 h-20 rotate-[25deg] translate-x-6 translate-y-4 shadow-lg absolute right-0 bottom-0 group-hover:scale-105 transition duration-500 object-cover rounded-md"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              {/* Dynamic Search Results panel */}
              {searchResults.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center gap-2">
                  <Music className="w-16 h-16 text-neutral-700 stroke-1" />
                  <p className="font-bold text-lg text-white">No results found for "{searchQuery}"</p>
                  <p className="text-gray-500 text-sm max-w-xs">Double check spelling, or search for genres like "Lofi", "Synthwave", "Retro", "Ambient".</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Top Result (Col-size 5) */}
                  <div className="lg:col-span-5 flex flex-col gap-3">
                    <h3 className="font-bold text-lg text-white">Top Result</h3>
                    {topSearchResult && (
                      <div
                        id="search-top-result-card"
                        className="bg-neutral-900/60 hover:bg-neutral-900/90 shadow-md p-6 rounded-xl flex flex-col gap-4 cursor-pointer group transition duration-300 relative border border-neutral-800/40"
                        onClick={() => {
                          onPlayTrack(topSearchResult, 'search');
                        }}
                      >
                        <div className="w-24 h-24 rounded-lg overflow-hidden shadow-lg bg-neutral-800 shrink-0">
                          <img
                            src={topSearchResult.coverUrl}
                            alt={topSearchResult.title}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="mt-1">
                          <h4 className="text-xl md:text-2xl font-extrabold text-white tracking-tight truncate">
                            {topSearchResult.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs font-bold text-gray-400 hover:underline">
                              {topSearchResult.artists.join(', ')}
                            </span>
                            <span className="text-[10px] uppercase font-bold bg-neutral-800 text-white px-2 py-0.5 rounded-full select-none">
                              {topSearchResult.synthGenre}
                            </span>
                          </div>
                        </div>

                        {/* Floating play circle bottom-right */}
                        <button
                          className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg flex items-center justify-center translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition duration-300 absolute right-6 bottom-6 cursor-pointer"
                        >
                          {isPlaying && currentTrack?.id === topSearchResult.id ? (
                            <Pause className="w-5 h-5 fill-current" />
                          ) : (
                            <Play className="w-5 h-5 fill-current translate-x-0.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Songs MATCHED List (Col-size 7) */}
                  <div className="lg:col-span-7 flex flex-col gap-3">
                    <h3 className="font-bold text-lg text-white mr-auto">Songs</h3>
                    <div className="flex flex-col gap-1">
                      {searchResults.slice(0, 4).map((t, index) => {
                        const isMatchActive = currentTrack?.id === t.id;
                        return (
                          <div
                            key={t.id}
                            id={`search-match-row-${t.id}`}
                            className={`flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-neutral-800/40 group transition ${
                              isMatchActive ? 'bg-neutral-900/60' : ''
                            }`}
                            onClick={() => onPlayTrack(t, 'search')}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative w-10 h-10 rounded overflow-hidden shrink-0 shadow bg-neutral-800">
                                <img
                                  src={t.coverUrl}
                                  alt={t.title}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                                  {isPlaying && isMatchActive ? (
                                    <Pause className="w-4.5 h-4.5 text-white fill-current" />
                                  ) : (
                                    <Play className="w-4.5 h-4.5 text-white fill-current translate-x-0.5" />
                                  )}
                                </div>
                              </div>
                              <div className="min-w-0">
                                <p className={`text-sm font-semibold truncate ${isMatchActive ? 'text-emerald-500' : 'text-white'}`}>
                                  {t.title}
                                </p>
                                <p className="text-xs text-gray-400 truncate mt-0.5">
                                  {t.artists.join(', ')}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4">
                              <span className="text-xs text-gray-400 font-medium font-mono">
                                {formatSeconds(t.duration)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* 3. PLAYLIST / ALBUM DETAIL VIEW */}
      {selectedPlaylist && (
        <section className="flex flex-col animate-fade-in relative">
          {/* Header Colored Overlay band */}
          <div
            className="absolute -top-6 -left-6 -right-6 h-[260px] md:h-[320px] opacity-25"
            style={{
              background: `linear-gradient(to bottom, ${selectedPlaylist.accentColor || '#1e3a8a'} 0%, transparent 100%)`,
            }}
          />

          <div className="relative flex flex-col md:flex-row items-end gap-6 pb-6 pt-2 md:pt-8 md:pb-8 border-b border-neutral-900/60">
            {/* Cover art block */}
            <div className="w-[180px] h-[180px] md:w-[220px] md:h-[220px] rounded-lg shadow-2xl relative overflow-hidden shrink-0 bg-neutral-800 select-none mx-auto md:mx-0">
              <img
                src={selectedPlaylist.coverUrl}
                alt={selectedPlaylist.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Title / Description info */}
            <div className="flex-1 text-center md:text-left min-w-0">
              <span className="text-[10px] uppercase font-black tracking-widest text-neutral-300 select-none bg-neutral-800/60 px-2 py-1 rounded w-max mx-auto md:mx-0">
                {selectedPlaylist.type}
              </span>
              <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight mt-2 select-text leading-none py-1 truncate">
                {selectedPlaylist.name}
              </h1>
              <p className="text-sm text-gray-300 leading-relaxed max-w-3xl mt-3 select-text">
                {selectedPlaylist.description}
              </p>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 text-xs text-white font-medium mt-4 select-none">
                <span className="font-bold hover:underline cursor-pointer text-emerald-400">
                  {selectedPlaylist.creator}
                </span>
                <span className="text-gray-400 font-bold">•</span>
                {selectedPlaylist.releaseYear && (
                  <>
                    <span>{selectedPlaylist.releaseYear}</span>
                    <span className="text-gray-400 font-bold">•</span>
                  </>
                )}
                <span>{selectedPlaylist.tracks.length} songs</span>
                {selectedPlaylist.likesCount && (
                  <>
                    <span className="text-gray-400 font-bold">•</span>
                    <span className="text-gray-400">{selectedPlaylist.likesCount}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action buttons (Play, Heart, Options) */}
          <div className="relative flex items-center justify-between py-6">
            <div className="flex items-center gap-4 md:gap-6">
              {/* Giant Play button */}
              <button
                id="playlist-giant-play-btn"
                onClick={() => {
                  const isPlaylistCurrentlyPlaying =
                    isPlaying &&
                    currentTrack &&
                    selectedPlaylist.tracks.some((t) => t.id === currentTrack.id);

                  if (isPlaylistCurrentlyPlaying) {
                    onPlayPauseToggle();
                  } else if (selectedPlaylist.tracks.length > 0) {
                    onPlayTrack(selectedPlaylist.tracks[0], selectedPlaylist.id);
                  }
                }}
                className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-center hover:scale-105 active:scale-95 shadow-xl transition cursor-pointer select-none"
              >
                {isPlaying && currentTrack && selectedPlaylist.tracks.some((tRef) => tRef.id === currentTrack.id) ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current translate-x-0.5" />
                )}
              </button>

              <span className="text-xs font-bold text-gray-400 hover:text-white uppercase tracking-widest cursor-pointer select-none">
                Follow
              </span>
            </div>
          </div>

          {/* Tracks Table */}
          <div className="relative overflow-x-auto select-none">
            {selectedPlaylist.tracks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center gap-3 bg-neutral-900/10 rounded-xl">
                <Music className="w-12 h-12 text-neutral-700 font-thin stroke-[1.5]" />
                <p className="font-bold text-neutral-400">This playlist is completely empty</p>
                <button
                  onClick={() => setCurrentView('search')}
                  className="mt-1 px-4 py-2 rounded-full bg-white text-black text-xs font-extrabold hover:bg-neutral-200 cursor-pointer transition shadow"
                >
                  Look up tracks to add
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse" id="playlist-tracks-table">
                <thead>
                  <tr className="border-b border-neutral-800 text-[11px] uppercase tracking-wider font-extrabold text-gray-500 hover:text-gray-400 transition-colors">
                    <th className="py-2.5 px-3 w-12 text-center text-xs">#</th>
                    <th className="py-2.5 px-3">Title</th>
                    <th className="py-2.5 px-3 hidden sm:table-cell">Album</th>
                    <th className="py-2.5 px-3 w-14 text-center">
                      <Clock className="w-4 h-4 mx-auto" />
                    </th>
                    <th className="py-2.5 px-3 w-16 text-right">More</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-900/40 pt-1 text-sm">
                  {selectedPlaylist.tracks.map((t, idx) => {
                    const isActive = currentTrack?.id === t.id;
                    const isLiked = likedTrackIds.includes(t.id);
                    const isRowDropdownOpen = activeDropdownRow === t.id;

                    return (
                      <tr
                        key={t.id}
                        id={`playlist-track-row-${t.id}`}
                        onDoubleClick={() => onPlayTrack(t, selectedPlaylist.id)}
                        className={`group hover:bg-white/10 rounded overflow-hidden cursor-pointer transition ${
                          isActive ? 'bg-white/5' : ''
                        }`}
                      >
                        {/* 1. Play index */}
                        <td className="py-3 px-3 text-center text-gray-400 select-none relative font-mono text-xs">
                          {isActive ? (
                            <span className="flex items-center justify-center group-hover:hidden">
                              {renderSpectrumBars()}
                            </span>
                          ) : (
                            <span className="group-hover:hidden text-gray-400">
                              {idx + 1}
                            </span>
                          )}

                          <button
                            onClick={() => onPlayTrack(t, selectedPlaylist.id)}
                            className="hidden group-hover:flex absolute inset-0 items-center justify-center text-white cursor-pointer select-none"
                          >
                            {isPlaying && isActive ? (
                              <Pause className="w-4.5 h-4.5 fill-current" />
                            ) : (
                              <Play className="w-4.5 h-4.5 fill-current translate-x-0.5" />
                            )}
                          </button>
                        </td>

                        {/* 2. Song name & Artwork */}
                        <td className="py-3 px-3 min-w-[140px]">
                          <div className="flex items-center gap-3">
                            <img
                              src={t.coverUrl}
                              alt={t.title}
                              className="w-10 h-10 object-cover rounded shadow shrink-0 bg-neutral-800"
                              referrerPolicy="no-referrer"
                            />
                            <div className="min-w-0">
                              <p
                                className={`font-semibold truncate text-[14px] leading-snug ${
                                  isActive ? 'text-emerald-400' : 'text-neutral-100'
                                }`}
                              >
                                {t.title}
                              </p>
                              <p className="text-xs text-gray-400 truncate mt-0.5">
                                {t.artists.join(', ')}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* 3. Album */}
                        <td className="py-3 px-3 text-gray-400 text-xs hidden sm:table-cell truncate max-w-[160px]">
                          {t.album}
                        </td>

                        {/* 4. Duration & Play counts */}
                        <td className="py-3 px-3 text-center text-xs text-gray-400 shrink-0 select-none font-mono">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onLikeToggle(t);
                              }}
                              className={`opacity-0 group-hover:opacity-100 transition cursor-pointer shrink-0 ${
                                isLiked ? 'text-emerald-500 opacity-100' : 'text-gray-400 hover:text-white'
                              }`}
                            >
                              <Heart className={`w-[14px] h-[14px] ${isLiked ? 'fill-current' : ''}`} />
                            </button>
                            <span className="min-w-8">{formatSeconds(t.duration)}</span>
                          </div>
                        </td>

                        {/* 5. Add to queue / Dynamic Playlist assignment Options */}
                        <td className="py-3 px-3 text-right text-xs text-gray-400 relative">
                          <button
                            id={`track-options-trigger-${t.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveDropdownRow(isRowDropdownOpen ? null : t.id);
                            }}
                            className="p-1 px-2 text-gray-400 hover:text-white transition rounded cursor-pointer text-xs font-bold shrink-0"
                            title="Track options"
                          >
                            •••
                          </button>

                          {isRowDropdownOpen && (
                            <div
                              id={`track-dropdown-panel-${t.id}`}
                              className="absolute right-3 mt-1.5 w-52 bg-neutral-900 border border-neutral-800 rounded-lg shadow-2xl py-1 text-sm font-medium z-50 text-neutral-200 animate-in fade-in slide-in-from-top-1 duration-150"
                              onMouseLeave={() => setActiveDropdownRow(null)}
                            >
                              <button
                                onClick={() => {
                                  onAddToQueue(t);
                                  setActiveDropdownRow(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-neutral-800 flex items-center gap-2 text-xs text-white"
                              >
                                <ListMusic className="w-3.5 h-3.5" /> Add to Active Queue
                              </button>

                              {onRemoveFromCustomPlaylist && selectedPlaylist.id.startsWith('c-') && (
                                <button
                                  onClick={() => {
                                    onRemoveFromCustomPlaylist(selectedPlaylist.id, t.id);
                                    setActiveDropdownRow(null);
                                  }}
                                  className="w-full text-left px-3 py-1.5 hover:bg-neutral-850 bg-red-950/20 text-red-400 hover:text-red-500 flex items-center gap-2 text-xs"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Remove from Playlist
                                </button>
                              )}

                              {/* Playlist Sub-Assignment sections */}
                              {customPlaylists.length > 0 && (
                                <>
                                  <div className="border-t border-neutral-800 my-1"></div>
                                  <div className="px-3 py-1 text-[10px] text-gray-500 uppercase tracking-wider font-extrabold select-none">
                                    Add to user playlist
                                  </div>
                                  {customPlaylists.map((cp) => (
                                    <button
                                      key={cp.id}
                                      onClick={() => {
                                        onAddToCustomPlaylist(cp.id, t);
                                        setActiveDropdownRow(null);
                                        alert(`"${t.title}" added to playlist "${cp.name}"!`);
                                      }}
                                      className="w-full text-left px-3 py-1.5 hover:bg-neutral-800 flex items-center gap-2 text-xs truncate"
                                      title={cp.name}
                                    >
                                      <Plus className="w-3.5 h-3.5 text-gray-500" />
                                      <span className="truncate">{cp.name}</span>
                                    </button>
                                  ))}
                                </>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}

      {/* 4. LYRICS VIEW (Synchronized Dynamic View) */}
      {currentView === 'lyrics' && (
        <section
          className="flex-1 flex flex-col gap-6 animate-fade-in text-white p-4 items-center justify-start select-none py-10"
          id="lyrics-view-block"
        >
          {currentTrack ? (
            <div className="max-w-2xl w-full flex flex-col gap-6">
              {/* Mini details card header */}
              <div className="flex items-center gap-4 border-b border-white/[0.08] pb-4">
                <img
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  className="w-16 h-16 rounded shadow object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0">
                  <h2 className="font-extrabold text-xl tracking-tight text-white select-text truncate">
                    {currentTrack.title}
                  </h2>
                  <p className="text-gray-450 hover:underline cursor-pointer text-sm">
                    {currentTrack.artists.join(', ')}
                  </p>
                </div>

                <div className="ml-auto p-2 border border-white/20 rounded-lg flex items-center gap-2 text-xs text-white uppercase select-none animate-bounce">
                  <Mic2 className="w-4 h-4 text-emerald-400" /> Synthesizer Live
                </div>
              </div>

              {/* Lyrical text wrapper */}
              <div
                id="lyrics-scroller"
                className="flex flex-col gap-6 py-6 overflow-y-auto max-h-[60vh] px-1 custom-scrollbar pb-32"
              >
                {currentTrack.lyrics && currentTrack.lyrics.length > 0 ? (
                  currentTrack.lyrics.map((line, lid) => {
                    const nextLineTime =
                      currentTrack.lyrics && currentTrack.lyrics[lid + 1]
                        ? currentTrack.lyrics[lid + 1].time
                        : 9999;

                    const isActive = currentTime >= line.time && currentTime < nextLineTime;

                    return (
                      <p
                        key={lid}
                        onClick={() => onSeek(line.time)}
                        className={`text-lg md:text-2xl font-black font-sans leading-relaxed tracking-tight cursor-pointer transition-all duration-300 block select-text ${
                          isActive
                            ? 'text-white scale-[1.03] origin-left drop-shadow-md blur-none'
                            : 'text-white/30 hover:text-white/60 blur-[0.5px] hover:blur-none'
                        }`}
                        title="Seek here"
                      >
                        {line.text}
                      </p>
                    );
                  })
                ) : (
                  <div className="text-center py-20">
                    <p className="text-gray-500">No synchronized lyrics available for this performance.</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12 text-gray-500 mt-[10%]">
              <Mic2 className="w-16 h-16 stroke-1 mb-4 text-neutral-600 animate-pulse" />
              <p className="font-bold text-lg">Lyrics Screen Empty</p>
              <p className="text-xs text-neutral-400 mt-1 max-w-sm">Please play a synthesizer segment first. Once loaded, click the lyrics microphone icon below to follow along in real-time!</p>
            </div>
          )}
        </section>
      )}

      {/* 5. QUEUE VIEW */}
      {currentView === 'queue' && (
        <section className="flex flex-col gap-6 animate-fade-in text-white" id="playback-queue-view">
          <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Play Queue</h1>
            {queue.length > 0 && (
              <button
                id="clear-queue-action-btn"
                onClick={onClearQueue}
                className="px-4 py-1.5 bg-neutral-800 hover:bg-neutral-700 transition text-xs font-bold rounded-full cursor-pointer border border-neutral-700 hover:border-neutral-500"
              >
                Clear Queue
              </button>
            )}
          </div>

          {/* Active playing item details */}
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-bold text-gray-400 mt-2">Now Playing</h2>
            {currentTrack ? (
              <div className="flex items-center gap-4 bg-neutral-900/50 p-3 rounded-lg border border-neutral-800">
                <div className="w-12 h-12 bg-neutral-800 rounded overflow-hidden shadow">
                  <img src={currentTrack.coverUrl} alt={currentTrack.title} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-bold text-base text-emerald-400 truncate">{currentTrack.title}</p>
                  <p className="text-xs text-gray-400 truncate mt-0.5">{currentTrack.artists.join(', ')}</p>
                </div>
                <div className="ml-auto text-xs text-gray-500 flex items-center gap-1">
                  <Volume2 className="w-4 h-4 text-emerald-500" /> Active
                </div>
              </div>
            ) : (
              <div className="p-4 text-gray-500 bg-neutral-900/20 text-xs italic">
                Nothing is playing currently. Select a song first!
              </div>
            )}
          </div>

          {/* Queue collection items */}
          <div className="flex flex-col gap-3 mt-4">
            <h2 className="text-sm font-bold text-gray-400">Next Up ({queue.length})</h2>
            {queue.length === 0 ? (
              <div className="text-center py-12 bg-neutral-900/10 rounded-lg border border-neutral-900/50 border-dashed">
                <p className="text-sm text-gray-500">Queue is empty</p>
                <p className="text-xs text-gray-650 mt-1 max-w-xs mx-auto text-neutral-600">
                  Browse any playlist or album, select "•••" and choose "Add to Active Queue" to append upcoming tracks.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {queue.map((t, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-4 hover:bg-neutral-800/40 p-2 rounded-lg cursor-pointer transition duration-150 group"
                    onClick={() => onPlayTrack(t, 'queue')}
                  >
                    <span className="font-mono text-xs text-gray-500 w-5 text-center group-hover:hidden select-none">
                      {idx + 1}
                    </span>
                    <button className="hidden group-hover:flex items-center text-white shrink-0">
                      <Play className="w-4 h-4 fill-current text-white translate-x-0.5" />
                    </button>
                    <div className="w-10 h-10 bg-neutral-800 rounded overflow-hidden shadow shrink-0">
                      <img src={t.coverUrl} alt={t.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-white truncate">{t.title}</p>
                      <p className="text-xs text-neutral-450 truncate mt-0.5">{t.artists.join(', ')}</p>
                    </div>
                    <div className="text-xs text-gray-400 shrink-0 font-mono select-none pr-2">
                      {formatSeconds(t.duration)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
