import React, { useEffect, useRef } from 'react';
import { Mic, MicOff, Square, Volume2, Sparkles, Cpu, Zap, BatteryLow } from 'lucide-react';
import { PersonalityId } from '../types';

interface MyraOrbProps {
  isRecording: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  audioLevel: number; // 0 - 100
  currentPersonality: PersonalityId;
  isBatterySaverActive?: boolean;
  isSimulatedVoiceMode?: boolean;
  micPermissionDenied?: boolean;
  onToggleMic: () => void;
  onInterrupt: () => void;
  onToggleSimulatedVoiceMode?: () => void;
}

export const MyraOrb: React.FC<MyraOrbProps> = ({
  isRecording,
  isSpeaking,
  isProcessing,
  audioLevel,
  currentPersonality,
  isBatterySaverActive = false,
  isSimulatedVoiceMode = false,
  micPermissionDenied = false,
  onToggleMic,
  onInterrupt,
  onToggleSimulatedVoiceMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let angle = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      // Base radius with sound reactivity
      const soundBoost = (audioLevel / 100) * (isBatterySaverActive ? 14 : 28);
      const baseRadius = (isBatterySaverActive ? 70 : 75) + soundBoost;

      angle += isBatterySaverActive ? 0.012 : 0.025;

      // Outer glow & pulse circles (reduced in battery saver mode)
      const ringCount = isBatterySaverActive ? 1 : 3;
      for (let i = 0; i < ringCount; i++) {
        const ringRadius = baseRadius + (i * 22) + Math.sin(angle * 1.5 + i) * (isBatterySaverActive ? 3 : 6);
        ctx.beginPath();
        ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
        
        const alphaMultiplier = isBatterySaverActive ? 0.3 : 1;
        if (isSpeaking) {
          ctx.strokeStyle = `rgba(168, 85, 247, ${(0.45 - i * 0.12) * alphaMultiplier})`;
          ctx.lineWidth = isBatterySaverActive ? 1.5 : 2.5;
        } else if (isRecording) {
          ctx.strokeStyle = `rgba(255, 0, 85, ${(0.45 - i * 0.12) * alphaMultiplier})`;
          ctx.lineWidth = isBatterySaverActive ? 1.5 : 2.5;
        } else {
          ctx.strokeStyle = `rgba(139, 92, 246, ${(0.22 - i * 0.06) * alphaMultiplier})`;
          ctx.lineWidth = 1;
        }
        ctx.stroke();
      }

      // Dynamic Plasma Gradients inside the Core Orb
      const grad = ctx.createRadialGradient(
        centerX + Math.cos(angle) * (isBatterySaverActive ? 10 : 20),
        centerY + Math.sin(angle) * (isBatterySaverActive ? 10 : 20),
        10,
        centerX,
        centerY,
        baseRadius
      );

      if (isSpeaking) {
        // Deep purple & electric violet when speaking (dimmed if saver active)
        grad.addColorStop(0, isBatterySaverActive ? '#E9D5FF' : '#FFFFFF');
        grad.addColorStop(0.2, '#A855F7');
        grad.addColorStop(0.55, '#7E22CE');
        grad.addColorStop(0.85, '#BE185D');
        grad.addColorStop(1, '#0F051D');
      } else if (isRecording) {
        // Neon crimson / red when listening to user
        grad.addColorStop(0, isBatterySaverActive ? '#FECDD3' : '#FFFFFF');
        grad.addColorStop(0.25, '#F43F5E');
        grad.addColorStop(0.6, '#BE123C');
        grad.addColorStop(0.85, '#6B21A8');
        grad.addColorStop(1, '#15020B');
      } else {
        // Idle futuristic dormant glow
        grad.addColorStop(0, isBatterySaverActive ? '#C7D2FE' : '#E0E7FF');
        grad.addColorStop(0.3, '#6366F1');
        grad.addColorStop(0.65, '#6D28D9');
        grad.addColorStop(0.9, '#9F1239');
        grad.addColorStop(1, '#05030A');
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.shadowBlur = isBatterySaverActive ? 8 : (40 + soundBoost * 1.5);
      ctx.shadowColor = isSpeaking ? '#A855F7' : isRecording ? '#FF0055' : '#7C3AED';
      ctx.fill();
      ctx.restore();

      // Energy particles inside the orb (conserved in battery saver mode)
      const particleCount = isBatterySaverActive ? 4 : 12;
      for (let p = 0; p < particleCount; p++) {
        const pAngle = angle * (p % 2 === 0 ? 1 : -1.2) + (p * (Math.PI * 2 / particleCount));
        const dist = (baseRadius * 0.55) + Math.sin(angle * 2 + p) * (isBatterySaverActive ? 6 : 14);
        const px = centerX + Math.cos(pAngle) * dist;
        const py = centerY + Math.sin(pAngle) * dist;

        ctx.beginPath();
        ctx.arc(px, py, isBatterySaverActive ? 1.5 : (2.5 + (p % 3)), 0, Math.PI * 2);
        ctx.fillStyle = isSpeaking ? '#FFFFFF' : '#FFD2E5';
        ctx.fill();
      }

      animRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isRecording, isSpeaking, audioLevel, currentPersonality, isBatterySaverActive]);

  return (
    <div className="flex flex-col items-center justify-center p-6 relative select-none">
      {/* Background ambient radial aura */}
      <div 
        className={`absolute w-72 h-72 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
          isBatterySaverActive ? 'opacity-10 scale-75' : 'opacity-40'
        } ${
          isSpeaking 
            ? 'bg-purple-600 scale-125' 
            : isRecording 
            ? 'bg-rose-600 scale-125' 
            : 'bg-indigo-900 scale-90'
        }`} 
      />

      {/* Interactive Orb Canvas with dimming filter in Battery Saver mode */}
      <div 
        onClick={isSpeaking ? onInterrupt : onToggleMic}
        style={{
          filter: isBatterySaverActive ? 'brightness(0.38) saturate(0.65) contrast(0.92)' : 'brightness(1)',
          transition: 'filter 0.5s ease',
        }}
        className="relative cursor-pointer group flex items-center justify-center transition-transform duration-300 hover:scale-105 active:scale-95"
      >
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          className="relative z-10 w-[240px] h-[240px] sm:w-[280px] sm:h-[280px]"
        />

        {/* Center overlay badge with icon */}
        <div className="absolute z-20 flex flex-col items-center justify-center pointer-events-none">
          <div className={`w-14 h-14 rounded-full backdrop-blur-md border flex items-center justify-center shadow-inner transition-all duration-300 ${
            isBatterySaverActive 
              ? 'bg-black/75 border-amber-500/30 shadow-black' 
              : 'bg-black/50 border-white/20 shadow-black/80 group-hover:bg-black/40'
          }`}>
            {isSpeaking ? (
              <Volume2 className="w-6 h-6 text-purple-200 animate-pulse" />
            ) : isRecording ? (
              <Mic className="w-6 h-6 text-rose-200 animate-bounce" />
            ) : (
              <MicOff className="w-6 h-6 text-slate-300 group-hover:text-white" />
            )}
          </div>
        </div>
      </div>

      {/* Real-time State & Status Headline */}
      <div className="mt-4 text-center z-10">
        {/* Battery Saver Dimmed Indicator Pill */}
        {isBatterySaverActive && (
          <div className="mb-2 flex items-center justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-lg shadow-amber-950/40 animate-pulse">
              <Zap className="w-3 h-3 text-amber-400" />
              BATTERY SAVER ACTIVE • ORB DIMMED (40% BRIGHTNESS)
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2 mb-1.5">
          {isSpeaking ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/40 animate-pulse">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              MYRA SPEAKING (24 kHz)
            </span>
          ) : isRecording ? (
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold animate-pulse ${
              isSimulatedVoiceMode
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isSimulatedVoiceMode ? 'bg-cyan-400' : 'bg-rose-500'} animate-ping`} />
              {isSimulatedVoiceMode ? 'SIMULATED VOICE ACTIVE' : 'LISTENING (16 kHz PCM)'}
            </span>
          ) : isProcessing ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
              <Cpu className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
              PROCESSING INTENT...
            </span>
          ) : micPermissionDenied && !isSimulatedVoiceMode ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              <MicOff className="w-3.5 h-3.5 text-amber-400" />
              MIC PERMISSION DENIED • TAP FOR SIMULATED MODE
            </span>
          ) : isSimulatedVoiceMode ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              SIMULATED VOICE READY (TAP ORB)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800/80 text-slate-300 border border-slate-700/60">
              TAP ORB TO SPEAK
            </span>
          )}
        </div>

        <p className="text-xs text-slate-400 max-w-xs mx-auto">
          {isSpeaking 
            ? 'Click orb or speak to interrupt MYRA' 
            : isRecording 
            ? (isSimulatedVoiceMode 
                ? 'Simulated voice input active. Click prompt chips or type below to send commands.'
                : 'Speak natural commands: "torch on karo", "battery saver on", etc.')
            : (isSimulatedVoiceMode
                ? 'Simulated Voice Mode active. Click orb or voice buttons to test speech responses.'
                : 'Real-time duplex voice stream ready. Click the orb or use the mic button below.')}
        </p>
      </div>

      {/* Manual Action Controls Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 z-10">
        <button
          onClick={onToggleMic}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95 shadow-md ${
            isRecording
              ? (isSimulatedVoiceMode
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-cyan-900/40 ring-1 ring-cyan-400'
                  : 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-rose-900/40 ring-1 ring-rose-400')
              : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80'
          }`}
        >
          {isRecording ? (
            <Square className="w-3.5 h-3.5 fill-current" />
          ) : isSimulatedVoiceMode ? (
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          ) : (
            <Mic className="w-3.5 h-3.5 text-rose-400" />
          )}
          {isRecording 
            ? (isSimulatedVoiceMode ? 'Stop Simulated Voice' : 'Stop Mic') 
            : (isSimulatedVoiceMode ? 'Simulate Voice (Talk)' : 'Start Mic (16kHz)')}
        </button>

        {onToggleSimulatedVoiceMode && (
          <button
            onClick={onToggleSimulatedVoiceMode}
            title={isSimulatedVoiceMode ? 'Switch to Live Hardware Microphone' : 'Switch to Simulated Voice Mode (No Mic Permission Required)'}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all active:scale-95 border ${
              isSimulatedVoiceMode
                ? 'bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-300 border-cyan-500/40'
                : 'bg-slate-900/70 hover:bg-slate-800/80 text-slate-400 hover:text-slate-200 border-slate-800'
            }`}
          >
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>{isSimulatedVoiceMode ? 'Simulated Mode' : 'Live Mic Mode'}</span>
          </button>
        )}

        {isSpeaking && (
          <button
            onClick={onInterrupt}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-purple-950/80 hover:bg-purple-900 text-purple-200 border border-purple-600/40 transition-all active:scale-95 animate-pulse"
          >
            <Square className="w-3.5 h-3.5 text-purple-400 fill-current" />
            Interrupt
          </button>
        )}
      </div>
    </div>
  );
};
