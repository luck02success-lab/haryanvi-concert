import React, { useState } from 'react';
import { X, Music, Play, ListMusic, Sparkles, Search, Disc3, Flame } from 'lucide-react';
import { Track } from '../types';
import { HARYANVI_TRACKS } from '../data/tracks';

interface PlaylistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTrack: Track;
  onSelectTrack: (track: Track) => void;
  isPlaying: boolean;
}

type FilterCategory = 'all' | 'wedding' | 'dj-akhada' | 'classic-ragni';

export const PlaylistDrawer: React.FC<PlaylistDrawerProps> = ({
  isOpen,
  onClose,
  currentTrack,
  onSelectTrack,
  isPlaying
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');

  if (!isOpen) return null;

  const filteredTracks = HARYANVI_TRACKS.filter((track) => {
    const matchesSearch =
      track.titleHindi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.titleEnglish.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.artist.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      activeCategory === 'all' || track.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-md animate-fadeIn select-none">
      
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md h-full bg-zinc-950/98 border-l border-zinc-800 shadow-2xl flex flex-col p-4 sm:p-6 overflow-hidden z-10">
        
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <ListMusic className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-100 font-tiro">
                अखाड़ा लाइव ट्रैकलिस्ट
              </h2>
              <p className="text-xs text-zinc-400 font-sans">
                {HARYANVI_TRACKS.length} ऑल-टाइम सुपहिट हरियाणवी कंसर्ट गीत
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 border border-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative my-3">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="गाना या गायक खोजें (Search songs, artists)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500/60"
          />
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center gap-1.5 pb-3 overflow-x-auto no-scrollbar text-xs">
          {[
            { id: 'all', label: 'सभी गाने' },
            { id: 'dj-akhada', label: 'डीजे अखाड़ा' },
            { id: 'wedding', label: 'शादी-ब्याह' },
            { id: 'classic-ragni', label: 'सदाबहार रागनी' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as FilterCategory)}
              className={`px-3 py-1 rounded-lg shrink-0 font-medium transition-all ${
                activeCategory === cat.id
                  ? 'bg-amber-500 text-zinc-950 font-bold shadow'
                  : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Tracks List */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2.5">
          {filteredTracks.map((track, idx) => {
            const isSelected = currentTrack.id === track.id;
            return (
              <div
                key={track.id}
                onClick={() => onSelectTrack(track)}
                className={`group flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/15 border-amber-500/70 shadow-lg'
                    : 'bg-zinc-900/60 hover:bg-zinc-900 border-zinc-800/80 hover:border-zinc-700'
                }`}
              >
                {/* Track Album Art / Play Indicator */}
                <div className="relative w-12 h-12 rounded-lg bg-zinc-800 overflow-hidden shrink-0 border border-zinc-700 flex items-center justify-center">
                  <img
                    src={track.coverArt}
                    alt={track.titleEnglish}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className={`absolute inset-0 bg-black/40 flex items-center justify-center ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
                    {isSelected && isPlaying ? (
                      <span className="w-3 h-3 rounded-full bg-amber-400 animate-ping" />
                    ) : (
                      <Play className="w-4 h-4 text-white fill-white" />
                    )}
                  </div>
                </div>

                {/* Track Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className={`text-sm font-bold font-tiro truncate ${isSelected ? 'text-amber-300' : 'text-zinc-100'}`}>
                      {track.titleHindi}
                    </h4>
                    <span className="text-[10px] font-mono text-zinc-500 shrink-0">#{idx + 1}</span>
                  </div>

                  <p className="text-xs text-zinc-400 font-sans truncate">
                    {track.artist}
                  </p>

                  <div className="flex items-center gap-2 text-[10px] text-amber-400/80 font-mono mt-1 truncate">
                    <span>{track.vibe}</span>
                    <span>• {track.duration}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredTracks.length === 0 && (
            <div className="text-center py-10 text-zinc-500 text-xs">
              कोई गाना नहीं मिला। कृपया दूसरा नाम खोजें।
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="pt-3 border-t border-zinc-800 text-center">
          <p className="text-[11px] text-zinc-500 font-tiro flex items-center justify-center gap-1">
            <Disc3 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
            <span>Ahuja 500W सॉलिड स्टेट लाइव कंसर्ट इंजन</span>
          </p>
        </div>

      </div>
    </div>
  );
};
