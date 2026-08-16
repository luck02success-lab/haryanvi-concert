import React from 'react';
import { Volume2, VolumeX, Sparkles, BookOpen, Sun, Moon, Radio, Disc, Maximize2, Minimize2 } from 'lucide-react';
import { AtmosphereTheme } from '../types';

interface HeaderProps {
  currentTheme: AtmosphereTheme;
  onThemeChange: (theme: AtmosphereTheme) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenMemoryArchive: () => void;
  isPlaying: boolean;
  currentTrackTitle?: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentTheme,
  onThemeChange,
  isMuted,
  onToggleMute,
  onOpenMemoryArchive,
  isPlaying,
  currentTrackTitle
}) => {
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    }
  };

  const themeOptions: { id: AtmosphereTheme; labelHindi: string; labelEng: string; icon: React.ReactNode }[] = [
    { id: 'pandal-night', labelHindi: 'पंडाल नाइट', labelEng: 'Pandal Night', icon: <Moon className="w-3.5 h-3.5" /> },
    { id: 'mustard-sunset', labelHindi: 'सरसों अखाड़ा', labelEng: 'Mustard Sunset', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'retro-cassette', labelHindi: 'विंटेज कैसेट', labelEng: '90s Cassette', icon: <Disc className="w-3.5 h-3.5" /> },
    { id: 'dj-laser', labelHindi: 'डीजे रोला', labelEng: 'DJ Laser Strobe', icon: <Radio className="w-3.5 h-3.5" /> },
  ];

  return (
    <header id="main-header" className="relative z-20 w-full px-4 sm:px-6 lg:px-8 pt-4 pb-2">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 border-b border-zinc-800/80 pb-3 backdrop-blur-md bg-zinc-950/40 rounded-2xl px-4 py-3">
        
        {/* Left Branding & Live Status */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-700 p-0.5 shadow-lg shadow-amber-500/20">
            <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center">
              <span className="font-yatra text-amber-400 text-lg leading-none">हरि</span>
            </div>
            {isPlaying && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-100 flex items-center gap-1.5 font-yatra">
                देसी अखाड़ा <span className="text-xs sm:text-sm font-rajdhani font-semibold text-amber-400 tracking-wider uppercase px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30">Haryanvi Concert Live</span>
              </h1>
            </div>
            <p className="text-xs text-zinc-400 flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-medium text-zinc-300">रागनी से डीजे बीट्स तक</span>
              <span className="text-zinc-600">•</span>
              <span className="text-amber-400/90 font-rajdhani text-[11px] uppercase tracking-wider">Ahuja 500W Sound Matrix</span>
            </p>
          </div>
        </div>

        {/* Center Live Ticker (when playing) */}
        {isPlaying && currentTrackTitle && (
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-300">
            <span className="text-amber-400 animate-spin">
              <Disc className="w-3.5 h-3.5" />
            </span>
            <span className="text-zinc-400 font-medium">ON STAGE:</span>
            <span className="text-amber-300 font-semibold font-tiro max-w-[200px] truncate">{currentTrackTitle}</span>
          </div>
        )}

        {/* Right Controls & Theme Selectors */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          
          {/* Theme switcher pill group */}
          <div className="flex items-center p-1 rounded-xl bg-zinc-900/90 border border-zinc-800">
            {themeOptions.map((t) => {
              const isActive = currentTheme === t.id;
              return (
                <button
                  key={t.id}
                  id={`theme-btn-${t.id}`}
                  onClick={() => onThemeChange(t.id)}
                  title={`${t.labelHindi} (${t.labelEng})`}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg transition-all ${
                    isActive
                      ? 'bg-amber-500 text-zinc-950 font-bold shadow-md shadow-amber-500/30'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                  }`}
                >
                  {t.icon}
                  <span className="hidden sm:inline font-tiro text-xs">{t.labelHindi}</span>
                </button>
              );
            })}
          </div>

          {/* Nostalgic Memory Archive Modal Opener */}
          <button
            id="open-memory-archive-btn"
            onClick={onOpenMemoryArchive}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-all shadow-sm"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-tiro">यादों का पिटारा</span>
            <span className="hidden sm:inline text-[10px] text-amber-400/80 font-rajdhani">(Memories)</span>
          </button>

          {/* Sound FX Mute Toggle */}
          <button
            id="toggle-fx-sound-btn"
            onClick={onToggleMute}
            title={isMuted ? "Unmute FX" : "Mute FX"}
            className={`p-2 rounded-xl border transition-all text-xs ${
              isMuted
                ? 'bg-red-500/10 border-red-500/30 text-red-400'
                : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-amber-400 hover:border-amber-500/30'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Fullscreen Button */}
          <button
            id="toggle-fullscreen-btn"
            onClick={toggleFullscreen}
            title="Concert Mode Fullscreen"
            className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-amber-400 hover:border-amber-500/30 transition-all text-xs"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>

      </div>
    </header>
  );
};
