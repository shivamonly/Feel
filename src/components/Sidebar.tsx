import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Home, Globe, Plus, ListMusic, Heart, Podcast, Search, Library, Music } from 'lucide-react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { useLanguage } from '../context/LanguageContext';
import { Song } from '../types';


const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'it', label: 'Italian' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'ru', label: 'Russian' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
  { code: 'zh', label: 'Chinese (Simplified)' },
  { code: 'zt', label: 'Chinese (Traditional)' },
  { code: 'ar', label: 'Arabic' },
  { code: 'bn', label: 'Bengali' },
  { code: 'pa', label: 'Punjabi' },
  { code: 'mr', label: 'Marathi' },
  { code: 'gu', label: 'Gujarati' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'kn', label: 'Kannada' },
  { code: 'ml', label: 'Malayalam' },
  { code: 'ur', label: 'Urdu' },
  { code: 'fa', label: 'Persian' },
  { code: 'tr', label: 'Turkish' },
  { code: 'nl', label: 'Dutch' },
  { code: 'pl', label: 'Polish' },
  { code: 'sv', label: 'Swedish' },
  { code: 'da', label: 'Danish' },
  { code: 'no', label: 'Norwegian' },
  { code: 'fi', label: 'Finnish' },
  { code: 'cs', label: 'Czech' },
  { code: 'sk', label: 'Slovak' },
  { code: 'hu', label: 'Hungarian' },
  { code: 'ro', label: 'Romanian' },
  { code: 'bg', label: 'Bulgarian' },
  { code: 'sr', label: 'Serbian' },
  { code: 'hr', label: 'Croatian' },
  { code: 'uk', label: 'Ukrainian' },
  { code: 'el', label: 'Greek' },
  { code: 'he', label: 'Hebrew' },
  { code: 'th', label: 'Thai' },
  { code: 'vi', label: 'Vietnamese' },
  { code: 'id', label: 'Indonesian' },
  { code: 'ms', label: 'Malay' },
  { code: 'tl', label: 'Filipino' },
  { code: 'sw', label: 'Swahili' },
  { code: 'ha', label: 'Hausa' },
  { code: 'yo', label: 'Yoruba' },
  { code: 'ig', label: 'Igbo' },
  { code: 'am', label: 'Amharic' },
  { code: 'zu', label: 'Zulu' },
  { code: 'af', label: 'Afrikaans' },
  { code: 'ca', label: 'Catalan' },
  { code: 'eu', label: 'Basque' },
  { code: 'gl', label: 'Galician' },
  { code: 'cy', label: 'Welsh' },
  { code: 'ga', label: 'Irish' },
  { code: 'mt', label: 'Maltese' },
  { code: 'is', label: 'Icelandic' },
  { code: 'et', label: 'Estonian' },
  { code: 'lv', label: 'Latvian' },
  { code: 'lt', label: 'Lithuanian' },
  { code: 'sq', label: 'Albanian' },
  { code: 'mk', label: 'Macedonian' },
  { code: 'bs', label: 'Bosnian' },
  { code: 'sl', label: 'Slovenian' },
  { code: 'hy', label: 'Armenian' },
  { code: 'ka', label: 'Georgian' },
  { code: 'az', label: 'Azerbaijani' },
  { code: 'kk', label: 'Kazakh' },
  { code: 'mn', label: 'Mongolian' },
  { code: 'ne', label: 'Nepali' },
  { code: 'si', label: 'Sinhala' },
  { code: 'km', label: 'Khmer' },
  { code: 'lo', label: 'Lao' },
  { code: 'my', label: 'Burmese' },
  { code: 'ps', label: 'Pashto' },
  { code: 'ku', label: 'Kurdish' },
  { code: 'sd', label: 'Sindhi' },
  { code: 'ht', label: 'Haitian Creole' },
  { code: 'jw', label: 'Javanese' },
  { code: 'su', label: 'Sundanese' },
  { code: 'ceb', label: 'Cebuano' },
  { code: 'mg', label: 'Malagasy' },
  { code: 'ny', label: 'Chichewa' },
  { code: 'sn', label: 'Shona' },
  { code: 'so', label: 'Somali' },
  { code: 'tg', label: 'Tajik' },
  { code: 'tk', label: 'Turkmen' },
  { code: 'uz', label: 'Uzbek' },
  { code: 'be', label: 'Belarusian' },
  { code: 'mi', label: 'Maori' },
  { code: 'sm', label: 'Samoan' },
  { code: 'haw', label: 'Hawaiian' },
];

