/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  MODES,
  DEFAULT_MODE,
  ModeId,
  ModeConfig,
  extractPlaylistId,
} from './config/modes';
import { TopBar } from './components/TopBar';
import { HeroScene } from './components/HeroScene';
import { FloatingPlayer } from './components/FloatingPlayer';
import { PlaylistDrawer, LikedTrack } from './components/PlaylistDrawer';
import { PopoutMiniPlayer } from './components/PopoutMiniPlayer';
import { AtmosphereCanvas } from './components/AtmosphereCanvas';
import { AtmosphereOverlay } from './components/AtmosphereOverlay';
import {
  YouTubePlayerBridge,
  YouTubeTrackInfo,
} from './components/YouTubePlayerBridge';
import {
  CustomNoteModal,
  SupportModal,
  ShareModal,
} from './components/Modals';
import { ambientAudio } from './utils/audioEngine';

export default function App() {
  // Loading state
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadProgress, setLoadProgress] = useState<number>(20);

  // ALWAYS initialize on DEFAULT_MODE ("nostalgia90s" - 90s Ki Yaadein) on every fresh load/refresh
  const [currentModeId, setCurrentModeId] = useState<ModeId>(DEFAULT_MODE);

  // Playback state (respects browser autoplay restrictions)
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.85);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [isRepeat, setIsRepeat] = useState<boolean>(false);
  const [seekTime, setSeekTime] = useState<number | null>(null);
  const [playerAction, setPlayerAction] = useState<'next' | 'previous' | { playIndex: number } | { playVideoId: string } | null>(null);

  // Live YouTube Track Info
  const [trackInfo, setTrackInfo] = useState<YouTubeTrackInfo | null>(null);

  // Liked / Favourite Songs Persistent State
  const [likedSongs, setLikedSongs] = useState<LikedTrack[]>(() => {
    try {
      const saved = localStorage.getItem('nallafm_liked_songs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save liked songs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('nallafm_liked_songs', JSON.stringify(likedSongs));
    } catch {}
  }, [likedSongs]);

  // Check if current track is liked
  const isCurrentTrackLiked = useMemo(() => {
    if (!trackInfo?.videoId) return false;
    return likedSongs.some((s) => s.videoId === trackInfo.videoId);
  }, [trackInfo?.videoId, likedSongs]);

  // Atmospheric Sound Toggles
  const [isRainActive, setIsRainActive] = useState<boolean>(false);
  const [isVinylActive, setIsVinylActive] = useState<boolean>(false);

  // Mouse Parallax & Cursor Glow State
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: -100, y: -100 });
  const [hasMouse, setHasMouse] = useState<boolean>(false);

  // UI Drawers, Popout & Modals
  const [isPlaylistOpen, setIsPlaylistOpen] = useState<boolean>(false);
  const [isPopoutOpen, setIsPopoutOpen] = useState<boolean>(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState<boolean>(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [customNote, setCustomNote] = useState<string>(() => {
    return localStorage.getItem('genz_custom_memory_note') || "Kaam kal karenge... bas ek gaana aur.";
  });

  // Sleep Timer State (15, 20, 30, 60, 90 mins)
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [sleepTimerSecondsRemaining, setSleepTimerSecondsRemaining] = useState<number | null>(null);

  const handleSetSleepTimer = useCallback((minutes: number | null) => {
    if (minutes === null) {
      setSleepTimerMinutes(null);
      setSleepTimerSecondsRemaining(null);
      return;
    }
    setSleepTimerMinutes(minutes);
    setSleepTimerSecondsRemaining(minutes * 60);
  }, []);

  // Sleep Timer Countdown Effect
  useEffect(() => {
    if (sleepTimerSecondsRemaining === null) return;

    if (sleepTimerSecondsRemaining <= 0) {
      setIsPlaying(false);
      setSleepTimerMinutes(null);
      setSleepTimerSecondsRemaining(null);
      return;
    }

    const timer = setInterval(() => {
      setSleepTimerSecondsRemaining((prev) => {
        if (prev === null || prev <= 1) {
          setIsPlaying(false);
          setSleepTimerMinutes(null);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sleepTimerSecondsRemaining]);

  const currentMode = MODES[currentModeId] || MODES[DEFAULT_MODE];
  const playlistId = useMemo(() => {
    return extractPlaylistId(currentMode.playlistId);
  }, [currentMode.playlistId]);

  const hasPlaylist = Boolean(playlistId && playlistId.length > 0);

  // Initial loading animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadProgress(100);
      setIsLoading(false);
    }, 60);
    return () => clearTimeout(timer);
  }, []);

  // Mouse movement listener for smooth parallax
  useEffect(() => {
    let animFrame: number;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      setHasMouse(true);
      setCursorPos({ x: e.clientX, y: e.clientY });
      targetX = (e.clientX / window.innerWidth) * 2 - 1;
      targetY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const updateParallax = () => {
      currentX += (targetX - currentX) * 0.04;
      currentY += (targetY - currentY) * 0.04;
      setMousePos({ x: currentX, y: currentY });
      animFrame = requestAnimationFrame(updateParallax);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    animFrame = requestAnimationFrame(updateParallax);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animFrame);
    };
  }, []);

  // Mode Switch Handler without page reload
  const handleSelectMode = useCallback((modeId: ModeId) => {
    if (modeId === currentModeId) return;

    setCurrentTime(0);
    setDuration(0);
    setTrackInfo(null);
    setCurrentModeId(modeId);
    setIsPlaying(true);
  }, [currentModeId]);

  // Playback Control Handlers
  const handleTogglePlay = useCallback(() => {
    if (!hasPlaylist) {
      setIsPlaylistOpen(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  }, [hasPlaylist]);

  const handleNext = useCallback(() => {
    setPlayerAction('next');
    setTimeout(() => setPlayerAction(null), 100);
    setCurrentTime(0);
    setIsPlaying(true);
  }, []);

  const handlePrevious = useCallback(() => {
    if (currentTime > 4) {
      setSeekTime(0);
      setTimeout(() => setSeekTime(null), 100);
      return;
    }
    setPlayerAction('previous');
    setTimeout(() => setPlayerAction(null), 100);
    setCurrentTime(0);
    setIsPlaying(true);
  }, [currentTime]);

  const handleSeek = useCallback((timeInSeconds: number) => {
    setSeekTime(timeInSeconds);
    setCurrentTime(timeInSeconds);
    setTimeout(() => setSeekTime(null), 100);
  }, []);

  const handleSelectTrackIndex = useCallback((index: number) => {
    setPlayerAction({ playIndex: index });
    setTimeout(() => setPlayerAction(null), 100);
    setCurrentTime(0);
    setIsPlaying(true);
  }, []);

  // Like / Favourite Toggle Handler
  const handleToggleLikeCurrentTrack = useCallback(() => {
    if (!trackInfo?.videoId) return;

    setLikedSongs((prev) => {
      const exists = prev.some((s) => s.videoId === trackInfo.videoId);
      if (exists) {
        return prev.filter((s) => s.videoId !== trackInfo.videoId);
      } else {
        const newLikedTrack: LikedTrack = {
          videoId: trackInfo.videoId,
          title: trackInfo.title || 'Unknown Track',
          artist: trackInfo.artist || currentMode.title,
          cover: trackInfo.cover || currentMode.bgImage,
          modeId: currentModeId,
          duration: duration,
          likedAt: Date.now(),
        };
        return [newLikedTrack, ...prev];
      }
    });
  }, [trackInfo, currentMode.title, currentMode.bgImage, currentModeId, duration]);

  const handleRemoveLikedSong = useCallback((videoId: string) => {
    setLikedSongs((prev) => prev.filter((s) => s.videoId !== videoId));
  }, []);

  const handlePlayLikedTrack = useCallback((song: LikedTrack) => {
    // If current playlist has this track, play by index
    if (trackInfo?.videoIds && trackInfo.videoIds.includes(song.videoId)) {
      const idx = trackInfo.videoIds.indexOf(song.videoId);
      setPlayerAction({ playIndex: idx });
    } else {
      // Otherwise load directly by video ID
      setPlayerAction({ playVideoId: song.videoId });
    }
    setTimeout(() => setPlayerAction(null), 100);
    setCurrentTime(0);
    setIsPlaying(true);
  }, [trackInfo?.videoIds]);

  // Volume & Mute Handlers
  const handleVolumeChange = useCallback((newVol: number) => {
    setVolume(newVol);
    setIsMuted(newVol === 0);
    ambientAudio.setMasterVolume(newVol);
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      ambientAudio.setMasterVolume(next ? 0 : volume);
      return next;
    });
  }, [volume]);

  // Ambient sound effect toggles
  const handleToggleRain = useCallback(() => {
    setIsRainActive((prev) => {
      const next = !prev;
      ambientAudio.setRain(next);
      return next;
    });
  }, []);

  const handleToggleVinyl = useCallback(() => {
    setIsVinylActive((prev) => {
      const next = !prev;
      ambientAudio.setVinyl(next);
      return next;
    });
  }, []);

  // Refs for Media Session action handlers
  const currentTimeRef = useRef<number>(currentTime);
  const durationRef = useRef<number>(duration);
  const handleTogglePlayRef = useRef(handleTogglePlay);
  const handleNextRef = useRef(handleNext);
  const handlePreviousRef = useRef(handlePrevious);
  const handleSeekRef = useRef(handleSeek);

  currentTimeRef.current = currentTime;
  durationRef.current = duration;
  handleTogglePlayRef.current = handleTogglePlay;
  handleNextRef.current = handleNext;
  handlePreviousRef.current = handlePrevious;
  handleSeekRef.current = handleSeek;

  // Media Session API integration
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    const displayTitle = trackInfo?.title || `${currentMode.title} Stream`;
    const displayArtist = trackInfo?.artist || `${currentMode.title} • Nalla FM`;
    const displayCover = trackInfo?.cover || currentMode.bgImage;

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: displayTitle,
        artist: displayArtist,
        album: `Nalla FM • ${currentMode.title}`,
        artwork: [
          { src: displayCover, sizes: '96x96', type: 'image/jpeg' },
          { src: displayCover, sizes: '128x128', type: 'image/jpeg' },
          { src: displayCover, sizes: '192x192', type: 'image/jpeg' },
          { src: displayCover, sizes: '256x256', type: 'image/jpeg' },
          { src: displayCover, sizes: '384x384', type: 'image/jpeg' },
          { src: displayCover, sizes: '512x512', type: 'image/jpeg' },
        ],
      });
    } catch {}

    try {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    } catch {}
  }, [trackInfo?.videoId, trackInfo?.title, currentMode.id, isPlaying, currentMode.title, currentMode.bgImage]);

  // Position state updater for lockscreen progress bar
  useEffect(() => {
    if (!('mediaSession' in navigator) || !('setPositionState' in navigator.mediaSession)) return;
    if (duration > 0 && currentTime >= 0) {
      try {
        navigator.mediaSession.setPositionState({
          duration: Math.max(duration, 1),
          playbackRate: 1,
          position: Math.min(Math.max(currentTime, 0), duration),
        });
      } catch {}
    }
  }, [Math.floor(currentTime), Math.floor(duration), duration, currentTime]);

  // Register Media Session Action Handlers
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    try {
      navigator.mediaSession.setActionHandler('play', () => {
        setIsPlaying(true);
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        setIsPlaying(false);
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        handlePreviousRef.current();
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        handleNextRef.current();
      });
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (details.seekTime != null) {
          handleSeekRef.current(details.seekTime);
        }
      });
      navigator.mediaSession.setActionHandler('seekforward', (details) => {
        const cur = currentTimeRef.current;
        const dur = durationRef.current;
        const offset = details.seekOffset || 10;
        handleSeekRef.current(Math.min(cur + offset, dur || cur + offset));
      });
      navigator.mediaSession.setActionHandler('seekbackward', (details) => {
        const cur = currentTimeRef.current;
        const offset = details.seekOffset || 10;
        handleSeekRef.current(Math.max(cur - offset, 0));
      });
    } catch {}

    return () => {
      if ('mediaSession' in navigator) {
        try {
          navigator.mediaSession.setActionHandler('play', null);
          navigator.mediaSession.setActionHandler('pause', null);
          navigator.mediaSession.setActionHandler('previoustrack', null);
          navigator.mediaSession.setActionHandler('nexttrack', null);
          navigator.mediaSession.setActionHandler('seekto', null);
          navigator.mediaSession.setActionHandler('seekforward', null);
          navigator.mediaSession.setActionHandler('seekbackward', null);
        } catch {}
      }
    };
  }, []);

  // Handle visibility & background playback continuity on mobile/desktop
  useEffect(() => {
    const handleVisibilityChange = () => {
      if ('mediaSession' in navigator) {
        try {
          navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
        } catch {}
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isPlaying]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          handleTogglePlay();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handlePrevious();
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleNext();
          break;
        case 'KeyM':
          e.preventDefault();
          handleToggleMute();
          break;
        case 'KeyL':
          e.preventDefault();
          setIsPlaylistOpen((prev) => !prev);
          break;
        case 'KeyP':
          e.preventDefault();
          setIsPopoutOpen((prev) => !prev);
          break;
        case 'KeyT': {
          e.preventDefault();
          const modeKeys = Object.keys(MODES) as ModeId[];
          const nextIdx = (modeKeys.indexOf(currentModeId) + 1) % modeKeys.length;
          handleSelectMode(modeKeys[nextIdx]);
          break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleTogglePlay, handlePrevious, handleNext, handleToggleMute, handleSelectMode, currentModeId]);

  return (
    <main className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-x-hidden bg-[#0a0502] text-white font-sans selection:bg-white/20 selection:text-white">
      
      {/* Desktop Ambient Cursor Glow Follower */}
      {hasMouse && (
        <div
          className="cursor-glow pointer-events-none fixed z-20 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[60px] transition-transform duration-100 ease-out hidden lg:block"
          style={{
            left: `${cursorPos.x}px`,
            top: `${cursorPos.y}px`,
            background: `radial-gradient(circle, ${currentMode.atmosphere.accentColor} 0%, transparent 70%)`,
          }}
        />
      )}

      {/* Loading Screen */}
      {isLoading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0a0502] transition-opacity duration-500">
          <div className="flex flex-col items-center space-y-4 max-w-xs w-full px-6 text-center">
            <div className="flex items-center space-x-2">
              <h2 className="text-3xl font-bold tracking-tighter text-white font-serif">
                Nalla FM
              </h2>
            </div>
            <p className="font-mono text-[11px] text-amber-300/90 tracking-[0.2em] uppercase">
              "Kaam Nahi, Gaane Hain."
            </p>
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10 mt-2">
              <div
                className="h-full bg-white transition-all duration-200 shadow-[0_0_8px_white]"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
            <p className="font-mono text-[9px] text-neutral-400 uppercase tracking-widest pt-1">
              Bas ek gaana aur... 🎧
            </p>
          </div>
        </div>
      )}

      {/* Background Visual Worlds */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {(Object.values(MODES) as ModeConfig[]).map((mode) => {
          const isSelected = currentModeId === mode.id;
          return (
            <div
              key={mode.id}
              className={`absolute -inset-4 bg-cover bg-center transition-all duration-1000 ease-out ${
                isSelected
                  ? 'opacity-100 scale-105 animate-camera-breathe'
                  : 'opacity-0 scale-110 pointer-events-none'
              }`}
              style={{
                backgroundImage: `url(${mode.bgImage})`,
                transform: isSelected
                  ? `scale(1.04) translate3d(${-mousePos.x * 10}px, ${-mousePos.y * 8}px, 0)`
                  : 'scale(1.1)',
              }}
            />
          );
        })}

        {/* Cinematic Readable Tint Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-[#0a0502]/90 pointer-events-none" />
      </div>

      {/* Atmospheric Canvas for Floating Bokeh & Dust Motes */}
      <AtmosphereCanvas
        theme={currentMode.atmosphere.themeStyle}
        isPlaying={isPlaying && hasPlaylist}
        isRainActive={isRainActive}
        mousePos={mousePos}
      />

      {/* CRT Scanline, Radial Glow & Noise Texture Overlay */}
      <AtmosphereOverlay
        theme={currentMode.atmosphere.themeStyle}
      />

      {/* Official YouTube IFrame Player Bridge */}
      <YouTubePlayerBridge
        playlistId={playlistId}
        isPlaying={isPlaying}
        volume={volume}
        isMuted={isMuted}
        seekToSeconds={seekTime}
        requestAction={playerAction}
        onTrackInfoUpdate={(info) => {
          setTrackInfo(info);
        }}
        onTimeUpdate={(cur, dur) => {
          setCurrentTime(cur);
          if (dur > 0) setDuration(dur);
        }}
        onStateChange={(state) => {
          if (state === 'playing') setIsPlaying(true);
          else if (state === 'paused') setIsPlaying(false);
          else if (state === 'empty') setIsPlaying(false);
        }}
        onPlaylistEnd={() => {
          if (isRepeat) {
            handleSelectTrackIndex(0);
          } else {
            handleNext();
          }
        }}
      />

      {/* Top Bar Header */}
      <TopBar
        currentMode={currentMode}
        onSelectMode={handleSelectMode}
        volume={volume}
        isMuted={isMuted}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
        isRainActive={isRainActive}
        onToggleRain={handleToggleRain}
        isVinylActive={isVinylActive}
        onToggleVinyl={handleToggleVinyl}
        onOpenSupport={() => setIsSupportModalOpen(true)}
        onOpenShare={() => setIsShareModalOpen(true)}
        onTogglePlaylist={() => setIsPlaylistOpen((prev) => !prev)}
        isPlaylistOpen={isPlaylistOpen}
      />

      {/* Center Hero Scene with Mode Title, Subtitle, and Rotating Quotes */}
      <HeroScene
        currentMode={currentMode}
        currentTrackInfo={trackInfo}
        isPlaying={isPlaying && hasPlaylist}
        mousePos={mousePos}
        onOpenCustomNoteModal={() => setIsNoteModalOpen(true)}
      />

      {/* Floating Bottom Music Player */}
      <FloatingPlayer
        currentMode={currentMode}
        currentTrackInfo={trackInfo}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        hasPlaylist={hasPlaylist}
        onTogglePlay={handleTogglePlay}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onSeek={handleSeek}
        sleepTimerMinutes={sleepTimerMinutes}
        sleepTimerSecondsRemaining={sleepTimerSecondsRemaining}
        onSetSleepTimer={handleSetSleepTimer}
        isLiked={isCurrentTrackLiked}
        onToggleLike={handleToggleLikeCurrentTrack}
        isPopoutOpen={isPopoutOpen}
        onTogglePopout={() => setIsPopoutOpen((prev) => !prev)}
      />

      {/* Pop-Out Mini Player (In-page floating glass panel) */}
      <PopoutMiniPlayer
        isOpen={isPopoutOpen}
        onClose={() => setIsPopoutOpen(false)}
        currentMode={currentMode}
        currentTrackInfo={trackInfo}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        hasPlaylist={hasPlaylist}
        onTogglePlay={handleTogglePlay}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onSeek={handleSeek}
        isLiked={isCurrentTrackLiked}
        onToggleLike={handleToggleLikeCurrentTrack}
        volume={volume}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      {/* Slide-out Playlist Queue Drawer with Liked Songs tab */}
      <PlaylistDrawer
        isOpen={isPlaylistOpen}
        onClose={() => setIsPlaylistOpen(false)}
        currentMode={currentMode}
        currentTrackInfo={trackInfo}
        isPlaying={isPlaying}
        onSelectTrackIndex={handleSelectTrackIndex}
        onSelectMode={handleSelectMode}
        likedSongs={likedSongs}
        onPlayLikedTrack={handlePlayLikedTrack}
        onRemoveLikedSong={handleRemoveLikedSong}
      />

      {/* Modals */}
      <CustomNoteModal
        isOpen={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
        onSaveNote={(note) => setCustomNote(note)}
        currentNote={customNote}
      />

      <SupportModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
      />

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        currentTrackInfo={trackInfo}
        currentMode={currentMode}
      />
    </main>
  );
}
