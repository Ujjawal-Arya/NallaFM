/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  X,
  Volume2,
  VolumeX,
  Radio,
} from 'lucide-react';
import { ModeConfig } from '../config/modes';
import { YouTubeTrackInfo } from './YouTubePlayerBridge';

declare global {
  interface Window {
    documentPictureInPicture?: {
      requestWindow: (options?: {
        width?: number;
        height?: number;
        disallowReturnToOpener?: boolean;
      }) => Promise<Window>;
      window?: Window | null;
    };
  }
}

interface PopoutMiniPlayerProps {
  isOpen: boolean;
  onClose: () => void;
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
  isLiked: boolean;
  onToggleLike: () => void;
  volume: number;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const PopoutMiniPlayer: React.FC<PopoutMiniPlayerProps> = ({
  isOpen,
  onClose,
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
  isLiked,
  onToggleLike,
  isMuted,
  onToggleMute,
}) => {
  const pipWindowRef = useRef<Window | null>(null);
  const [pipContainer, setPipContainer] = useState<HTMLElement | null>(null);
  const [mobileNotice, setMobileNotice] = useState<string | null>(null);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [isHoveringProgress, setIsHoveringProgress] = useState(false);
  const [hoverPosition, setHoverPosition] = useState(0);
  const [hoverTime, setHoverTime] = useState(0);

  // Open native Picture-in-Picture window or detached popup
  useEffect(() => {
    if (!isOpen) {
      if (pipWindowRef.current && !pipWindowRef.current.closed) {
        try {
          pipWindowRef.current.close();
        } catch {}
      }
      pipWindowRef.current = null;
      setPipContainer(null);
      return;
    }

    // Check if on small mobile screen
    const isMobileDevice =
      typeof window !== 'undefined' &&
      (window.innerWidth < 640 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent));

    if (isMobileDevice) {
      setMobileNotice('Background audio active! Control via Lock Screen & Notification Center 🎧');
      const t = setTimeout(() => {
        setMobileNotice(null);
        onClose();
      }, 3500);
      return () => clearTimeout(t);
    }

    let isCancelled = false;

    const setupPipWindow = async () => {
      let extWin: Window | null = null;

      // 1. Try W3C Document Picture-in-Picture API (True Always-On-Top OS Window)
      if (
        typeof window !== 'undefined' &&
        'documentPictureInPicture' in window &&
        typeof window.documentPictureInPicture?.requestWindow === 'function'
      ) {
        try {
          extWin = await window.documentPictureInPicture.requestWindow({
            width: 380,
            height: 240,
          });
        } catch (err) {
          console.warn('[Nalla FM] Document PiP notice:', err);
        }
      }

      // 2. Fallback: Standalone popup window
      if (!extWin) {
        try {
          const screenW = window.screen.availWidth || 1280;
          const screenH = window.screen.availHeight || 800;
          const left = Math.max(20, screenW - 420);
          const top = Math.max(20, screenH - 300);

          extWin = window.open(
            'about:blank',
            'NallaFMMiniPlayer',
            `width=380,height=240,top=${top},left=${left},resizable=yes,scrollbars=no,status=no,toolbar=no,menubar=no,location=no`
          );
        } catch (err) {
          console.warn('[Nalla FM] Window popup fallback notice:', err);
        }
      }

      if (isCancelled || !extWin) {
        onClose();
        return;
      }

      pipWindowRef.current = extWin;

      // Copy stylesheets from main window
      try {
        const styleNodes = document.querySelectorAll('style, link[rel="stylesheet"]');
        styleNodes.forEach((node) => {
          extWin!.document.head.appendChild(node.cloneNode(true));
        });
      } catch {}

      extWin.document.title = 'Nalla FM • Floating Player';
      extWin.document.body.style.margin = '0';
      extWin.document.body.style.padding = '0';
      extWin.document.body.style.backgroundColor = '#0a0502';
      extWin.document.body.style.color = '#ffffff';
      extWin.document.body.style.overflow = 'hidden';
      extWin.document.body.style.fontFamily = 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

      // Inline styles for isolated PiP canvas
      const customStyle = extWin.document.createElement('style');
      customStyle.textContent = `
        * { box-sizing: border-box; }
        html, body { width: 100%; height: 100%; margin: 0; padding: 0; background-color: #0a0502; user-select: none; }
        #nalla-pip-mount { width: 100%; height: 100%; display: flex; flex-direction: column; }
        @keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spinSlow 8s linear infinite; }
      `;
      extWin.document.head.appendChild(customStyle);

      // Mount Container
      let mountEl = extWin.document.getElementById('nalla-pip-mount');
      if (!mountEl) {
        mountEl = extWin.document.createElement('div');
        mountEl.id = 'nalla-pip-mount';
        extWin.document.body.appendChild(mountEl);
      }

      setPipContainer(mountEl);

      // Handle close without stopping music
      const handleWindowUnload = () => {
        pipWindowRef.current = null;
        setPipContainer(null);
        onClose();
      };

      extWin.addEventListener('pagehide', handleWindowUnload);
      extWin.addEventListener('beforeunload', handleWindowUnload);
    };

    setupPipWindow();

    return () => {
      isCancelled = true;
    };
  }, [isOpen]);

