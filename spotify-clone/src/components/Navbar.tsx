/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Bell,
  User,
  LogOut,
  X,
  Menu,
  Shield,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { ViewType } from '../types';

interface NavbarProps {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  userEmail?: string;
  onPrevView?: () => void;
  selectedPlaylistId: string | null;
  onBackToHome: () => void;
  onToggleMobileSidebar: () => void;
  onOpenLogin?: () => void;
  onOpenSignup?: () => void;
}

export default function Navbar({
  currentView,
  setCurrentView,
  searchQuery,
  onSearchChange,
  userEmail = 'shlvxmonly@gmail.com',
  selectedPlaylistId,
  onBackToHome,
  onToggleMobileSidebar,
  onOpenLogin,
  onOpenSignup,
}: NavbarProps) {
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  // Extract initial / display name from email
  const displayLetter = userEmail ? userEmail.charAt(0).toUpperCase() : 'U';
  const shortName = userEmail ? userEmail.split('@')[0] : 'User';

  return (
    <header
      id="spotify-top-navbar"
      className="h-[64px] bg-neutral-950/80 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-40 select-none font-sans text-gray-300 border-b border-neutral-900/40"
    >
      {/* 1. Left side controls: Back/Forward & Mobile togglers */}
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger toggle */}
        <button
          id="mobile-sidebar-toggle-btn"
          onClick={onToggleMobileSidebar}
          className="md:hidden p-1.5 rounded-full hover:bg-neutral-800 text-white cursor-pointer transition shrink-0 active:scale-95"
          title="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Back and Forward history buttons */}
        <div className="hidden sm:flex items-center gap-2">
          <button
            id="nav-back-arrow-btn"
            onClick={onBackToHome}
            className={`w-8 h-8 rounded-full bg-black/70 flex items-center justify-center text-white transition cursor-pointer active:scale-95 ${
              selectedPlaylistId || currentView !== 'home'
                ? 'opacity-100 hover:bg-neutral-800/80'
                : 'opacity-40 cursor-not-allowed'
            }`}
            title="Go to Home"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            id="nav-forward-arrow-btn"
            className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center text-gray-600 cursor-not-allowed"
            disabled
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Home & Search pills for phone layout */}
        <div className="flex sm:hidden items-center gap-1">
          <button
            onClick={() => setCurrentView('home')}
            className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition ${
              currentView === 'home' ? 'bg-white text-black' : 'bg-neutral-800 hover:text-white'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setCurrentView('search')}
            className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition ${
              currentView === 'search' ? 'bg-white text-black' : 'bg-neutral-800 hover:text-white'
            }`}
          >
            Search
          </button>
        </div>
      </div>

      {/* 2. Middle side: Context Search Bar */}
      <div className="flex-1 max-w-[420px] mx-4">
        {currentView === 'search' && (
          <div className="relative group" id="navbar-search-wrapper">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 w-4.5 h-4.5 group-focus-within:text-white transition" />
            <input
              id="navbar-search-input"
              type="text"
              placeholder="What do you want to play?"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full h-10 pl-10 pr-9 bg-neutral-800 hover:bg-neutral-700/80 focus:bg-neutral-800 rounded-full text-sm text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-white transition"
              autoFocus
            />
            {searchQuery && (
              <button
                id="search-clear-btn"
                onClick={() => onSearchChange('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-neutral-700 text-neutral-400 hover:text-white transition cursor-pointer"
                title="Clear Search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* 3. Right side: Profile and notification bells */}
      <div className="flex items-center gap-3 shrink-0">
        <a
          href="https://open.spotify.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden lg:flex items-center gap-1 px-3 py-1.5 rounded-full border border-neutral-700 text-xs font-bold hover:border-white text-white whitespace-nowrap transition cursor-pointer"
        >
          Official App <ExternalLink className="w-3 h-3" />
        </a>

        {/* Auth buttons */}
        <button
          onClick={onOpenLogin}
          className="hidden sm:inline-flex items-center px-4 py-1.5 rounded-full text-white text-xs font-bold tracking-wide hover:bg-neutral-800 transition active:scale-95 cursor-pointer shrink-0"
        >
          Log In
        </button>
        <button
          onClick={onOpenSignup}
          className="hidden sm:inline-flex items-center px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold tracking-wide transition active:scale-95 cursor-pointer shrink-0"
        >
          Sign Up
        </button>

        {/* Notifications and Profile triggers */}
        <button
          id="navbar-notification-btn"
          className="w-8 h-8 rounded-full bg-black hover:bg-neutral-800 text-gray-400 hover:text-white flex items-center justify-center transition cursor-pointer relative"
          title="What's New"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full border border-black animate-ping"></span>
        </button>

        {/* Dropdown Profile Toggler */}
        <div className="relative">
          <button
            id="navbar-profile-btn"
            onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
            className="flex items-center gap-2 p-1 rounded-full bg-black hover:bg-neutral-800 transition cursor-pointer border border-neutral-800 hover:border-neutral-700 active:scale-95"
            title="User Account"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-indigo-600 text-black flex items-center justify-center font-bold text-xs select-none">
              {displayLetter}
            </div>
          </button>

          {isProfileDropdownOpen && (
            <div
              id="navbar-profile-dropdown"
              className="absolute right-0 mt-2.5 w-60 bg-neutral-900 border border-neutral-800 rounded-lg shadow-xl py-1 text-sm font-medium z-50 text-neutral-200 animate-in fade-in slide-in-from-top-1 duration-150"
              onMouseLeave={() => setIsProfileDropdownOpen(false)}
            >
              <div className="px-3 py-2 border-b border-neutral-800 select-all">
                <p className="text-gray-400 text-xs">Signed in as</p>
                <p className="text-white text-xs font-bold truncate mt-0.5" title={userEmail}>
                  {userEmail}
                </p>
              </div>

              <div className="py-1">
                <div className="px-3 py-1.5 text-xs text-neutral-400 flex items-center gap-2 select-text">
                  <Shield className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Client Role: Studio Specialist</span>
                </div>
                <div className="px-3 py-1.5 text-xs text-neutral-400 flex items-center gap-2">
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Synth Audio Context: Active</span>
                </div>
              </div>

              <div className="border-t border-neutral-800 my-1"></div>

              <button
                id="profile-sign-out-btn"
                onClick={() => {
                  setIsProfileDropdownOpen(false);
                  alert(`Sign out simulated for ${userEmail}. Client state cleared locally.`);
                }}
                className="w-full text-left px-3 py-2 hover:bg-neutral-800 text-red-400 hover:text-red-500 flex items-center gap-2 cursor-pointer transition text-xs font-semibold"
              >
                <LogOut className="w-4 h-4" />
                <span>Simulate Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
