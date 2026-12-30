import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Activity, Zap } from 'lucide-react';

interface AudioWaveformProps {
  audioLevel: number; // 0 - 100
  isRecording: boolean;
  isSpeaking: boolean;
  isBatterySaverActive?: boolean;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
  audioLevel,
  isRecording,
  isSpeaking,
  isBatterySaverActive = false,
}) => {
  const barCount = 28;
  const isActive = isRecording || isSpeaking;

  // Generate responsive bars geometry
  const bars = useMemo(() => {
    return Array.from({ length: barCount }, (_, i) => {
      const distFromCenter = Math.abs(i - barCount / 2) / (barCount / 2);
      const bellCurve = Math.cos(distFromCenter * (Math.PI / 2));
      return { id: i, bellCurve };
    });
  }, [barCount]);

  // Frame-throttled heights: 15 FPS when battery saver is active, 60 FPS normal
  const [frameHeights, setFrameHeights] = useState<number[]>(() => new Array(barCount).fill(10));
  const audioLevelRef = useRef(audioLevel);
  audioLevelRef.current = audioLevel;
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  useEffect(() => {
    let animId: number;
    let lastUpdate = performance.now();
    // 15 FPS target (~66.6ms) for battery saver mode vs 60 FPS (~16.6ms) for normal mode
    const targetInterval = isBatterySaverActive ? (1000 / 15) : (1000 / 60);

    const tick = (now: number) => {
      const elapsed = now - lastUpdate;
      if (elapsed >= targetInterval) {
        lastUpdate = now - (elapsed % targetInterval);

        const currentActive = isActiveRef.current;
        const currentLevel = audioLevelRef.current;

        const nextHeights = bars.map(({ id, bellCurve }) => {
          if (!currentActive) return 8;
          const jitterTime = isBatterySaverActive ? Math.floor(now / 66.6) * 66.6 : now;
          const randomJitter = Math.sin(id * 0.9 + jitterTime * 0.005) * (isBatterySaverActive ? 10 : 15);
          const computedHeight = (currentLevel * 0.9 + randomJitter) * bellCurve;
          return Math.max(8, Math.min(100, computedHeight));
        });

        setFrameHeights(nextHeights);
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isBatterySaverActive, bars]);

  return (
    <div className={`w-full border rounded-2xl p-3.5 backdrop-blur-md transition-colors duration-300 ${
      isBatterySaverActive 
        ? 'bg-[#0A0B12]/90 border-amber-500/30' 
        : 'bg-[#0D0E18]/80 border-slate-800/80'
    }`}>
      <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <Activity className={`w-3.5 h-3.5 ${
            isActive 
              ? (isBatterySaverActive ? 'text-amber-400' : 'text-rose-400 animate-pulse') 
              : 'text-slate-600'
          }`} />
          <span className="font-semibold text-slate-300">AUDIO SPECTRUM</span>
          
          {/* Waveform Refresh Rate Badge */}
          {isBatterySaverActive ? (
            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1 shadow-sm animate-pulse">
              <Zap className="w-2.5 h-2.5 text-amber-400" />
              15 FPS ECO MODE
            </span>
          ) : (
            <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-slate-800 text-slate-400 border border-slate-700/60">
              60 FPS
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 font-mono text-[10px] text-slate-500">
          <span className={isRecording ? 'text-rose-400 font-semibold' : ''}>
            IN: 16 kHz PCM
          </span>
          <span>•</span>
          <span className={isSpeaking ? 'text-purple-400 font-semibold' : ''}>
            OUT: 24 kHz PCM
          </span>
        </div>
      </div>

      {/* Visualizer bars with throttled 15 FPS / 60 FPS transitions */}
      <div className="h-14 flex items-end justify-between gap-1 px-1 pt-2 pb-1 overflow-hidden">
        {bars.map(({ id }, idx) => {
          const heightPercent = frameHeights[idx] || 8;

          return (
            <div
              key={id}
              className="flex-1 flex flex-col justify-end items-center h-full group"
            >
              <div
                style={{
                  height: `${heightPercent}%`,
                  transition: isBatterySaverActive ? 'none' : 'height 80ms cubic-bezier(0.4, 0, 0.2, 1)',
                  opacity: isBatterySaverActive ? 0.75 : 1,
                }}
                className={`w-full rounded-t-sm ${
                  isBatterySaverActive
                    ? (isSpeaking
                        ? 'bg-gradient-to-t from-purple-950 via-purple-700 to-amber-400'
                        : isRecording
                        ? 'bg-gradient-to-t from-rose-950 via-amber-700 to-amber-400'
                        : 'bg-slate-800/80')
                    : (isSpeaking
                        ? 'bg-gradient-to-t from-purple-900 via-purple-500 to-pink-400 shadow-sm shadow-purple-500/50'
                        : isRecording
                        ? 'bg-gradient-to-t from-rose-950 via-rose-600 to-amber-400 shadow-sm shadow-rose-500/50'
                        : 'bg-slate-800/60')
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
