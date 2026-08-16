import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ListMusic,
  Tv,
  Radio,
  Repeat,
  Shuffle,
  Sparkles,
  Music2,
  Flame,
  Disc
} from 'lucide-react';
import { Track, AudioPlaybackMode } from '../types';

interface MusicPlayerProps {
  currentTrack: Track;
  isPlaying: boolean;
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  onOpenPlaylist: () => void;
  showVideoStage: boolean;
  onToggleVideoStage: () => void;
  playbackMode: AudioPlaybackMode;
  onChangePlaybackMode: (mode: AudioPlaybackMode) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  currentTrack,
  isPlaying,
  onPlayPause,
  onPrev,
  onNext,
  currentTime,
  duration,
  onSeek,
  volume,
  onVolumeChange,
  onOpenPlaylist,
  showVideoStage,
  onToggleVideoStage,
  playbackMode,
  onChangePlaybackMode
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [prevVolume, setPrevVolume] = useState(volume);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleVolumeToggle = () => {
    if (isMuted) {
      setIsMuted(false);
      onVolumeChange(prevVolume || 80);
    } else {
      setPrevVolume(volume);
      setIsMuted(true);
      onVolumeChange(0);
    }
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(e.target.value);
    onSeek(newTime);
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      id="bottom-glassmorphic-music-player"
      className="fixed bottom-2 inset-x-2 sm:bottom-4 sm:inset-x-4 max-w-6xl mx-auto z-40 pointer-events-auto select-none"
    >
      <div className="relative overflow-hidden rounded-2xl bg-zinc-950/92 backdrop-blur-2xl border border-amber-500/40 shadow-[0_10px_35px_rgba(0,0,0,0.85)] p-3 sm:p-4">
        
        {/* Top Glowing Ambient Line */}
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-90" />

        {/* Audio Mode Bar (Fast Sound Flavor Selector) */}
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-800/80 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="text-zinc-400 font-tiro text-[11px] hidden sm:inline">साउंड ट्यून:</span>
            <div className="flex items-center gap-1 bg-zinc-900/90 p-0.5 rounded-lg border border-zinc-800">
              <button
                onClick={() => onChangePlaybackMode('desi-live-orchestra')}
                title="Live Folk Orchestra (Dholak, Harmonium, Chimta)"
                className={`px-2.5 py-0.5 rounded-md flex items-center gap-1 font-semibold transition-all ${
                  playbackMode === 'desi-live-orchestra'
                    ? 'bg-amber-500 text-zinc-950 shadow-sm font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Music2 className="w-3 h-3" />
                <span>अखाड़ा लाइव</span>
              </button>

              <button
                onClick={() => onChangePlaybackMode('ahuja-tape-deck')}
                title="Ahuja SSA-5000 Classic Cassette Deck"
                className={`px-2.5 py-0.5 rounded-md flex items-center gap-1 font-semibold transition-all ${
                  playbackMode === 'ahuja-tape-deck'
                    ? 'bg-orange-500 text-zinc-950 shadow-sm font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Disc className="w-3 h-3" />
                <span>Ahuja टेप डेक</span>
              </button>

              <button
                onClick={() => onChangePlaybackMode('akhada-club-mix')}
                title="808 Sub-Bass & DJ Akhada Club Mix"
                className={`px-2.5 py-0.5 rounded-md flex items-center gap-1 font-semibold transition-all hidden md:flex ${
                  playbackMode === 'akhada-club-mix'
                    ? 'bg-red-600 text-white shadow-sm font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Flame className="w-3 h-3" />
                <span>डीजे बेस बूस्ट</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isPlaying ? (
              <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/80 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                LIVE CONCERT RUNNING
              </span>
            ) : (
              <span className="text-[10px] text-zinc-400 font-tiro">
                गाने को शुरू करने के लिए प्ले दबाएं
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* LEFT: Current Track Artwork & Info */}
          <div className="flex items-center gap-3 w-full md:w-1/3 min-w-0">
            
            {/* Album Artwork with subtle pulse */}
            <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-700 shrink-0 shadow-md">
              <img
                src={currentTrack.coverArt}
                alt={currentTrack.titleEnglish}
                className={`w-full h-full object-cover transition-transform duration-500 ${isPlaying ? 'scale-105' : 'scale-100'}`}
              />
              {isPlaying && (
                <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                </div>
              )}
            </div>

            {/* Track Text Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h4 className="text-sm sm:text-base font-bold text-zinc-100 font-tiro truncate">
                  {currentTrack.titleHindi}
                </h4>
              </div>

              <p className="text-xs text-zinc-400 font-sans truncate">
                {currentTrack.artist}
              </p>

              <div className="flex items-center gap-2 text-[10px] text-amber-400/90 font-mono truncate">
                <span>{currentTrack.vibe}</span>
                {currentTrack.tempoBpm && (
                  <span className="text-zinc-500">• {currentTrack.tempoBpm} BPM</span>
                )}
              </div>
            </div>

            {/* Live Stage Screen Toggle Button */}
            <button
              id="pip-video-stage-btn"
              onClick={onToggleVideoStage}
              title={showVideoStage ? "Close Stage Screen" : "Open Live Stage Screen"}
              className={`p-2 rounded-xl border transition-all shrink-0 ${
                showVideoStage
                  ? 'bg-amber-500 text-zinc-950 border-amber-400 font-bold shadow-md shadow-amber-500/30'
                  : 'bg-zinc-900 text-zinc-400 hover:text-amber-300 border-zinc-800'
              }`}
            >
              <Tv className="w-4 h-4" />
            </button>

          </div>

          {/* CENTER: Playback Controls & Progress Bar */}
          <div className="flex flex-col items-center w-full md:w-5/12">
            
            {/* Buttons Row */}
            <div className="flex items-center gap-3 sm:gap-4 mb-1">
              
              <button
                onClick={() => setIsShuffle(!isShuffle)}
                title="Shuffle Tracks"
                className={`p-1.5 rounded-lg transition-colors ${
                  isShuffle ? 'text-amber-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" />
              </button>

              {/* Prev Button */}
              <button
                id="player-prev-btn"
                onClick={onPrev}
                title="Previous Track"
                className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-850 text-zinc-200 hover:text-amber-400 border border-zinc-800 transition-all active:scale-95"
              >
                <SkipBack className="w-4 h-4 fill-current" />
              </button>

              {/* Main Play / Pause Button */}
              <button
                id="player-play-pause-btn"
                onClick={onPlayPause}
                title={isPlaying ? "Pause" : "Play Live Concert Beat"}
                className="p-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:from-amber-400 hover:to-orange-400 text-zinc-950 font-bold shadow-lg shadow-amber-500/40 border border-amber-300 transition-all active:scale-90"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>

              {/* Next Button */}
              <button
                id="player-next-btn"
                onClick={onNext}
                title="Next Track"
                className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-850 text-zinc-200 hover:text-amber-400 border border-zinc-800 transition-all active:scale-95"
              >
                <SkipForward className="w-4 h-4 fill-current" />
              </button>

              <button
                onClick={() => setIsRepeat(!isRepeat)}
                title="Repeat Track"
                className={`p-1.5 rounded-lg transition-colors ${
                  isRepeat ? 'text-amber-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
              </button>

            </div>

            {/* Scrubber Progress Bar */}
            <div className="w-full flex items-center gap-2">
              <span className="text-[10px] font-mono text-zinc-400 w-8 text-right">
                {formatTime(currentTime)}
              </span>

              <div className="relative flex-1 flex items-center group">
                <input
                  type="range"
                  min="0"
                  max={duration || 200}
                  value={currentTime}
                  onChange={handleSeekChange}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500 transition-all"
                  style={{
                    background: `linear-gradient(to right, #f59e0b 0%, #f59e0b ${progressPercent}%, #27272a ${progressPercent}%, #27272a 100%)`
                  }}
                />
              </div>

              <span className="text-[10px] font-mono text-zinc-400 w-8">
                {formatTime(duration)}
              </span>
            </div>

          </div>

          {/* RIGHT: Visualizer & Volume & Playlist Opener */}
          <div className="flex items-center justify-end gap-3 w-full md:w-1/3">
            
            {/* Live Audio Visualizer Bars */}
            <div className="hidden sm:flex items-end gap-0.5 h-5 px-2 py-1 rounded bg-zinc-900/80 border border-zinc-800">
              {[60, 100, 40, 80, 50, 90, 70].map((h, idx) => (
                <span
                  key={idx}
                  className="w-1 bg-amber-400/90 rounded-t transition-all duration-100"
                  style={{
                    height: isPlaying ? `${Math.max(15, h * (Math.random() * 0.6 + 0.4))}%` : '20%',
                    opacity: isPlaying ? 0.9 : 0.3
                  }}
                />
              ))}
            </div>

            {/* Volume Slider */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleVolumeToggle}
                className="text-zinc-400 hover:text-amber-400 transition-colors p-1"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-red-400" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>

              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setIsMuted(false);
                  onVolumeChange(Number(e.target.value));
                }}
                className="w-16 sm:w-20 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Open Tracklist Drawer Button */}
            <button
              id="open-playlist-drawer-btn"
              onClick={onOpenPlaylist}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-amber-400 border border-zinc-800 text-xs font-semibold transition-all shadow"
            >
              <ListMusic className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline font-tiro">ट्रैकलिस्ट</span>
            </button>

          </div>

        </div>

      </div>
    </div>
  );
};
