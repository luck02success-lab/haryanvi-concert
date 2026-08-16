import React, { useState } from 'react';
import { Sparkles, Info, Volume2 } from 'lucide-react';
import { SLANG_PHRASES } from '../data/culturalContent';
import { SlangPhrase } from '../types';
import { desiAudioSynth } from '../utils/audioSynth';

export const CulturalSlangBar: React.FC = () => {
  const [selectedSlang, setSelectedSlang] = useState<SlangPhrase | null>(null);

  const handleSlangClick = (slang: SlangPhrase) => {
    setSelectedSlang(slang);
    desiAudioSynth.playDholakSlap(0.5);
  };

  return (
    <div id="cultural-slang-section" className="relative w-full max-w-5xl mx-auto my-3 px-3 sm:px-4">
      
      {/* Title & Pill Container */}
      <div className="p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span className="text-xs font-bold text-amber-300 font-yatra">
              हरियाणवी अखाड़ा बोल व मुहावरे (Desi Slangs & Heritage)
            </span>
          </div>
          <span className="text-[10px] text-zinc-400 font-sans">
            क्लिक कर अर्थ व किस्सा जानें
          </span>
        </div>

        {/* Slang Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {SLANG_PHRASES.map((slang, idx) => {
            const isSelected = selectedSlang?.phrase === slang.phrase;
            return (
              <button
                key={idx}
                id={`slang-pill-${idx}`}
                onClick={() => handleSlangClick(slang)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-tiro font-semibold transition-all border shrink-0 ${
                  isSelected
                    ? 'bg-amber-500 text-zinc-950 border-amber-400 shadow-md shadow-amber-500/20 font-bold scale-105'
                    : 'bg-zinc-900/90 text-zinc-300 hover:text-amber-300 border-zinc-800 hover:border-amber-500/40'
                }`}
              >
                {slang.phrase}
              </button>
            );
          })}
        </div>

        {/* Active Slang Details Card (if selected) */}
        {selectedSlang && (
          <div className="mt-3 p-3 rounded-xl bg-gradient-to-r from-amber-500/10 via-zinc-900 to-zinc-900 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 animate-fadeIn">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-amber-400 font-tiro">
                  {selectedSlang.phrase}
                </span>
                <span className="text-xs text-zinc-400 font-mono">
                  ({selectedSlang.hindi})
                </span>
                <span className="text-xs text-amber-200 font-medium font-sans">
                  — {selectedSlang.meaning}
                </span>
              </div>
              <p className="text-xs text-zinc-300 mt-1 font-sans">
                {selectedSlang.culturalNote}
              </p>
            </div>

            <button
              onClick={() => setSelectedSlang(null)}
              className="text-xs text-zinc-400 hover:text-zinc-200 px-2 py-1 rounded bg-zinc-800 border border-zinc-700 self-end sm:self-center shrink-0"
            >
              बंद करें (Close)
            </button>
          </div>
        )}

      </div>

    </div>
  );
};
