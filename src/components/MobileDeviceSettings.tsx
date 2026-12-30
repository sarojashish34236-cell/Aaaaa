import React, { useState } from 'react';
import {
  Wifi,
  WifiOff,
  Bluetooth,
  Flashlight,
  Volume2,
  VolumeX,
  Battery,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Accessibility,
  Radio,
  Sliders,
  ChevronRight,
  ChevronLeft,
  Search,
  Check,
  User,
  Phone,
  MessageSquare,
  Zap,
  Info,
  ExternalLink,
  Moon,
  Sun,
  HardDrive,
  Cpu
} from 'lucide-react';
import { DeviceState, PrimeContact, PersonalityId, VoiceId } from '../types';
import { VOICES } from '../data/voices';
import { PERSONALITIES } from '../data/personalities';

interface MobileDeviceSettingsProps {
  deviceState: DeviceState;
  onUpdateDevice: (updater: (prev: DeviceState) => DeviceState) => void;
  primeContacts: PrimeContact[];
  userName?: string;
  currentPersonality?: PersonalityId;
  onSelectPersonality?: (p: PersonalityId) => void;
  currentVoice?: VoiceId;
  onSelectVoice?: (v: VoiceId) => void;
  isAccessibilityEnabled?: boolean;
  onToggleAccessibility?: () => void;
  isFloatingOrbEnabled?: boolean;
  onToggleFloatingOrb?: () => void;
  onTriggerSimulatedVoice?: (text: string) => void;
  onClose: () => void;
}

type SettingsSection = 
  | 'home' 
  | 'network' 
  | 'bluetooth' 
  | 'sound' 
  | 'display' 
  | 'accessibility' 
  | 'myra_ai' 
  | 'battery' 
  | 'about';

