import React from 'react';
import { X, Heart, Users, Sparkles } from 'lucide-react';
import { Song } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface RightSidebarProps {
  currentTrack: Song | null;
  isOpen: boolean;
  onClose: () => void;
  isLiked: boolean;
  onLikeToggle: () => void;
  nextTrack: Song | null;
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

  const { t } = useLanguage();
  const artists = currentTrack?.artists?.length ? currentTrack.artists.join(', ') : currentTrack?.artist || '';

  return (
    <aside className="hidden lg:flex flex-col w-[280px] xl:w-[320px] bg-[#121212] p-2 shrink-0 h-full overflow-hidden text-gray-300 font-sans border-l border-[#212121] select-none">
      <div className="bg-[#181818] rounded-xl flex-1 flex flex-col overflow-y-auto custom-scrollbar p-4 gap-4 h-full">
        <div className="flex items-center justify-between border-b border-[#2a2a2a] pb-2">
          <span className="font-bold text-[15px] text-white">{t('player.now_streaming')}</span>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-[#2a2a2a] text-gray-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {currentTrack ? (
          <>
            <div className="flex flex-col gap-2">
              <div className="w-full aspect-[4/3] bg-[#2a2a2a] rounded-lg overflow-hidden shadow-lg border border-[#2a2a2a] group relative">
                <img
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover grayscale brightness-90 transition-all duration-300 group-hover:brightness-100 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex items-start justify-between mt-1">
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-lg text-white hover:underline cursor-pointer truncate">
                    {currentTrack.title}
                  </h3>
                  <p className="text-sm text-gray-400 hover:underline cursor-pointer hover:text-white truncate">
                    {artists}
                  </p>
                </div>
                <button
                  onClick={onLikeToggle}
                  className={`p-1.5 hover:bg-[#2a2a2a] rounded-full transition cursor-pointer ${isLiked ? 'text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  <Heart className={`w-5 h-5 ${isLiked ? 'fill-white text-white' : ''}`} />
                </button>
              </div>
            </div>

            {currentTrack.biography && (
              <div className="bg-[#2a2a2a]/50 rounded-xl overflow-hidden mt-2 border border-[#2a2a2a]/40 hover:bg-[#2a2a2a]/75 transition relative group/bio">
                <div className="h-[120px] relative bg-[#1a1a1a] overflow-hidden">
                  <img
                    src={currentTrack.coverUrl}
                    alt={currentTrack.artist}
                    className="w-full h-full object-cover opacity-40 group-hover/bio:scale-110 blur-sm transition duration-700 grayscale brightness-90"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#181818] to-transparent"></div>
                  <div className="absolute bottom-3 left-4">
                    <span className="text-[10px] uppercase font-extrabold tracking-widest bg-white text-black px-1.5 py-0.5 rounded flex items-center gap-1 w-max">
                      <Sparkles className="w-3 h-3" /> {t('rightsidebar.verified_artist')}
                    </span>
                    <h4 className="font-extrabold text-lg text-white mt-1 drop-shadow-md">
                      {currentTrack.artist}
                    </h4>
                  </div>
                </div>
                <div className="p-4 flex flex-col gap-3">
                  <p className="text-xs text-neutral-300 leading-relaxed font-normal">
                    {currentTrack.biography}
                  </p>
                  {currentTrack.fansCount && (
                    <div className="flex items-center gap-2 mt-1 border-t border-[#2a2a2a]/60 pt-3">
                      <Users className="w-4 h-4 text-white/60 shrink-0" />
                      <div className="text-xs">
                        <p className="font-semibold text-white">{currentTrack.fansCount}</p>
                        <p className="text-gray-500 text-[10px]">{t('rightsidebar.active_fans')}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {nextTrack && (
              <div className="bg-[#2a2a2a]/30 p-3 rounded-lg border border-[#2a2a2a]/40 mt-1">
                <p className="text-[10px] uppercase font-extrabold tracking-wider text-gray-500 mb-2">
                  {t('player.next_in_line')}
                </p>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded bg-[#2a2a2a] overflow-hidden shrink-0">
                    <img
                      src={nextTrack.coverUrl}
                      alt={nextTrack.title}
                      className="w-full h-full object-cover grayscale brightness-90"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-xs text-white truncate">{nextTrack.title}</p>
                    <p className="text-[10px] text-gray-400 truncate">{nextTrack.artist}</p>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-500 mt-[50%]">
            <Users className="w-12 h-12 stroke-1 mb-3 text-neutral-600 animate-pulse" />
            <p className="text-sm font-semibold">{t('rightsidebar.empty_title')}</p>
                    <p className="text-xs mt-1 text-center">{t('rightsidebar.empty_desc')}</p>
          </div>
        )}
      </div>
    </aside>
  );
}