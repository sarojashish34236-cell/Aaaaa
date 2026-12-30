import React, { useState, useRef, useEffect } from 'react';
import { Mic, Volume2, X, Sparkles, Move, Zap } from 'lucide-react';
import { PersonalityId } from '../types';

interface FloatingOrbOverlayProps {
  isVisible: boolean;
  isRecording: boolean;
  isSpeaking: boolean;
  audioLevel: number;
  currentPersonality: PersonalityId;
  isBatterySaverActive?: boolean;
  onToggleMic: () => void;
  onClose: () => void;
}

export const FloatingOrbOverlay: React.FC<FloatingOrbOverlayProps> = ({
  isVisible,
  isRecording,
  isSpeaking,
  audioLevel,
  currentPersonality,
  isBatterySaverActive = false,
  onToggleMic,
  onClose,
}) => {
  const [position, setPosition] = useState({ x: 40, y: 120 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, startPosX: 0, startPosY: 0 });

  if (!isVisible) return null;

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startPosX: position.x,
      startPosY: position.y,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPosition({
      x: Math.max(10, Math.min(window.innerWidth - 90, dragStartRef.current.startPosX + dx)),
      y: Math.max(70, Math.min(window.innerHeight - 90, dragStartRef.current.startPosY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        touchAction: 'none',
      }}
      className="fixed z-50 select-none flex items-center group cursor-grab active:cursor-grabbing animate-in fade-in zoom-in-75 duration-200"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Draggable Glowing Orb */}
      <div 
        style={{
          filter: isBatterySaverActive ? 'brightness(0.42) saturate(0.65)' : 'none',
          transition: 'filter 0.4s ease',
        }}
        className="relative flex items-center justify-center"
      >
        {/* Ambient Pulsing Aura */}
        <div 
          className={`absolute w-20 h-20 rounded-full blur-xl transition-colors pointer-events-none ${
            isBatterySaverActive ? 'opacity-15 scale-75' : 'opacity-70'
          } ${
            isSpeaking ? 'bg-purple-600 animate-ping' : isRecording ? 'bg-rose-600 animate-pulse' : 'bg-[#FF0055]/50'
          }`}
        />

        {/* Orb Core Circle */}
        <div 
          onClick={(e) => {
            e.stopPropagation();
            onToggleMic();
          }}
          className={`w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-[#FF0055] via-purple-600 to-indigo-500 shadow-2xl shadow-rose-950 ring-2 ring-white/30 flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-95 ${
            isSpeaking ? 'ring-purple-400' : isRecording ? 'ring-rose-400' : ''
          }`}
        >
          <div className="w-full h-full rounded-full bg-[#0E0F1A] flex flex-col items-center justify-center relative overflow-hidden">
            {isSpeaking ? (
              <Volume2 className="w-5 h-5 text-purple-300 animate-bounce" />
            ) : isRecording ? (
              <Mic className="w-5 h-5 text-rose-400 animate-pulse" />
            ) : (
              <Zap className="w-5 h-5 text-white" />
            )}

            {/* Micro sound level ripple inside orb */}
            {(isRecording || isSpeaking) && (
              <div 
                style={{ height: `${Math.min(100, audioLevel)}%` }}
                className="absolute bottom-0 inset-x-0 bg-rose-500/20 pointer-events-none transition-all duration-75"
              />
            )}
          </div>
        </div>

        {/* Close Button on Hover */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-900 border border-slate-700 text-slate-400 hover:text-white flex items-center justify-center shadow-md transition-opacity"
        >
          <X className="w-3 h-3" />
        </button>
      </div>

      {/* Floating Tooltip Label */}
      <div className="ml-2.5 px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-800 text-[10px] font-mono text-slate-300 backdrop-blur-md shadow-lg pointer-events-none whitespace-nowrap">
        {isSpeaking ? 'MYRA Talking' : isRecording ? 'Listening...' : 'Tap Orb (MYRA)'}
      </div>
    </div>
  );
};
