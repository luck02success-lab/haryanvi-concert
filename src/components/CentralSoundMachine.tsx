import React, { useState, useEffect } from 'react';
import { Disc, Radio, Volume2, Sparkles, Zap, Activity } from 'lucide-react';
import { Track } from '../types';
import { desiAudioSynth } from '../utils/audioSynth';

interface CentralSoundMachineProps {
  currentTrack: Track;
  isPlaying: boolean;
  onPlayPause: () => void;
  onTriggerSound: (soundType: string) => void;
  bassLevel: number; // 0 to 100
}

export const CentralSoundMachine: React.FC<CentralSoundMachineProps> = ({
  currentTrack,
  isPlaying,
  onPlayPause,
  onTriggerSound,
  bassLevel
}) => {
  // Analog controls state
  const [bassDial, setBassDial] = useState<number>(75);
  const [trebleDial, setTrebleDial] = useState<number>(60);
  const [echoDial, setEchoDial] = useState<number>(40);
  const [vuNeedleLeft, setVuNeedleLeft] = useState<number>(-20);
  const [vuNeedleRight, setVuNeedleRight] = useState<number>(-20);
  const [isHornPulsing, setIsHornPulsing] = useState<boolean>(false);

  // Dynamic VU Meter physics linked with real-time audio synth peak
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        const peak = desiAudioSynth.getAudioPeak();
        const peakFactor = Math.min(1, peak / 60);
        const targetLeft = Math.min(35, -20 + (bassDial / 100) * 35 + peakFactor * 25 + (Math.random() * 8));
        const targetRight = Math.min(35, -20 + (trebleDial / 100) * 30 + peakFactor * 20 + (Math.random() * 8));
        setVuNeedleLeft(targetLeft);
        setVuNeedleRight(targetRight);
      }, 70);
    } else {
      setVuNeedleLeft(-25);
      setVuNeedleRight(-25);
    }
    return () => clearInterval(interval);
  }, [isPlaying, bassDial, trebleDial]);

  const handleHornClick = (side: 'left' | 'right') => {
    setIsHornPulsing(true);
    desiAudioSynth.playAhujaWhistle();
    onTriggerSound('whistle');
    setTimeout(() => setIsHornPulsing(false), 400);
  };

  const handleDholakClick = () => {
    desiAudioSynth.playDholakBass();
    onTriggerSound('dholak-bass');
  };

  const handleSlapClick = () => {
    desiAudioSynth.playDholakSlap();
    onTriggerSound('dholak-slap');
  };

  return (
    <div id="central-sound-machine-wrapper" className="relative w-full max-w-5xl mx-auto my-2 sm:my-4 px-2 sm:px-4 select-none">
      
      {/* Decorative Stage Trusses & Lighting Glow */}
      <div className="absolute -top-6 inset-x-8 h-12 bg-amber-500/10 blur-2xl rounded-full pointer-events-none" />
      
      <div className="relative flex flex-col items-center">
        
        {/* TOP BANNER: Vintage Stage Pandal Plaque */}
        <div className="flex items-center justify-between w-full max-w-2xl px-6 py-2 rounded-t-2xl bg-gradient-to-r from-zinc-900 via-amber-950/70 to-zinc-900 border-t border-x border-amber-500/30 shadow-lg">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span className="text-[11px] sm:text-xs font-rajdhani font-bold tracking-widest text-amber-300 uppercase">
              AHUJA SSA-5000 • 500W HIGH-POWER AMPLIFIER
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] sm:text-[11px] font-tiro text-zinc-400">
              पंडाल अखाड़ा साउंड सिस्टम
            </span>
            <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded">
              230V AC
            </span>
          </div>
        </div>

        {/* MAIN CONSOLE CONTAINER (Amplifier + Flanking Horns) */}
        <div className="relative w-full flex flex-col lg:flex-row items-center justify-center gap-4 p-4 sm:p-6 rounded-2xl bg-zinc-950/90 border border-zinc-800 shadow-2xl backdrop-blur-xl">
          
          {/* LEFT VINTAGE AHUJA HORN (चोंगा) */}
          <div className="hidden lg:flex flex-col items-center group cursor-pointer" onClick={() => handleHornClick('left')}>
            <div className="relative flex items-center justify-center">
              {/* Animated sound wave ripples when pulsing */}
              {(isHornPulsing || isPlaying) && (
                <div className="absolute -left-4 w-28 h-28 rounded-full border border-amber-500/40 animate-ping pointer-events-none" />
              )}
              {/* Horn Cone SVG */}
              <div className={`relative w-28 h-32 flex items-center justify-center transition-transform duration-200 ${isHornPulsing ? 'scale-110 rotate-[-4deg]' : 'group-hover:scale-105'}`}>
                <svg viewBox="0 0 120 140" className="w-full h-full drop-shadow-[0_10px_15px_rgba(0,0,0,0.8)]">
                  {/* Outer Bell */}
                  <ellipse cx="40" cy="70" rx="35" ry="55" fill="url(#hornMetal)" stroke="#71717a" strokeWidth="2" />
                  <ellipse cx="40" cy="70" rx="28" ry="46" fill="#18181b" stroke="#3f3f46" strokeWidth="1.5" />
                  <ellipse cx="40" cy="70" rx="14" ry="24" fill="#09090b" />
                  {/* Central Phase Plug */}
                  <ellipse cx="40" cy="70" rx="6" ry="10" fill="#f59e0b" />
                  {/* Horn Throat Tube */}
                  <path d="M 68 45 L 115 55 L 115 85 L 68 95 Z" fill="url(#hornBody)" stroke="#52525b" strokeWidth="1" />
                  {/* Rear Driver Unit */}
                  <rect x="105" y="50" width="15" height="40" rx="3" fill="#27272a" stroke="#71717a" strokeWidth="1.5" />
                  {/* Mounting Bracket */}
                  <path d="M 90 90 L 90 125 L 80 135" stroke="#f59e0b" strokeWidth="3" fill="none" />
                  {/* Marigold Garland Strand */}
                  <circle cx="32" cy="22" r="4" fill="#f97316" />
                  <circle cx="25" cy="38" r="4" fill="#eab308" />
                  <circle cx="22" cy="58" r="4" fill="#f97316" />
                  <circle cx="23" cy="80" r="4" fill="#eab308" />
                  <circle cx="28" cy="102" r="4" fill="#f97316" />
                  <circle cx="38" cy="118" r="4" fill="#eab308" />

                  <defs>
                    <linearGradient id="hornMetal" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#71717a" />
                      <stop offset="50%" stopColor="#27272a" />
                      <stop offset="100%" stopColor="#52525b" />
                    </linearGradient>
                    <linearGradient id="hornBody" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#3f3f46" />
                      <stop offset="50%" stopColor="#71717a" />
                      <stop offset="100%" stopColor="#27272a" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
            <span className="mt-1 text-[10px] font-rajdhani font-bold text-amber-400 group-hover:text-amber-300 uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3 h-3" /> AHUJA HORN L
            </span>
            <span className="text-[9px] text-zinc-500 font-tiro">क्लिक कर बजाएं (Whistle)</span>
          </div>

          {/* CENTER VINTAGE AMPLIFIER & CASSETTE DECK UNIT */}
          <div className="flex-1 w-full max-w-2xl bg-gradient-to-b from-zinc-900 via-zinc-900/95 to-zinc-950 rounded-xl border-2 border-zinc-700/80 p-4 sm:p-5 shadow-2xl relative overflow-hidden">
            
            {/* Brushed metal decorative highlight */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
            
            {/* Top Row: Authentic Brand Badge & Dual Analog VU Meters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center pb-4 border-b border-zinc-800">
              
              {/* Left VU Meter */}
              <div className="flex flex-col items-center bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 shadow-inner">
                <div className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider mb-1 flex items-center justify-between w-full">
                  <span>VU LEFT - CH 1</span>
                  <span className="text-amber-500 text-[8px] font-bold">dB</span>
                </div>
                {/* Meter Dial Visual */}
                <div className="relative w-full h-14 bg-gradient-to-b from-amber-100/90 to-amber-200/90 rounded border border-zinc-600 overflow-hidden flex items-end justify-center shadow-inner">
                  {/* Calibrated scale markings */}
                  <div className="absolute top-1 inset-x-2 flex justify-between text-[7px] font-mono text-zinc-800 select-none">
                    <span>-20</span>
                    <span>-10</span>
                    <span>-5</span>
                    <span>0</span>
                    <span className="text-red-600 font-bold">+3</span>
                  </div>
                  {/* Colored zone arc */}
                  <div className="absolute top-3.5 right-1 w-8 h-1.5 bg-red-600/40 rounded" />
                  {/* Moving Needle */}
                  <div
                    className="absolute bottom-0 w-0.5 h-12 bg-red-600 origin-bottom transition-transform duration-75 shadow-sm"
                    style={{ transform: `rotate(${vuNeedleLeft}deg)` }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 -ml-0.5 -mt-0.5" />
                  </div>
                  {/* Vintage Warm Amber Backlight Glow */}
                  <div className="absolute inset-0 bg-amber-500/15 pointer-events-none" />
                </div>
              </div>

              {/* Center Brand Plate & Status LEDs */}
              <div className="flex flex-col items-center justify-center text-center px-2">
                <div className="px-3 py-1 rounded bg-zinc-800 border border-zinc-600 shadow">
                  <div className="text-base sm:text-lg font-black tracking-widest text-amber-400 font-rajdhani leading-tight">
                    AHUJA
                  </div>
                  <div className="text-[8px] tracking-widest text-zinc-300 font-mono">
                    SOLID STATE 500W
                  </div>
                </div>

                {/* Overload & Power LED Indicators */}
                <div className="flex items-center gap-4 mt-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full transition-colors ${isPlaying ? 'bg-red-500 shadow-[0_0_8px_#ef4444] animate-pulse' : 'bg-red-950'}`} />
                    <span className="text-[9px] font-mono font-bold text-zinc-300">OVERLOAD</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                    <span className="text-[9px] font-mono font-bold text-zinc-300">POWER ON</span>
                  </div>
                </div>
              </div>

              {/* Right VU Meter */}
              <div className="flex flex-col items-center bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 shadow-inner">
                <div className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider mb-1 flex items-center justify-between w-full">
                  <span>VU RIGHT - CH 2</span>
                  <span className="text-amber-500 text-[8px] font-bold">dB</span>
                </div>
                {/* Meter Dial Visual */}
                <div className="relative w-full h-14 bg-gradient-to-b from-amber-100/90 to-amber-200/90 rounded border border-zinc-600 overflow-hidden flex items-end justify-center shadow-inner">
                  <div className="absolute top-1 inset-x-2 flex justify-between text-[7px] font-mono text-zinc-800 select-none">
                    <span>-20</span>
                    <span>-10</span>
                    <span>-5</span>
                    <span>0</span>
                    <span className="text-red-600 font-bold">+3</span>
                  </div>
                  <div className="absolute top-3.5 right-1 w-8 h-1.5 bg-red-600/40 rounded" />
                  <div
                    className="absolute bottom-0 w-0.5 h-12 bg-red-600 origin-bottom transition-transform duration-75 shadow-sm"
                    style={{ transform: `rotate(${vuNeedleRight}deg)` }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 -ml-0.5 -mt-0.5" />
                  </div>
                  <div className="absolute inset-0 bg-amber-500/15 pointer-events-none" />
                </div>
              </div>

            </div>

            {/* Middle Row: Spinning Mor Music Retro Cassette & Song Hook Highlight */}
            <div className="my-3 p-3 rounded-xl bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              
              {/* Spinning Cassette / Reel Visual */}
              <div className="flex items-center gap-3">
                <div className="relative w-16 h-12 bg-zinc-800 rounded border border-amber-600/50 p-1 flex items-center justify-between shadow-inner">
                  {/* Left Spool */}
                  <div className={`w-5 h-5 rounded-full bg-zinc-950 border-2 border-dashed border-amber-400 flex items-center justify-center ${isPlaying ? 'animate-spin' : ''}`}>
                    <div className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  </div>
                  {/* Cassette Center Window */}
                  <div className="flex-1 px-1 text-center">
                    <span className="text-[7px] font-mono font-bold text-amber-300 block leading-tight">MOR #94</span>
                    <div className="h-1 w-full bg-amber-950 rounded-full my-0.5 overflow-hidden">
                      <div className={`h-full bg-amber-500 transition-all ${isPlaying ? 'w-3/4' : 'w-1/4'}`} />
                    </div>
                  </div>
                  {/* Right Spool */}
                  <div className={`w-5 h-5 rounded-full bg-zinc-950 border-2 border-dashed border-amber-400 flex items-center justify-center ${isPlaying ? 'animate-spin' : ''}`}>
                    <div className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                  </div>
                </div>

                <div className="text-left">
                  <span className="text-[10px] font-mono text-amber-400/90 uppercase tracking-wider block">
                    {currentTrack.era}
                  </span>
                  <h3 className="text-sm font-bold text-zinc-100 font-tiro truncate max-w-[200px] sm:max-w-xs">
                    {currentTrack.titleHindi} <span className="text-xs text-zinc-400 font-normal font-sans">({currentTrack.titleEnglish})</span>
                  </h3>
                  <p className="text-xs text-amber-300/80 font-medium font-sans">
                    {currentTrack.artist}
                  </p>
                </div>
              </div>

              {/* Lyrical Hook Snippet Box */}
              <div className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-right sm:text-right">
                <span className="text-[9px] font-mono text-amber-400 uppercase tracking-widest block">LYRICAL HOOK (धमाका)</span>
                <p className="text-xs text-amber-200 font-tiro italic font-semibold">
                  "{currentTrack.lyricsHighlight}"
                </p>
              </div>

            </div>

            {/* Bottom Row: Interactive Tactile Dials & Desi Sound Trigger Pads */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-zinc-800">
              
              {/* Dial 1: Bass / धमक Dial */}
              <div className="flex flex-col items-center p-2 rounded-lg bg-zinc-950/60 border border-zinc-800">
                <span className="text-[9px] font-mono text-zinc-400 font-bold uppercase mb-1">BASS (बेस धमक)</span>
                <div className="relative w-11 h-11 flex items-center justify-center">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={bassDial}
                    onChange={(e) => setBassDial(Number(e.target.value))}
                    className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
                    title="Adjust Bass Resonance"
                  />
                  <div
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-950 border-2 border-amber-500/40 flex items-center justify-center shadow-lg transform transition-transform"
                    style={{ transform: `rotate(${(bassDial - 50) * 2.4}deg)` }}
                  >
                    <div className="w-1 h-3 bg-amber-400 rounded-full -mt-4" />
                    <div className="w-4 h-4 rounded-full bg-zinc-900 border border-zinc-700" />
                  </div>
                </div>
                <span className="text-[10px] font-mono text-amber-400 mt-1">{bassDial}%</span>
              </div>

              {/* Dial 2: Treble / रागनी Dial */}
              <div className="flex flex-col items-center p-2 rounded-lg bg-zinc-950/60 border border-zinc-800">
                <span className="text-[9px] font-mono text-zinc-400 font-bold uppercase mb-1">TREBLE (खड़ताल)</span>
                <div className="relative w-11 h-11 flex items-center justify-center">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={trebleDial}
                    onChange={(e) => setTrebleDial(Number(e.target.value))}
                    className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
                    title="Adjust Treble Sparkle"
                  />
                  <div
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-950 border-2 border-amber-500/40 flex items-center justify-center shadow-lg transform transition-transform"
                    style={{ transform: `rotate(${(trebleDial - 50) * 2.4}deg)` }}
                  >
                    <div className="w-1 h-3 bg-amber-400 rounded-full -mt-4" />
                    <div className="w-4 h-4 rounded-full bg-zinc-900 border border-zinc-700" />
                  </div>
                </div>
                <span className="text-[10px] font-mono text-amber-400 mt-1">{trebleDial}%</span>
              </div>

              {/* Interactive Quick Pad: Dholak Bass Boom */}
              <button
                id="interactive-dholak-boom-btn"
                onClick={handleDholakClick}
                className="flex flex-col items-center justify-center p-2 rounded-lg bg-gradient-to-br from-amber-600/20 to-orange-700/20 hover:from-amber-600/30 hover:to-orange-700/30 border border-amber-500/40 active:scale-95 transition-all text-amber-300 group"
              >
                <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center group-hover:bg-amber-500/40 transition-colors">
                  <span className="text-sm">🥁</span>
                </div>
                <span className="text-[10px] font-tiro font-bold mt-1 text-zinc-200">ढोलक धमक</span>
                <span className="text-[8px] font-mono text-amber-400/80">Key 'D' or Click</span>
              </button>

              {/* Interactive Quick Pad: Desi Thappi / Slap */}
              <button
                id="interactive-dholak-slap-btn"
                onClick={handleSlapClick}
                className="flex flex-col items-center justify-center p-2 rounded-lg bg-gradient-to-br from-yellow-600/20 to-amber-700/20 hover:from-yellow-600/30 hover:to-amber-700/30 border border-yellow-500/40 active:scale-95 transition-all text-yellow-300 group"
              >
                <div className="w-7 h-7 rounded-full bg-yellow-500/20 flex items-center justify-center group-hover:bg-yellow-500/40 transition-colors">
                  <span className="text-sm">👏</span>
                </div>
                <span className="text-[10px] font-tiro font-bold mt-1 text-zinc-200">देसी थाप</span>
                <span className="text-[8px] font-mono text-yellow-400/80">Key 'T' or Click</span>
              </button>

            </div>

          </div>

          {/* RIGHT VINTAGE AHUJA HORN (चोंगा) */}
          <div className="hidden lg:flex flex-col items-center group cursor-pointer" onClick={() => handleHornClick('right')}>
            <div className="relative flex items-center justify-center">
              {(isHornPulsing || isPlaying) && (
                <div className="absolute -right-4 w-28 h-28 rounded-full border border-amber-500/40 animate-ping pointer-events-none" />
              )}
              <div className={`relative w-28 h-32 flex items-center justify-center transition-transform duration-200 ${isHornPulsing ? 'scale-110 rotate-[4deg]' : 'group-hover:scale-105'}`}>
                <svg viewBox="0 0 120 140" className="w-full h-full drop-shadow-[0_10px_15px_rgba(0,0,0,0.8)] scale-x-[-1]">
                  <ellipse cx="40" cy="70" rx="35" ry="55" fill="url(#hornMetalRight)" stroke="#71717a" strokeWidth="2" />
                  <ellipse cx="40" cy="70" rx="28" ry="46" fill="#18181b" stroke="#3f3f46" strokeWidth="1.5" />
                  <ellipse cx="40" cy="70" rx="14" ry="24" fill="#09090b" />
                  <ellipse cx="40" cy="70" rx="6" ry="10" fill="#f59e0b" />
                  <path d="M 68 45 L 115 55 L 115 85 L 68 95 Z" fill="url(#hornBodyRight)" stroke="#52525b" strokeWidth="1" />
                  <rect x="105" y="50" width="15" height="40" rx="3" fill="#27272a" stroke="#71717a" strokeWidth="1.5" />
                  <path d="M 90 90 L 90 125 L 80 135" stroke="#f59e0b" strokeWidth="3" fill="none" />
                  <circle cx="32" cy="22" r="4" fill="#f97316" />
                  <circle cx="25" cy="38" r="4" fill="#eab308" />
                  <circle cx="22" cy="58" r="4" fill="#f97316" />
                  <circle cx="23" cy="80" r="4" fill="#eab308" />
                  <circle cx="28" cy="102" r="4" fill="#f97316" />
                  <circle cx="38" cy="118" r="4" fill="#eab308" />

                  <defs>
                    <linearGradient id="hornMetalRight" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#71717a" />
                      <stop offset="50%" stopColor="#27272a" />
                      <stop offset="100%" stopColor="#52525b" />
                    </linearGradient>
                    <linearGradient id="hornBodyRight" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#3f3f46" />
                      <stop offset="50%" stopColor="#71717a" />
                      <stop offset="100%" stopColor="#27272a" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
            <span className="mt-1 text-[10px] font-rajdhani font-bold text-amber-400 group-hover:text-amber-300 uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3 h-3" /> AHUJA HORN R
            </span>
            <span className="text-[9px] text-zinc-500 font-tiro">क्लिक कर बजाएं (Whistle)</span>
          </div>

        </div>

        {/* BOTTOM BADGE: Real-time Audio Visualizer Strip */}
        <div className="w-full max-w-2xl mt-2 flex items-center justify-between px-4 py-1.5 rounded-b-xl bg-zinc-950/80 border-b border-x border-zinc-800 text-[11px] text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="font-tiro text-amber-400">अखाड़ा धमक:</span>
            <span className="font-mono text-zinc-300">{isPlaying ? 'LIVE STREAMING' : 'READY TO PLAY'}</span>
          </div>
          {/* Animated EQ Bars */}
          <div className="flex items-end gap-1 h-3">
            {[40, 75, 95, 60, 85, 50, 100, 70, 90, 45, 80, 65].map((height, i) => (
              <div
                key={i}
                className="w-1 bg-amber-400 rounded-t transition-all duration-150"
                style={{
                  height: isPlaying ? `${Math.max(15, (height * (bassDial / 100)))}%` : '20%',
                  opacity: isPlaying ? 0.9 : 0.3
                }}
              />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
