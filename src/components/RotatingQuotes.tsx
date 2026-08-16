import React, { useState, useEffect } from 'react';
import { Quote, ChevronLeft, ChevronRight, Sparkles, Clock, Volume2 } from 'lucide-react';
import { NostalgicQuote } from '../types';
import { NOSTALGIC_QUOTES } from '../data/culturalContent';
import { desiAudioSynth } from '../utils/audioSynth';

interface RotatingQuotesProps {
  onQuoteClick?: () => void;
}

export const RotatingQuotes: React.FC<RotatingQuotesProps> = ({ onQuoteClick }) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);

  const durationMs = 6000; // 6 seconds per quote

  useEffect(() => {
    if (isPaused) return;

    const intervalStep = 100;
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setCurrentIndex((curr) => (curr + 1) % NOSTALGIC_QUOTES.length);
          return 0;
        }
        return prev + (intervalStep / durationMs) * 100;
      });
    }, intervalStep);

    return () => clearInterval(progressInterval);
  }, [isPaused, durationMs]);

  const handleNext = () => {
    desiAudioSynth.playChimta(0.3);
    setCurrentIndex((curr) => (curr + 1) % NOSTALGIC_QUOTES.length);
    setProgress(0);
  };

  const handlePrev = () => {
    desiAudioSynth.playChimta(0.3);
    setCurrentIndex((curr) => (curr - 1 + NOSTALGIC_QUOTES.length) % NOSTALGIC_QUOTES.length);
    setProgress(0);
  };

  const current = NOSTALGIC_QUOTES[currentIndex];

  return (
    <div
      id="rotating-nostalgic-quotes-card"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full max-w-4xl mx-auto my-3 px-4"
    >
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-zinc-900/90 via-zinc-900/95 to-zinc-900/90 border border-amber-500/30 p-4 sm:p-5 backdrop-blur-xl shadow-xl">
        
        {/* Progress Bar Top */}
        <div className="absolute top-0 inset-x-0 h-1 bg-zinc-800">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          
          {/* Quote Content */}
          <div className="flex-1 pr-2">
            <div className="flex items-center gap-2 mb-2">
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-widest">
                <Sparkles className="w-3 h-3" /> {current.tag}
              </span>
              <span className="text-xs text-zinc-400 font-medium">
                {current.yearContext}
              </span>
              <span className="text-zinc-600 text-xs">•</span>
              <span className="text-xs text-amber-400/90 font-tiro font-semibold">
                {current.authorOrVibe}
              </span>
            </div>

            {/* Hindi Nostalgic Statement */}
            <p className="text-sm sm:text-base md:text-lg font-tiro text-zinc-100 font-semibold leading-relaxed tracking-wide">
              {current.hindi}
            </p>

            {/* English Context Translation */}
            <p className="text-xs text-zinc-400 mt-1 font-sans italic">
              {current.english}
            </p>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-2 self-end md:self-center shrink-0">
            <button
              id="prev-quote-btn"
              onClick={handlePrev}
              title="Previous Nostalgic Memory"
              className="p-2 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-amber-400 border border-zinc-700 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-xs font-mono font-bold text-zinc-400 px-1">
              {currentIndex + 1} / {NOSTALGIC_QUOTES.length}
            </span>

            <button
              id="next-quote-btn"
              onClick={handleNext}
              title="Next Nostalgic Memory"
              className="p-2 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-amber-400 border border-zinc-700 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
