/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export interface YouTubeTrackInfo {
  videoId: string;
  title: string;
  artist: string;
  cover: string;
  playlistIndex: number;
  totalTracks: number;
  videoIds: string[];
}

interface YouTubePlayerBridgeProps {
  playlistId: string;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  seekToSeconds?: number | null;
  requestAction?: 'next' | 'previous' | { playIndex: number } | { playVideoId: string } | null;
  onTrackInfoUpdate: (info: YouTubeTrackInfo) => void;
  onTimeUpdate: (currentTime: number, duration: number) => void;
  onStateChange: (state: 'playing' | 'paused' | 'buffering' | 'ready' | 'empty') => void;
  onPlaylistEnd?: () => void;
}

export const YouTubePlayerBridge: React.FC<YouTubePlayerBridgeProps> = ({
  playlistId,
  isPlaying,
  volume,
  isMuted,
  seekToSeconds,
  requestAction,
  onTrackInfoUpdate,
  onTimeUpdate,
  onStateChange,
  onPlaylistEnd,
}) => {
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressIntervalRef = useRef<number | null>(null);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const volumeRef = useRef<number>(volume);
  const isMutedRef = useRef<boolean>(isMuted);
  const isPlayerReadyRef = useRef<boolean>(false);

  // Track cache to eliminate redundant React re-renders
  const lastSyncedTrackRef = useRef<{ videoId: string; playlistIndex: number; title: string } | null>(null);
  const lastReportedTimeRef = useRef<number>(-1);

  // Token management for clean asynchronous mode / playlist switching
  const playlistSwitchTokenRef = useRef<number>(0);
  const currentPlaylistIdRef = useRef<string>(playlistId);
  const hasRandomizedForTokenRef = useRef<{ [token: number]: boolean }>({});
  const isUserNavigatingRef = useRef<boolean>(false);

  isPlayingRef.current = isPlaying;
  volumeRef.current = volume;
  isMutedRef.current = isMuted;

  // Safe track info synchronization — ONLY triggers parent state update when metadata actually belongs to current playlist
  const syncTrackInfo = (expectedToken?: number) => {
    if (!playerRef.current || !isPlayerReadyRef.current) return;
    if (expectedToken !== undefined && expectedToken !== playlistSwitchTokenRef.current) {
      return;
    }

    try {
      const videoData = typeof playerRef.current.getVideoData === 'function' ? playerRef.current.getVideoData() : null;
      const playlist = typeof playerRef.current.getPlaylist === 'function' ? playerRef.current.getPlaylist() : null;
      const playlistIndex = typeof playerRef.current.getPlaylistIndex === 'function' ? playerRef.current.getPlaylistIndex() : 0;

      const rawVideoIds = Array.isArray(playlist) ? playlist : [];
      const videoId = videoData?.video_id || (rawVideoIds.length > 0 ? rawVideoIds[playlistIndex >= 0 ? playlistIndex : 0] : '');

      if (!videoId) return;

      // Stale video from previous playlist transition, discard until current playlist's video loads
      if (rawVideoIds.length > 0 && videoData?.video_id && !rawVideoIds.includes(videoData.video_id)) {
        return;
      }

      const title = videoData?.title && videoData.title.trim() !== '' ? videoData.title : 'Playing Track';
      const artist = videoData?.author && videoData.author.trim() !== '' ? videoData.author : 'YouTube Music';
      const safeIndex = playlistIndex >= 0 ? playlistIndex : 0;

      // Skip redundant re-renders if track metadata hasn't changed
      if (
        lastSyncedTrackRef.current &&
        lastSyncedTrackRef.current.videoId === videoId &&
        lastSyncedTrackRef.current.playlistIndex === safeIndex &&
        lastSyncedTrackRef.current.title === title
      ) {
        return;
      }

      lastSyncedTrackRef.current = { videoId, playlistIndex: safeIndex, title };
      const cover = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
      const videoIds = rawVideoIds.length > 0 ? rawVideoIds : [videoId];

      onTrackInfoUpdate({
        videoId,
        title,
        artist,
        cover,
        playlistIndex: safeIndex,
        totalTracks: videoIds.length,
        videoIds,
      });
    } catch {}
  };

  // Helper to trigger random song within the CURRENT playlist bounds once playlist loads
  const randomizeTrackIfPending = (token: number) => {
    if (hasRandomizedForTokenRef.current[token]) return;
    if (!playerRef.current || !isPlayerReadyRef.current) return;

    try {
      const playlist = typeof playerRef.current.getPlaylist === 'function' ? playerRef.current.getPlaylist() : null;
      if (Array.isArray(playlist) && playlist.length > 1) {
        hasRandomizedForTokenRef.current[token] = true;
        const randomIdx = Math.floor(Math.random() * playlist.length);
        if (randomIdx > 0) {
          playerRef.current.playVideoAt?.(randomIdx);
        }
      }
    } catch {}
  };

  const startProgressTracker = () => {
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    progressIntervalRef.current = window.setInterval(() => {
      if (playerRef.current && isPlayerReadyRef.current) {
        try {
          const cur = playerRef.current.getCurrentTime?.() || 0;
          const dur = playerRef.current.getDuration?.() || 0;
          
          if (Math.abs(cur - lastReportedTimeRef.current) >= 0.25 || cur === 0) {
            lastReportedTimeRef.current = cur;
            onTimeUpdate(cur, dur);
          }
          syncTrackInfo(playlistSwitchTokenRef.current);
        } catch {}
      }
    }, 350);
  };

  const stopProgressTracker = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  };

  // Mount YouTube IFrame Player API
  useEffect(() => {
    let isCancelled = false;

    const createPlayer = () => {
      if (isCancelled || playerRef.current || !containerRef.current) return;

      let targetEl = document.getElementById('yt-player-target');
      if (!targetEl) {
        targetEl = document.createElement('div');
        targetEl.id = 'yt-player-target';
        containerRef.current.appendChild(targetEl);
      }

      try {
        const initialList = currentPlaylistIdRef.current;
        const playerConfig: any = {
          height: '100',
          width: '100',
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            iv_load_policy: 3,
            enablejsapi: 1,
          },
          events: {
            onReady: (event: any) => {
              if (isCancelled) return;
              isPlayerReadyRef.current = true;
              onStateChange('ready');

              try {
                if (event?.target?.setVolume) {
                  event.target.setVolume(isMutedRef.current ? 0 : Math.round(volumeRef.current * 100));
                }

                if (initialList) {
                  const currentToken = playlistSwitchTokenRef.current;
                  event.target.loadPlaylist({
                    list: initialList,
                    listType: 'playlist',
                    index: 0,
                    startSeconds: 0,
                  });

                  setTimeout(() => {
                    if (currentToken === playlistSwitchTokenRef.current && isCancelled === false) {
                      randomizeTrackIfPending(currentToken);
                      syncTrackInfo(currentToken);
                    }
                  }, 400);
                }
              } catch {}
            },
            onStateChange: (event: any) => {
              if (isCancelled) return;
              const code = event?.data;
              const currentToken = playlistSwitchTokenRef.current;

              if (window.YT && window.YT.PlayerState) {
                if (code === window.YT.PlayerState.PLAYING) {
                  isUserNavigatingRef.current = false;
                  onStateChange('playing');
                  startProgressTracker();
                  randomizeTrackIfPending(currentToken);
                  syncTrackInfo(currentToken);
                } else if (code === window.YT.PlayerState.PAUSED) {
                  if (!isUserNavigatingRef.current) {
                    onStateChange('paused');
                    stopProgressTracker();
                    syncTrackInfo(currentToken);
                  }
                } else if (code === window.YT.PlayerState.BUFFERING) {
                  onStateChange('buffering');
                  randomizeTrackIfPending(currentToken);
                } else if (code === window.YT.PlayerState.CUED || code === window.YT.PlayerState.UNSTARTED) {
                  randomizeTrackIfPending(currentToken);
                  syncTrackInfo(currentToken);
                  if (isPlayingRef.current || isUserNavigatingRef.current) {
                    try {
                      playerRef.current?.playVideo?.();
                    } catch {}
                  }
                } else if (code === window.YT.PlayerState.ENDED) {
                  isUserNavigatingRef.current = true;
                  syncTrackInfo(currentToken);
                  onPlaylistEnd?.();

                  try {
                    playerRef.current?.nextVideo?.();
                  } catch {}
                }
              }
            },
            onError: (err: any) => {
              if (isCancelled) return;
              const code = typeof err?.data === 'number' ? err.data : 'unknown';
              console.warn(`[Nalla FM Player] Notice: ${code}`);

              // If current track is unavailable in region, advance smoothly to next track in playlist
              setTimeout(() => {
                if (!isCancelled && playerRef.current?.nextVideo) {
                  try {
                    isUserNavigatingRef.current = true;
                    playerRef.current.nextVideo();
                  } catch {}
                }
              }, 400);
            },
          },
        };

        playerRef.current = new window.YT.Player('yt-player-target', playerConfig);
      } catch (e: any) {
        console.warn('[Nalla FM Player] Init notice:', e?.message || 'init YT player');
      }
    };

    if (window.YT && window.YT.Player) {
      createPlayer();
    } else {
      if (!document.getElementById('youtube-iframe-api-script')) {
        const tag = document.createElement('script');
        tag.id = 'youtube-iframe-api-script';
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
      }

      window.onYouTubeIframeAPIReady = () => {
        createPlayer();
      };
    }

    return () => {
      isCancelled = true;
      isPlayerReadyRef.current = false;
      stopProgressTracker();
      if (playerRef.current?.destroy) {
        try {
          playerRef.current.destroy();
        } catch {}
        playerRef.current = null;
      }
    };
  }, []);

  // Mode / Playlist switch
  useEffect(() => {
    currentPlaylistIdRef.current = playlistId;

    if (!playerRef.current || !isPlayerReadyRef.current) return;

    const switchToken = ++playlistSwitchTokenRef.current;
    lastSyncedTrackRef.current = null;
    hasRandomizedForTokenRef.current[switchToken] = false;

    // Immediately stop any song from the previous playlist
    try {
      playerRef.current.stopVideo?.();
    } catch {}

    if (!playlistId) {
      stopProgressTracker();
      onStateChange('empty');
      return;
    }

    try {
      isUserNavigatingRef.current = true;

      if (typeof playerRef.current.loadPlaylist === 'function') {
        playerRef.current.loadPlaylist({
          list: playlistId,
          listType: 'playlist',
          index: 0,
          startSeconds: 0,
        });
      }

      // Check for loaded tracks and randomize within new playlist
      [200, 500, 900].forEach((delay) => {
        setTimeout(() => {
          if (switchToken === playlistSwitchTokenRef.current) {
            randomizeTrackIfPending(switchToken);
            syncTrackInfo(switchToken);
          }
        }, delay);
      });
    } catch (e: any) {
      console.warn('[Nalla FM Player] Playlist switch notice:', e?.message || 'load error');
    }
  }, [playlistId]);

  // Sync Play / Pause state from UI
  useEffect(() => {
    if (!playerRef.current || !isPlayerReadyRef.current || !playlistId) return;
    try {
      if (isPlaying) {
        playerRef.current.playVideo?.();
      } else {
        if (!isUserNavigatingRef.current) {
          playerRef.current.pauseVideo?.();
        }
      }
    } catch {}
  }, [isPlaying, playlistId]);

  // Sync Seek Time requests
  useEffect(() => {
    if (seekToSeconds != null && playerRef.current && isPlayerReadyRef.current) {
      try {
        playerRef.current.seekTo?.(seekToSeconds, true);
      } catch {}
    }
  }, [seekToSeconds]);

  // Sync Skip / Next / Previous / Track selection
  useEffect(() => {
    if (!requestAction || !playerRef.current || !isPlayerReadyRef.current) return;

    const currentToken = playlistSwitchTokenRef.current;
    isUserNavigatingRef.current = true;

    try {
      if (requestAction === 'next') {
        playerRef.current.nextVideo?.();
      } else if (requestAction === 'previous') {
        playerRef.current.previousVideo?.();
      } else if (typeof requestAction === 'object' && 'playIndex' in requestAction && typeof requestAction.playIndex === 'number') {
        playerRef.current.playVideoAt?.(requestAction.playIndex);
      } else if (typeof requestAction === 'object' && 'playVideoId' in requestAction && typeof requestAction.playVideoId === 'string') {
        playerRef.current.loadVideoById?.(requestAction.playVideoId);
      }

      setTimeout(() => {
        if (currentToken === playlistSwitchTokenRef.current && playerRef.current) {
          try {
            playerRef.current.playVideo?.();
          } catch {}
          syncTrackInfo(currentToken);
        }
      }, 150);
    } catch {}
  }, [requestAction]);

  // Sync Volume & Mute
  useEffect(() => {
    if (playerRef.current && isPlayerReadyRef.current) {
      try {
        playerRef.current.setVolume?.(isMuted ? 0 : Math.round(volume * 100));
        if (isMuted) {
          playerRef.current.mute?.();
        } else {
          playerRef.current.unMute?.();
        }
      } catch {}
    }
  }, [volume, isMuted]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed bottom-0 right-0 w-[240px] h-[140px] opacity-[0.001] -z-50 overflow-hidden select-none"
      aria-hidden="true"
    />
  );
};
