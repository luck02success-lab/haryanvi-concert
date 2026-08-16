import React, { useEffect, useRef, useCallback } from 'react';
import { Track } from '../types';

interface AudioStreamEngineProps {
  currentTrack: Track;
  isPlaying: boolean;
  onPlayStateChange: (playing: boolean) => void;
  onTimeUpdate: (currentTime: number, duration: number) => void;
  onTrackEnded: () => void;
  volume: number;
  isMuted: boolean;
  seekTime: number | null;
  onSeekHandled: () => void;
}

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export const AudioStreamEngine: React.FC<AudioStreamEngineProps> = ({
  currentTrack,
  isPlaying,
  onPlayStateChange,
  onTimeUpdate,
  onTrackEnded,
  volume,
  isMuted,
  seekTime,
  onSeekHandled,
}) => {
  const playerRef = useRef<any>(null);
  const isApiLoadedRef = useRef<boolean>(false);
  const isPlayerReadyRef = useRef<boolean>(false);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);
  const currentVideoIdRef = useRef<string | undefined>(currentTrack.youtubeId);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const isMutedRef = useRef<boolean>(isMuted);
  const volumeRef = useRef<number>(volume);

  isPlayingRef.current = isPlaying;
  isMutedRef.current = isMuted;
  volumeRef.current = volume;

  // Instantiate the invisible player
  const initPlayer = useCallback(() => {
    const targetElement = document.getElementById('hidden-youtube-audio-stream-node');
    if (!targetElement || !window.YT || !window.YT.Player) return;

    if (playerRef.current) {
      try {
        if (typeof playerRef.current.destroy === 'function') {
          playerRef.current.destroy();
        }
      } catch {}
    }

    try {
      playerRef.current = new window.YT.Player('hidden-youtube-audio-stream-node', {
        height: '1',
        width: '1',
        videoId: currentTrack.youtubeId || 'CZt-rVn2BJs',
        playerVars: {
          autoplay: isPlayingRef.current ? 1 : 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          enablejsapi: 1,
        },
        events: {
          onReady: (event: any) => {
            isPlayerReadyRef.current = true;
            try {
              event.target.setVolume(isMutedRef.current ? 0 : volumeRef.current);
              if (isMutedRef.current) {
                event.target.mute();
              } else {
                event.target.unMute();
              }
              if (isPlayingRef.current) {
                event.target.playVideo();
              }
            } catch {}
          },
          onStateChange: (event: any) => {
            // YT.PlayerState: -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (video cued)
            if (event.data === 1) {
              onPlayStateChange(true);
            } else if (event.data === 2) {
              onPlayStateChange(false);
            } else if (event.data === 0) {
              onPlayStateChange(false);
              onTrackEnded();
            }
          },
          onError: (event: any) => {
            // Do not log the circular event object containing DOM nodes/FiberNode
            const errorCode = typeof event?.data === 'number' ? event.data : 0;
            if (errorCode === 101 || errorCode === 150) {
              // Video is restricted from embedding by copyright owner - smoothly delegate to sound engine
              onPlayStateChange(isPlayingRef.current);
            }
          },
        },
      });
    } catch {
      // Clean fallback without circular DOM object logging
    }
  }, [currentTrack.youtubeId, onPlayStateChange, onTrackEnded]);

  // Initialize YouTube Iframe API Script
  useEffect(() => {
    if (window.YT && window.YT.Player) {
      isApiLoadedRef.current = true;
      initPlayer();
      return;
    }

    const existingScript = document.getElementById('youtube-iframe-api-script');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api-script';
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previousCallback) previousCallback();
      isApiLoadedRef.current = true;
      initPlayer();
    };

    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, [initPlayer]);

  // Load new track when currentTrack changes
  useEffect(() => {
    if (currentVideoIdRef.current === currentTrack.youtubeId && isPlayerReadyRef.current) {
      return;
    }
    currentVideoIdRef.current = currentTrack.youtubeId;

    if (playerRef.current && isPlayerReadyRef.current && currentTrack.youtubeId) {
      try {
        if (typeof playerRef.current.loadVideoById === 'function') {
          playerRef.current.loadVideoById({
            videoId: currentTrack.youtubeId,
            startSeconds: 0,
          });
          if (isPlaying) {
            playerRef.current.playVideo();
          } else {
            playerRef.current.pauseVideo();
          }
        }
      } catch {
        // Safe catch
      }
    }
  }, [currentTrack.id, currentTrack.youtubeId, isPlaying]);

  // Handle Play/Pause
  useEffect(() => {
    if (!playerRef.current || !isPlayerReadyRef.current) return;
    try {
      if (isPlaying) {
        if (typeof playerRef.current.playVideo === 'function') {
          playerRef.current.playVideo();
        }
      } else {
        if (typeof playerRef.current.pauseVideo === 'function') {
          playerRef.current.pauseVideo();
        }
      }
    } catch {
      // Safe catch
    }
  }, [isPlaying]);

  // Handle Volume and Mute
  useEffect(() => {
    if (!playerRef.current || !isPlayerReadyRef.current) return;
    try {
      if (typeof playerRef.current.setVolume === 'function') {
        playerRef.current.setVolume(isMuted ? 0 : volume);
      }
      if (isMuted && typeof playerRef.current.mute === 'function') {
        playerRef.current.mute();
      } else if (!isMuted && typeof playerRef.current.unMute === 'function') {
        playerRef.current.unMute();
      }
    } catch {}
  }, [volume, isMuted]);

  // Handle Seeking
  useEffect(() => {
    if (seekTime !== null && playerRef.current && isPlayerReadyRef.current) {
      try {
        if (typeof playerRef.current.seekTo === 'function') {
          playerRef.current.seekTo(seekTime, true);
        }
      } catch {}
      onSeekHandled();
    }
  }, [seekTime, onSeekHandled]);

  // Time & Duration polling interval
  useEffect(() => {
    if (pollTimerRef.current) clearInterval(pollTimerRef.current);

    pollTimerRef.current = setInterval(() => {
      if (playerRef.current && isPlayerReadyRef.current) {
        try {
          const current = playerRef.current.getCurrentTime ? playerRef.current.getCurrentTime() : 0;
          const dur = playerRef.current.getDuration ? playerRef.current.getDuration() : 0;
          if (dur > 0 && typeof current === 'number') {
            onTimeUpdate(Math.floor(current), Math.floor(dur));
          }
        } catch {}
      }
    }, 400);

    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, [onTimeUpdate]);

  return (
    <div
      id="hidden-audio-stream-container"
      className="fixed -left-[9999px] -top-[9999px] w-1 h-1 pointer-events-none opacity-0 overflow-hidden z-[-999]"
      aria-hidden="true"
      tabIndex={-1}
    >
      <div id="hidden-youtube-audio-stream-node" />
    </div>
  );
};
