import React from 'react';
import { X, BookOpen, Sparkles, Disc, Radio, Flame, Tv } from 'lucide-react';
import { MEMORY_STORIES } from '../data/culturalContent';
import { desiAudioSynth } from '../utils/audioSynth';

interface MemoryArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MemoryArchiveModal: React.FC<MemoryArchiveModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'CassetteTape':
        return <Disc className="w-5 h-5 text-amber-400" />;
      case 'Flame':
        return <Flame className="w-5 h-5 text-orange-400" />;
      case 'Radio':
        return <Radio className="w-5 h-5 text-yellow-400" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-rose-400" />;
      case 'Tv':
      default:
        return <Tv className="w-5 h-5 text-cyan-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative w-full max-w-3xl max-h-[85vh] bg-zinc-950/95 border border-amber-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-10">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-zinc-800 bg-gradient-to-r from-zinc-950 via-amber-950/40 to-zinc-950">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-100 font-yatra">
                यादों का पिटारा • Haryanvi Music Nostalgia
              </h2>
              <p className="text-xs text-zinc-400">
                The Heritage of Sang, Raagni, Cassette Era & Mega DJ Concerts
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 border border-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stories Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {MEMORY_STORIES.map((story) => (
            <div
              key={story.id}
              className="p-4 sm:p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 hover:border-amber-500/40 transition-all shadow-lg group"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-zinc-800 border border-zinc-700">
                    {getIcon(story.iconName)}
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-amber-300 font-tiro">
                      {story.titleHindi}
                    </h3>
                    <p className="text-xs text-zinc-400 font-sans font-medium">
                      {story.title}
                    </p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
                  {story.era}
                </span>
              </div>

              <p className="text-sm text-zinc-300 font-sans mt-2 leading-relaxed">
                {story.description}
              </p>

              {/* Nostalgic Memory Snippet */}
              <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block mb-1">
                  NOSTALGIC MEMORY (पुरानी यादें)
                </span>
                <p className="text-xs text-amber-200/90 font-tiro italic leading-relaxed">
                  "{story.nostalgicMemory}"
                </p>
              </div>

              {/* Cultural Fact */}
              <p className="text-xs text-zinc-400 mt-2 font-sans">
                <strong className="text-zinc-300">Cultural Anchor:</strong> {story.culturalSnippet}
              </p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 bg-zinc-900/90 border-t border-zinc-800 flex items-center justify-between">
          <span className="text-xs text-zinc-400 font-tiro">
            हरियाणा की लोक संस्कृति व संगीत को समर्पित
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs shadow-lg transition-all"
          >
            अखाड़े में लौटें (Back to Live Stage)
          </button>
        </div>

      </div>

    </div>
  );
};
