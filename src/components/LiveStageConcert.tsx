import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sparkles,
  Zap,
  Volume2,
  Users,
  Flame,
  Music,
  Maximize2,
  Minimize2,
  Sliders,
  DollarSign,
  Play,
  Pause,
  Video,
  Eye,
  Tv,
  Radio,
  Layers,
  RotateCcw
} from 'lucide-react';
import { Track, AtmosphereTheme, AudioPlaybackMode } from '../types';
import { desiAudioSynth } from '../utils/audioSynth';

// Real photorealistic character assets for stage performance & money shower
import dancerDanceImg from '../assets/images/dancer_live_dance_1786852329155.jpg';
import dancerNamasteImg from '../assets/images/dancer_namaste_stand_1786852371625.jpg';
import tauMoneyImg from '../assets/images/tau_throwing_money_1786852344708.jpg';
import gabruMoneyImg from '../assets/images/gabru_money_throw_1786852358498.jpg';
import realCrowdImg from '../assets/images/real_concert_crowd_1786852383616.jpg';
import stageBgImg from '../assets/images/haryanvi_stage_concert_1786812545818.jpg';

interface LiveStageConcertProps {
  currentTrack: Track;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  currentTime: number;
  duration: number;
  theme: AtmosphereTheme;
  playbackMode: AudioPlaybackMode;
  onTriggerBassHit: () => void;
  isFullStageMode: boolean;
  onToggleFullStageMode: () => void;
  onOpenPlaylist: () => void;
}

interface MoneyThrower {
  id: number;
  name: string;
  avatarType: 'tau' | 'gabru';
  quote: string;
  noteValue: 500 | 2000;
  xPos: number; // %
  phase: 'entering' | 'waving' | 'throwing' | 'leaving';
}

interface FallingNote {
  id: number;
  x: number; // %
  y: number; // %
  rotation: number;
  speedY: number;
  speedX: number;
  spinSpeed: number;
  value: 500 | 2000;
  opacity: number;
}

