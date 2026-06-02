/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LyricLine {
  time: number; // in seconds
  text: string;
}

export interface Track {
  id: string;
  title: string;
  artists: string[];
  album: string;
  duration: number; // in seconds
  coverUrl: string;
  audioUrl?: string; // fallback or real mp3 url
  synthGenre: 'synthwave' | 'ambient' | 'lofi' | 'retro' | 'techno';
  lyrics?: LyricLine[];
  color: string; // Vibrant hex color for ambient background matching cover
  playCount: number;
  biography: string; // Artist biography
  fansCount: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  creator: string;
  type: 'playlist' | 'album' | 'artist' | 'liked' | 'podcast';
  tracks: Track[];
  accentColor: string; // Tailwind hex color for header backgrounds
  likesCount?: string;
  releaseYear?: string;
  followers?: string;
}

export type ViewType = 'home' | 'search' | 'library' | 'playlist' | 'lyrics' | 'queue';

export interface PlaybackState {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  isRepeat: 'off' | 'all' | 'one';
  queue: Track[]; // Songs up next
  originalQueue: Track[]; // Backup for shuffle toggle
  history: Track[]; // Previous tracks
  activePlaylistId: string | null;
}