export const MobileDeviceSettings: React.FC<MobileDeviceSettingsProps> = ({
  deviceState,
  onUpdateDevice,
  primeContacts,
  userName = 'Ashish',
  currentPersonality = 'gf',
  onSelectPersonality,
  currentVoice = 'Aoede',
  onSelectVoice,
  isAccessibilityEnabled = true,
  onToggleAccessibility,
  isFloatingOrbEnabled = false,
  onToggleFloatingOrb,
  onTriggerSimulatedVoice,
  onClose,
}) => {
  const [activeSection, setActiveSection] = useState<SettingsSection>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [powerSaving, setPowerSaving] = useState(false);
  const [screenBrightness, setScreenBrightness] = useState(85);
  const [callVolume, setCallVolume] = useState(80);
  const [ringVolume, setRingVolume] = useState(90);
  const [vibrateOnRing, setVibrateOnRing] = useState(true);

  // Filter items if user is searching
  const isMatch = (terms: string[]) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return terms.some(t => t.toLowerCase().includes(q));
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0A0B14] text-slate-100 overflow-hidden select-none">
      {/* Settings Top Bar */}
      <div className="px-3.5 py-2.5 bg-slate-900/95 border-b border-slate-800/80 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2">
          {activeSection !== 'home' ? (
            <button
              onClick={() => setActiveSection('home')}
              className="p-1 rounded-lg text-slate-300 hover:text-white bg-slate-800/90 active:scale-90 transition-transform"
              title="Back to Settings Home"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <div className="w-6 h-6 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <Sliders className="w-3.5 h-3.5" />
            </div>
          )}
          <div>
            <h3 className="text-xs font-bold text-white tracking-wide">
              {activeSection === 'home' && 'Settings'}
              {activeSection === 'network' && 'Network & Internet'}
              {activeSection === 'bluetooth' && 'Connected Devices'}
              {activeSection === 'sound' && 'Sound & Vibration'}
              {activeSection === 'display' && 'Display & Torch'}
              {activeSection === 'accessibility' && 'Accessibility Service'}
              {activeSection === 'myra_ai' && 'MYRA AI Assistant'}
              {activeSection === 'battery' && 'Battery & Device Care'}
              {activeSection === 'about' && 'About Phone'}
            </h3>
            <p className="text-[9px] text-slate-400 font-mono">
              {activeSection === 'home' ? 'Android 14 • MYRA OS' : 'System Settings'}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
        >
          Exit
        </button>
      </div>

      {/* Main Settings Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar text-xs">
        
        {/* SECTION 1: HOME VIEW */}
        {activeSection === 'home' && (
          <>
            {/* Search Settings Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search settings, Wi-Fi, volume..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-rose-500/50"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            {/* User Profile Card */}
            {!searchQuery && (
              <div 
                onClick={() => setActiveSection('myra_ai')}
                className="p-3 rounded-2xl bg-gradient-to-r from-purple-950/40 via-rose-950/30 to-slate-900/60 border border-purple-500/30 flex items-center justify-between cursor-pointer hover:border-purple-500/50 transition-all group active:scale-[0.99]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-rose-500 to-purple-600 flex items-center justify-center font-bold text-white text-sm shadow-md shadow-rose-950/60 ring-2 ring-white/10">
                    {userName.charAt(0) || 'A'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      {userName}
                      <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        Owner
                      </span>
                    </h4>
                    <p className="text-[10px] text-slate-400">Google Account & MYRA Assistant Synced</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-rose-400 transition-colors" />
              </div>
            )}

            {/* Quick Status Cards Row */}
            {!searchQuery && (
              <div className="grid grid-cols-4 gap-1.5">
                {/* Wi-Fi quick widget */}
                <div
                  onClick={() => onUpdateDevice(prev => ({ ...prev, wifi: !prev.wifi }))}
                  className={`p-2 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                    deviceState.wifi
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Wifi className="w-3.5 h-3.5" />
                    <span className="text-[8px] font-mono font-bold uppercase">
                      {deviceState.wifi ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <span className="text-[9px] font-medium mt-1 truncate">Wi-Fi</span>
                </div>

                {/* Bluetooth quick widget */}
                <div
                  onClick={() => onUpdateDevice(prev => ({ ...prev, bluetooth: !prev.bluetooth }))}
                  className={`p-2 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                    deviceState.bluetooth
                      ? 'bg-indigo-950/30 border-indigo-500/40 text-indigo-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Bluetooth className="w-3.5 h-3.5" />
                    <span className="text-[8px] font-mono font-bold uppercase">
                      {deviceState.bluetooth ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <span className="text-[9px] font-medium mt-1 truncate">Bluetooth</span>
                </div>

                {/* Torch quick widget */}
                <div
                  onClick={() => onUpdateDevice(prev => ({ ...prev, flashlight: !prev.flashlight }))}
                  className={`p-2 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                    deviceState.flashlight
                      ? 'bg-amber-950/40 border-amber-500/50 text-amber-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Flashlight className="w-3.5 h-3.5" />
                    <span className="text-[8px] font-mono font-bold uppercase">
                      {deviceState.flashlight ? 'ON' : 'OFF'}
                    </span>
                  </div>
                  <span className="text-[9px] font-medium mt-1 truncate">Torch</span>
                </div>

                {/* Battery Saver quick widget */}
                <div
                  onClick={() => onUpdateDevice(prev => ({ ...prev, batterySaver: !prev.batterySaver }))}
                  className={`p-2 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                    deviceState.batterySaver
                      ? (deviceState.battery <= 20 || deviceState.forceBatterySaver
                          ? 'bg-amber-950/50 border-amber-500/60 text-amber-300 shadow-sm animate-pulse'
                          : 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300')
                      : 'bg-slate-900/60 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Zap className="w-3.5 h-3.5" />
                    <span className="text-[8px] font-mono font-bold uppercase">
                      {deviceState.batterySaver 
                        ? (deviceState.battery <= 20 || deviceState.forceBatterySaver ? 'ACTIVE' : 'ARMED')
                        : 'OFF'}
                    </span>
                  </div>
                  <span className="text-[9px] font-medium mt-1 truncate">Saver</span>
                </div>
              </div>
            )}

            {/* List of Mobile Setting Categories */}
            <div className="space-y-1.5 pt-1">
              
              {/* Network & Internet */}
              {isMatch(['network', 'internet', 'wifi', 'wi-fi', 'data', 'hotspot']) && (
                <div
                  onClick={() => setActiveSection('network')}
                  className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 flex items-center justify-between cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                      <Wifi className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-white group-hover:text-emerald-300 transition-colors">
                        Network & Internet
                      </h5>
                      <p className="text-[10px] text-slate-400">
                        {deviceState.wifi ? 'Fiber-5G-Ultra • Connected' : 'Wi-Fi Disconnected'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300" />
                </div>
              )}

              {/* Connected Devices / Bluetooth */}
              {isMatch(['bluetooth', 'devices', 'earbuds', 'headphones', 'pair']) && (
                <div
                  onClick={() => setActiveSection('bluetooth')}
                  className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 flex items-center justify-between cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center">
                      <Bluetooth className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-white group-hover:text-indigo-300 transition-colors">
                        Connected Devices
                      </h5>
                      <p className="text-[10px] text-slate-400">
                        {deviceState.bluetooth ? 'Galaxy Buds Pro (Connected)' : 'Bluetooth OFF'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300" />
                </div>
              )}

              {/* Sound & Vibration */}
              {isMatch(['sound', 'vibration', 'volume', 'audio', 'silent']) && (
                <div
                  onClick={() => setActiveSection('sound')}
                  className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 flex items-center justify-between cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center">
                      <Volume2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-white group-hover:text-rose-300 transition-colors">
                        Sound & Vibration
                      </h5>
                      <p className="text-[10px] text-slate-400">Media Volume: {deviceState.volume}%</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300" />
                </div>
              )}

              {/* Display & Torch */}
              {isMatch(['display', 'torch', 'flashlight', 'theme', 'dark', 'brightness']) && (
                <div
                  onClick={() => setActiveSection('display')}
                  className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 flex items-center justify-between cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center">
                      <Flashlight className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-white group-hover:text-amber-300 transition-colors">
                        Display & Torch
                      </h5>
                      <p className="text-[10px] text-slate-400">
                        {deviceState.flashlight ? 'Torch Active' : 'Torch Off'} • Futuristic Dark
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300" />
                </div>
              )}

              {/* Accessibility Service */}
              {isMatch(['accessibility', 'permission', 'service', 'gesture', 'scroll', 'click']) && (
                <div
                  onClick={() => setActiveSection('accessibility')}
                  className="p-2.5 rounded-xl bg-purple-950/20 hover:bg-purple-950/30 border border-purple-500/30 flex items-center justify-between cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center justify-center">
                      <Accessibility className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-purple-200 group-hover:text-white transition-colors flex items-center gap-1.5">
                        Accessibility Service
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      </h5>
                      <p className="text-[10px] text-purple-300/80">
                        {isAccessibilityEnabled ? 'MYRA Voice & Control Active' : 'Service Disabled'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-purple-400 group-hover:text-purple-200" />
                </div>
              )}

              {/* MYRA AI Voice Assistant Settings */}
              {isMatch(['myra', 'ai', 'voice', 'personality', 'gemini', 'gf', 'prime']) && (
                <div
                  onClick={() => setActiveSection('myra_ai')}
                  className="p-2.5 rounded-xl bg-rose-950/20 hover:bg-rose-950/30 border border-rose-500/30 flex items-center justify-between cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-rose-200 group-hover:text-white transition-colors">
                        MYRA AI Assistant Core
                      </h5>
                      <p className="text-[10px] text-rose-300/80">
                        Personality: {currentPersonality.toUpperCase()} • Voice: {currentVoice}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-rose-400 group-hover:text-rose-200" />
                </div>
              )}

              {/* Battery & Care */}
              {isMatch(['battery', 'power', 'charge', 'saver', 'battery saver', 'performance', 'low battery', 'eco', 'fps', 'dim']) && (
                <div
                  onClick={() => setActiveSection('battery')}
                  className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors group ${
                    deviceState.batterySaver && (deviceState.battery <= 20 || deviceState.forceBatterySaver)
                      ? 'bg-amber-950/20 hover:bg-amber-950/30 border-amber-500/40'
                      : 'bg-slate-900/60 hover:bg-slate-900 border-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                      deviceState.battery <= 20 || deviceState.forceBatterySaver
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      <Battery className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-white group-hover:text-emerald-300 transition-colors flex items-center gap-1.5">
                        Battery & Device Care
                        {deviceState.batterySaver && (
                          <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
                            deviceState.battery <= 20 || deviceState.forceBatterySaver
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          }`}>
                            {deviceState.battery <= 20 || deviceState.forceBatterySaver ? 'SAVER ACTIVE' : 'SAVER ARMED'}
                          </span>
                        )}
                      </h5>
                      <p className="text-[10px] text-slate-400">
                        {deviceState.battery}% • {
                          deviceState.batterySaver && (deviceState.battery <= 20 || deviceState.forceBatterySaver)
                            ? 'Orb Dimmed & 15 FPS Active'
                            : deviceState.batterySaver
                            ? 'Saver Armed (Triggers ≤20%)'
                            : 'Saver Disabled'
                        }
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300" />
                </div>
              )}

              {/* About Phone */}
              {isMatch(['about', 'phone', 'device', 'version', 'android', 'model']) && (
                <div
                  onClick={() => setActiveSection('about')}
                  className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 flex items-center justify-between cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-white group-hover:text-blue-300 transition-colors">
                        About Phone
                      </h5>
                      <p className="text-[10px] text-slate-400">MYRA-X1 Pro • Android 14 (API 34)</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300" />
                </div>
              )}

            </div>
          </>
        )}

        {/* SECTION 2: NETWORK & INTERNET */}
        {activeSection === 'network' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            {/* Wi-Fi Main Switch */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Wifi className={`w-5 h-5 ${deviceState.wifi ? 'text-emerald-400' : 'text-slate-500'}`} />
                <div>
                  <h4 className="font-semibold text-white">Use Wi-Fi</h4>
                  <p className="text-[10px] text-slate-400">Connect to high-speed networks</p>
                </div>
              </div>
              <button
                onClick={() => onUpdateDevice(prev => ({ ...prev, wifi: !prev.wifi }))}
                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                  deviceState.wifi ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  deviceState.wifi ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* Connected Network Card */}
            {deviceState.wifi ? (
              <div className="p-3 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-mono text-emerald-400 font-bold">
                    Connected Network
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                    5 GHz Wi-Fi 6
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-white text-xs">Airtel_Fiber_5G_Ultra</h5>
                    <p className="text-[10px] text-slate-400 font-mono">Signal: -38 dBm • 480 Mbps</p>
                  </div>
                  <Check className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="pt-1 text-[10px] text-slate-400 font-mono border-t border-emerald-500/20 flex justify-between">
                  <span>IP: 192.168.1.108</span>
                  <span>Gateway: 192.168.1.1</span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-center text-slate-400">
                <WifiOff className="w-6 h-6 mx-auto mb-1 text-slate-600" />
                <p className="text-xs">Wi-Fi is turned off.</p>
                <p className="text-[10px] text-slate-500">Toggle above to scan available networks.</p>
              </div>
            )}

            {/* Mobile Data 5G */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-white">Mobile Data (5G NSA)</h4>
                <p className="text-[10px] text-slate-400">Access data using SIM network</p>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                Active 5G
              </span>
            </div>

            {/* Hotspot */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-white">Portable Hotspot</h4>
                <p className="text-[10px] text-slate-400">Share mobile internet connection</p>
              </div>
              <span className="text-[10px] font-mono text-slate-400">MYRA-Hotspot-5G</span>
            </div>
          </div>
        )}

        {/* SECTION 3: CONNECTED DEVICES (BLUETOOTH) */}
        {activeSection === 'bluetooth' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            {/* Bluetooth Main Switch */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Bluetooth className={`w-5 h-5 ${deviceState.bluetooth ? 'text-indigo-400' : 'text-slate-500'}`} />
                <div>
                  <h4 className="font-semibold text-white">Use Bluetooth</h4>
                  <p className="text-[10px] text-slate-400">Pair wireless audio, watch & accessories</p>
                </div>
              </div>
              <button
                onClick={() => onUpdateDevice(prev => ({ ...prev, bluetooth: !prev.bluetooth }))}
                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                  deviceState.bluetooth ? 'bg-indigo-500' : 'bg-slate-700'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  deviceState.bluetooth ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {deviceState.bluetooth ? (
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400 px-1">
                  Paired Devices
                </span>

                {/* Earbuds */}
                <div className="p-2.5 rounded-xl bg-indigo-950/20 border border-indigo-500/30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-300">
                      🎧
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-white">Galaxy Buds Pro</h5>
                      <p className="text-[10px] text-emerald-400 font-mono">Connected • Battery 85%</p>
                    </div>
                  </div>
                  <span className="text-[9px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">
                    Active Audio
                  </span>
                </div>

                {/* Car */}
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300">
                      🚗
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-white">Android Auto Wireless</h5>
                      <p className="text-[10px] text-slate-500 font-mono">Saved in vehicle memory</p>
                    </div>
                  </div>
                  <span className="text-[9px] text-slate-500">Saved</span>
                </div>

                {/* Smart Ring */}
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300">
                      💍
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-white">MYRA Neural Ring</h5>
                      <p className="text-[10px] text-emerald-400 font-mono">Connected • BLE 5.3</p>
                    </div>
                  </div>
                  <span className="text-[9px] text-emerald-400 font-mono">Synced</span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-center text-slate-400">
                <p className="text-xs">Bluetooth is turned off.</p>
                <p className="text-[10px] text-slate-500">Enable Bluetooth to connect wireless peripherals.</p>
              </div>
            )}
          </div>
        )}

        {/* SECTION 4: SOUND & VIBRATION */}
        {activeSection === 'sound' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            {/* Media Volume Slider */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-rose-400" />
                  <h4 className="font-semibold text-white text-xs">Media Volume (MYRA Voice)</h4>
                </div>
                <span className="font-mono text-xs text-rose-400 font-bold">{deviceState.volume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={deviceState.volume}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  onUpdateDevice(prev => ({ ...prev, volume: val }));
                }}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#FF0055]"
              />
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>0% (Silent)</span>
                <span>50%</span>
                <span>100% (Maximum)</span>
              </div>
            </div>

            {/* Call Volume */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-400" />
                  <h4 className="font-semibold text-white text-xs">Call Volume</h4>
                </div>
                <span className="font-mono text-xs text-blue-400 font-bold">{callVolume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={callVolume}
                onChange={(e) => setCallVolume(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Ring & Notification Volume */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-purple-400" />
                  <h4 className="font-semibold text-white text-xs">Ring & Notifications</h4>
                </div>
                <span className="font-mono text-xs text-purple-400 font-bold">{ringVolume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={ringVolume}
                onChange={(e) => setRingVolume(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* Vibrate on Ring */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-white text-xs">Vibrate for Calls</h4>
                <p className="text-[10px] text-slate-400">Haptic feedback for incoming calls</p>
              </div>
              <button
                onClick={() => setVibrateOnRing(!vibrateOnRing)}
                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                  vibrateOnRing ? 'bg-rose-500' : 'bg-slate-700'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  vibrateOnRing ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* Audio Engine Technical Spec */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
              <span className="text-[9px] font-mono text-rose-400 font-bold uppercase">
                Audio Engine Blueprint
              </span>
              <p className="text-[10px] text-slate-300">
                • <strong>Input Mic:</strong> 16 kHz 16-bit linear PCM audio stream over WebSocket
              </p>
              <p className="text-[10px] text-slate-300">
                • <strong>Output Speaker:</strong> 24 kHz 16-bit PCM gapless stream with acoustic cancellation
              </p>
            </div>
          </div>
        )}

        {/* SECTION 5: DISPLAY & TORCH */}
        {activeSection === 'display' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            {/* Torch / Flashlight Toggle */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Flashlight className={`w-5 h-5 ${deviceState.flashlight ? 'text-amber-400' : 'text-slate-500'}`} />
                <div>
                  <h4 className="font-semibold text-white text-xs">Rear Flashlight (Torch)</h4>
                  <p className="text-[10px] text-slate-400">High-intensity LED illumination</p>
                </div>
              </div>
              <button
                onClick={() => onUpdateDevice(prev => ({ ...prev, flashlight: !prev.flashlight }))}
                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                  deviceState.flashlight ? 'bg-amber-500' : 'bg-slate-700'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  deviceState.flashlight ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>

            {/* Screen Brightness Slider */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-400" />
                  <h4 className="font-semibold text-white text-xs">Screen Brightness</h4>
                </div>
                <span className="font-mono text-xs text-amber-400 font-bold">{screenBrightness}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={screenBrightness}
                onChange={(e) => setScreenBrightness(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Dark Theme Futuristic */}
            <div className="p-3 rounded-2xl bg-purple-950/20 border border-purple-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Moon className="w-5 h-5 text-purple-400" />
                <div>
                  <h4 className="font-semibold text-white text-xs">Futuristic Cyberpunk Dark Theme</h4>
                  <p className="text-[10px] text-purple-300/80">Black, neon red and purple UI accents</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold text-rose-400 px-2 py-0.5 rounded bg-rose-500/20 border border-rose-500/30">
                ACTIVE
              </span>
            </div>

            {/* Screen Timeout */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-white text-xs">Screen Timeout</h4>
                <p className="text-[10px] text-slate-400">After 2 minutes of inactivity</p>
              </div>
              <span className="text-[10px] font-mono text-slate-300">2 min</span>
            </div>
          </div>
        )}

        {/* SECTION 6: ACCESSIBILITY SERVICE */}
        {activeSection === 'accessibility' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            {/* Accessibility Master Toggle */}
            <div className="p-3.5 rounded-2xl bg-purple-950/30 border border-purple-500/40 flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300">
                  <Accessibility className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">MYRA Accessibility Service</h4>
                  <p className="text-[10px] text-purple-200/80">Automate taps, scrolls, apps & gestures</p>
                </div>
              </div>
              {onToggleAccessibility && (
                <button
                  onClick={onToggleAccessibility}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                    isAccessibilityEnabled ? 'bg-purple-500' : 'bg-slate-700'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    isAccessibilityEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              )}
            </div>

            {/* Capabilities Badge Grid */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <span className="text-[10px] font-mono uppercase font-bold text-slate-400">
                Granted Service Capabilities
              </span>
              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center gap-2 text-slate-300">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span><strong>Gesture Dispatch:</strong> Click, swipe, tap, scroll up & down</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span><strong>Window Inspection:</strong> Read app titles, dialogs & buttons</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span><strong>Global Navigation:</strong> Press Back, Home & Recents</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span><strong>Text Input:</strong> Automated typing in WhatsApp & search bars</span>
                </div>
              </div>
            </div>

            {/* Hardware Double-Press Power Button Trigger */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-white text-xs">Double Power Button Trigger</h4>
                <p className="text-[10px] text-slate-400">Quickly launch floating MYRA orb</p>
              </div>
              <button
                onClick={onToggleFloatingOrb}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold transition-all ${
                  isFloatingOrbEnabled
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {isFloatingOrbEnabled ? 'Orb Active' : 'Enable Orb'}
              </button>
            </div>
          </div>
        )}

        {/* SECTION 7: MYRA AI ASSISTANT SETTINGS */}
        {activeSection === 'myra_ai' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            {/* Personality Selector */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase font-bold text-rose-400 px-1">
                Active Personality Mode
              </span>
              <div className="space-y-1.5">
                {PERSONALITIES.map((p) => {
                  const isSelected = currentPersonality === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => onSelectPersonality && onSelectPersonality(p.id)}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-rose-950/30 border-rose-500/50 shadow-md'
                          : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-white">{p.label}</span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-mono">
                            {p.badge}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{p.description}</p>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-rose-400" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Voice Model Selector (8 Voices) */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-mono uppercase font-bold text-purple-400 px-1">
                AI Voice Model ({currentVoice})
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {VOICES.map((v) => {
                  const isSelected = currentVoice === v.id;
                  return (
                    <div
                      key={v.id}
                      onClick={() => onSelectVoice && onSelectVoice(v.id)}
                      className={`p-2 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-purple-950/40 border-purple-500/50 text-white shadow'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[11px]">{v.name}</span>
                        {isSelected && <Check className="w-3 h-3 text-purple-400" />}
                      </div>
                      <span className="text-[9px] text-slate-500">{v.gender} • {v.style}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Prime Contacts Quick List */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-mono uppercase font-bold text-amber-400">
                  Configured Prime Contacts
                </span>
                <span className="text-[9px] text-slate-500">Tap to call</span>
              </div>
              <div className="space-y-1">
                {primeContacts.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => onTriggerSimulatedVoice && onTriggerSimulatedVoice(`${c.nickname} ko call karo`)}
                    className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-full bg-gradient-to-tr ${c.avatarColor} flex items-center justify-center text-xs font-bold text-white`}>
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <h6 className="font-semibold text-white text-[11px]">{c.name}</h6>
                        <p className="text-[9px] text-amber-400 font-mono">Trigger: "{c.nickname}"</p>
                      </div>
                    </div>
                    <Phone className="w-3.5 h-3.5 text-slate-400 hover:text-emerald-400" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SECTION 8: BATTERY & DEVICE CARE */}
        {activeSection === 'battery' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            {/* Battery Level Diagnostics Circle */}
            <div className={`p-4 rounded-2xl border text-center transition-all ${
              deviceState.battery <= 20
                ? 'bg-gradient-to-b from-amber-950/40 via-slate-900/80 to-slate-900/90 border-amber-500/50 shadow-lg shadow-amber-950/50'
                : 'bg-gradient-to-b from-emerald-950/30 to-slate-900/60 border-emerald-500/30'
            }`}>
              <div className={`w-16 h-16 rounded-full mx-auto border-4 flex items-center justify-center mb-2 transition-colors ${
                deviceState.battery <= 20
                  ? 'border-amber-500/60 text-amber-300'
                  : 'border-emerald-500/40 text-emerald-300'
              }`}>
                <span className="text-xl font-bold font-mono">{deviceState.battery}%</span>
              </div>
              <h4 className="font-bold text-white text-xs flex items-center justify-center gap-1.5">
                {deviceState.battery <= 20 ? (
                  <>
                    <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                    <span className="text-amber-300">Battery Level: Low (≤ 20%)</span>
                  </>
                ) : (
                  <span>Battery Health: Normal ({deviceState.battery}%)</span>
                )}
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {deviceState.battery <= 20
                  ? 'Low power threshold reached. Battery Saver activates eco-mode.'
                  : `Approximately ${Math.max(1, Math.round(deviceState.battery * 0.18))} hours remaining`}
              </p>

              {/* Battery Level Simulation Slider */}
              <div className="mt-3 pt-3 border-t border-slate-800/80 text-left space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 font-medium">Simulate Battery Level:</span>
                  <span className={`font-mono font-bold ${deviceState.battery <= 20 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {deviceState.battery}%
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={deviceState.battery}
                  onChange={(e) => {
                    const level = parseInt(e.target.value);
                    onUpdateDevice(prev => ({ ...prev, battery: level }));
                  }}
                  className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer ${
                    deviceState.battery <= 20 ? 'accent-amber-500 bg-amber-950/40' : 'accent-emerald-500 bg-slate-800'
                  }`}
                />

                {/* Preset Chips */}
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    onClick={() => onUpdateDevice(prev => ({ ...prev, battery: 15 }))}
                    className={`flex-1 py-1 rounded text-[10px] font-mono font-semibold transition-all ${
                      deviceState.battery === 15
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                    }`}
                  >
                    15% (Low)
                  </button>
                  <button
                    onClick={() => onUpdateDevice(prev => ({ ...prev, battery: 8 }))}
                    className={`flex-1 py-1 rounded text-[10px] font-mono font-semibold transition-all ${
                      deviceState.battery === 8
                        ? 'bg-red-500 text-white font-bold'
                        : 'bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30'
                    }`}
                  >
                    8% (Critical)
                  </button>
                  <button
                    onClick={() => onUpdateDevice(prev => ({ ...prev, battery: 50 }))}
                    className={`flex-1 py-1 rounded text-[10px] font-mono font-semibold transition-all ${
                      deviceState.battery === 50
                        ? 'bg-blue-500 text-white font-bold'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    50%
                  </button>
                  <button
                    onClick={() => onUpdateDevice(prev => ({ ...prev, battery: 88 }))}
                    className={`flex-1 py-1 rounded text-[10px] font-mono font-semibold transition-all ${
                      deviceState.battery === 88
                        ? 'bg-emerald-500 text-slate-950 font-bold'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                    }`}
                  >
                    88% (Normal)
                  </button>
                </div>
              </div>
            </div>

            {/* MASTER BATTERY SAVER TOGGLE CARD */}
            <div className={`p-3.5 rounded-2xl border transition-all shadow-md ${
              deviceState.batterySaver
                ? (deviceState.battery <= 20 || deviceState.forceBatterySaver
                    ? 'bg-amber-950/30 border-amber-500/50 shadow-amber-950/40'
                    : 'bg-emerald-950/20 border-emerald-500/40')
                : 'bg-slate-900/80 border-slate-800'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                    deviceState.batterySaver
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs flex items-center gap-1.5">
                      Battery Saver
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase ${
                        deviceState.batterySaver
                          ? (deviceState.battery <= 20 || deviceState.forceBatterySaver
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30')
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {deviceState.batterySaver
                          ? (deviceState.battery <= 20 || deviceState.forceBatterySaver ? 'ACTIVE' : 'ARMED')
                          : 'OFF'}
                      </span>
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 max-w-[190px]">
                      Dims MyraOrb brightness and reduces audio waveform to 15 FPS when battery is low (≤ 20%).
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onUpdateDevice(prev => ({ ...prev, batterySaver: !prev.batterySaver }))}
                  className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 ${
                    deviceState.batterySaver ? 'bg-amber-500' : 'bg-slate-700'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    deviceState.batterySaver ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Status explanation card */}
              <div className="mt-3 pt-2.5 border-t border-slate-800/80">
                {deviceState.batterySaver ? (
                  (deviceState.battery <= 20 || deviceState.forceBatterySaver) ? (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[10px] space-y-1">
                      <div className="flex items-center gap-1.5 font-bold font-mono text-amber-300">
                        <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                        <span>BATTERY SAVER ACTIVATED (LOW POWER)</span>
                      </div>
                      <p className="text-amber-200/90 leading-relaxed">
                        • <strong>MyraOrb Brightness:</strong> Dimmed to 40% (low glow & aura suppressed)<br />
                        • <strong>Audio Waveform:</strong> Throttled from 60 FPS down to 15 FPS<br />
                        • <strong>GPU Shaders:</strong> Reduced particles & canvas draw loops
                      </p>
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-[10px] space-y-1">
                      <div className="flex items-center gap-1.5 font-bold font-mono text-emerald-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>BATTERY SAVER ARMED (STANDBY)</span>
                      </div>
                      <p className="text-emerald-200/80 leading-relaxed">
                        Battery level is currently {deviceState.battery}%. Battery Saver will automatically engage dimming and 15 FPS mode once battery falls to ≤ 20%. Tap <strong>"15% (Low)"</strong> above to test!
                      </p>
                    </div>
                  )
                ) : (
                  <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 text-[10px]">
                    Battery Saver is currently disabled. Toggle switch above to arm automatic dimming and 15 FPS throttling on low battery.
                  </div>
                )}

                {/* Instant Test Mode Checkbox */}
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-300 px-0.5">
                  <span>Force Dim & 15 FPS Now (Instant test):</span>
                  <button
                    onClick={() => onUpdateDevice(prev => ({
                      ...prev,
                      forceBatterySaver: !prev.forceBatterySaver,
                      batterySaver: !prev.forceBatterySaver ? true : prev.batterySaver,
                    }))}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                      deviceState.forceBatterySaver
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {deviceState.forceBatterySaver ? 'FORCE ON' : 'AUTO (≤20%)'}
                  </button>
                </div>
              </div>
            </div>

            {/* Hardware Resource Usage */}
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <span className="text-[10px] font-mono uppercase font-bold text-slate-400">
                Resource Diagnostics
              </span>
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                  <span>RAM Memory</span>
                </div>
                <span className="font-mono text-slate-400">6.4 GB / 16 GB used</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="w-[40%] h-full bg-indigo-500" />
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <HardDrive className="w-3.5 h-3.5 text-purple-400" />
                  <span>Internal Storage</span>
                </div>
                <span className="font-mono text-slate-400">128 GB / 512 GB</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="w-[25%] h-full bg-purple-500" />
              </div>
            </div>
          </div>
        )}

        {/* SECTION 9: ABOUT PHONE */}
        {activeSection === 'about' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">MYRA-X1 Pro Neural Phone</h4>
                  <p className="text-[10px] text-slate-400">Model: SM-G998B-AI • Gemini Core</p>
                </div>
              </div>

              <div className="divide-y divide-slate-800 text-[11px]">
                <div className="py-1.5 flex justify-between">
                  <span className="text-slate-400">Android Version</span>
                  <span className="font-mono text-white font-semibold">14 (Upside Down Cake)</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-slate-400">Target SDK</span>
                  <span className="font-mono text-white">API 34 (minSdk 26)</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-slate-400">Build Version</span>
                  <span className="font-mono text-slate-300">MYRA-OS-V2.4.9-RELEASE</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-slate-400">Processor / NPU</span>
                  <span className="font-mono text-slate-300">Google Tensor G3 AI</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-slate-400">Security Patch</span>
                  <span className="font-mono text-emerald-400">September 2026</span>
                </div>
                <div className="py-1.5 flex justify-between">
                  <span className="text-slate-400">Accessibility State</span>
                  <span className="font-mono text-purple-400">ACTIVE & BOUND</span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center text-slate-500 text-[10px]">
              MYRA Real-Time Duplex Voice Architecture • Build 2026
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