export const LiveStageConcert: React.FC<LiveStageConcertProps> = ({
  currentTrack,
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
  currentTime,
  duration,
  theme,
  playbackMode,
  onTriggerBassHit,
  isFullStageMode,
  onToggleFullStageMode,
  onOpenPlaylist
}) => {
  // Stage Rendering Mode: 'cinematic-live-stage' (100% Reliable, Smooth & Interactive) vs 'youtube-stream'
  // We default to 'cinematic-live-stage' so NO "This video is unavailable" error ever happens for any song!
  const [stageViewMode, setStageViewMode] = useState<'cinematic' | 'youtube'>(
    currentTrack.id === '52-gaj-ka-daman' ? 'youtube' : 'cinematic'
  );

  // Active verified YouTube ID for YouTube mode (52 Gaj Ka Daman has verified public embed permission)
  const embeddableYoutubeId = currentTrack.youtubeId === 'CZt-rVn2BJs' ? 'CZt-rVn2BJs' : 'CZt-rVn2BJs';
  const isCurrentTrackEmbedRestricted = currentTrack.id !== '52-gaj-ka-daman';

  // Real-time stage audio reactivity
  const [activePeak, setActivePeak] = useState<number>(20);
  const [totalMoneyShowered, setTotalMoneyShowered] = useState<number>(12500);
  const [moneyThrowers, setMoneyThrowers] = useState<MoneyThrower[]>([]);
  const [fallingNotes, setFallingNotes] = useState<FallingNote[]>([]);
  const [crowdCheerBubble, setCrowdCheerBubble] = useState<string | null>(null);
  const [danceMoveName, setDanceMoveName] = useState<string>('सपना लाइव ठुमका (Signature Thumka)');
  const [dancerSparkle, setDancerSparkle] = useState<boolean>(false);
  const [hornPulsing, setHornPulsing] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);

  // Automatically switch to cinematic stage if user changes track to one with restricted YouTube embed
  useEffect(() => {
    if (currentTrack.id !== '52-gaj-ka-daman' && stageViewMode === 'youtube') {
      setStageViewMode('cinematic');
      setToastMessage(`🎭 ${currentTrack.titleHindi} का लाइव अखाड़ा मंच शुरू!`);
      setTimeout(() => setToastMessage(null), 3000);
    }
  }, [currentTrack.id, stageViewMode, currentTrack.titleHindi]);

  // Poll audio peak from sound engine
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        const peak = desiAudioSynth.getAudioPeak();
        setActivePeak(peak);
      }, 70);
    } else {
      setActivePeak(10);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Rotate signature dance moves every 4 seconds when playing
  useEffect(() => {
    const moves = [
      'सपना लाइव ठुमका (Signature Thumka)',
      'चुनरी लहराई (Chunari Twirl)',
      'घुंघरू छम-छम (Anklet Rhythm)',
      'पंडाल सलाम (Stage Bow)',
      'कमरिया लचके (Waist Sway)',
      'देसी अखाड़ा स्वैग (Desi Swag Step)'
    ];
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setDanceMoveName(moves[Math.floor(Math.random() * moves.length)]);
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Random crowd cheer bubbles while song is playing
  useEffect(() => {
    const cheers = [
      'कति ज़हर नाच! 🔥',
      'धुम्मा ठा दिया आज तो! 🌪️',
      'वाह जी वाह! 👏',
      'ओहो स्वाद आ ग्या! 📢',
      'वन्स मोर! वन्स मोर! 🎺',
      'छोरी कति कमाल सै! 💃',
      'पूरा गाँव झूम उठा! 🎉',
      'अहूजा का बेस फाड़ दिया! 🔊'
    ];
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        if (Math.random() > 0.35) {
          const chosen = cheers[Math.floor(Math.random() * cheers.length)];
          setCrowdCheerBubble(chosen);
          setTimeout(() => setCrowdCheerBubble(null), 2500);
        }
      }, 4500);
    } else {
      setCrowdCheerBubble(null);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Falling currency notes animation loop
  useEffect(() => {
    let animationFrame: number;
    const updateNotes = () => {
      setFallingNotes((prevNotes) => {
        if (prevNotes.length === 0) return prevNotes;
        return prevNotes
          .map((n) => ({
            ...n,
            y: n.y + (isPlaying ? n.speedY : n.speedY * 0.15),
            x: n.x + Math.sin(n.y * 0.1) * (isPlaying ? n.speedX : 0.05),
            rotation: n.rotation + (isPlaying ? n.spinSpeed : 0.2),
            opacity: n.y > 84 ? Math.max(0, n.opacity - 0.02) : n.opacity
          }))
          .filter((n) => n.y < 95 && n.opacity > 0.05);
      });
      animationFrame = requestAnimationFrame(updateNotes);
    };
    animationFrame = requestAnimationFrame(updateNotes);
    return () => cancelAnimationFrame(animationFrame);
  }, [isPlaying]);

  // REALISTIC MONEY SHOWERING ON STAGE ("नोट बरसाओ" / न्योछावर)
  const handleThrowMoney = useCallback(() => {
    const characters: Array<{
      name: string;
      avatarType: 'tau' | 'gabru';
      quote: string;
      noteValue: 500 | 2000;
    }> = [
      {
        name: 'ताऊ धर्मा',
        avatarType: 'tau',
        quote: 'ओहो! स्वाद आ ग्या छोरी, ले 500 का नोट!',
        noteValue: 500
      },
      {
        name: 'सरपंच ताऊ जी',
        avatarType: 'tau',
        quote: 'पूरे गाँव की तरफ ते ₹2000 का नोट न्योछावर!',
        noteValue: 2000
      },
      {
        name: 'देसी गबरू',
        avatarType: 'gabru',
        quote: 'कति ज़हर नाच! धुम्मा ठा दिया!',
        noteValue: 500
      },
      {
        name: 'दीवाना शौकीन',
        avatarType: 'gabru',
        quote: 'रुपये ले छोरी, आज रात ना रुकेगी महफ़िल!',
        noteValue: 500
      }
    ];

    const chosen = characters[Math.floor(Math.random() * characters.length)];
    const throwerId = Date.now() + Math.random();

    // 1. Audio synthesis trigger
    desiAudioSynth.playCashShower(0.9);
    desiAudioSynth.playTauCheer(0.85);

    // 2. Increment cash showered
    setTotalMoneyShowered((prev) => prev + chosen.noteValue * 5);

    // 3. Trigger toast message
    setToastMessage(`💸 ${chosen.name}: "${chosen.quote}"`);
    setTimeout(() => setToastMessage(null), 3200);

    // 4. Create and sequence the real person stepping onto stage
    const newThrower: MoneyThrower = {
      id: throwerId,
      name: chosen.name,
      avatarType: chosen.avatarType,
      quote: chosen.quote,
      noteValue: chosen.noteValue,
      xPos: 20 + Math.random() * 18,
      phase: 'entering'
    };

    setMoneyThrowers((prev) => [...prev, newThrower]);

    // Stage walking choreography: Entering -> Circling hand (वारना) -> Throwing notes -> Leaving
    setTimeout(() => {
      setMoneyThrowers((prev) =>
        prev.map((t) => (t.id === throwerId ? { ...t, phase: 'waving' } : t))
      );
    }, 600);

    setTimeout(() => {
      setMoneyThrowers((prev) =>
        prev.map((t) => (t.id === throwerId ? { ...t, phase: 'throwing' } : t))
      );

      // Spawn 24 realistic falling currency notes flying in the air
      const newNotes: FallingNote[] = Array.from({ length: 24 }, (_, i) => ({
        id: Date.now() + i,
        x: 45 + (Math.random() - 0.5) * 38,
        y: 26 + (Math.random() - 0.5) * 16,
        rotation: Math.random() * 360,
        speedY: Math.random() * 0.9 + 0.6,
        speedX: (Math.random() - 0.5) * 1.8,
        spinSpeed: (Math.random() - 0.5) * 12,
        value: chosen.noteValue,
        opacity: 1
      }));
      setFallingNotes((prev) => [...prev, ...newNotes]);
    }, 1300);

    setTimeout(() => {
      setMoneyThrowers((prev) =>
        prev.map((t) => (t.id === throwerId ? { ...t, phase: 'leaving' } : t))
      );
    }, 2800);

    setTimeout(() => {
      setMoneyThrowers((prev) => prev.filter((t) => t.id !== throwerId));
    }, 3600);
  }, []);

  // Quick sound effect triggers
  const handleWhistle = useCallback(() => {
    desiAudioSynth.playWhistle(0.85);
    setCrowdCheerBubble('🎺 जोर की सीटी! पूरा पंडाल गूँज उठा!');
    setTimeout(() => setCrowdCheerBubble(null), 2200);
  }, []);

  const handleTauCheer = useCallback(() => {
    desiAudioSynth.playTauCheer(0.9);
    setCrowdCheerBubble('📢 ताऊ: "ओहो स्वाद आ ग्या छोरी!"');
    setTimeout(() => setCrowdCheerBubble(null), 2200);
  }, []);

  const handleDholakHit = useCallback(() => {
    desiAudioSynth.playDholakBass(0.95);
    onTriggerBassHit();
    setHornPulsing(true);
    setTimeout(() => setHornPulsing(false), 300);
  }, [onTriggerBassHit]);

  const handleApplause = useCallback(() => {
    desiAudioSynth.playDholakSlap(0.75);
    desiAudioSynth.playChimta(0.65);
    setCrowdCheerBubble('👏 तालियों की गड़गड़ाहट!');
    setTimeout(() => setCrowdCheerBubble(null), 2000);
  }, []);

  const handleBassDrop = useCallback(() => {
    desiAudioSynth.playSubBassDrop(1.0);
    onTriggerBassHit();
    setHornPulsing(true);
    setTimeout(() => setHornPulsing(false), 400);
  }, [onTriggerBassHit]);

  // Click on Dancer
  const handleDancerClick = () => {
    setDancerSparkle(true);
    desiAudioSynth.playGhungroo(0.85);
    setToastMessage('💃 सपना: "राम-राम सारे भाइयां ने! नाचो जी भर के!"');
    setTimeout(() => {
      setDancerSparkle(false);
      setToastMessage(null);
    }, 2400);
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toUpperCase();
      if (key === 'N') {
        handleThrowMoney();
      } else if (key === 'W') {
        handleWhistle();
      } else if (key === 'T') {
        handleTauCheer();
      } else if (key === 'D') {
        handleDholakHit();
      } else if (key === 'C') {
        handleApplause();
      } else if (key === 'B') {
        handleBassDrop();
      } else if (key === ' ') {
        e.preventDefault();
        onPlayPause();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleThrowMoney,
    handleWhistle,
    handleTauCheer,
    handleDholakHit,
    handleApplause,
    handleBassDrop,
    onPlayPause
  ]);

  return (
    <div
      id="live-stage-concert-container"
      ref={stageRef}
      className={`relative w-full transition-all duration-500 select-none overflow-hidden rounded-3xl border-2 ${
        isPlaying
          ? 'border-amber-500/90 shadow-[0_0_70px_rgba(245,158,11,0.35)]'
          : 'border-zinc-800 shadow-2xl'
      } bg-black ${
        isFullStageMode
          ? 'h-[calc(100vh-120px)] min-h-[620px] max-h-[920px] my-1'
          : 'h-[540px] sm:h-[650px] my-2 sm:my-3'
      }`}
    >
      {/* 1. STAGE VIEWPORT (CINEMATIC 100% RELIABLE STAGE vs YOUTUBE IFRAME) */}
      <div className="absolute inset-0 overflow-hidden bg-zinc-950">
        {stageViewMode === 'youtube' && currentTrack.id === '52-gaj-ka-daman' ? (
          <div className="relative w-full h-full">
            {/* Embedded Verified 52 Gaj Ka Daman Live Video Player */}
            <iframe
              id="live-stage-dancer-video-frame"
              src={`https://www.youtube-nocookie.com/embed/${embeddableYoutubeId}?autoplay=${
                isPlaying ? 1 : 0
              }&mute=1&controls=0&loop=1&playlist=${embeddableYoutubeId}&modestbranding=1&rel=0&showinfo=0&iv_load_policy=3&playsinline=1&enablejsapi=1`}
              title="Haryanvi Stage Concert Performance"
              className={`w-full h-full object-cover transition-all duration-700 pointer-events-none scale-110 ${
                isPlaying
                  ? 'filter brightness-100 contrast-105'
                  : 'filter brightness-50 contrast-90 grayscale-[40%]'
              }`}
              allow="autoplay; encrypted-media; picture-in-picture"
              style={{ border: 0 }}
            />

            {/* Stage Light Overlays */}
            <div
              className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
                isPlaying
                  ? 'bg-gradient-to-t from-black via-transparent to-black/60 mix-blend-multiply'
                  : 'bg-black/75 backdrop-blur-[2px]'
              }`}
            />
          </div>
        ) : (
          /* 100% RELIABLE CINEMATIC LIVE PANDAL STAGE (NEVER SHOWS "UNAVAILABLE") */
          <div className="relative w-full h-full">
            <img
              src={stageBgImg}
              alt="Haryanvi Stage Concert Venue"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover object-center transition-all duration-1000 ${
                isPlaying
                  ? 'scale-105 filter brightness-90 contrast-110'
                  : 'scale-100 filter brightness-60 contrast-95 grayscale-[30%]'
              }`}
            />
            {/* Dark Stage Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/80" />

            {/* Stage Wooden Floor Planks */}
            <div className="absolute inset-x-4 sm:inset-x-12 bottom-20 sm:bottom-24 h-28 sm:h-36 z-15 rounded-t-3xl bg-gradient-to-t from-amber-950 via-amber-900/70 to-amber-950/80 border-t-2 border-amber-500/60 shadow-2xl overflow-hidden">
              <div
                className="absolute inset-0 opacity-40 pointer-events-none"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(0,0,0,0.7) 41px, rgba(245,158,11,0.2) 42px)',
                }}
              />
              {/* Footlights */}
              <div className="absolute top-1 inset-x-6 flex justify-between">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-3.5 h-2.5 rounded-t-full transition-all duration-300 ${
                      isPlaying ? 'bg-amber-300 shadow-[0_0_15px_#f59e0b]' : 'bg-zinc-800'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* CENTER STAGE: THE REAL PHOTOREALISTIC DANCER (सपना डांसर) */}
            <div
              onClick={handleDancerClick}
              className="absolute left-1/2 -translate-x-1/2 bottom-20 sm:bottom-24 z-20 flex flex-col items-center cursor-pointer group"
              title="सपना डांसर (Click to Cheer!)"
            >
              {/* Active Dance Move Name */}
              <div className="mb-2 px-3.5 py-1 rounded-full bg-black/85 backdrop-blur-md border border-amber-500/70 shadow-2xl flex items-center gap-1.5 text-xs font-tiro font-bold text-amber-300 animate-fadeIn">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{isPlaying ? danceMoveName : '⏸️ नमस्ते! संगीत शुरू करें 🙏'}</span>
              </div>

              {/* Click Sparkle Flash */}
              {dancerSparkle && (
                <div className="absolute -top-8 text-2xl animate-bounce">✨💃✨</div>
              )}

              {/* Real Photorealistic Dancer Frame with Folk Sway */}
              <div
                className={`relative w-44 sm:w-60 h-64 sm:h-84 transition-all duration-300 ${
                  isPlaying ? 'animate-dancerPerformance' : 'opacity-95'
                }`}
                style={{
                  animationDuration: `${Math.max(0.65, 60 / (currentTrack.tempoBpm || 102))}s`
                }}
              >
                <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.9)] border-2 border-amber-500/40 bg-zinc-950">
                  <img
                    src={isPlaying ? dancerDanceImg : dancerNamasteImg}
                    alt="Haryanvi Folk Dancer"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-all duration-500"
                  />
                  {isPlaying && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-amber-500/10 pointer-events-none mix-blend-overlay" />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. DYNAMIC STAGE SPOTLIGHTS & LASERS */}
      {isPlaying && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Sweeping Left Amber Beam */}
          <div
            className="absolute -top-12 left-[15%] w-64 h-[700px] bg-gradient-to-b from-amber-300/40 via-yellow-500/15 to-transparent blur-2xl transform origin-top pointer-events-none"
            style={{
              transform: `rotate(${-24 + Math.sin(Date.now() / 380) * 18}deg)`
            }}
          />
          {/* Sweeping Right Magenta Beam */}
          <div
            className="absolute -top-12 right-[15%] w-64 h-[700px] bg-gradient-to-b from-fuchsia-500/35 via-rose-500/15 to-transparent blur-2xl transform origin-top pointer-events-none"
            style={{
              transform: `rotate(${24 - Math.cos(Date.now() / 380) * 18}deg)`
            }}
          />
          {/* Top Golden Fairy Lights */}
          <div className="absolute top-0 inset-x-0 h-4 flex justify-around pointer-events-none opacity-85">
            {Array.from({ length: 18 }).map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#f59e0b] animate-pulse"
                style={{ animationDelay: `${(i % 5) * 0.2}s` }}
              />
            ))}
          </div>
        </div>
      )}

      {/* 3. TOP STAGE HUD BAR */}
      <div className="absolute top-0 inset-x-0 z-40 flex items-center justify-between px-3 sm:px-6 py-2.5 bg-gradient-to-b from-black/95 via-black/80 to-transparent border-b border-white/10 backdrop-blur-md">
        
        {/* Left: Concert Status & Active Dancer Badge */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900/90 border border-amber-500/40 text-xs font-tiro text-amber-300 font-bold shadow-lg">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isPlaying ? 'bg-red-500 animate-ping' : 'bg-zinc-600'
              }`}
            />
            <span>
              {stageViewMode === 'youtube'
                ? '📺 52 गज का दामन (यूट्यूब लाइव)'
                : '🎭 लाइव अखाड़ा मंच (सपना डांसर)'}
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 text-xs text-zinc-200 font-mono bg-black/70 px-3 py-1 rounded-full border border-zinc-800">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span className="font-tiro text-white font-bold truncate max-w-[240px]">
              गाना: {currentTrack.titleHindi}
            </span>
          </div>
        </div>

        {/* Center: Stage Cash Showered Badge ("मंच पर न्योछावर") */}
        <button
          onClick={handleThrowMoney}
          className="group flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-950/90 to-zinc-900 border border-emerald-500/80 shadow-xl shadow-emerald-950/70 transition-transform active:scale-95 hover:border-emerald-400"
          title="मंच पर नोट बरसाओ! (Click to Throw Real Money)"
        >
          <span className="text-base sm:text-lg animate-bounce">💸</span>
          <div className="flex flex-col text-left leading-none">
            <span className="text-[9px] font-mono text-emerald-300/90 uppercase tracking-widest font-bold">
              मंच पर न्योछावर
            </span>
            <span className="text-xs sm:text-sm font-mono font-black text-emerald-300">
              ₹{totalMoneyShowered.toLocaleString('en-IN')}
            </span>
          </div>
          <span className="hidden sm:inline text-[10px] font-tiro font-bold px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-200 border border-emerald-400/50 group-hover:bg-emerald-500 group-hover:text-black transition-colors">
            नोट बरसाओ +
          </span>
        </button>

        {/* Right: Stage Mode Switcher (100% Reliable Cinematic vs Video) & Fullscreen Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* Stage View Switcher */}
          <div className="flex items-center bg-zinc-900/90 p-0.5 rounded-xl border border-zinc-700">
            <button
              onClick={() => setStageViewMode('cinematic')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-tiro font-bold transition-all ${
                stageViewMode === 'cinematic'
                  ? 'bg-amber-500 text-zinc-950 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="लाइव अखाड़ा मंच (100% Reliable for all songs)"
            >
              <Sparkles className="w-3 h-3" />
              <span>अखाड़ा मंच</span>
            </button>

            <button
              onClick={() => {
                if (currentTrack.id === '52-gaj-ka-daman') {
                  setStageViewMode('youtube');
                } else {
                  setToastMessage('⚠️ इस गाने का यूट्यूब कॉपीराइट सिर्फ ऑडियो स्ट्रीम सपोर्ट करता है। मंच पर अखाड़ा शो चालू है!');
                  setTimeout(() => setToastMessage(null), 3500);
                  setStageViewMode('cinematic');
                }
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-tiro font-bold transition-all ${
                stageViewMode === 'youtube'
                  ? 'bg-amber-500 text-zinc-950 shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="यूट्यूब वीडियो मोड (52 गज का दामन)"
            >
              <Tv className="w-3 h-3" />
              <span>यूट्यूब</span>
            </button>
          </div>

          {/* Fullscreen / Compact Switcher */}
          <button
            onClick={onToggleFullStageMode}
            className="flex items-center gap-1 px-3 py-1 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 hover:border-amber-500/50 text-xs font-tiro text-zinc-200 hover:text-amber-300 transition-colors"
            title={isFullStageMode ? 'कंसोल मोड' : 'फुल स्क्रीन स्टेज'}
          >
            {isFullStageMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:inline">कंसोल मोड</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:inline">फुल स्टेज</span>
              </>
            )}
          </button>

        </div>

      </div>

      {/* 4. REALISTIC AHUJA 500W HORN SPEAKERS (Flanking the Stage) */}
      {/* Left Horn */}
      <div
        onClick={handleDholakHit}
        className="absolute left-2 sm:left-6 top-16 sm:top-20 z-30 flex flex-col items-center cursor-pointer group"
        title="क्लिक कर ढोलक थाप बजाओ!"
      >
        <div className="relative flex flex-col items-center">
          {(isPlaying || hornPulsing) && (
            <div className="absolute -left-3 top-4 w-20 h-20 rounded-full border-2 border-amber-400/60 animate-ping pointer-events-none" />
          )}

          <div
            className={`w-14 sm:w-20 h-16 sm:h-24 transition-transform duration-150 ${
              hornPulsing || (isPlaying && activePeak > 40)
                ? 'scale-110 -rotate-6'
                : 'group-hover:scale-105'
            }`}
          >
            <svg viewBox="0 0 100 120" className="w-full h-full drop-shadow-2xl">
              <ellipse cx="30" cy="55" rx="28" ry="45" fill="#3f3f46" stroke="#71717a" strokeWidth="2" />
              <ellipse cx="30" cy="55" rx="20" ry="35" fill="#18181b" stroke="#52525b" strokeWidth="1.5" />
              <ellipse cx="30" cy="55" rx="7" ry="12" fill="#f59e0b" />
              <path d="M 52 35 L 90 45 L 90 65 L 52 75 Z" fill="#27272a" stroke="#3f3f46" />
              <rect x="85" y="42" width="12" height="28" rx="2" fill="#18181b" />
              <path d="M 70 70 L 70 110 L 60 118" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
              <circle cx="22" cy="18" r="3.5" fill="#f97316" />
              <circle cx="16" cy="32" r="3.5" fill="#eab308" />
              <circle cx="14" cy="50" r="3.5" fill="#f97316" />
              <circle cx="16" cy="70" r="3.5" fill="#eab308" />
            </svg>
          </div>
          <span className="text-[9px] font-mono font-bold text-amber-400/90 tracking-wider">
            AHUJA L
          </span>
        </div>
      </div>

      {/* Right Horn */}
      <div
        onClick={handleWhistle}
        className="absolute right-2 sm:right-6 top-16 sm:top-20 z-30 flex flex-col items-center cursor-pointer group"
        title="क्लिक कर सीटी बजाओ!"
      >
        <div className="relative flex flex-col items-center">
          {(isPlaying || hornPulsing) && (
            <div className="absolute -right-3 top-4 w-20 h-20 rounded-full border-2 border-amber-400/60 animate-ping pointer-events-none" />
          )}

          <div
            className={`w-14 sm:w-20 h-16 sm:h-24 transition-transform duration-150 ${
              hornPulsing || (isPlaying && activePeak > 40)
                ? 'scale-110 rotate-6'
                : 'group-hover:scale-105'
            }`}
          >
            <svg viewBox="0 0 100 120" className="w-full h-full drop-shadow-2xl">
              <ellipse cx="70" cy="55" rx="28" ry="45" fill="#3f3f46" stroke="#71717a" strokeWidth="2" />
              <ellipse cx="70" cy="55" rx="20" ry="35" fill="#18181b" stroke="#52525b" strokeWidth="1.5" />
              <ellipse cx="70" cy="55" rx="7" ry="12" fill="#f59e0b" />
              <path d="M 48 35 L 10 45 L 10 65 L 48 75 Z" fill="#27272a" stroke="#3f3f46" />
              <rect x="3" y="42" width="12" height="28" rx="2" fill="#18181b" />
              <path d="M 30 70 L 30 110 L 40 118" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
              <circle cx="78" cy="18" r="3.5" fill="#f97316" />
              <circle cx="84" cy="32" r="3.5" fill="#eab308" />
              <circle cx="86" cy="50" r="3.5" fill="#f97316" />
              <circle cx="84" cy="70" r="3.5" fill="#eab308" />
            </svg>
          </div>
          <span className="text-[9px] font-mono font-bold text-amber-400/90 tracking-wider">
            AHUJA R
          </span>
        </div>
      </div>

      {/* 5. REAL MONEY THROWERS (ताऊ / सरपंच / गबरू) STEPPING ONTO STAGE */}
      {moneyThrowers.map((thrower) => (
        <div
          key={thrower.id}
          className={`absolute bottom-20 sm:bottom-24 z-35 flex flex-col items-center transition-all duration-700 pointer-events-none ${
            thrower.phase === 'entering'
              ? 'translate-x-[-120px] opacity-0'
              : thrower.phase === 'leaving'
              ? 'translate-x-[120px] opacity-0'
              : 'translate-x-0 opacity-100'
          }`}
          style={{
            left: `${thrower.xPos}%`
          }}
        >
          {/* Dialogue Speech Bubble */}
          <div className="mb-2 px-3.5 py-1.5 rounded-2xl bg-amber-500 text-zinc-950 font-tiro font-black text-xs sm:text-sm shadow-2xl border-2 border-white animate-bounce max-w-[220px] text-center">
            "{thrower.quote}"
          </div>

          {/* Real Human Character Card */}
          <div className="relative w-32 sm:w-44 h-48 sm:h-64 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-2xl bg-zinc-950">
            <img
              src={thrower.avatarType === 'tau' ? tauMoneyImg : gabruMoneyImg}
              alt={thrower.name}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover object-top transition-transform ${
                thrower.phase === 'waving' || thrower.phase === 'throwing'
                  ? 'scale-105 animate-pulse'
                  : 'scale-100'
              }`}
            />
            <div className="absolute bottom-0 inset-x-0 bg-black/85 py-1 text-center font-tiro font-bold text-xs text-amber-300 border-t border-amber-500/50">
              {thrower.name}
            </div>
          </div>
        </div>
      ))}

      {/* 6. 3D FLUTTERING CURRENCY NOTES PHYSICS (हवा में उड़ते नोट) */}
      {fallingNotes.map((note) => (
        <div
          key={note.id}
          className="absolute z-38 pointer-events-none transition-transform"
          style={{
            left: `${note.x}%`,
            top: `${note.y}%`,
            transform: `rotate(${note.rotation}deg) scale(${note.value === 2000 ? 1.15 : 1})`,
            opacity: note.opacity
          }}
        >
          <div
            className={`px-2 py-1 rounded border shadow-2xl flex items-center justify-between font-mono font-black text-[9px] sm:text-[10px] select-none ${
              note.value === 2000
                ? 'bg-gradient-to-r from-pink-600 via-purple-600 to-pink-700 text-pink-100 border-pink-300 shadow-pink-500/60'
                : 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-emerald-100 border-emerald-300 shadow-emerald-500/60'
            }`}
            style={{ width: '48px', height: '25px' }}
          >
            <span>₹</span>
            <span>{note.value}</span>
          </div>
        </div>
      ))}

      {/* 7. REAL CONCERT AUDIENCE FOREGROUND & INTERACTIVE CHEER ACTIONS */}
      <div className="absolute inset-x-0 bottom-0 z-40 pointer-events-auto flex flex-col justify-end">
        
        {/* Floating Crowd Cheer Toast */}
        {crowdCheerBubble && (
          <div className="mx-auto mb-2 px-4 py-1.5 rounded-full bg-zinc-900/90 backdrop-blur-md border border-amber-500/80 text-amber-300 font-tiro font-bold text-xs sm:text-sm shadow-2xl animate-bounce">
            {crowdCheerBubble}
          </div>
        )}

        {/* Action Toast Banner */}
        {toastMessage && (
          <div className="mx-auto mb-2 px-4 py-1.5 rounded-full bg-amber-500 text-zinc-950 font-tiro font-black text-xs sm:text-sm shadow-2xl border-2 border-white animate-pulse">
            {toastMessage}
          </div>
        )}

        {/* Real Audience Foreground Strip */}
        <div
          onClick={handleApplause}
          className="relative w-full h-16 sm:h-22 overflow-hidden border-t border-amber-500/30 cursor-pointer group"
          title="दर्शकों पर क्लिक कर ताली व हूटिंग बजाएं!"
        >
          <img
            src={realCrowdImg}
            alt="Concert Crowd Audience"
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover object-bottom transition-all duration-300 ${
              isPlaying
                ? 'scale-105 brightness-95 animate-crowdBob'
                : 'scale-100 brightness-60 grayscale-[30%]'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none" />
        </div>

        {/* 8. ON-STAGE QUICK ACTION HUD */}
        <div className="w-full bg-zinc-950/95 border-t border-zinc-800/90 px-2 sm:px-4 py-2 flex items-center justify-between gap-1.5 sm:gap-3 overflow-x-auto scrollbar-none">
          
          {/* Play/Pause Button */}
          <button
            onClick={onPlayPause}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-tiro font-bold text-xs transition-all shrink-0 ${
              isPlaying
                ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400 shadow-lg shadow-amber-500/25'
                : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{isPlaying ? 'विराम' : 'शुरू करें'}</span>
            <span className="text-[10px] font-mono opacity-70 hidden sm:inline">[Space]</span>
          </button>

          {/* THE MAIN ACTION: THROW MONEY BUTTON */}
          <button
            id="throw-money-stage-btn"
            onClick={handleThrowMoney}
            className="flex items-center gap-1.5 px-3.5 sm:px-5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-tiro font-black text-xs sm:text-sm shadow-xl shadow-emerald-600/30 border border-emerald-300/70 transition-transform active:scale-95 shrink-0"
            title="मंच पर नोट बरसाओ! (Hotkey: N)"
          >
            <span className="text-base animate-bounce">💸</span>
            <span>नोट बरसाओ</span>
            <span className="text-[10px] font-mono bg-black/40 px-1 py-0.5 rounded hidden sm:inline">
              [N]
            </span>
          </button>

          {/* Quick Whistle */}
          <button
            onClick={handleWhistle}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-amber-500/50 text-xs font-tiro text-zinc-200 hover:text-amber-300 transition-colors shrink-0"
            title="सीटी बजाओ (Hotkey: W)"
          >
            <span>🎺</span>
            <span>सीटी</span>
            <span className="text-[9px] font-mono text-zinc-500 hidden sm:inline">[W]</span>
          </button>

          {/* Tau Cheer */}
          <button
            onClick={handleTauCheer}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-amber-500/50 text-xs font-tiro text-zinc-200 hover:text-amber-300 transition-colors shrink-0"
            title="ताऊ की हूटिंग (Hotkey: T)"
          >
            <span>📢</span>
            <span className="hidden sm:inline">ताऊ चीयर</span>
            <span className="sm:hidden">चीयर</span>
            <span className="text-[9px] font-mono text-zinc-500 hidden sm:inline">[T]</span>
          </button>

          {/* Dholak Bass */}
          <button
            onClick={handleDholakHit}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-amber-500/50 text-xs font-tiro text-zinc-200 hover:text-amber-300 transition-colors shrink-0"
            title="ढोलक थाप (Hotkey: D)"
          >
            <span>🥁</span>
            <span>ढोलक</span>
            <span className="text-[9px] font-mono text-zinc-500 hidden sm:inline">[D]</span>
          </button>

          {/* DJ Sub-Bass Drop */}
          <button
            onClick={handleBassDrop}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-red-500/50 text-xs font-tiro text-zinc-200 hover:text-red-300 transition-colors shrink-0"
            title="डीजे बेस ड्रॉप (Hotkey: B)"
          >
            <span>💥</span>
            <span>बेस ड्रॉप</span>
            <span className="text-[9px] font-mono text-zinc-500 hidden sm:inline">[B]</span>
          </button>

          {/* Playlist Drawer Shortcut */}
          <button
            onClick={onOpenPlaylist}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/50 text-xs font-tiro text-amber-300 font-bold transition-colors shrink-0 ml-auto"
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden md:inline">गीत सूची</span>
          </button>

        </div>

      </div>

    </div>
  );
};
