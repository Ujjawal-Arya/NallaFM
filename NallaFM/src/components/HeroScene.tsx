/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ModeConfig } from '../config/modes';
import { YouTubeTrackInfo } from './YouTubePlayerBridge';
import { Coffee, Headphones, Clock, Sparkles } from 'lucide-react';

interface HeroSceneProps {
  currentMode: ModeConfig;
  currentTrackInfo?: YouTubeTrackInfo | null;
  isPlaying: boolean;
  mousePos?: { x: number; y: number };
  onOpenCustomNoteModal: () => void;
}

export const HeroScene: React.FC<HeroSceneProps> = ({
  currentMode,
  currentTrackInfo,
  isPlaying: _isPlaying,
  mousePos = { x: 0, y: 0 },
  onOpenCustomNoteModal,
}) => {
  const [customNote, setCustomNote] = useState<string>(() => {
    return localStorage.getItem('genz_custom_memory_note') || currentMode.atmosphere.ambientNote;
  });

  // Keep note in sync if mode changes and no custom user override
  useEffect(() => {
    const saved = localStorage.getItem('genz_custom_memory_note');
    if (!saved) {
      setCustomNote(currentMode.atmosphere.ambientNote);
    }
  }, [currentMode]);

  // Parallax offsets (subtle)
  const titleOffsetX = mousePos.x * 6;
  const titleOffsetY = mousePos.y * 5;
  const noteOffsetX = -mousePos.x * 8;
  const noteOffsetY = -mousePos.y * 6;

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center px-4 py-2 sm:py-4 text-center select-none overflow-hidden min-h-[40vh] sm:min-h-[48vh]">
      
      {/* Environmental Nostalgic Details: Pinned Polaroids, Taped Notes & Vintage Elements (Desktop Only) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden hidden md:block">
        
        {/* Top Left Pinned Polaroid Note */}
        <div
          style={{
            transform: `translate3d(${noteOffsetX}px, ${noteOffsetY}px, 0) rotate(-3deg)`,
          }}
          className="pointer-events-auto absolute top-[16%] left-[4%] lg:left-[8%] cursor-pointer transition-transform duration-300 ease-out hover:scale-105 hover:rotate-[-1deg]"
          onClick={onOpenCustomNoteModal}
          title="Click to customize your note"
        >
          <div className="mx-auto -mb-2 h-3.5 w-12 rounded-sm bg-white/20 backdrop-blur-sm shadow-sm" />
          <div className="rounded-xl border border-white/10 bg-black/40 p-2.5 shadow-xl backdrop-blur-md">
            <div className="flex items-center space-x-1.5 text-[9px] font-mono text-amber-300/80">
              <Headphones className="h-3 w-3" />
              <span className="uppercase tracking-widest">{currentMode.vibe}</span>
            </div>
            <p className="mt-1 font-serif text-[11px] italic text-white/90 max-w-[150px] leading-snug truncate">
              {currentTrackInfo?.title ? `"${currentTrackInfo.title}"` : `"${currentMode.title}"`}
            </p>
          </div>
        </div>

        {/* Top Right Polaroid / Custom Note */}
        <div
          style={{
            transform: `translate3d(${-noteOffsetX}px, ${noteOffsetY}px, 0) rotate(2.5deg)`,
          }}
          className="pointer-events-auto absolute top-[18%] right-[4%] lg:right-[8%] cursor-pointer transition-transform duration-300 ease-out hover:scale-105 hover:rotate-[1deg]"
          onClick={onOpenCustomNoteModal}
          title="Click to customize your note"
        >
          <div className="mx-auto -mb-2 h-3.5 w-12 rounded-sm bg-amber-400/20 backdrop-blur-sm shadow-sm" />
          <div className="rounded-xl border border-white/10 bg-black/40 p-2.5 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between text-[8px] font-mono text-neutral-300">
              <span className="uppercase tracking-widest">{currentMode.atmosphere.memoNumber}</span>
              <span className="opacity-60">NALLA FM</span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-white/90 max-w-[160px] leading-tight line-clamp-2">
              {customNote}
            </p>
          </div>
        </div>

        {/* Bottom Left Environmental Note */}
        <div
          style={{
            transform: `translate3d(${noteOffsetX * 0.6}px, ${-noteOffsetY * 0.6}px, 0)`,
          }}
          className="pointer-events-auto absolute bottom-[10%] left-[5%] hidden xl:flex items-center space-x-2.5 rounded-xl border border-white/10 bg-black/30 px-3 py-1.5 backdrop-blur-md"
        >
          <div
            className="flex h-6 w-6 items-center justify-center rounded-lg text-white border border-white/15"
            style={{ backgroundColor: `${currentMode.atmosphere.accentColor}25` }}
          >
            <Coffee className="h-3 w-3" style={{ color: currentMode.atmosphere.accentColor }} />
          </div>
          <div className="text-left text-[10px] leading-tight">
            <span className="font-mono text-[8px] uppercase tracking-wider text-neutral-400 block">
              {currentMode.atmosphere.ambientDetailTitle}
            </span>
            <span className="font-serif italic text-white/80 text-[10px]">
              {currentMode.atmosphere.ambientDetailSubtitle}
            </span>
          </div>
        </div>

        {/* Bottom Right Atmospheric Stamp */}
        <div className="absolute bottom-[10%] right-[5%] hidden xl:flex items-center space-x-1.5 text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-400 opacity-60 pointer-events-none">
          <Clock className="h-3 w-3 text-white/60" />
          <span>{currentMode.atmosphere.archiveLabel}</span>
        </div>
      </div>

      {/* Hero Typography Group with Watermark */}
      <div
        style={{
          transform: `translate3d(${titleOffsetX}px, ${titleOffsetY}px, 0)`,
        }}
        className="relative z-20 flex flex-col items-center justify-center transition-transform duration-300 ease-out max-w-3xl w-full"
      >
        {/* Layered Blurred Devanagari / Watermark Label */}
        <h2
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-serif text-[70px] sm:text-[110px] md:text-[140px] font-bold leading-[0.8] tracking-tighter opacity-[0.06] blur-[1px] select-none pointer-events-none text-white transition-all duration-700"
        >
          {currentMode.atmosphere.watermark}
        </h2>

        {/* Brand Micro Badge */}
        <div className="inline-flex items-center space-x-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-0.5 mb-2.5 backdrop-blur-md shadow-sm">
          <span className="text-[10px] sm:text-[11px] font-mono text-amber-300/90 font-medium uppercase tracking-wider">
            NALLA FM • {currentMode.vibe}
          </span>
        </div>

        {/* Crisp Foreground Editorial Title (Clamp Typography) */}
        <div className="relative flex flex-wrap items-baseline justify-center gap-x-2 sm:gap-x-3.5">
          {currentMode.titleDevanagari && (
            <h1
              className="font-serif font-bold tracking-tighter text-white mix-blend-screen drop-shadow-[0_8px_20px_rgba(0,0,0,0.8)]"
              style={{ fontSize: 'clamp(2rem, 6.5vw, 4.5rem)' }}
            >
              {currentMode.titleDevanagari}
            </h1>
          )}
          <h1
            className="font-extrabold tracking-tighter leading-[0.95] text-white mix-blend-screen drop-shadow-[0_10px_25px_rgba(0,0,0,0.8)]"
            style={{ fontSize: 'clamp(2rem, 6.5vw, 4.5rem)' }}
          >
            {currentMode.titleLatin}
          </h1>
        </div>

        {/* Subtitle / Punchline */}
        <div className="mt-2 flex items-center space-x-2">
          <span className="h-px w-4 sm:w-6 bg-white/20" />
          <span className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.25em] text-neutral-300/90">
            {currentMode.subtitle}
          </span>
          <span className="h-px w-4 sm:w-6 bg-white/20" />
        </div>
      </div>

      {/* Mobile interactive memory button */}
      <div className="relative z-20 mt-1 block md:hidden">
        <button
          onClick={onOpenCustomNoteModal}
          className="inline-flex items-center space-x-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px] font-mono text-neutral-200 backdrop-blur-md transition active:scale-95 shadow-sm"
        >
          <Sparkles className="h-2.5 w-2.5 text-amber-300" />
          <span>Pin Diary Note</span>
        </button>
      </div>
    </div>
  );
};
