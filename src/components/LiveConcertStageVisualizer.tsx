import React, { useState, useEffect } from 'react';
import {
  Tv,
  X,
  Sparkles,
  Disc,
  Mic2,
  Activity,
  Flame,
  Volume2,
  Music,
  Users
} from 'lucide-react';
import { Track, AudioPlaybackMode } from '../types';
import { desiAudioSynth } from '../utils/audioSynth';
import stageConcertBg from '../assets/images/haryanvi_stage_concert_1786812545818.jpg';
import pandalDanceBg from '../assets/images/pandal_dance_night_1786812575032.jpg';

interface LiveConcertStageVisualizerProps {
  currentTrack: Track;
  isPlaying: boolean;
  playbackMode: AudioPlaybackMode;
  showVideoStage: boolean;
  onToggleVideoStage: () => void;
  volume: number;
  currentTime: number;
}

type StageVisualMode = 'stage-lights' | 'pandal-live' | 'karaoke-lyrics' | 'spectrum-eq';
type LightingColor = 'amber' | 'emerald' | 'crimson' | 'violet';

export const LiveConcertStageVisualizer: React.FC<LiveConcertStageVisualizerProps> = ({
  currentTrack,
  isPlaying,
  playbackMode,
  showVideoStage,
  onToggleVideoStage,
  volume,
  currentTime
}) => {
  const [visualMode, setVisualMode] = useState<StageVisualMode>('pandal-live');
  const [lightingColor, setLightingColor] = useState<LightingColor>('amber');
  const [activePeak, setActivePeak] = useState<number>(20);
  const [lyricsIndex, setLyricsIndex] = useState<number>(0);
  const [cashBurst, setCashBurst] = useState<boolean>(false);
  const [crowdCheerToast, setCrowdCheerToast] = useState<string | null>(null);

  // Poll audio peak from sound engine
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        const peak = desiAudioSynth.getAudioPeak();
        setActivePeak(peak);
      }, 80);
    } else {
      setActivePeak(10);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Rotate karaoke lyrics lines every 4.5 seconds when playing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && currentTrack.lyricsLines && currentTrack.lyricsLines.length > 0) {
      interval = setInterval(() => {
        setLyricsIndex((prev) => (prev + 1) % (currentTrack.lyricsLines?.length || 1));
      }, 4500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentTrack]);

  // Handle Cash Rain trigger on stage
  const handleCashRain = () => {
    desiAudioSynth.playCashShower();
    setCashBurst(true);
    setCrowdCheerToast('💸 नोटों की बारिश! पूरे पंडाल में रोला!');
    setTimeout(() => {
      setCashBurst(false);
      setCrowdCheerToast(null);
    }, 2000);
  };

  // Handle Whistle trigger on stage
  const handleWhistle = () => {
    desiAudioSynth.playWhistle();
    setCrowdCheerToast('🎺 जोर की सीटी! दर्शक झूमे!');
    setTimeout(() => setCrowdCheerToast(null), 1800);
  };

  // Handle Tau Cheer
  const handleTauCheer = () => {
    desiAudioSynth.playTauCheer();
    setCrowdCheerToast('📢 "ओ हो... स्वाद आ ग्या छोरी!"');
    setTimeout(() => setCrowdCheerToast(null), 2000);
  };

  if (!showVideoStage) {
    return (
      <button
        id="open-stage-monitor-floating-btn"
        onClick={onToggleVideoStage}
        title="लाइव स्टेज स्क्रीन खोलें (Open Live Stage Screen)"
        className="fixed bottom-28 right-4 z-30 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-950/95 hover:bg-zinc-900 border-2 border-amber-500/70 shadow-[0_8px_30px_rgba(0,0,0,0.85)] text-amber-300 hover:text-amber-200 text-xs font-tiro font-bold transition-all transform hover:scale-105 active:scale-95 group"
      >
        <span className="relative flex h-3 w-3">
          {isPlaying && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          )}
          <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500" />
        </span>
        <Tv className="w-4 h-4 text-amber-400 group-hover:rotate-6 transition-transform" />
        <span className="font-tiro">लाइव डांसर स्टेज स्क्रीन</span>
      </button>
    );
  }

  // Theme color accents for the visualizer
  const colorMap = {
    amber: {
      border: 'border-amber-500/90',
      glow: 'shadow-[0_0_45px_rgba(245,158,11,0.3)]',
      beam1: 'from-amber-500/50 via-yellow-400/25 to-transparent',
      beam2: 'from-orange-500/50 via-amber-400/25 to-transparent',
      bar: 'bg-amber-400',
      accent: 'text-amber-400',
      bgGlow: 'rgba(245, 158, 11, 0.15)'
    },
    emerald: {
      border: 'border-emerald-500/90',
      glow: 'shadow-[0_0_45px_rgba(16,185,129,0.3)]',
      beam1: 'from-emerald-500/50 via-green-400/25 to-transparent',
      beam2: 'from-teal-500/50 via-emerald-400/25 to-transparent',
      bar: 'bg-emerald-400',
      accent: 'text-emerald-400',
      bgGlow: 'rgba(16, 185, 129, 0.15)'
    },
    crimson: {
      border: 'border-red-500/90',
      glow: 'shadow-[0_0_45px_rgba(239,68,68,0.3)]',
      beam1: 'from-red-600/50 via-rose-500/25 to-transparent',
      beam2: 'from-orange-600/50 via-red-500/25 to-transparent',
      bar: 'bg-red-400',
      accent: 'text-red-400',
      bgGlow: 'rgba(239, 68, 68, 0.15)'
    },
    violet: {
      border: 'border-purple-500/90',
      glow: 'shadow-[0_0_45px_rgba(168,85,247,0.3)]',
      beam1: 'from-purple-500/50 via-fuchsia-400/25 to-transparent',
      beam2: 'from-indigo-500/50 via-purple-400/25 to-transparent',
      bar: 'bg-purple-400',
      accent: 'text-purple-400',
      bgGlow: 'rgba(168, 85, 247, 0.15)'
    }
  }[lightingColor];

  return (
    <div
      id="live-concert-stage-screen-modal"
      className={`fixed z-40 bottom-28 right-3 sm:right-6 w-[340px] sm:w-[460px] h-[300px] sm:h-[350px] bg-zinc-950/95 backdrop-blur-2xl rounded-2xl border-2 ${colorMap.border} ${colorMap.glow} shadow-2xl flex flex-col overflow-hidden transition-all duration-300`}
    >
      {/* 1. Stage Screen Top Bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-r from-zinc-900 via-zinc-900 to-zinc-950 border-b border-zinc-800 text-xs select-none">
        
        {/* Title and Live Status */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 font-tiro font-bold text-zinc-100 truncate">
            <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-red-500 animate-ping' : 'bg-zinc-600'}`} />
            <span className="truncate">हरियाणवी पंडाल लाइव स्टेज</span>
          </div>
          <span className="px-1.5 py-0.2 rounded bg-amber-500/20 border border-amber-500/40 text-[9px] font-mono text-amber-300 font-bold shrink-0">
            500W AHUJA
          </span>
        </div>

        {/* Action Controls & Close */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Lighting Preset Color Picker */}
          <div className="flex items-center gap-1 bg-zinc-900 p-0.5 rounded-lg border border-zinc-800">
            {(['amber', 'emerald', 'crimson', 'violet'] as LightingColor[]).map((c) => (
              <button
                key={c}
                onClick={() => setLightingColor(c)}
                className={`w-3 h-3 rounded-full transition-transform ${
                  lightingColor === c ? 'scale-125 ring-1 ring-white' : 'opacity-60 hover:opacity-100'
                }`}
                style={{
                  backgroundColor:
                    c === 'amber' ? '#f59e0b' : c === 'emerald' ? '#10b981' : c === 'crimson' ? '#ef4444' : '#a855f7'
                }}
                title={`${c} lighting`}
              />
            ))}
          </div>

          <button
            onClick={onToggleVideoStage}
            className="p-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
            title="Minimize Stage"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* 2. Visual Mode Selector Tabs */}
      <div className="grid grid-cols-4 bg-zinc-900/80 border-b border-zinc-800 text-[11px] font-medium text-zinc-400">
        <button
          onClick={() => setVisualMode('pandal-live')}
          className={`py-1.5 flex items-center justify-center gap-1 transition-colors ${
            visualMode === 'pandal-live' ? 'bg-zinc-800/90 text-amber-300 font-bold border-b-2 border-amber-500' : 'hover:text-zinc-200'
          }`}
        >
          <Flame className="w-3 h-3 text-red-400" />
          <span>डांस स्टेज</span>
        </button>

        <button
          onClick={() => setVisualMode('stage-lights')}
          className={`py-1.5 flex items-center justify-center gap-1 transition-colors ${
            visualMode === 'stage-lights' ? 'bg-zinc-800/90 text-amber-300 font-bold border-b-2 border-amber-500' : 'hover:text-zinc-200'
          }`}
        >
          <Sparkles className="w-3 h-3" />
          <span>लाइट शो</span>
        </button>

        <button
          onClick={() => setVisualMode('karaoke-lyrics')}
          className={`py-1.5 flex items-center justify-center gap-1 transition-colors ${
            visualMode === 'karaoke-lyrics' ? 'bg-zinc-800/90 text-amber-300 font-bold border-b-2 border-amber-500' : 'hover:text-zinc-200'
          }`}
        >
          <Mic2 className="w-3 h-3" />
          <span>लाइव बोल</span>
        </button>

        <button
          onClick={() => setVisualMode('spectrum-eq')}
          className={`py-1.5 flex items-center justify-center gap-1 transition-colors ${
            visualMode === 'spectrum-eq' ? 'bg-zinc-800/90 text-amber-300 font-bold border-b-2 border-amber-500' : 'hover:text-zinc-200'
          }`}
        >
          <Activity className="w-3 h-3" />
          <span>EQ मीटर</span>
        </button>
      </div>

      {/* 3. Main Stage Visual Canvas */}
      <div className="relative flex-1 bg-gradient-to-b from-zinc-950 via-zinc-900 to-black overflow-hidden flex flex-col items-center justify-center select-none">
        
        {/* MODE 1: PANDAL LIVE DANCER & AUDIENCE (The Authentic Sapna Chaudhary Style Concert) */}
        {visualMode === 'pandal-live' && (
          <div className="relative w-full h-full flex flex-col justify-between overflow-hidden">
            
            {/* Background Live Concert Dancer Image with Slow Zoom */}
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={stageConcertBg}
                alt="Haryanvi Stage Performer & Cheering Village Audience"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-center transition-transform duration-700 ${
                  isPlaying ? 'scale-110 brightness-90 contrast-110' : 'scale-100 brightness-75'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            </div>

            {/* Moving Stage Laser Beams Overlay */}
            <div className="absolute inset-x-0 top-0 h-36 pointer-events-none flex justify-around overflow-hidden">
              <div
                className={`w-32 h-52 bg-gradient-to-b ${colorMap.beam1} transform origin-top -rotate-45 blur-sm transition-all duration-200`}
                style={{
                  transform: isPlaying ? `rotate(${-35 + Math.sin(Date.now() / 350) * 30}deg)` : 'rotate(-30deg)',
                  opacity: isPlaying ? 0.75 + (activePeak / 100) * 0.25 : 0.3
                }}
              />
              <div
                className={`w-32 h-52 bg-gradient-to-b ${colorMap.beam2} transform origin-top rotate-45 blur-sm transition-all duration-200`}
                style={{
                  transform: isPlaying ? `rotate(${35 - Math.cos(Date.now() / 350) * 30}deg)` : 'rotate(30deg)',
                  opacity: isPlaying ? 0.75 + (activePeak / 100) * 0.25 : 0.3
                }}
              />
            </div>

            {/* Flying Cash Particles Animation if Triggered */}
            {cashBurst && (
              <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center overflow-hidden">
                {Array.from({ length: 14 }).map((_, i) => (
                  <span
                    key={i}
                    className="absolute text-xl sm:text-2xl animate-bounce"
                    style={{
                      left: `${15 + (i * 6)}%`,
                      top: `${10 + (i % 4) * 20}%`,
                      animationDuration: `${0.6 + (i % 3) * 0.3}s`
                    }}
                  >
                    💸 ₹500
                  </span>
                ))}
              </div>
            )}

            {/* Top Stage Toast / Crowd status banner */}
            <div className="relative z-10 p-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md border border-amber-500/50 text-[10px] font-tiro text-amber-300 font-bold">
                <Users className="w-3 h-3 text-amber-400" />
                <span>अखाड़ा दर्शक: ५०००+</span>
              </div>

              {crowdCheerToast && (
                <div className="px-2.5 py-0.5 rounded-full bg-red-600/90 text-white font-tiro text-[10px] font-bold shadow-lg animate-pulse">
                  {crowdCheerToast}
                </div>
              )}
            </div>

            {/* Center Song & Singer Hook Over Dancer */}
            <div className="relative z-10 text-center mx-auto px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-zinc-700/80 shadow-2xl max-w-[92%] my-auto">
              <div className="flex items-center justify-center gap-1 text-[9px] font-mono font-bold text-amber-400 uppercase">
                <Flame className="w-2.5 h-2.5 text-red-500" />
                <span>{currentTrack.era}</span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-white font-tiro drop-shadow truncate">
                {currentTrack.titleHindi}
              </h3>
              <p className="text-[11px] text-amber-300 font-medium truncate">
                {currentTrack.lyricsHighlight}
              </p>
            </div>

            {/* Bottom Interactive Cheering Action Buttons (Join the Crowd!) */}
            <div className="relative z-10 p-2 bg-gradient-to-t from-black via-black/80 to-transparent flex items-center justify-between gap-1.5 border-t border-zinc-800/80">
              <span className="text-[9px] font-mono text-zinc-400 hidden sm:inline">दर्शकों का हुड़दंग:</span>
              
              <div className="flex items-center gap-1.5 w-full sm:w-auto justify-around sm:justify-end">
                <button
                  onClick={handleCashRain}
                  className="px-2.5 py-1 rounded-lg bg-emerald-700/80 hover:bg-emerald-600 border border-emerald-400/60 text-white text-[10px] font-tiro font-bold flex items-center gap-1 transition-transform active:scale-95 shadow"
                  title="नोटों की बारिश करें"
                >
                  <span>💸</span>
                  <span>नोट बरसाओ</span>
                </button>

                <button
                  onClick={handleWhistle}
                  className="px-2.5 py-1 rounded-lg bg-amber-700/80 hover:bg-amber-600 border border-amber-400/60 text-white text-[10px] font-tiro font-bold flex items-center gap-1 transition-transform active:scale-95 shadow"
                  title="सीटी बजाएं"
                >
                  <span>🎺</span>
                  <span>सीटी</span>
                </button>

                <button
                  onClick={handleTauCheer}
                  className="px-2.5 py-1 rounded-lg bg-indigo-700/80 hover:bg-indigo-600 border border-indigo-400/60 text-white text-[10px] font-tiro font-bold flex items-center gap-1 transition-transform active:scale-95 shadow"
                  title="ताऊ की हूटिंग"
                >
                  <span>📢</span>
                  <span>ताऊ की हूटिंग</span>
                </button>
              </div>
            </div>

          </div>
        )}

        {/* MODE 2: STAGE LIGHTS & LASERS */}
        {visualMode === 'stage-lights' && (
          <div className="relative w-full h-full flex flex-col items-center justify-between p-3">
            
            {/* Top Moving Stage Light Beams */}
            <div className="absolute inset-x-0 top-0 h-36 pointer-events-none flex justify-around overflow-hidden">
              <div
                className={`w-28 h-44 bg-gradient-to-b ${colorMap.beam1} transform origin-top -rotate-45 blur-sm transition-all duration-300`}
                style={{
                  transform: isPlaying ? `rotate(${-35 + Math.sin(Date.now() / 400) * 25}deg)` : 'rotate(-30deg)',
                  opacity: isPlaying ? 0.7 + (activePeak / 100) * 0.3 : 0.2
                }}
              />
              <div
                className={`w-32 h-48 bg-gradient-to-b ${colorMap.beam2} transform origin-top blur-sm transition-all duration-300`}
                style={{
                  opacity: isPlaying ? 0.8 : 0.2
                }}
              />
              <div
                className={`w-28 h-44 bg-gradient-to-b ${colorMap.beam1} transform origin-top rotate-45 blur-sm transition-all duration-300`}
                style={{
                  transform: isPlaying ? `rotate(${35 - Math.cos(Date.now() / 400) * 25}deg)` : 'rotate(30deg)',
                  opacity: isPlaying ? 0.7 + (activePeak / 100) * 0.3 : 0.2
                }}
              />
            </div>

            {/* Center Song Stage Banner */}
            <div className="relative z-10 text-center my-auto px-4 py-2 rounded-xl bg-zinc-950/80 border border-zinc-800/90 shadow-xl backdrop-blur-sm max-w-[90%]">
              <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider mb-1">
                <Flame className="w-3 h-3 text-red-500 animate-bounce" />
                <span>{currentTrack.era}</span>
              </div>

              <h3 className="text-base sm:text-lg font-black text-zinc-100 font-tiro drop-shadow truncate">
                {currentTrack.titleHindi}
              </h3>

              <p className="text-xs text-amber-300 font-semibold truncate mt-0.5">
                {currentTrack.singerHindi || currentTrack.artist}
              </p>

              <div className="mt-2 flex items-center justify-center gap-2 text-[10px] font-mono text-zinc-400">
                <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700">
                  {currentTrack.tempoBpm || 102} BPM
                </span>
                <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700">
                  SCALE {currentTrack.keyNote || 'F#'}
                </span>
              </div>
            </div>

            {/* Bottom Mini VU Level Bar */}
            <div className="relative w-full h-8 flex items-end justify-between px-2 border-t border-zinc-800/80 bg-zinc-950/80">
              <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-400">
                <Volume2 className="w-3 h-3 text-amber-400" />
                <span>AHUJA SSA-5000 LIVE DECK</span>
              </div>

              <div className="flex items-end gap-1 h-4">
                {[40, 70, 95, 60, 85, 100, 50, 80].map((h, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-t transition-all duration-75 ${colorMap.bar}`}
                    style={{
                      height: isPlaying ? `${Math.max(20, Math.min(100, h * (activePeak / 50)))}%` : '15%'
                    }}
                  />
                ))}
              </div>
            </div>

          </div>
        )}

        {/* MODE 3: LIVE KARAOKE & LYRICS HOOK */}
        {visualMode === 'karaoke-lyrics' && (
          <div className="w-full h-full flex flex-col items-center justify-between p-3 text-center">
            
            <div className="text-[10px] font-mono uppercase tracking-widest text-amber-400/90 flex items-center gap-1.5">
              <Mic2 className="w-3 h-3 text-red-500 animate-pulse" />
              <span>लाइव रागनी व हुक बोल (Lyrical Chorus)</span>
            </div>

            <div className="my-auto px-4 py-3 rounded-2xl bg-zinc-950/85 border border-amber-500/30 shadow-2xl backdrop-blur-md w-full">
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">
                CHORUS HOOK
              </span>
              
              <p className="text-base sm:text-lg font-black text-amber-300 font-tiro leading-snug drop-shadow-md">
                "{currentTrack.lyricsLines && currentTrack.lyricsLines[lyricsIndex] ? currentTrack.lyricsLines[lyricsIndex] : currentTrack.lyricsHighlight}"
              </p>

              <div className="mt-2 text-xs text-zinc-400 font-sans italic">
                {currentTrack.artist}
              </div>
            </div>

            {/* Lyrics page dots indicator */}
            <div className="flex items-center gap-1.5">
              {(currentTrack.lyricsLines || [1, 2, 3]).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    lyricsIndex === idx ? 'w-5 bg-amber-400' : 'w-1.5 bg-zinc-700'
                  }`}
                />
              ))}
            </div>

          </div>
        )}

        {/* MODE 4: EQUALIZER SPECTRUM */}
        {visualMode === 'spectrum-eq' && (
          <div className="w-full h-full flex flex-col items-center justify-between p-3">
            
            <div className="w-full flex items-center justify-between text-[10px] font-mono text-zinc-400 px-1">
              <span className="text-amber-400">16-BAND AHUJA EQUALIZER</span>
              <span>{Math.round(activePeak)} dB PEAK</span>
            </div>

            {/* Spectrum Graphic Bars */}
            <div className="w-full h-32 flex items-end justify-between gap-1 px-1 bg-zinc-950/80 rounded-xl p-2 border border-zinc-800">
              {[35, 55, 80, 95, 60, 85, 100, 75, 90, 65, 80, 50, 70, 45, 60, 30].map((baseH, idx) => {
                const multiplier = isPlaying ? (activePeak / 40) * (0.6 + Math.random() * 0.7) : 0.15;
                const computedH = Math.max(10, Math.min(100, baseH * multiplier));
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end">
                    <div
                      className={`w-full rounded-t transition-all duration-75 ${
                        computedH > 85 ? 'bg-red-500' : computedH > 60 ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                      style={{ height: `${computedH}%` }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="w-full flex justify-between text-[8px] font-mono text-zinc-500 px-2">
              <span>32Hz</span>
              <span>250Hz</span>
              <span>1kHz</span>
              <span>4kHz</span>
              <span>16kHz</span>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