  const handleCloseMiniPlayer = () => {
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      try {
        pipWindowRef.current.close();
      } catch {}
    }
    pipWindowRef.current = null;
    setPipContainer(null);
    onClose();
  };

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

  const displayTitle = currentTrackInfo?.title || (hasPlaylist ? `${currentMode.title} Stream` : 'Loading...');
  const displayArtist = currentTrackInfo?.artist || `${currentMode.title} • Nalla FM`;
  const displayCover = currentTrackInfo?.cover || currentMode.bgImage;

  // Mobile Notification Toast (if user clicked on mobile)
  if (mobileNotice) {
    return (
      <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm rounded-2xl border border-white/20 bg-[#0e0704]/95 p-3 text-center shadow-2xl backdrop-blur-2xl animate-in fade-in slide-in-from-bottom-4">
        <p className="text-xs font-medium text-amber-200">{mobileNotice}</p>
      </div>
    );
  }

  // If container is ready inside Picture-in-Picture window, render mini-player via React Portal
  if (!pipContainer) return null;

  return createPortal(
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0a0502] p-3 text-white select-none border border-white/15">
      
      {/* Background Ambient Glow */}
      <div
        className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 h-28 w-44 rounded-full opacity-35 blur-2xl"
        style={{ background: currentMode.atmosphere.accentColor }}
      />

      {/* Top Bar: Brand, Mode Badge & Close */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center space-x-1.5 min-w-0">
          <div className="flex h-5 w-5 items-center justify-center rounded-md bg-amber-500/20 border border-amber-500/30 text-amber-300">
            <Radio className="h-3 w-3" />
          </div>
          <span className="font-serif font-bold text-xs text-white tracking-tight">
            Nalla FM
          </span>
          <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[8.5px] font-mono text-neutral-300 truncate max-w-[130px]">
            {currentMode.iconSymbol} {currentMode.title}
          </span>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={onToggleMute}
            className="flex h-6 w-6 items-center justify-center rounded-full text-neutral-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="h-3.5 w-3.5 text-rose-400" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={handleCloseMiniPlayer}
            className="flex h-6 w-6 items-center justify-center rounded-full text-neutral-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            title="Close Floating Player"
            aria-label="Close Floating Player"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Center: Track Artwork, Title & Like */}
      <div className="relative z-10 my-auto flex items-center space-x-3 min-w-0 py-1">
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-neutral-900 border border-white/15 shadow-md">
          <img
            src={displayCover}
            alt={displayTitle}
            className={`h-full w-full object-cover transition-transform duration-500 ${
              isPlaying && hasPlaylist ? 'scale-105' : 'scale-100'
            }`}
          />
          {isPlaying && hasPlaylist && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/20">
              <div className="w-5 h-5 rounded-full border border-white/40 flex items-center justify-center animate-spin-slow">
                <div className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_4px_white]" />
              </div>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 pr-1">
          <h4
            className="truncate text-xs font-semibold text-white leading-snug"
            title={displayTitle}
          >
            {displayTitle}
          </h4>
          <p
            className="truncate font-mono text-[10px] text-neutral-400 mt-0.5"
            title={displayArtist}
          >
            {displayArtist}
          </p>
        </div>

        <button
          onClick={onToggleLike}
          disabled={!currentTrackInfo?.videoId}
          className={`p-1.5 rounded-full transition hover:scale-110 active:scale-95 shrink-0 cursor-pointer ${
            isLiked
              ? 'text-rose-500 hover:text-rose-400'
              : 'text-neutral-400 hover:text-white'
          } ${!currentTrackInfo?.videoId ? 'opacity-30 cursor-not-allowed' : ''}`}
          title={isLiked ? 'Remove from Favourites' : 'Add to Favourites'}
          aria-label={isLiked ? 'Remove from Favourites' : 'Add to Favourites'}
        >
          <Heart
            className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-current'}`}
          />
        </button>
      </div>

      {/* Bottom: Progress Bar & Controls */}
      <div className="relative z-10 flex flex-col gap-1 pt-1">
        {/* Scrubber Bar */}
        <div
          ref={progressBarRef}
          onClick={handleProgressClick}
          onMouseEnter={() => hasPlaylist && setIsHoveringProgress(true)}
          onMouseLeave={() => setIsHoveringProgress(false)}
          onMouseMove={handleProgressMouseMove}
          className={`group relative flex h-2 items-center ${
            hasPlaylist ? 'cursor-pointer' : 'opacity-40 cursor-not-allowed'
          }`}
        >
          {isHoveringProgress && hasPlaylist && (
            <div
              style={{ left: `${hoverPosition}px` }}
              className="absolute -top-5 -translate-x-1/2 rounded bg-neutral-950 px-1 py-0.5 font-mono text-[8px] text-white shadow border border-white/20 pointer-events-none z-30"
            >
              {formatTime(hoverTime)}
            </div>
          )}
          <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden transition-all group-hover:h-1.5">
            <div
              style={{ width: `${hasPlaylist ? progressPercent : 0}%` }}
              className="h-full bg-white rounded-full"
            />
          </div>
        </div>

        {/* Timestamps & Playback Controls */}
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-[9px] font-mono text-neutral-400 tabular-nums">
            {formatTime(currentTime)}
          </span>

          <div className="flex items-center space-x-2">
            <button
              onClick={onPrevious}
              disabled={!hasPlaylist}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 active:scale-95 transition cursor-pointer"
              title="Previous Track"
              aria-label="Previous Track"
            >
              <SkipBack className="h-3.5 w-3.5 fill-current" />
            </button>

            <button
              onClick={onTogglePlay}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black hover:scale-105 active:scale-95 transition shadow-lg cursor-pointer"
              title={isPlaying ? 'Pause' : 'Play'}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying && hasPlaylist ? (
                <Pause className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current translate-x-0.5" />
              )}
            </button>

            <button
              onClick={onNext}
              disabled={!hasPlaylist}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 active:scale-95 transition cursor-pointer"
              title="Next Track"
              aria-label="Next Track"
            >
              <SkipForward className="h-3.5 w-3.5 fill-current" />
            </button>
          </div>

          <span className="text-[9px] font-mono text-neutral-400 tabular-nums">
            {hasPlaylist ? formatTime(effectiveDuration) : '0:00'}
          </span>
        </div>
      </div>
    </div>,
    pipContainer
  );
};
