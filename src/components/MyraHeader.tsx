import React from 'react';
import { 
  Sparkles, 
  Settings, 
  Code2, 
  PhoneIncoming, 
  Radio, 
  Layers, 
  Volume2,
  Mic,
  Zap,
  MapPin
} from 'lucide-react';
import { PersonalityId, VoiceId } from '../types';
import { PERSONALITIES } from '../data/personalities';

interface MyraHeaderProps {
  currentPersonality: PersonalityId;
  currentVoice: VoiceId;
  isConnected: boolean;
  isRecording: boolean;
  isSpeaking: boolean;
  onOpenSettings: () => void;
  onOpenBlueprints: () => void;
  onOpenMaps: () => void;
  onTriggerIncomingCall: () => void;
  onToggleFloatingOrb: () => void;
  isFloatingOrbEnabled: boolean;
}

export const MyraHeader: React.FC<MyraHeaderProps> = ({
  currentPersonality,
  currentVoice,
  isConnected,
  isRecording,
  isSpeaking,
  onOpenSettings,
  onOpenBlueprints,
  onOpenMaps,
  onTriggerIncomingCall,
  onToggleFloatingOrb,
  isFloatingOrbEnabled,
}) => {
  const personality = PERSONALITIES.find(p => p.id === currentPersonality) || PERSONALITIES[0];

  return (
    <header className="w-full border-b border-rose-950/40 bg-[#0A0A10]/90 backdrop-blur-xl px-4 py-3 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF0055] via-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-rose-950/60 ring-1 ring-white/20">
              <Zap className="w-5 h-5 text-white animate-pulse" />
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isSpeaking ? 'bg-purple-400' : isRecording ? 'bg-rose-500' : 'bg-emerald-400'
              }`} />
              <span className={`relative inline-flex rounded-full h-3 w-3 border-2 border-[#0A0A10] ${
                isSpeaking ? 'bg-purple-500' : isRecording ? 'bg-rose-500' : 'bg-emerald-500'
              }`} />
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-wider uppercase font-['Chakra_Petch',sans-serif] bg-gradient-to-r from-white via-rose-100 to-purple-300 bg-clip-text text-transparent">
                MYRA
              </h1>
              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-300 font-semibold">
                Live API 16/24 kHz
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                <Sparkles className="w-3 h-3" />
                {personality.label}
              </span>
              <span>•</span>
              <span className="text-purple-300 font-medium">Voice: {currentVoice}</span>
            </div>
          </div>
        </div>

        {/* Center: Live Status Indicator */}
        <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
          <div className="flex items-center gap-1.5">
            <Radio className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`} />
            <span className="font-mono">
              {isConnected ? 'Gemini Live Session' : 'Smart Voice Engine'}
            </span>
          </div>
          <span className="text-slate-600">|</span>
          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
            {isSpeaking ? (
              <span className="text-purple-400 font-semibold flex items-center gap-1">
                <Volume2 className="w-3 h-3 animate-bounce" /> MYRA Speaking (24kHz)
              </span>
            ) : isRecording ? (
              <span className="text-rose-400 font-semibold flex items-center gap-1">
                <Mic className="w-3 h-3 animate-pulse" /> Listening Mic (16kHz)
              </span>
            ) : (
              <span className="text-slate-400">Ready for Voice Command</span>
            )}
          </div>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center gap-2">
          {/* Google Maps Explorer Button */}
          <button
            onClick={onOpenMaps}
            title="Open Interactive Google Maps"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 transition-all duration-200 active:scale-95"
          >
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Maps</span>
          </button>

          {/* Incoming Call Tester Button */}
          <button
            onClick={onTriggerIncomingCall}
            title="Simulate incoming call to test MYRA Call Assistant"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-all duration-200 active:scale-95"
          >
            <PhoneIncoming className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Simulate Call</span>
          </button>

          {/* Floating Orb Toggle */}
          <button
            onClick={onToggleFloatingOrb}
            title="Toggle Floating MYRA Orb Widget"
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all duration-200 active:scale-95 ${
              isFloatingOrbEnabled 
                ? 'bg-purple-500/20 text-purple-200 border-purple-500/40 shadow-sm shadow-purple-900/50' 
                : 'bg-slate-900/90 text-slate-300 hover:text-white border-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Floating Orb</span>
          </button>

          {/* Android Kotlin Blueprint Viewer */}
          <button
            onClick={onOpenBlueprints}
            title="View Android Kotlin & XML Project Files"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/60 transition-all duration-200 active:scale-95"
          >
            <Code2 className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">Android Code</span>
          </button>

          {/* Settings Button */}
          <button
            onClick={onOpenSettings}
            title="Settings & Prime Contacts"
            className="p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-all active:scale-95"
          >
            <Settings className="w-4 h-4 text-slate-300" />
          </button>
        </div>
      </div>
    </header>
  );
};
