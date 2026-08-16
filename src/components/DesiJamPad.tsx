import React, { useEffect, useState, useCallback } from 'react';
import { Sparkles, Zap, Volume2, Music, Flame } from 'lucide-react';
import { JAM_PAD_BUTTONS } from '../data/culturalContent';
import { JamPadButton } from '../types';
import { desiAudioSynth } from '../utils/audioSynth';

interface DesiJamPadProps {
  onTriggerBassHit: () => void;
}

export const DesiJamPad: React.FC<DesiJamPadProps> = ({ onTriggerBassHit }) => {
  const [activePadId, setActivePadId] = useState<string | null>(null);
  const [lastActionText, setLastActionText] = useState<string>('कीबोर्ड बटन (D, T, W, B, C, S, N) दबाएं या क्लिक करें');

  const triggerPad = useCallback((pad: JamPadButton) => {
    setActivePadId(pad.id);
    setLastActionText(`${pad.nameHindi} • ${pad.nameEnglish}`);
    desiAudioSynth.triggerSoundByType(pad.soundType);

    if (pad.soundType === 'bass-drop' || pad.soundType === 'dholak-bass') {
      onTriggerBassHit();
    }

    setTimeout(() => {
      setActivePadId(null);
    }, 250);
  }, [onTriggerBassHit]);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      const key = e.key.toUpperCase();
      const matchedPad = JAM_PAD_BUTTONS.find(
        (pad) => pad.key === key || (key === '1' && pad.id === 'dholak-bass')
      );

      if (matchedPad) {
        e.preventDefault();
        triggerPad(matchedPad);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerPad]);

  return (
    <div id="desi-jam-pad-container" className="relative w-full max-w-5xl mx-auto my-4 px-3 sm:px-4">
      
      {/* Header for the Jam Pad */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mb-3 px-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-100 font-yatra flex items-center gap-2">
              देसी ताल & हुड़दंग पैड <span className="text-xs font-rajdhani font-semibold text-amber-400 uppercase tracking-wider">(Interactive Live Beats)</span>
            </h2>
            <p className="text-xs text-zinc-400">
              Live Concert Soundboard • Click any button or press keyboard hotkeys!
            </p>
          </div>
        </div>

        {/* Live Active Feedback Banner */}
        <div className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-xs font-tiro text-amber-300 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span>{lastActionText}</span>
        </div>
      </div>

      {/* Grid of Jam Pad Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 sm:gap-3">
        {JAM_PAD_BUTTONS.map((pad) => {
          const isActive = activePadId === pad.id;
          return (
            <button
              key={pad.id}
              id={`jampad-btn-${pad.id}`}
              onClick={() => triggerPad(pad)}
              className={`relative flex flex-col items-center justify-between p-3 rounded-xl border transition-all duration-150 transform select-none ${
                isActive
                  ? 'scale-95 bg-gradient-to-b ' + pad.color + ' border-amber-300 shadow-2xl text-white'
                  : 'bg-zinc-900/90 hover:bg-zinc-850 border-zinc-800 hover:border-amber-500/40 text-zinc-200 hover:shadow-lg'
              }`}
              style={{
                boxShadow: isActive ? `0 0 20px ${pad.glowColor}` : undefined
              }}
            >
              {/* Hotkey Badge */}
              <div className="w-full flex items-center justify-between">
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isActive ? 'bg-black/40 text-white' : 'bg-zinc-800 text-amber-400 border border-zinc-700'
                }`}>
                  [{pad.key}]
                </span>
                {pad.soundType === 'cash-shower' && (
                  <span className="text-xs animate-bounce">💸</span>
                )}
                {pad.soundType === 'whistle' && (
                  <span className="text-xs">🎺</span>
                )}
                {pad.soundType === 'dholak-bass' && (
                  <span className="text-xs">🥁</span>
                )}
              </div>

              {/* Pad Title Hindi */}
              <div className="my-2 text-center">
                <span className="block text-xs sm:text-sm font-bold font-tiro leading-tight">
                  {pad.nameHindi}
                </span>
                <span className="block text-[10px] text-zinc-400 font-sans mt-0.5 leading-none truncate max-w-[90px]">
                  {pad.nameEnglish}
                </span>
              </div>

              {/* Trigger Indicator */}
              <div className="w-full flex items-center justify-center">
                <span className={`text-[9px] font-mono uppercase tracking-wider ${isActive ? 'text-white font-bold' : 'text-zinc-500'}`}>
                  {isActive ? 'TRIGGERED!' : 'PRESS ' + pad.key}
                </span>
              </div>
            </button>
          );
        })}
      </div>

    </div>
  );
};
