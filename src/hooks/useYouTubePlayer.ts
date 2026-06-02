import { useRef, useEffect, useState, useCallback } from 'react';

export type YouTubePlayerStatus = 'unloaded' | 'loading' | 'ready' | 'error';

export interface UseYouTubePlayerOptions {
  onReady?: () => void;
  onStateChange?: (state: number) => void;
  onError?: (error: unknown) => void;
  onProgress?: (currentTime: number, duration: number) => void;
  pollInterval?: number;
}

export interface YouTubePlayerControls {
  status: YouTubePlayerStatus;
  isReady: boolean;
  playerRef: { current: YT.Player | null };

  playTrack: (videoId: string, startSeconds?: number) => void;
  cueTrack: (videoId: string, startSeconds?: number) => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  togglePause: (currentlyPlaying: boolean) => void;
  seekTo: (seconds: number) => void;

  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;

  getCurrentTime: () => number;
  getDuration: () => number;

  destroy: () => void;
}

const PLAYER_STATE_PLAYING = 1;

export function useYouTubePlayer(
  placeholderId: string = 'yt-player-placeholder',
  options: UseYouTubePlayerOptions = {}
): YouTubePlayerControls {
  const playerRef = useRef<YT.Player | null>(null);
  const [status, setStatus] = useState<YouTubePlayerStatus>('unloaded');
  const [playerState, setPlayerState] = useState<number>(-1);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const initializedRef = useRef(false);
  const destroyedRef = useRef(false);

  // --- Script injection & player initialization ---
  useEffect(() => {
    destroyedRef.current = false;

    const placeholder = document.getElementById(placeholderId);
    if (!placeholder) return;

    const initPlayer = () => {
      if (destroyedRef.current || initializedRef.current) return;

      if (!window.YT?.Player) {
        setTimeout(initPlayer, 300);
        return;
      }

      initializedRef.current = true;
      setStatus('loading');

      try {
        const player = new window.YT.Player(placeholderId, {
          height: '100',
          width: '100',
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            rel: 0,
            modestbranding: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (destroyedRef.current) return;
              setStatus('ready');
              optionsRef.current.onReady?.();
            },
            onStateChange: (event) => {
              if (destroyedRef.current) return;
              setPlayerState(event.data);
              optionsRef.current.onStateChange?.(event.data);
            },
            onError: (event) => {
              if (destroyedRef.current) return;
              optionsRef.current.onError?.(event.data);
            },
          },
        });

        playerRef.current = player;
      } catch (e) {
        if (destroyedRef.current) return;
        initializedRef.current = false;
        setStatus('error');
        optionsRef.current.onError?.(e);
      }
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      setStatus('loading');

      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }

      const existingCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        existingCallback?.();
        initPlayer();
      };

      if (window.YT?.Player) {
        initPlayer();
      }
    }

    return () => {
      destroyedRef.current = true;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Quiet cleanup
        }
        playerRef.current = null;
      }
      initializedRef.current = false;
    };
  }, [placeholderId]);

  // --- Progress polling (only when player is in PLAYING state) ---
  useEffect(() => {
    if (status !== 'ready' || playerState !== PLAYER_STATE_PLAYING) return;

    const poll = () => {
      try {
        if (playerRef.current && !destroyedRef.current) {
          const currentTime = playerRef.current.getCurrentTime();
          const duration = playerRef.current.getDuration();
          // Avoid reporting 0 duration during transient states
          if (duration > 0) {
            optionsRef.current.onProgress?.(currentTime, duration);
          }
        }
      } catch {
        // Quiet during state transitions
      }
    };

    poll();
    const intervalId = window.setInterval(poll, options.pollInterval ?? 500);

    return () => {
      clearInterval(intervalId);
    };
  }, [status, playerState, options.pollInterval]);

  // --- Control bridges (stable refs via useCallback) ---

  const runSafely = useCallback(<T,>(fn: () => T, fallback: T): T => {
    try {
      if (playerRef.current) return fn();
    } catch {
      // Player command may fail during transitions
    }
    return fallback;
  }, []);

  const playTrack = useCallback((videoId: string, startSeconds?: number) => {
    runSafely(() => {
      playerRef.current!.loadVideoById(videoId, startSeconds ?? 0);
    }, undefined);
  }, [runSafely]);

  const cueTrack = useCallback((videoId: string, startSeconds?: number) => {
    runSafely(() => {
      playerRef.current!.cueVideoById(videoId, startSeconds ?? 0);
    }, undefined);
  }, [runSafely]);

  const play = useCallback(() => {
    runSafely(() => {
      playerRef.current!.playVideo();
    }, undefined);
  }, [runSafely]);

  const pause = useCallback(() => {
    runSafely(() => {
      playerRef.current!.pauseVideo();
    }, undefined);
  }, [runSafely]);

  const stop = useCallback(() => {
    runSafely(() => {
      playerRef.current!.stopVideo();
    }, undefined);
  }, [runSafely]);

  const togglePause = useCallback((currentlyPlaying: boolean) => {
    if (currentlyPlaying) {
      pause();
    } else {
      play();
    }
  }, [play, pause]);

  const seekTo = useCallback((seconds: number) => {
    runSafely(() => {
      playerRef.current!.seekTo(seconds, true);
    }, undefined);
  }, [runSafely]);

  const setVolume = useCallback((volume: number) => {
    runSafely(() => {
      playerRef.current!.setVolume(Math.round(volume * 100));
    }, undefined);
  }, [runSafely]);

  const mute = useCallback(() => {
    runSafely(() => {
      playerRef.current!.mute();
    }, undefined);
  }, [runSafely]);

  const unMute = useCallback(() => {
    runSafely(() => {
      playerRef.current!.unMute();
    }, undefined);
  }, [runSafely]);

  const getCurrentTime = useCallback(() => {
    return runSafely(() => playerRef.current!.getCurrentTime(), 0);
  }, [runSafely]);

  const getDuration = useCallback(() => {
    return runSafely(() => playerRef.current!.getDuration(), 0);
  }, [runSafely]);

  const destroy = useCallback(() => {
    destroyedRef.current = true;
    if (playerRef.current) {
      try {
        playerRef.current.destroy();
      } catch {
        // Quiet
      }
      playerRef.current = null;
    }
    initializedRef.current = false;
    setStatus('unloaded');
    setPlayerState(-1);
  }, []);

  return {
    status,
    isReady: status === 'ready',
    playerRef,
    playTrack,
    cueTrack,
    play,
    pause,
    stop,
    togglePause,
    seekTo,
    setVolume,
    mute,
    unMute,
    getCurrentTime,
    getDuration,
    destroy,
  };
}
