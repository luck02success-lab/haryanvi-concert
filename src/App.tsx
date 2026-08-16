import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Sliders, Music, Sparkles, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { AtmosphereTheme, Track, AudioPlaybackMode } from './types';
import { HARYANVI_TRACKS } from './data/tracks';
import { BackgroundAtmosphere } from './components/BackgroundAtmosphere';
import { Header } from './components/Header';
import { LiveStageConcert } from './components/LiveStageConcert';
import { CentralSoundMachine } from './components/CentralSoundMachine';
import { RotatingQuotes } from './components/RotatingQuotes';
import { DesiJamPad } from './components/DesiJamPad';
import { CulturalSlangBar } from './components/CulturalSlangBar';
import { MusicPlayer } from './components/MusicPlayer';
import { LiveConcertStageVisualizer } from './components/LiveConcertStageVisualizer';
import { PlaylistDrawer } from './components/PlaylistDrawer';
import { MemoryArchiveModal } from './components/MemoryArchiveModal';
import { AudioStreamEngine } from './components/AudioStreamEngine';
import { desiAudioSynth } from './utils/audioSynth';

export default function App() {
  // Theme state
  const [currentTheme, setCurrentTheme] = useState<AtmosphereTheme>('pandal-night');

  // Track & Playback state
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackMode, setPlaybackMode] = useState<AudioPlaybackMode>('ahuja-tape-deck');
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(195);
  const [volume, setVolume] = useState<number>(90);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [seekTime, setSeekTime] = useState<number | null>(null);

  // View & Drawer State
  const [isFullStageMode, setIsFullStageMode] = useState<boolean>(false);
  const [activeBottomPanel, setActiveBottomPanel] = useState<'none' | 'ahuja-deck' | 'jam-pad' | 'slang-heritage'>('none');
  const [isPlaylistDrawerOpen, setIsPlaylistDrawerOpen] = useState<boolean>(false);
  const [isMemoryArchiveOpen, setIsMemoryArchiveOpen] = useState<boolean>(false);
  const [showVideoStage, setShowVideoStage] = useState<boolean>(false);

  // Audio trigger / Visual shockwave effects
  const [bassHitTrigger, setBassHitTrigger] = useState<number>(0);

  const currentTrack: Track = HARYANVI_TRACKS[currentTrackIndex] || HARYANVI_TRACKS[0];
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Parse duration string fallback into seconds (e.g., "3:05" -> 185)
  useEffect(() => {
    if (currentTrack.duration) {
      const parts = currentTrack.duration.split(':');
      if (parts.length === 2) {
        const totalSecs = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
        setDuration(totalSecs || 195);
      }
    }
  }, [currentTrack]);

  // Screen bass flash trigger
  const triggerBassHit = useCallback(() => {
    setBassHitTrigger((prev) => prev + 1);
    setTimeout(() => {
      setBassHitTrigger(0);
    }, 280);
  }, []);

  // Update volume in sound engine
  useEffect(() => {
    desiAudioSynth.setVolume(isMuted ? 0 : volume);
  }, [volume, isMuted]);

  // Next Track handler
  const handleNext = useCallback(() => {
    desiAudioSynth.playChimta(0.4);
    setCurrentTrackIndex((prev) => (prev + 1) % HARYANVI_TRACKS.length);
    setCurrentTime(0);
  }, []);

  // Time update from real audio stream
  const handleTimeUpdate = useCallback((curr: number, dur: number) => {
    setCurrentTime(curr);
    if (dur > 0) {
      setDuration(dur);
    }
  }, []);

  // Track finished
  const handleTrackEnded = useCallback(() => {
    handleNext();
  }, [handleNext]);

  // Synchronize Live Folk Concert Synthesizer & Visual beat pulse based on track & play state
  useEffect(() => {
    if (isPlaying) {
      desiAudioSynth.startConcertBeat(currentTrack, playbackMode, (step) => {
        // Trigger bass shockwave on downbeats
        if (step === 0 || step === 8) {
          triggerBassHit();
        }
      });

      // Local progress fallback ticker in case of streaming lag
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      progressTimerRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            handleNext();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);

    } else {
      desiAudioSynth.stopConcertBeat();
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    }

    return () => {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, [isPlaying, currentTrack, playbackMode, duration, triggerBassHit, handleNext]);

  // Play / Pause handler
  const handlePlayPause = () => {
    const nextPlaying = !isPlaying;
    if (nextPlaying) {
      desiAudioSynth.initCtx();
      desiAudioSynth.playDholakBass(0.85);
      triggerBassHit();
    }
    setIsPlaying(nextPlaying);
  };

  // Previous Track
  const handlePrev = () => {
    desiAudioSynth.playChimta(0.4);
    setCurrentTrackIndex((prev) => (prev - 1 + HARYANVI_TRACKS.length) % HARYANVI_TRACKS.length);
    setCurrentTime(0);
  };

  // Select Track from Drawer
  const handleSelectTrack = (track: Track) => {
    const idx = HARYANVI_TRACKS.findIndex((t) => t.id === track.id);
    if (idx !== -1) {
      setCurrentTrackIndex(idx);
      setIsPlaying(true);
      setCurrentTime(0);
      setIsPlaylistDrawerOpen(false);
      desiAudioSynth.playDholakBass(0.85);
      triggerBassHit();
    }
  };

  // Seek handler
  const handleSeek = (newTime: number) => {
    setCurrentTime(newTime);
    setSeekTime(newTime);
  };

  // Sound Mute Toggle
  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    desiAudioSynth.setMute(nextMuted);
  };

  // Switch Audio Mode
  const handleChangePlaybackMode = (mode: AudioPlaybackMode) => {
    setPlaybackMode(mode);
    desiAudioSynth.initCtx();
    desiAudioSynth.playDholakBass(0.7);
  };

  return (
    <div className={`min-h-screen relative flex flex-col justify-between text-zinc-100 selection:bg-amber-500 selection:text-zinc-950 pb-28 sm:pb-32 transition-colors duration-700 ${
      bassHitTrigger > 0 ? 'scale-[1.003] duration-75' : 'scale-100 duration-200'
    }`}>
      
      {/* 0. Invisible Audio Stream Engine (Plays real studio song vocals & music in the background) */}
      <AudioStreamEngine
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onPlayStateChange={setIsPlaying}
        onTimeUpdate={handleTimeUpdate}
        onTrackEnded={handleTrackEnded}
        volume={volume}
        isMuted={isMuted}
        seekTime={seekTime}
        onSeekHandled={() => setSeekTime(null)}
      />

      {/* 1. Dynamic Background Atmosphere (Spotlights, Lasers, Motes, Theme styling) */}
      <BackgroundAtmosphere
        theme={currentTheme}
        isPlaying={isPlaying}
        bassHitTrigger={bassHitTrigger}
      />

      {/* 2. Top Header & Mood Controls */}
      <Header
        currentTheme={currentTheme}
        onThemeChange={setCurrentTheme}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenMemoryArchive={() => setIsMemoryArchiveOpen(true)}
        isPlaying={isPlaying}
        currentTrackTitle={currentTrack.titleHindi}
      />

      {/* 3. Main Concert Stage Experience (Unobstructed & Vibrant) */}
      <main className="relative z-10 flex-1 flex flex-col items-center w-full max-w-7xl mx-auto px-2 sm:px-4 py-1">
        
        {/* Memory Ticker / Rotating Quotes */}
        <RotatingQuotes />

        {/* PRIMARY HERO: LIVE HARYANVI CONCERT STAGE WITH DANCER, CROWD & MONEY SHOWER */}
        <LiveStageConcert
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlayPause={handlePlayPause}
          onNext={handleNext}
          onPrev={handlePrev}
          currentTime={currentTime}
          duration={duration}
          theme={currentTheme}
          playbackMode={playbackMode}
          onTriggerBassHit={triggerBassHit}
          isFullStageMode={isFullStageMode}
          onToggleFullStageMode={() => setIsFullStageMode(!isFullStageMode)}
          onOpenPlaylist={() => setIsPlaylistDrawerOpen(true)}
        />

        {/* SECONDARY TOOLBAR PILLS: Expandable Analog Deck, Jam Pad, and Cultural Slangs */}
        {!isFullStageMode && (
          <div className="w-full flex flex-col items-center my-2">
            
            {/* Panel Selector Badges */}
            <div className="flex items-center flex-wrap justify-center gap-2 p-1.5 rounded-2xl bg-zinc-950/80 border border-zinc-800 backdrop-blur-md">
              <button
                id="tab-ahuja-deck"
                onClick={() =>
                  setActiveBottomPanel(activeBottomPanel === 'ahuja-deck' ? 'none' : 'ahuja-deck')
                }
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-tiro font-bold text-xs transition-all ${
                  activeBottomPanel === 'ahuja-deck'
                    ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20 scale-105'
                    : 'bg-zinc-900/90 text-zinc-300 hover:text-amber-300 hover:bg-zinc-800'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>अहूजा 500W एनालॉग कंसोल</span>
                {activeBottomPanel === 'ahuja-deck' ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                )}
              </button>

              <button
                id="tab-jam-pad"
                onClick={() =>
                  setActiveBottomPanel(activeBottomPanel === 'jam-pad' ? 'none' : 'jam-pad')
                }
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-tiro font-bold text-xs transition-all ${
                  activeBottomPanel === 'jam-pad'
                    ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20 scale-105'
                    : 'bg-zinc-900/90 text-zinc-300 hover:text-amber-300 hover:bg-zinc-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>देसी अखाड़ा जैम पैड (Hotkeys)</span>
                {activeBottomPanel === 'jam-pad' ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                )}
              </button>

              <button
                id="tab-slang-heritage"
                onClick={() =>
                  setActiveBottomPanel(activeBottomPanel === 'slang-heritage' ? 'none' : 'slang-heritage')
                }
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-tiro font-bold text-xs transition-all ${
                  activeBottomPanel === 'slang-heritage'
                    ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/20 scale-105'
                    : 'bg-zinc-900/90 text-zinc-300 hover:text-amber-300 hover:bg-zinc-800'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>हरियाणवी बोल व धरोहर</span>
                {activeBottomPanel === 'slang-heritage' ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                )}
              </button>
            </div>

            {/* Collapsible Content Area */}
            {activeBottomPanel === 'ahuja-deck' && (
              <div className="w-full mt-2 animate-fadeIn">
                <CentralSoundMachine
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  onPlayPause={handlePlayPause}
                  onTriggerSound={(soundType) => {
                    if (soundType.includes('bass')) triggerBassHit();
                  }}
                  bassLevel={80}
                />
              </div>
            )}

            {activeBottomPanel === 'jam-pad' && (
              <div className="w-full mt-2 animate-fadeIn">
                <DesiJamPad onTriggerBassHit={triggerBassHit} />
              </div>
            )}

            {activeBottomPanel === 'slang-heritage' && (
              <div className="w-full mt-2 animate-fadeIn">
                <CulturalSlangBar />
              </div>
            )}

          </div>
        )}

      </main>

      {/* 4. Fixed Glassmorphism Music Player (Bottom) */}
      <MusicPlayer
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onPrev={handlePrev}
        onNext={handleNext}
        currentTime={currentTime}
        duration={duration}
        onSeek={handleSeek}
        volume={volume}
        onVolumeChange={setVolume}
        onOpenPlaylist={() => setIsPlaylistDrawerOpen(true)}
        showVideoStage={showVideoStage}
        onToggleVideoStage={() => setShowVideoStage(!showVideoStage)}
        playbackMode={playbackMode}
        onChangePlaybackMode={handleChangePlaybackMode}
      />

      {/* 5. Live Concert Stage Monitor & Visualizer (Picture-in-Picture Stage) */}
      <LiveConcertStageVisualizer
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        playbackMode={playbackMode}
        showVideoStage={showVideoStage}
        onToggleVideoStage={() => setShowVideoStage(!showVideoStage)}
        volume={volume}
        currentTime={currentTime}
      />

      {/* 6. Desi Tracklist Drawer */}
      <PlaylistDrawer
        isOpen={isPlaylistDrawerOpen}
        onClose={() => setIsPlaylistDrawerOpen(false)}
        currentTrack={currentTrack}
        onSelectTrack={handleSelectTrack}
        isPlaying={isPlaying}
      />

      {/* 7. Nostalgic Memory Archive Modal */}
      <MemoryArchiveModal
        isOpen={isMemoryArchiveOpen}
        onClose={() => setIsMemoryArchiveOpen(false)}
      />

    </div>
  );
}

