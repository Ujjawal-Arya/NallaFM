/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Coffee, Copy, Check } from 'lucide-react';
import { ModeConfig } from '../config/modes';
import { YouTubeTrackInfo } from './YouTubePlayerBridge';

interface CustomNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveNote: (note: string) => void;
  currentNote: string;
}

export const CustomNoteModal: React.FC<CustomNoteModalProps> = ({
  isOpen,
  onClose,
  onSaveNote,
  currentNote,
}) => {
  const [noteText, setNoteText] = useState(currentNote);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (noteText.trim()) {
      onSaveNote(noteText.trim());
      localStorage.setItem('genz_custom_memory_note', noteText.trim());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0c0603]/95 p-5 sm:p-6 shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-white">Pin 2 AM Thought</h3>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded-full"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <p className="text-xs text-neutral-300 font-sans">
            Write a line from your memory or late-night thoughts. It will be pinned as a live note on your screen.
          </p>

          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            rows={3}
            maxLength={100}
            placeholder="e.g. Kaam kal karenge... bas ek gaana aur."
            className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-xs text-white placeholder-neutral-500 focus:border-white/30 focus:outline-none"
          />

          <div className="flex justify-between items-center text-[10px] font-mono text-neutral-400">
            <span>{noteText.length}/100 CHARS</span>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-3 py-1.5 text-neutral-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-white px-4 py-1.5 font-semibold text-black hover:bg-neutral-200 shadow-md transition active:scale-95"
              >
                Pin Note
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const copyUpi = () => {
    navigator.clipboard.writeText('9931819705@amazonpay');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0c0603]/95 p-5 sm:p-6 shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center space-x-2">
            <Coffee className="h-4 w-4 text-amber-400" />
            <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-white">Support Aesthetic Archives</h3>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded-full"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3.5 text-xs leading-relaxed text-neutral-300">
          <p>
            Nalla FM is a passion project built for late-night music lovers, nostalgic souls, and 2 AM thinkers.
          </p>
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-center">
            <p className="font-mono text-xs uppercase tracking-wider text-amber-300 font-semibold">
              ☕ Buy Us a Cutting Chai
            </p>
            <p className="mt-1 text-[11px] font-mono text-neutral-400">
              UPI: <span className="text-white font-medium">9931819705@amazonpay</span>
            </p>
            <button
              onClick={copyUpi}
              className="mt-3 inline-flex items-center space-x-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white hover:bg-white/20 border border-white/15 transition active:scale-95"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'UPI copied ✓' : 'Copy UPI'}</span>
            </button>
          </div>
          <p className="text-center text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
            No ads • No algorithms • Pure nostalgia
          </p>
        </div>
      </div>
    </div>
  );
};

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTrackInfo?: YouTubeTrackInfo | null;
  currentMode: ModeConfig;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  currentTrackInfo,
  currentMode,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const trackTitle = currentTrackInfo?.title || currentMode.title;
  const trackArtist = currentTrackInfo?.artist || currentMode.vibe;
  const trackCover = currentTrackInfo?.cover || currentMode.bgImage;

  const shareText = `Listening to "${trackTitle}" by ${trackArtist} on Nalla FM 📻\n"Kaam Nahi, Gaane Hain."\n${window.location.href}`;

  const copyShare = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0c0603]/95 p-5 sm:p-6 shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-white">Share Session Vibe</h3>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded-full"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Aesthetic Preview Card */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-left shadow-lg">
          <div className="flex items-center space-x-3">
            <img
              src={trackCover}
              alt={trackTitle}
              className="h-12 w-12 rounded-xl object-cover border border-white/10"
            />
            <div className="min-w-0 flex-1">
              <span className="text-[9px] font-mono uppercase tracking-widest text-amber-300 block">
                NOW PLAYING • {currentMode.title}
              </span>
              <p className="truncate text-xs font-semibold text-white">
                {trackTitle}
              </p>
              <p className="truncate text-[10px] text-neutral-400 font-mono">
                {trackArtist}
              </p>
            </div>
          </div>
          <p className="mt-3 border-t border-white/10 pt-2 font-serif text-xs italic text-neutral-300">
            "{currentMode.quotes[0] || 'Kaam nahi, gaane hain.'}"
          </p>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={copyShare}
            className="flex flex-1 items-center justify-center space-x-2 rounded-full bg-white py-2 text-xs font-semibold text-black hover:bg-neutral-200 transition active:scale-95 shadow-md"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied Link to Clipboard' : 'Copy Session Link'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
