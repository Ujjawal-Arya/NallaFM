/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  X,
  Volume2,
  Search,
  Music,
  Heart,
  ListMusic,
  Trash2,
  Play,
} from 'lucide-react';
import { ModeConfig, ModeId } from '../config/modes';
import { YouTubeTrackInfo } from './YouTubePlayerBridge';

export interface LikedTrack {
  videoId: string;
  title: string;
  artist: string;
  cover: string;
  modeId?: string;
  duration?: number;
  likedAt: number;
}

interface PlaylistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentMode: ModeConfig;
  onSelectMode?: (modeId: ModeId) => void;
  currentTrackInfo?: YouTubeTrackInfo | null;
  isPlaying: boolean;
  onSelectTrackIndex: (index: number) => void;
  likedSongs: LikedTrack[];
  onPlayLikedTrack: (track: LikedTrack) => void;
  onRemoveLikedSong: (videoId: string) => void;
}

export const PlaylistDrawer: React.FC<PlaylistDrawerProps> = ({
  isOpen,
  onClose,
  currentMode,
  currentTrackInfo,
  isPlaying,
  onSelectTrackIndex,
  likedSongs,
  onPlayLikedTrack,
  onRemoveLikedSong,
}) => {
  const [activeTab, setActiveTab] = useState<'queue' | 'liked'>('queue');
  const [searchQuery, setSearchQuery] = useState<string>('');

  if (!isOpen) return null;

  const hasPlaylistConfig = Boolean(currentMode.playlistId && currentMode.playlistId.trim().length > 0);
  const videoIds = currentTrackInfo?.videoIds || [];
  const currentActiveIndex = currentTrackInfo?.playlistIndex ?? 0;
  const hasLoadedTracks = videoIds.length > 0;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/70 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Slide-in Drawer Container */}
      <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-white/15 bg-[#0b0604]/95 p-4 sm:p-6 shadow-2xl backdrop-blur-3xl transition-transform duration-300 ease-out animate-in slide-in-from-right">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div>
            <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-neutral-400">
              Music Archives
            </span>
            <div className="flex items-center space-x-2 mt-0.5">
              <span className="text-lg">{currentMode.iconSymbol}</span>
              <h2 className="text-xl font-bold tracking-tight text-white font-serif">
                {currentMode.title}
              </h2>
              <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider text-neutral-300">
                {currentMode.vibe}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-neutral-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Close Drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Selector: Queue vs Liked Songs */}
        <div className="mt-3.5 flex rounded-xl border border-white/10 bg-white/5 p-1">
          <button
            onClick={() => setActiveTab('queue')}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-1.5 rounded-lg text-xs font-medium transition ${
              activeTab === 'queue'
                ? 'bg-white/15 text-white font-semibold shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <ListMusic className="h-3.5 w-3.5" />
            <span>Current Queue</span>
            {hasLoadedTracks && (
              <span className="ml-1 text-[10px] font-mono text-neutral-400">
                ({videoIds.length})
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('liked')}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-1.5 rounded-lg text-xs font-medium transition ${
              activeTab === 'liked'
                ? 'bg-rose-500/20 text-rose-300 font-semibold shadow-sm border border-rose-500/30'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${likedSongs.length > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>Liked Songs</span>
            <span className="ml-1 rounded-full bg-white/10 px-1.5 py-0.2 text-[9.5px] font-mono text-rose-300">
              {likedSongs.length}
            </span>
          </button>
        </div>

        {/* Search / Filter bar */}
        <div className="mt-3 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500" />
          <input
            type="text"
            placeholder={activeTab === 'queue' ? "Search tracks in queue..." : "Search liked songs..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-xs text-white placeholder-neutral-500 focus:border-white/30 focus:outline-none backdrop-blur-md"
          />
        </div>

        {/* Content Section */}
        <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
          
          {/* TAB 1: Current Queue */}
          {activeTab === 'queue' && (
            <>
              {!hasPlaylistConfig ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-center mt-6">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 shadow-xl mb-3"
                    style={{ backgroundColor: `${currentMode.atmosphere.accentColor}20` }}
                  >
                    <Music className="h-5 w-5 opacity-80" style={{ color: currentMode.atmosphere.accentColor }} />
                  </div>
                  <h3 className="text-sm font-semibold text-white font-serif">
                    Playlist coming soon.
                  </h3>
                  <p className="mt-1 text-xs text-neutral-400 font-mono">
                    {currentMode.title} • {currentMode.vibe}
                  </p>
                </div>
              ) : hasLoadedTracks ? (
                videoIds.map((vId, idx) => {
                  const isActive = idx === currentActiveIndex;
                  const isMatch =
                    !searchQuery ||
                    `track ${idx + 1}`.includes(searchQuery.toLowerCase()) ||
                    vId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (isActive && currentTrackInfo?.title?.toLowerCase().includes(searchQuery.toLowerCase()));

                  if (!isMatch) return null;

                  const trackTitle = isActive && currentTrackInfo?.title
                    ? currentTrackInfo.title
                    : `Track ${idx + 1 < 10 ? '0' : ''}${idx + 1}`;
                  const trackAuthor = isActive && currentTrackInfo?.artist
                    ? currentTrackInfo.artist
                    : `${currentMode.title} Session`;
                  const trackThumb = `https://img.youtube.com/vi/${vId}/hqdefault.jpg`;

                  return (
                    <div
                      key={`${vId}-${idx}`}
                      onClick={() => onSelectTrackIndex(idx)}
                      className={`group flex cursor-pointer items-center justify-between rounded-2xl border p-2.5 transition-all duration-200 ${
                        isActive
                          ? 'border-white/25 bg-white/10 shadow-lg'
                          : 'border-white/5 bg-white/[0.02] hover:border-white/15 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center space-x-3 min-w-0 flex-1">
                        {/* Thumbnail */}
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-neutral-900 border border-white/10">
                          <img
                            src={trackThumb}
                            alt={trackTitle}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                          {isActive && isPlaying && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                              <Volume2 className="h-4 w-4 text-white animate-pulse" />
                            </div>
                          )}
                        </div>

                        {/* Title & Channel */}
                        <div className="min-w-0 flex-1 pr-3">
                          <h4
                            className={`truncate text-xs font-semibold ${
                              isActive ? 'text-white' : 'text-neutral-200 group-hover:text-white'
                            }`}
                          >
                            {trackTitle}
                          </h4>
                          <p className="truncate font-mono text-[10.5px] text-neutral-400 mt-0.5">
                            {trackAuthor}
                          </p>
                        </div>
                      </div>

                      {/* Active playing indicator */}
                      {isActive && (
                        <div className="flex items-center space-x-1 shrink-0 pl-1">
                          {isPlaying ? (
                            <div className="flex space-x-0.5 items-end h-3.5">
                              <div className="w-[2px] h-3.5 bg-white animate-pulse" />
                              <div className="w-[2px] h-2 bg-white animate-pulse delay-75" />
                              <div className="w-[2px] h-3 bg-white animate-pulse delay-150" />
                            </div>
                          ) : (
                            <span className="font-mono text-[9px] uppercase tracking-wider text-neutral-400 bg-white/10 px-2 py-0.5 rounded-full border border-white/10">
                              Paused
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-center mt-6">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 shadow-xl mb-3"
                    style={{ backgroundColor: `${currentMode.atmosphere.accentColor}20` }}
                  >
                    <Music className="h-5 w-5 animate-pulse" style={{ color: currentMode.atmosphere.accentColor }} />
                  </div>
                  <h3 className="text-sm font-semibold text-white font-serif">
                    Connecting to {currentMode.title}...
                  </h3>
                  <p className="mt-1 text-xs text-neutral-400 font-mono">
                    Synchronizing playlist tracks
                  </p>
                </div>
              )}
            </>
          )}

          {/* TAB 2: Liked Songs Section */}
          {activeTab === 'liked' && (
            <>
              {likedSongs.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] p-8 text-center mt-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/10 shadow-xl mb-3">
                    <Heart className="h-5 w-5 text-rose-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-white font-serif">
                    No favourites yet ❤️
                  </h3>
                  <p className="mt-1.5 text-xs text-neutral-400 font-mono max-w-[220px]">
                    Click the heart icon on any playing song to save it here.
                  </p>
                </div>
              ) : (
                likedSongs
                  .filter((song) => {
                    if (!searchQuery) return true;
                    const q = searchQuery.toLowerCase();
                    return (
                      song.title.toLowerCase().includes(q) ||
                      song.artist.toLowerCase().includes(q) ||
                      song.videoId.toLowerCase().includes(q)
                    );
                  })
                  .map((song) => {
                    const isCurrentlyPlayingThis = currentTrackInfo?.videoId === song.videoId;
                    return (
                      <div
                        key={song.videoId}
                        className={`group flex items-center justify-between rounded-2xl border p-2.5 transition-all duration-200 ${
                          isCurrentlyPlayingThis
                            ? 'border-rose-500/40 bg-rose-950/20 shadow-lg'
                            : 'border-white/5 bg-white/[0.02] hover:border-white/15 hover:bg-white/5'
                        }`}
                      >
                        {/* Left: Thumbnail & Info */}
                        <div
                          className="flex items-center space-x-3 min-w-0 flex-1 cursor-pointer"
                          onClick={() => onPlayLikedTrack(song)}
                        >
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-neutral-900 border border-white/10">
                            <img
                              src={song.cover || `https://img.youtube.com/vi/${song.videoId}/hqdefault.jpg`}
                              alt={song.title}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                            {isCurrentlyPlayingThis && isPlaying && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                <Volume2 className="h-4 w-4 text-white animate-pulse" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1 pr-2">
                            <h4
                              className={`truncate text-xs font-semibold ${
                                isCurrentlyPlayingThis ? 'text-rose-200' : 'text-neutral-200 group-hover:text-white'
                              }`}
                            >
                              {song.title}
                            </h4>
                            <p className="truncate font-mono text-[10.5px] text-neutral-400 mt-0.5">
                              {song.artist}
                            </p>
                          </div>
                        </div>

                        {/* Right: Quick Play & Remove/Unlike Buttons */}
                        <div className="flex items-center space-x-1 shrink-0">
                          <button
                            onClick={() => onPlayLikedTrack(song)}
                            className="p-1.5 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition"
                            title="Play this song"
                            aria-label="Play song"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveLikedSong(song.videoId);
                            }}
                            className="p-1.5 rounded-full text-rose-400/80 hover:text-rose-300 hover:bg-rose-500/10 transition"
                            title="Remove from favourites"
                            aria-label="Remove from favourites"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-neutral-400">
          <span>{activeTab === 'queue' ? `${currentMode.vibe} Stream` : 'Your Saved Favourites'}</span>
          <span>
            {activeTab === 'queue'
              ? hasPlaylistConfig
                ? hasLoadedTracks
                  ? `${videoIds.length} tracks in queue`
                  : 'Connecting...'
                : 'Playlist coming soon'
              : `${likedSongs.length} favourite ${likedSongs.length === 1 ? 'song' : 'songs'}`}
          </span>
        </div>
      </aside>
    </>
  );
};