const CODE_TO_LABEL = Object.fromEntries(LANGUAGES.map((l) => [l.code, l.label]));

export default function Sidebar() {
  const {
    currentView,
    setCurrentView,
    playlists,
    createPlaylist,
    toggleLike,
    addSongToPlaylist,
    setIsModalOpen,
  } = useMusicPlayer();

  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);

  const handleClickOutside = (e: MouseEvent) => {
    if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
  };

  React.useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsModalOpen(showCreatePlaylist);
  }, [showCreatePlaylist]);

  const handleDragOver = useCallback((e: React.DragEvent, target: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDragOverTarget(target);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOverTarget(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, target: string) => {
    e.preventDefault();
    setDragOverTarget(null);
    try {
      const data = e.dataTransfer.getData('application/json') || e.dataTransfer.getData('text/plain');
      if (!data) return;
      const song: Song = JSON.parse(data);
      if (target === 'liked') {
        toggleLike(song.id);
      } else {
        addSongToPlaylist(target, song.id);
      }
    } catch {
      // ignore invalid drops
    }
  }, [toggleLike, addSongToPlaylist]);

  return (
    <>
    <aside className="hidden md:flex w-72 flex-col h-full bg-[#121212] text-white font-sans select-none shrink-0">

      <div className="px-6 pt-6 pb-4 overflow-hidden">
        <div className="flex items-baseline gap-2">
          <span
            className="text-white/90 font-bold text-lg tracking-[0.15em] uppercase"
            style={{ fontFamily: "'Inter', 'SF Pro Display', -apple-system, sans-serif", animation: 'textGlow 2.5s ease-in-out infinite' }}
          >
            Feel
          </span>
          <span
            className="text-[10px] text-white/30 tracking-[0.25em] uppercase"
            style={{ fontFamily: "'Inter', 'SF Pro Display', -apple-system, sans-serif", animation: 'textGlow 2.5s ease-in-out infinite 0.3s' }}
          >
            Music
          </span>
        </div>
        <style>{`
          @keyframes textGlow {
            0%, 100% { opacity: 0.7; text-shadow: 0 0 4px rgba(255,255,255,0.05); }
            50% { opacity: 1; text-shadow: 0 0 12px rgba(255,255,255,0.15), 0 0 30px rgba(255,255,255,0.05); }
          }
        `}</style>
      </div>

      {/* Nav */}
      <nav className="px-3 space-y-1 mb-4">
        <button
          onClick={() => setCurrentView({ type: 'home' })}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-md text-sm font-bold btn-press ${
            currentView.type === 'home'
              ? 'bg-white text-black'
              : 'text-[#b3b3b3] nav-hover'
          }`}
        >
          <Home size={22} />
          {t('nav.home')}
        </button>

        <button
          onClick={() => setCurrentView({ type: 'podcasts' })}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-md text-sm font-bold btn-press ${
            currentView.type === 'podcasts'
              ? 'bg-white text-black'
              : 'text-[#b3b3b3] nav-hover'
          }`}
        >
          <Podcast size={22} />
          {t('nav.podcasts')}
        </button>
      </nav>

      {/* Scrollable middle area */}
      <div className="flex flex-col gap-4 px-5 pb-5 flex-1 overflow-y-auto custom-scrollbar">

        {/* Header: Your Library */}
        <div className="flex items-center justify-between">
          <h3 className="text-white text-base font-bold">{t('library.title')}</h3>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowCreatePlaylist(true)}
              className="w-8 h-8 rounded-full hover:bg-[#212121] text-[#b3b3b3] hover:text-white flex items-center justify-center transition-all cursor-pointer"
              title="Create playlist"
            >
              <Plus size={18} />
            </button>
          <div className="relative" ref={ref}>
            <button
              onClick={() => setOpen(!open)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b3b3b3] hover:text-white border border-[#535353] hover:border-white rounded-full px-3 py-1 transition-colors cursor-pointer"
            >
              <Globe size={14} />
              {CODE_TO_LABEL[lang] || lang}
            </button>
            {open && (
              <div className="absolute right-0 top-full mt-2 w-44 max-h-60 overflow-y-auto bg-[#212121] border border-[#535353] rounded-lg shadow-2xl z-50 py-1 custom-scrollbar">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => { setLang(l.code); setOpen(false); }}
                    className={`w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                      lang === l.code
                        ? 'text-white bg-white/20 font-bold'
                        : 'text-[#b3b3b3] hover:text-white hover:bg-[#2a2a2a]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          </div>
          </div>

        {/* Library list: Liked Songs + Custom Playlists */}
        <div className="space-y-1">
          {/* Liked Songs */}
          <button
            onClick={() => setCurrentView({ type: 'liked' })}
            onDragOver={(e) => handleDragOver(e, 'liked')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'liked')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200 text-left cursor-pointer btn-press ${
              dragOverTarget === 'liked'
                ? 'bg-white/20 text-white ring-1 ring-white/40'
                : currentView.type === 'liked'
                  ? 'bg-white/10 text-white'
                  : 'text-[#b3b3b3] hover:text-white hover:bg-white/5'
            }`}
          >
            <div className="w-10 h-10 rounded bg-gradient-to-br from-white to-[#b3b3b3] flex items-center justify-center shrink-0">
              <Heart size={16} className="fill-black text-black" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{t('liked.title')}</p>
            </div>
          </button>

          {playlists.filter((p) => p.isCustom).map((pl) => (
            <button
              key={pl.id}
              onClick={() => setCurrentView({ type: 'playlist', targetId: pl.id })}
              onDragOver={(e) => handleDragOver(e, pl.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, pl.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200 text-left cursor-pointer btn-press ${
                dragOverTarget === pl.id
                  ? 'bg-white/20 text-white ring-1 ring-white/40'
                  : currentView.type === 'playlist' && currentView.targetId === pl.id
                    ? 'bg-white/10 text-white'
                    : 'text-[#b3b3b3] hover:text-white hover:bg-white/5'
              }`}
            >
              <PlaylistCover coverUrl={pl.coverUrl} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{pl.name}</p>
                <p className="text-[10px] text-[#535353] truncate">{pl.songs.length} {t('playlist.tracks')}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Card 1: Create playlist */}
        <div className="bg-[#212121] rounded-xl p-4 space-y-4">
          <div className="space-y-1.5">
            <h4 className="text-white text-sm font-bold leading-tight">{t('card.playlist.title')}</h4>
            <p className="text-[#b3b3b3] text-xs font-normal leading-relaxed">{t('card.playlist.desc')}</p>
          </div>
          <button
            onClick={() => setShowCreatePlaylist(true)}
            className="bg-white hover:bg-[#e6e6e6] text-black text-xs font-bold px-4 py-2 rounded-full border border-white transition-all"
          >
            {t('card.playlist.btn')}
          </button>
        </div>

        {/* Card 2: Podcasts */}
        <div className="bg-[#212121] rounded-xl p-4 space-y-4">
          <div className="space-y-1.5">
            <h4 className="text-white text-sm font-bold leading-tight">{t('card.podcast.title')}</h4>
            <p className="text-[#b3b3b3] text-xs font-normal leading-relaxed">{t('card.podcast.desc')}</p>
          </div>
          <button
            onClick={() => setCurrentView({ type: 'search' })}
            className="bg-white hover:bg-[#e6e6e6] text-black text-xs font-bold px-4 py-2 rounded-full border border-white transition-all"
          >
            {t('card.podcast.btn')}
          </button>
        </div>

        {/* Developer footer */}
        <div className="flex flex-col items-center justify-center gap-2 pt-6 pb-2 mt-4 border-t border-white/[0.04]">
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

      {/* Create Playlist Modal */}
      {showCreatePlaylist && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[9000] animate-fade-in" onClick={() => setShowCreatePlaylist(false)}>
          <div className="bg-[#121212] border border-[#535353] rounded-lg max-w-md w-full p-8 shadow-2xl z-[9999]" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-white mb-6">{t('card.playlist.btn')}</h2>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (newPlaylistName.trim()) {
                const newId = createPlaylist(newPlaylistName.trim(), newPlaylistDesc.trim());
                setNewPlaylistName('');
                setNewPlaylistDesc('');
                setShowCreatePlaylist(false);
                setCurrentView({ type: 'playlist', targetId: newId });
              }
            }} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-white mb-2 block">Name</label>
                <input
                  type="text"
                  placeholder="My playlist"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  className="w-full bg-[#212121] text-white text-sm px-4 py-3 rounded-md border border-[#535353] focus:outline-none focus:border-white transition-colors placeholder-[#b3b3b3]"
                  autoFocus
                  required
                />
              </div>
              <div>
                <label className="text-xs font-bold text-white mb-2 block">Description</label>
                <input
                  type="text"
                  placeholder="Optional description"
                  value={newPlaylistDesc}
                  onChange={(e) => setNewPlaylistDesc(e.target.value)}
                  className="w-full bg-[#212121] text-white text-sm px-4 py-3 rounded-md border border-[#535353] focus:outline-none focus:border-white transition-colors placeholder-[#b3b3b3]"
                />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreatePlaylist(false)}
                  className="text-xs font-bold text-[#b3b3b3] hover:text-white px-6 py-2 rounded-full transition-colors cursor-pointer"
                >
                  {t('playlist.cancel')}
                </button>
                <button
                  type="submit"
                  className="text-xs font-bold text-black bg-white hover:bg-[#e6e6e6] px-6 py-2 rounded-full transition-all cursor-pointer"
                >
                  {t('playlist.create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[9997] bg-[#121212]/95 backdrop-blur-xl border-t border-white/10 safe-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          <button
            onClick={() => setCurrentView({ type: 'home' })}
            className={`flex flex-col items-center justify-center gap-0.5 w-14 py-1 transition-all duration-200 btn-press ${
              currentView.type === 'home' ? 'text-white' : 'text-[#727272]'
            }`}
          >
            <Home size={20} className={currentView.type === 'home' ? 'fill-white' : ''} />
            <span className="text-[9px] font-bold tracking-tight uppercase">{t('nav.home')}</span>
          </button>
          <button
            onClick={() => setCurrentView({ type: 'search' })}
            className={`flex flex-col items-center justify-center gap-0.5 w-14 py-1 transition-all duration-200 btn-press ${
              currentView.type === 'search' ? 'text-white' : 'text-[#727272]'
            }`}
          >
            <Search size={20} />
            <span className="text-[9px] font-bold tracking-tight uppercase">{t('nav.home')}</span>
          </button>
          <button
            onClick={() => setCurrentView({ type: 'podcasts' })}
            className={`flex flex-col items-center justify-center gap-0.5 w-14 py-1 transition-all duration-200 btn-press ${
              currentView.type === 'podcasts' ? 'text-white' : 'text-[#727272]'
            }`}
          >
            <Podcast size={20} />
            <span className="text-[9px] font-bold tracking-tight uppercase">{t('nav.podcasts')}</span>
          </button>
          <button
            onClick={() => setCurrentView({ type: 'liked' })}
            className={`flex flex-col items-center justify-center gap-0.5 w-14 py-1 transition-all duration-200 btn-press ${
              currentView.type === 'liked' ? 'text-white' : 'text-[#727272]'
            }`}
          >
            <Heart size={20} className={currentView.type === 'liked' ? 'fill-white' : ''} />
            <span className="text-[9px] font-bold tracking-tight uppercase">{t('library.title')}</span>
          </button>
          <button
            onClick={() => setShowCreatePlaylist(true)}
            className="flex flex-col items-center justify-center gap-0.5 w-14 py-1 transition-all duration-200 btn-press text-[#727272] hover:text-white"
          >
            <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center">
              <Plus size={16} />
            </div>
            <span className="text-[9px] font-bold tracking-tight uppercase">New</span>
          </button>
        </div>
      </nav>
    </>
  );
}

function PlaylistCover({ coverUrl }: { coverUrl: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  return (
    <div className="w-10 h-10 rounded bg-[#212121] flex items-center justify-center shrink-0 border border-[#535353] overflow-hidden relative">
      {!imgFailed && (
        <img
          src={coverUrl}
          alt=""
          className={`w-full h-full object-cover absolute inset-0 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          referrerPolicy="no-referrer"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgFailed(true)}
        />
      )}
      <ListMusic size={16} className={`text-[#b3b3b3] transition-opacity duration-150 ${imgLoaded ? 'opacity-0' : 'opacity-100'}`} />
    </div>
  );
}
