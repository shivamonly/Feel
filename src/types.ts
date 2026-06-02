export interface LyricLine {
  time: number;
  text: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  artists?: string[];
  album: string;
  duration: number;
  url: string;
  coverUrl: string;
  genre: string;
  plays: number;
  isYouTube?: boolean;
  videoId?: string;
  synthGenre?: 'synthwave' | 'ambient' | 'lofi' | 'retro' | 'techno';
  color?: string;
  biography?: string;
  fansCount?: string;
  lyrics?: LyricLine[];
}

export interface SeedPlaylist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  creator: string;
  type: 'playlist' | 'album';
  tracks: Song[];
  accentColor: string;
  likesCount?: string;
  releaseYear?: string;
  followers?: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  songs: string[];  // list of song IDs
  isCustom: boolean; // created by user
  createdAt: number;
}

export interface ViewState {
  type: 'home' | 'search' | 'playlist' | 'liked' | 'podcasts' | 'privacy' | 'terms' | 'about' | 'contact';
  targetId?: string; // used for playlist ID
}

export interface PodcastResult {
  title: string;
  coverUrl: string;
  author: string;
  audioUrl: string | null;
  videoId?: string;
  duration: number;
}

export interface PlayerControls {
  isPlaying: boolean;
  isShuffle: boolean;
  isRepeat: 'none' | 'all' | 'one';
  volume: number;
  prevVolume: number; // for muting
  progress: number;
  duration: number;
  isMuted: boolean;
}
