/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Home, Search, Library, Plus, Heart, Music, Trash2, LayoutList, ChevronRight } from 'lucide-react';
import { Playlist, ViewType } from '../types';

interface SidebarProps {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  playlists: Playlist[];
  customPlaylists: Playlist[];
  selectedPlaylistId: string | null;
  setSelectedPlaylistId: (id: string | null) => void;
  onCreatePlaylist: () => void;
  onDeletePlaylist: (id: string) => void;
  likedCount: number;
}

export default function Sidebar({
  currentView,
  setCurrentView,
  playlists,
  customPlaylists,
  selectedPlaylistId,
  setSelectedPlaylistId,
  onCreatePlaylist,
  onDeletePlaylist,
  likedCount,
}: SidebarProps) {
  const [filterType, setFilterType] = useState<'all' | 'playlist' | 'album'>('all');

  const handlePlaylistClick = (playlistId: string) => {
    setSelectedPlaylistId(playlistId);
    setCurrentView('playlist');
  };

  const allDisplayPlaylists = [...playlists, ...customPlaylists];
  const filteredPlaylists = allDisplayPlaylists.filter((p) => {
    if (filterType === 'playlist') return p.type === 'playlist' || p.id.startsWith('c-');
    if (filterType === 'album') return p.type === 'album';
    return true;
  });

  return (
    <aside
      id="spotify-sidebar"
      className="hidden md:flex flex-col w-[280px] lg:w-[320px] bg-black p-2 gap-2 shrink-0 h-full overflow-hidden text-gray-400 select-none font-sans"
    >
      {/* Home / Search Navigation Block */}
      <div className="bg-neutral-900 rounded-xl px-5 py-5 flex flex-col gap-4">
        <div className="flex items-center gap-2 mb-2">
          <svg
            viewBox="0 0 24 24"
            className="w-8 h-8 text-white fill-current animate-pulse"
            aria-hidden="true"
          >
            <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.564.387-.86.207-2.377-1.454-5.37-1.783-8.894-.98-.336.075-.668-.135-.744-.47-.077-.337.135-.67.47-.746 3.856-.88 7.15-.502 9.822 1.13.296.18.387.563.206.86zm1.224-2.72c-.226.367-.71.486-1.077.26-2.72-1.672-6.87-2.157-10.08-1.182-.413.125-.847-.11-.972-.522-.125-.413.11-.847.522-.972 3.67-1.114 8.243-.573 11.35 1.34.367.227.487.71.26 1.076zm.106-2.833C14.385 8.8 8.51 8.61 5.122 9.638a1.002 1.002 0 11-.577-1.92c3.896-1.182 10.39-.966 14.477 1.46a1 1 0 11-1.03 1.714z" />
          </svg>
          <span className="text-white font-bold text-xl tracking-tight">Spotify Studio</span>
        </div>

        <button
          id="nav-home-btn"
          onClick={() => {
            setCurrentView('home');
            setSelectedPlaylistId(null);
          }}
          className={`flex items-center gap-5 font-bold transition duration-200 cursor-pointer hover:text-white ${
            currentView === 'home' && !selectedPlaylistId ? 'text-white' : ''
          }`}
        >
          <Home className="w-6 h-6" />
          <span>Home</span>
        </button>

        <button
          id="nav-search-btn"
          onClick={() => {
            setCurrentView('search');
            setSelectedPlaylistId(null);
          }}
          className={`flex items-center gap-5 font-bold transition duration-200 cursor-pointer hover:text-white ${
            currentView === 'search' && !selectedPlaylistId ? 'text-white' : ''
          }`}
        >
          <Search className="w-6 h-6" />
          <span>Search</span>
        </button>
      </div>

      {/* Library Scrollable Block */}
      <div className="bg-neutral-900 rounded-xl flex-1 flex flex-col min-h-0 py-3 px-2">
        {/* Library Header */}
        <div className="flex items-center justify-between px-3 pb-3">
          <button
            onClick={() => {
              setCurrentView('home');
              setSelectedPlaylistId(null);
            }}
            className="flex items-center gap-3 font-bold transition duration-200 hover:text-white text-md cursor-pointer"
          >
            <Library className="w-6 h-6" />
            <span>Your Library</span>
          </button>

          <button
            id="create-playlist-btn"
            onClick={onCreatePlaylist}
            className="p-1.5 rounded-full hover:bg-neutral-800 hover:text-white transition cursor-pointer text-gray-400"
            title="Create Playlist"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Badges */}
        <div className="flex gap-2 px-3 pb-4">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition ${
              filterType === 'all'
                ? 'bg-white text-black'
                : 'bg-neutral-800 text-white hover:bg-neutral-700'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterType('playlist')}
            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition ${
              filterType === 'playlist'
                ? 'bg-white text-black'
                : 'bg-neutral-800 text-white hover:bg-neutral-700'
            }`}
          >
            Playlists
          </button>
          <button
            onClick={() => setFilterType('album')}
            className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition ${
              filterType === 'album'
                ? 'bg-white text-black'
                : 'bg-neutral-800 text-white hover:bg-neutral-700'
            }`}
          >
            Albums
          </button>
        </div>

        {/* Playlists and Liked Songs Item list */}
        <div
          id="sidebar-library-list"
          className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-1 px-1 h-full min-h-0"
        >
          {/* Liked Songs Special Card */}
          {filterType !== 'album' && (
            <div
              id="sidebar-liked-songs"
              onClick={() => handlePlaylistClick('liked')}
              className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-neutral-800/60 transition group ${
                selectedPlaylistId === 'liked' ? 'bg-neutral-800 text-white' : ''
              }`}
            >
              <div className="w-12 h-12 rounded-md bg-gradient-to-br from-indigo-700 to-teal-500 flex items-center justify-center shrink-0 shadow-lg relative overflow-hidden group-hover:scale-105 transition duration-300">
                <Heart className="w-5 h-5 text-white fill-current" />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-semibold truncate text-[14px] ${selectedPlaylistId === 'liked' ? 'text-white' : 'text-neutral-200'}`}>
                  Liked Songs
                </p>
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-0.5">
                  <span className="text-emerald-500 font-bold block">★</span>
                  <span>Playlist • {likedCount} songs</span>
                </div>
              </div>
            </div>
          )}

          {/* General and Custom Playlists */}
          {filteredPlaylists.map((p) => {
            const isSelected = selectedPlaylistId === p.id;
            const isCustom = p.id.startsWith('c-');

            return (
              <div
                key={p.id}
                id={`sidebar-playlist-item-${p.id}`}
                className={`flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-neutral-800/60 transition group/item ${
                  isSelected ? 'bg-neutral-800 text-white' : ''
                }`}
                onClick={() => handlePlaylistClick(p.id)}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="relative w-12 h-12 rounded-md bg-neutral-800 shrink-0 shadow-md group-hover/item:scale-105 transition duration-305 overflow-hidden">
                    {p.coverUrl ? (
                      <img
                        src={p.coverUrl}
                        alt={p.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-neutral-800">
                        <Music className="w-6 h-6 text-gray-500" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold truncate text-[14px] ${isSelected ? 'text-white' : 'text-neutral-200'}`}>
                      {p.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 capitalize truncate">
                      {p.type} • {p.creator}
                    </p>
                  </div>
                </div>

                {isCustom && (
                  <button
                    id={`delete-custom-playlist-${p.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeletePlaylist(p.id);
                    }}
                    className="p-1 rounded-full opacity-0 group-hover/item:opacity-100 hover:bg-neutral-700 text-red-400 hover:text-red-500 transition shrink-0 cursor-pointer"
                    title="Delete Playlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}

          {filteredPlaylists.length === 0 && (
            <div className="text-center py-8 px-4">
              <p className="text-sm font-medium text-gray-500">No playlists found</p>
              <button
                onClick={onCreatePlaylist}
                className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-neutral-800 text-xs text-white font-semibold hover:bg-neutral-700 transition cursor-pointer"
              >
                Create your first! <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
