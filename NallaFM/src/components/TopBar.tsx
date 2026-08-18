/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  CloudRain,
  ListMusic,
  Coffee,
  Share2,
  Layers,
  ChevronDown,
  Instagram,
  Sparkles,
} from 'lucide-react';
import { ModeConfig, ModeId, MODES } from '../config/modes';

interface TopBarProps {
  currentMode: ModeConfig;
  onSelectMode: (modeId: ModeId) => void;
  volume: number;
  isMuted: boolean;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  isRainActive: boolean;
  onToggleRain: () => void;
  isVinylActive: boolean;
  onToggleVinyl: () => void;
  onOpenSupport: () => void;
  onOpenShare: () => void;
  onTogglePlaylist?: () => void;
  isPlaylistOpen?: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentMode,
  onSelectMode,
  volume,
  isMuted,
  onVolumeChange,
  onToggleMute,
  isRainActive,
  onToggleRain,
  isVinylActive,
  onToggleVinyl,
  onOpenSupport,
  onOpenShare,
  onTogglePlaylist,
  isPlaylistOpen,
}) => {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showThemeMenu, setShowThemeMenu] = useState<boolean>(false);
  const [onlineDelta, setOnlineDelta] = useState<number>(0);

  // Natural listener fluctuation for live aesthetic feel
  useEffect(() => {
    const timer = setInterval(() => {
      setOnlineDelta((prev) => {
        const step = Math.floor(Math.random() * 5) - 2;
        const next = prev + step;
        return Math.max(-15, Math.min(18, next));
      });
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Fullscreen state synchronization with browser events
  useEffect(() => {
    const handleFullscreenChange = () => {
      const doc = document as any;
      const isFs = Boolean(
        doc.fullscreenElement ||
        doc.webkitFullscreenElement ||
        doc.mozFullScreenElement ||
        doc.msFullscreenElement
      );
      setIsFullscreen(isFs);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    try {
      const doc = document as any;
      const docEl = document.documentElement as any;

      if (!doc.fullscreenElement && !doc.webkitFullscreenElement && !doc.mozFullScreenElement && !doc.msFullscreenElement) {
        if (docEl.requestFullscreen) {
          docEl.requestFullscreen().catch(() => {});
        } else if (docEl.webkitRequestFullscreen) {
          docEl.webkitRequestFullscreen();
        } else if (docEl.mozRequestFullScreen) {
          docEl.mozRequestFullScreen();
        } else if (docEl.msRequestFullscreen) {
          docEl.msRequestFullscreen();
        }
      } else {
        if (doc.exitFullscreen) {
          doc.exitFullscreen().catch(() => {});
        } else if (doc.webkitExitFullscreen) {
          doc.webkitExitFullscreen();
        } else if (doc.mozCancelFullScreen) {
          doc.mozCancelFullScreen();
        } else if (doc.msExitFullscreen) {
          doc.msExitFullscreen();
        }
      }
    } catch {}
  };

  return (
    <header className="relative z-30 flex w-full items-center justify-between px-3 py-2.5 sm:px-6 sm:py-3.5 select-none border-b border-white/5 bg-black/20 backdrop-blur-md">
      
      {/* Left Zone: Brand Logo & Tagline */}
      <div className="flex items-center space-x-2.5 sm:space-x-3.5 min-w-0">
        <div className="flex items-center space-x-2">
          <button
            onClick={onTogglePlaylist}
            className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-xl border transition-all duration-200 shadow-sm shrink-0 cursor-pointer ${
              isPlaylistOpen
                ? 'bg-amber-400/30 border-amber-400/50 text-white shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                : 'bg-gradient-to-br from-amber-400/20 to-orange-500/20 border-amber-500/30 text-amber-300 hover:bg-amber-400/30 hover:border-amber-400/50 hover:text-white'
            }`}
            title="Playlist Queue (L)"
            aria-label="Open Playlist Queue"
          >
            <ListMusic className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center space-x-1.5">
              <span className="font-serif font-extrabold text-sm sm:text-base tracking-tight text-white leading-none">
                Nalla FM
              </span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-mono font-medium bg-white/10 text-amber-300/90 border border-white/10">
                LIVE
              </span>
            </div>
            <span className="text-[10px] sm:text-[11px] font-mono text-neutral-400 truncate leading-tight hidden xs:block">
              Kaam Nahi, Gaane Hain.
            </span>
          </div>
        </div>

        {/* Listeners Badge (Desktop) */}
        <div className="hidden xl:flex items-center space-x-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-mono text-neutral-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>{currentMode.onlineCount + onlineDelta} listening</span>
        </div>
      </div>

      {/* Right Zone: Mode Selector & Essential Controls */}
      <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
        
        {/* Mode Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowThemeMenu(!showThemeMenu)}
            className="flex h-7 sm:h-8 items-center space-x-1 sm:space-x-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 sm:px-3 text-[10px] sm:text-[11px] font-medium tracking-wide text-neutral-200 backdrop-blur-xl transition hover:bg-white/10 hover:border-white/25 active:scale-95 shadow-sm"
            title="Switch Music Mode"
            aria-label="Switch Music Mode"
          >
            <Layers className="h-3 w-3 text-amber-300 shrink-0" />
            <span className="font-semibold text-white truncate max-w-[85px] sm:max-w-[130px]">
              {currentMode.title}
            </span>
            <ChevronDown className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-neutral-400 shrink-0" />
          </button>

          {showThemeMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowThemeMenu(false)}
              />
              <div className="absolute right-0 top-9 sm:top-10 z-50 w-56 sm:w-60 overflow-hidden rounded-2xl border border-white/15 bg-[#0e0704]/95 p-1.5 shadow-2xl backdrop-blur-3xl animate-in fade-in zoom-in-95 duration-150">
                <div className="px-2.5 py-1 text-[9px] font-mono tracking-[0.15em] uppercase text-neutral-400 flex justify-between items-center border-b border-white/10 mb-1">
                  <span>Music Mode</span>
                  <span className="text-amber-300/80">{Object.values(MODES).length} MODES</span>
                </div>
                <div className="space-y-0.5">
                  {Object.values(MODES).map((mode) => {
                    const isSelected = currentMode.id === mode.id;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => {
                          onSelectMode(mode.id);
                          setShowThemeMenu(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition ${
                          isSelected
                            ? 'bg-white/15 text-white font-semibold shadow-sm ring-1 ring-white/20'
                            : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center space-x-2 min-w-0">
                          <span className="text-sm shrink-0">{mode.iconSymbol}</span>
                          <div className="min-w-0">
                            <span className="block truncate text-[11px] sm:text-xs text-white">
                              {mode.title}
                            </span>
                            <span className="block font-mono text-[9px] text-neutral-400 uppercase truncate">
                              {mode.vibe}
                            </span>
                          </div>
                        </div>
                        {isSelected && (
                          <span className="text-[9px] text-amber-300 font-mono tracking-wider shrink-0">
                            ACTIVE
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Ambient Effects: Rain & Vinyl (Desktop only) */}
        <div className="hidden lg:flex items-center space-x-1 rounded-full border border-white/10 bg-white/5 p-0.5 backdrop-blur-xl">
          <button
            onClick={onToggleRain}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition hover:scale-105 ${
              isRainActive
                ? 'bg-sky-500/25 text-sky-300 ring-1 ring-sky-400/50 shadow-[0_0_8px_rgba(56,189,248,0.4)]'
                : 'text-neutral-400 hover:text-white'
            }`}
            title={isRainActive ? 'Rain sound ON' : 'Turn on Rain sound'}
            aria-label="Toggle Rain Ambient"
          >
            <CloudRain className="h-3 w-3" />
          </button>
          <button
            onClick={onToggleVinyl}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition hover:scale-105 ${
              isVinylActive
                ? 'bg-amber-500/25 text-amber-300 ring-1 ring-amber-400/50 shadow-[0_0_8px_rgba(245,158,11,0.4)]'
                : 'text-neutral-400 hover:text-white'
            }`}
            title={isVinylActive ? 'Vinyl crackle ON' : 'Turn on Vinyl crackle'}
            aria-label="Toggle Vinyl Crackle"
          >
            <Sparkles className="h-3 w-3" />
          </button>
        </div>

        {/* Volume slider (Desktop only) */}
        <div className="hidden md:flex items-center space-x-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 backdrop-blur-xl">
          <button
            onClick={onToggleMute}
            className="text-neutral-400 transition hover:text-white hover:scale-105"
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-3 w-3 text-red-400" />
            ) : (
              <Volume2 className="h-3 w-3" />
            )}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.02"
            value={isMuted ? 0 : volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="h-1 w-12 cursor-pointer accent-white opacity-60 transition hover:opacity-100"
            aria-label="Volume slider"
          />
        </div>

        {/* Instagram Profile Link */}
        <a
          href="https://www.instagram.com/txt.arya/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-neutral-400 backdrop-blur-xl transition hover:border-pink-500/40 hover:bg-pink-500/10 hover:text-pink-300 hover:scale-105 active:scale-95"
          title="Follow @txt.arya"
          aria-label="Follow @txt.arya on Instagram"
        >
          <Instagram className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </a>

        {/* Support Modal Button */}
        <button
          onClick={onOpenSupport}
          className="flex h-7 sm:h-8 items-center space-x-1 sm:space-x-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 sm:px-2.5 text-[10px] sm:text-[11px] font-medium tracking-wide text-amber-200 backdrop-blur-xl transition hover:bg-amber-500/20 hover:border-amber-500/40 hover:scale-105 active:scale-95"
          title="Support Aesthetic Archives"
          aria-label="Support Us"
        >
          <Coffee className="h-3 w-3 text-amber-300" />
          <span className="hidden xs:inline">Chai</span>
        </button>

        {/* Share Mood Button */}
        <button
          onClick={onOpenShare}
          className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-neutral-400 backdrop-blur-xl transition hover:bg-white/10 hover:text-white hover:scale-105 active:scale-95"
          title="Share this vibe"
          aria-label="Share"
        >
          <Share2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </button>

        {/* Fullscreen Toggle */}
        <button
          onClick={toggleFullscreen}
          className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-neutral-400 backdrop-blur-xl transition hover:bg-white/10 hover:text-white hover:scale-105 active:scale-95 cursor-pointer shrink-0"
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          aria-label="Toggle Fullscreen"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          ) : (
            <Maximize2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          )}
        </button>
      </div>
    </header>
  );
};
