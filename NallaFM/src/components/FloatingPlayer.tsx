/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Timer,
  Check,
  Heart,
  ExternalLink,
} from 'lucide-react';
import { ModeConfig } from '../config/modes';
import { YouTubeTrackInfo } from './YouTubePlayerBridge';
import { AudioVisualizer } from './AudioVisualizer';

export const SLEEP_TIMER_OPTIONS = [15, 20, 30, 60, 90] as const;

interface FloatingPlayerProps {
  currentMode: ModeConfig;
  currentTrackInfo?: YouTubeTrackInfo | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  hasPlaylist: boolean;
  onTogglePlay: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSeek: (timeInSeconds: number) => void;
  sleepTimerMinutes: number | null;
  sleepTimerSecondsRemaining: number | null;
  onSetSleepTimer: (minutes: number | null) => void;
  isLiked: boolean;
  onToggleLike: () => void;
  isPopoutOpen: boolean;
  onTogglePopout: () => void;
}

export const FloatingPlayer: React.FC<FloatingPlayerProps> = ({
  currentMode,
  currentTrackInfo,
  isPlaying,
  currentTime,
  duration,
  hasPlaylist,
  onTogglePlay,
  onPrevious,
  onNext,
  onSeek,
  sleepTimerMinutes,
  sleepTimerSecondsRemaining,
  onSetSleepTimer,
  isLiked,
  onToggleLike,
  isPopoutOpen,
  onTogglePopout,
}) => {
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const timerMenuRef = useRef<HTMLDivElement | null>(null);
  const [isHoveringProgress, setIsHoveringProgress] = useState<boolean>(false);
  const [hoverTime, setHoverTime] = useState<number>(0);
  const [hoverPosition, setHoverPosition] = useState<number>(0);
  const [showTimerMenu, setShowTimerMenu] = useState<boolean>(false);

  // Close timer menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (timerMenuRef.current && !timerMenuRef.current.contains(event.target as Node)) {
        setShowTimerMenu(false);
      }
    };
    if (showTimerMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showTimerMenu]);

  const effectiveDuration = duration > 0 ? duration : 180;
  const progressPercent = Math.min(
    100,
    Math.max(0, (currentTime / effectiveDuration) * 100),
  );

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const formatRemainingTimer = (secs: number | null) => {
    if (secs === null || secs <= 0) return '';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    if (m >= 60) {
      const h = Math.floor(m / 60);
      const remM = m % 60;
      return `${h}h ${remM}m`;
    }
    if (m > 0) {
      return `${m}m ${s < 10 ? '0' : ''}${s}s`;
    }
    return `${s}s`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!hasPlaylist || !progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const ratio = Math.max(0, Math.min(1, clickX / width));
    onSeek(ratio * effectiveDuration);
  };

  const handleProgressMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!hasPlaylist || !progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const ratio = Math.max(0, Math.min(1, clickX / width));
    setHoverTime(ratio * effectiveDuration);
    setHoverPosition(clickX);
  };

  const displayTitle = currentTrackInfo?.title || (hasPlaylist ? `${currentMode.title} Stream` : 'Loading playlist...');
  const displayArtist = currentTrackInfo?.artist || `${currentMode.title} • ${currentMode.vibe}`;
  const displayCover = currentTrackInfo?.cover || currentMode.bgImage;

  return (
    <div className="relative z-30 w-full px-2 sm:px-6 pb-2 sm:pb-5 flex flex-col items-center select-none pb-safe">
      
      {/* Audio Reactive Visualizer positioned behind player (subtle) */}
      <AudioVisualizer isPlaying={isPlaying && hasPlaylist} accentColor={currentMode.atmosphere.accentColor} />

      {/* Modern Compact Floating Glass Player */}
      <div className="glass-pill-player relative rounded-[24px] sm:rounded-[28px] p-2.5 sm:p-3.5 w-full max-w-[860px] transition-all duration-300 hover:border-white/15 hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.75)]">
        
        {/* Dynamic ambient accent glow inside player */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[24px] sm:rounded-[28px] opacity-15 transition-opacity duration-700"
          style={{
            background: `radial-gradient(circle at 50% 120%, ${currentMode.atmosphere.accentColor} 0%, transparent 65%)`,
          }}
        />

        {/* Progress Bar (Integrated at top on mobile, inside track column on desktop) */}
        <div className="relative z-10 flex flex-col gap-1.5 sm:gap-2">
          
          {/* Main Controls Row */}
          <div className="flex items-center justify-between gap-2 sm:gap-4 min-w-0">
            
            {/* Left: Thumbnail & Vinyl Effect & Title & Like */}
            <div className="flex items-center space-x-2 sm:space-x-3.5 min-w-0 flex-1">
              <div className="relative w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-white/10 shrink-0 flex items-center justify-center overflow-hidden border border-white/15 shadow-md group">
                <img
                  src={displayCover}
                  alt={displayTitle}
                  className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
                    isPlaying && hasPlaylist ? 'scale-105' : 'scale-100'
                  }`}
                />
                {/* Center vinyl spindle ring overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/15">
                  <div
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-white/40 flex items-center justify-center ${
                      isPlaying && hasPlaylist ? 'animate-spin-slow' : ''
                    }`}
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_white]" />
                  </div>
                </div>
              </div>

              {/* Title & Artist (Strict Truncation to prevent overflow) */}
              <div className="min-w-0 flex-1 pr-1">
                <h3
                  key={displayTitle}
                  className="text-xs sm:text-sm font-semibold tracking-tight text-white truncate leading-tight"
                  title={displayTitle}
                >
                  {displayTitle}
                </h3>
                <p
                  key={displayArtist}
                  className="text-[10px] sm:text-[11px] text-neutral-400 truncate font-mono mt-0.5"
                  title={displayArtist}
                >
                  {displayArtist}
                </p>
              </div>

              {/* Like / Favourite Song Button */}
              <button
                onClick={onToggleLike}
                disabled={!currentTrackInfo?.videoId}
                className={`p-1.5 sm:p-2 rounded-full transition-all duration-200 hover:scale-110 active:scale-90 shrink-0 ${
                  isLiked
                    ? 'text-rose-500 hover:text-rose-400'
                    : 'text-neutral-400 hover:text-white'
                } ${!currentTrackInfo?.videoId ? 'opacity-30 cursor-not-allowed' : ''}`}
                title={isLiked ? 'Remove from Favourites' : 'Add to Favourites (❤️)'}
                aria-label={isLiked ? 'Remove from Favourites' : 'Add to Favourites'}
              >
                <Heart
                  className={`w-4 h-4 sm:w-4.5 sm:h-4.5 transition-colors ${
                    isLiked ? 'fill-rose-500 text-rose-500' : 'text-current'
                  }`}
                />
              </button>
            </div>

            {/* Center/Right: Audio Playback Controls */}
            <div className="flex items-center space-x-1 sm:space-x-1.5 shrink-0">
              
              {/* Previous Track */}
              <button
                onClick={onPrevious}
                disabled={!hasPlaylist}
                className={`p-2 sm:p-2.5 rounded-full text-white opacity-80 hover:opacity-100 hover:scale-105 active:scale-95 transition ${
                  !hasPlaylist ? 'opacity-20 cursor-not-allowed' : ''
                }`}
                title="Previous Track (←)"
                aria-label="Previous Track"
              >
                <SkipBack className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current" />
              </button>

              {/* Primary Play / Pause Button */}
              <button
                onClick={onTogglePlay}
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform shadow-lg active:scale-95 shrink-0 ${
                  isPlaying && hasPlaylist ? 'ring-2 ring-white/50 animate-play-pulse' : 'ring-1 ring-white/20'
                }`}
                title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying && hasPlaylist ? (
                  <Pause className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current" />
                ) : (
                  <Play className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current translate-x-0.5" />
                )}
              </button>

              {/* Next Track */}
              <button
                onClick={onNext}
                disabled={!hasPlaylist}
                className={`p-2 sm:p-2.5 rounded-full text-white opacity-80 hover:opacity-100 hover:scale-105 active:scale-95 transition ${
                  !hasPlaylist ? 'opacity-20 cursor-not-allowed' : ''
                }`}
                title="Next Track (→)"
                aria-label="Next Track"
              >
                <SkipForward className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current" />
              </button>

              {/* Sleep Timer */}
              <div className="relative" ref={timerMenuRef}>
                <button
                  onClick={() => setShowTimerMenu(!showTimerMenu)}
                  className={`p-2 sm:p-2.5 rounded-full transition hover:scale-105 ${
                    sleepTimerMinutes !== null
                      ? 'text-amber-300 opacity-100'
                      : 'opacity-70 hover:opacity-100 text-white'
                  }`}
                  title={
                    sleepTimerMinutes !== null
                      ? `Timer active (${formatRemainingTimer(sleepTimerSecondsRemaining)})`
                      : 'Set Sleep Timer'
                  }
                  aria-label="Sleep Timer"
                >
                  <Timer className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                  {sleepTimerMinutes !== null && (
                    <span className="absolute top-1.5 right-1.5 flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-400"></span>
                    </span>
                  )}
                </button>

                {/* Sleep Timer Popover Menu */}
                {showTimerMenu && (
                  <div className="absolute bottom-11 right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-50 w-48 sm:w-52 overflow-hidden rounded-2xl border border-white/15 bg-[#0e0704]/95 p-1.5 shadow-2xl backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex items-center justify-between px-2.5 py-1 border-b border-white/10 mb-1">
                      <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-neutral-400">
                        Sleep Timer
                      </span>
                      {sleepTimerMinutes !== null && (
                        <span className="font-mono text-[9px] font-semibold text-amber-300 tabular-nums">
                          {formatRemainingTimer(sleepTimerSecondsRemaining)}
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5">
                      {SLEEP_TIMER_OPTIONS.map((mins) => {
                        const isSelected = sleepTimerMinutes === mins;
                        return (
                          <button
                            key={mins}
                            onClick={() => {
                              onSetSleepTimer(mins);
                              setShowTimerMenu(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
                              isSelected
                                ? 'bg-white/15 text-amber-300 font-semibold ring-1 ring-white/20'
                                : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            <span>{mins} mins</span>
                            {isSelected && <Check className="h-3 w-3 text-amber-300" />}
                          </button>
                        );
                      })}

                      {sleepTimerMinutes !== null && (
                        <button
                          onClick={() => {
                            onSetSleepTimer(null);
                            setShowTimerMenu(false);
                          }}
                          className="mt-1 flex w-full items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 px-2 py-1 text-[10px] font-medium text-red-300 transition hover:bg-red-500/20 hover:text-red-200"
                        >
                          Turn off
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Pop-Out Mini Player Button (↗) */}
              <button
                onClick={onTogglePopout}
                className={`p-2 sm:p-2.5 rounded-full transition hover:scale-105 ${
                  isPopoutOpen
                    ? 'opacity-100 text-amber-300 bg-white/10 shadow-sm'
                    : 'opacity-70 hover:opacity-100 text-white'
                }`}
                title={isPopoutOpen ? 'Close Pop-Out Player' : 'Pop Out Mini Player (↗)'}
                aria-label="Pop Out Mini Player"
              >
                <ExternalLink className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </button>
            </div>
          </div>

          {/* Thin Responsive Scrubber Bar & Timestamps */}
          <div className="flex items-center space-x-2 pt-0.5">
            <span className="text-[9px] sm:text-[10px] font-mono text-neutral-400 tabular-nums shrink-0 w-8 sm:w-9 text-right">
              {formatTime(currentTime)}
            </span>

            <div
              ref={progressBarRef}
              onClick={handleProgressClick}
              onMouseEnter={() => hasPlaylist && setIsHoveringProgress(true)}
              onMouseLeave={() => setIsHoveringProgress(false)}
              onMouseMove={handleProgressMouseMove}
              className={`group relative flex-1 flex h-3 items-center ${
                hasPlaylist ? 'cursor-pointer' : 'opacity-40 cursor-not-allowed'
              }`}
            >
              {/* Hover Tooltip */}
              {isHoveringProgress && hasPlaylist && (
                <div
                  style={{ left: `${hoverPosition}px` }}
                  className="absolute -top-6 -translate-x-1/2 rounded bg-neutral-950 px-1.5 py-0.5 font-mono text-[8px] sm:text-[9px] text-white shadow-xl border border-white/20 pointer-events-none z-30"
                >
                  {formatTime(hoverTime)}
                </div>
              )}

              {/* Progress Track */}
              <div className="h-1 sm:h-1 w-full bg-white/15 rounded-full overflow-hidden transition-all group-hover:h-1.5">
                <div
                  style={{ width: `${hasPlaylist ? progressPercent : 0}%` }}
                  className="h-full bg-white rounded-full relative"
                />
              </div>

              {/* Scrubber Knob */}
              {hasPlaylist && (
                <div
                  style={{ left: `${progressPercent}%` }}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full shadow-[0_0_8px_white] transition-transform group-hover:scale-125"
                />
              )}
            </div>

            <span className="text-[9px] sm:text-[10px] font-mono text-neutral-400 tabular-nums shrink-0 w-8 sm:w-9 text-left">
              {hasPlaylist ? formatTime(effectiveDuration) : '0:00'}
            </span>
          </div>
        </div>
      </div>

      {/* Subtle Keyboard Shortcuts / Vibe Indicator (Desktop) */}
      <div className="mt-1.5 hidden sm:flex justify-center">
        <span className="text-[9px] uppercase tracking-[0.25em] opacity-40 font-mono text-neutral-400 text-center">
          Space Play • ← → Seek • L Queue • "Kaam Nahi, Gaane Hain"
        </span>
      </div>
    </div>
  );
};
