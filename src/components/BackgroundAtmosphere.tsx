import React, { useEffect, useRef, useState } from 'react';
import { AtmosphereTheme } from '../types';
import stageConcertBg from '../assets/images/haryanvi_stage_concert_1786812545818.jpg';
import pandalDanceBg from '../assets/images/pandal_dance_night_1786812575032.jpg';

interface BackgroundAtmosphereProps {
  theme: AtmosphereTheme;
  isPlaying: boolean;
  bassHitTrigger: number;
}

export const BackgroundAtmosphere: React.FC<BackgroundAtmosphereProps> = ({
  theme,
  isPlaying,
  bassHitTrigger
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [bgSceneIndex, setBgSceneIndex] = useState<number>(0);

  // Background scenes
  const bgScenes = [stageConcertBg, pandalDanceBg];
  const activeBg = bgScenes[bgSceneIndex % bgScenes.length];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    // Particle system (floating golden embers, dust motes, celebratory confetti sparks)
    const particleCount = 55;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 3 + 1,
      speedX: (Math.random() - 0.5) * 0.8,
      speedY: -(Math.random() * 0.9 + 0.4),
      opacity: Math.random() * 0.7 + 0.3,
      pulseSpeed: Math.random() * 0.04 + 0.015,
      color:
        theme === 'mustard-sunset'
          ? '#f59e0b'
          : theme === 'dj-laser'
          ? Math.random() > 0.5 ? '#ec4899' : '#06b6d4'
          : theme === 'retro-cassette'
          ? '#d97706'
          : Math.random() > 0.6 ? '#eab308' : '#38bdf8'
    }));

    let beamAngle = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Stage Spotlights & Dynamic Concert Laser Sweeps
      beamAngle += isPlaying ? 0.022 : 0.007;
      const leftBeamX = width * 0.25 + Math.sin(beamAngle) * (width * 0.3);
      const rightBeamX = width * 0.75 - Math.sin(beamAngle * 1.3) * (width * 0.3);
      const centerBeamX = width * 0.5 + Math.cos(beamAngle * 0.8) * (width * 0.2);

      // Left Concert Spotlight
      const gradLeft = ctx.createRadialGradient(
        width * 0.1, 0, 10,
        leftBeamX, height * 0.8, width * 0.45
      );
      if (theme === 'dj-laser') {
        gradLeft.addColorStop(0, 'rgba(236, 72, 153, 0.35)');
        gradLeft.addColorStop(0.6, 'rgba(168, 85, 247, 0.12)');
        gradLeft.addColorStop(1, 'transparent');
      } else if (theme === 'mustard-sunset') {
        gradLeft.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
        gradLeft.addColorStop(0.6, 'rgba(217, 119, 6, 0.1)');
        gradLeft.addColorStop(1, 'transparent');
      } else if (theme === 'retro-cassette') {
        gradLeft.addColorStop(0, 'rgba(217, 119, 6, 0.25)');
        gradLeft.addColorStop(0.6, 'rgba(180, 83, 9, 0.08)');
        gradLeft.addColorStop(1, 'transparent');
      } else {
        gradLeft.addColorStop(0, 'rgba(234, 179, 8, 0.35)');
        gradLeft.addColorStop(0.6, 'rgba(245, 158, 11, 0.1)');
        gradLeft.addColorStop(1, 'transparent');
      }

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(width * 0.1, 0);
      ctx.lineTo(leftBeamX - width * 0.22, height);
      ctx.lineTo(leftBeamX + width * 0.22, height);
      ctx.closePath();
      ctx.fillStyle = gradLeft;
      ctx.fill();
      ctx.restore();

      // Right Concert Spotlight
      const gradRight = ctx.createRadialGradient(
        width * 0.9, 0, 10,
        rightBeamX, height * 0.8, width * 0.45
      );
      if (theme === 'dj-laser') {
        gradRight.addColorStop(0, 'rgba(6, 182, 212, 0.35)');
        gradRight.addColorStop(0.6, 'rgba(59, 130, 246, 0.12)');
        gradRight.addColorStop(1, 'transparent');
      } else if (theme === 'mustard-sunset') {
        gradRight.addColorStop(0, 'rgba(251, 191, 36, 0.3)');
        gradRight.addColorStop(0.6, 'rgba(245, 158, 11, 0.08)');
        gradRight.addColorStop(1, 'transparent');
      } else if (theme === 'retro-cassette') {
        gradRight.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
        gradRight.addColorStop(0.6, 'rgba(120, 53, 15, 0.08)');
        gradRight.addColorStop(1, 'transparent');
      } else {
        gradRight.addColorStop(0, 'rgba(56, 189, 248, 0.3)');
        gradRight.addColorStop(0.6, 'rgba(59, 130, 246, 0.08)');
        gradRight.addColorStop(1, 'transparent');
      }

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(width * 0.9, 0);
      ctx.lineTo(rightBeamX - width * 0.22, height);
      ctx.lineTo(rightBeamX + width * 0.22, height);
      ctx.closePath();
      ctx.fillStyle = gradRight;
      ctx.fill();
      ctx.restore();

      // Center Stage Beam (Highlights the Dancer area)
      const gradCenter = ctx.createRadialGradient(
        width * 0.5, 0, 5,
        centerBeamX, height * 0.6, width * 0.3
      );
      gradCenter.addColorStop(0, 'rgba(255, 230, 150, 0.28)');
      gradCenter.addColorStop(0.5, 'rgba(245, 158, 11, 0.08)');
      gradCenter.addColorStop(1, 'transparent');

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(width * 0.5, 0);
      ctx.lineTo(centerBeamX - width * 0.15, height);
      ctx.lineTo(centerBeamX + width * 0.15, height);
      ctx.closePath();
      ctx.fillStyle = gradCenter;
      ctx.fill();
      ctx.restore();

      // 2. Animated Particles (Golden stage dust & festive embers)
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY * (isPlaying ? 1.6 : 1);
        p.opacity += Math.sin(beamAngle * 2.5) * p.pulseSpeed;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0.15, Math.min(0.85, p.opacity));
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme, isPlaying]);

  // Theme-specific color tint overlays
  const getThemeOverlayClass = () => {
    switch (theme) {
      case 'mustard-sunset':
        return 'bg-amber-950/40 mix-blend-color-dodge';
      case 'retro-cassette':
        return 'bg-amber-900/30 mix-blend-multiply';
      case 'dj-laser':
        return 'bg-purple-950/40 mix-blend-color-dodge';
      case 'pandal-night':
      default:
        return 'bg-sky-950/30 mix-blend-overlay';
    }
  };

  return (
    <div
      id="atmosphere-background-container"
      className="fixed inset-0 pointer-events-none transition-colors duration-1000 z-0 overflow-hidden bg-zinc-950"
    >
      {/* 1. Authentic Haryanvi Stage Concert Background Image with Female Dancer & Cheering Audience */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={activeBg}
          alt="Haryanvi Stage Concert Live Pandal with Dancer and Ecstatic Audience"
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover object-center transition-all duration-1000 transform ${
            isPlaying
              ? 'scale-105 filter brightness-[0.72] contrast-[1.12]'
              : 'scale-100 filter brightness-[0.55] contrast-[1.05]'
          }`}
          style={{
            animation: isPlaying ? 'kenBurns 22s ease-in-out infinite alternate' : undefined,
          }}
        />
      </div>

      {/* 2. Theme Tint Overlay */}
      <div className={`absolute inset-0 ${getThemeOverlayClass()}`} />

      {/* 3. Dynamic Animated Lighting & Laser Beams Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* 4. Deep Stage Floor Gradient & Vignette for Crystal Clear UI Legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/75 to-zinc-950/40" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(9,9,11,0.6)_65%,rgba(9,9,11,0.95)_100%)]" />

      {/* 5. Retro scanlines for Cassette theme */}
      {theme === 'retro-cassette' && (
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(245, 158, 11, 0.3) 3px, rgba(245, 158, 11, 0.3) 4px)',
          }}
        />
      )}

      {/* 6. Sub-bass / Dholak impact flash */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
          bassHitTrigger > 0 ? 'opacity-40 bg-amber-500/20' : 'opacity-0'
        }`}
      />

      {/* 7. Scene switcher pill at top right corner */}
      <div className="absolute top-3 right-3 sm:right-5 z-20 pointer-events-auto flex items-center gap-1.5 bg-zinc-950/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-zinc-800 text-[10px] font-tiro text-zinc-300 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        <span className="text-amber-400 font-bold">हरियाणवी स्टेज दृश्य:</span>
        <button
          onClick={() => setBgSceneIndex((prev) => (prev + 1) % bgScenes.length)}
          className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-bold border border-zinc-700 hover:border-amber-500/50 transition-colors"
          title="दृश्य बदलें (Switch Stage View)"
        >
          {bgSceneIndex === 0 ? 'पंडाल स्टेज १' : 'अखाड़ा स्टेज २'} 🔄
        </button>
      </div>

    </div>
  );
};
