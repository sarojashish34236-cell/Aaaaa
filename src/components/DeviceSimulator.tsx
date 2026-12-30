import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  WifiOff, 
  Bluetooth, 
  Flashlight, 
  Volume2, 
  VolumeX, 
  Battery, 
  BatteryMedium,
  Phone, 
  PhoneCall,
  PhoneOff,
  MessageSquare, 
  Camera, 
  Youtube, 
  Settings as SettingsIcon, 
  Share2, 
  Music, 
  Sparkles, 
  ChevronLeft, 
  X,
  Play,
  RotateCcw,
  HandMetal,
  Send,
  Radio,
  Zap,
  MapPin
} from 'lucide-react';
import { DeviceState, PrimeContact, PersonalityId, VoiceId } from '../types';
import { MobileDeviceSettings } from './MobileDeviceSettings';
import { GoogleMapsApp } from './GoogleMapsApp';

interface DeviceSimulatorProps {
  deviceState: DeviceState;
  primeContacts: PrimeContact[];
  onUpdateDevice: (updater: (prev: DeviceState) => DeviceState) => void;
  onDoublePowerClick: () => void;
  onAcceptIncomingCall: () => void;
  onRejectIncomingCall: () => void;
  onTriggerSimulatedVoice: (text: string) => void;
  userName?: string;
  currentPersonality?: PersonalityId;
  onSelectPersonality?: (p: PersonalityId) => void;
  currentVoice?: VoiceId;
  onSelectVoice?: (v: VoiceId) => void;
  isAccessibilityEnabled?: boolean;
  onToggleAccessibility?: () => void;
  isFloatingOrbEnabled?: boolean;
  onToggleFloatingOrb?: () => void;
  mapsQuery?: string;
  mapsMode?: 'search' | 'directions';
  onExpandMaps?: () => void;
  onClearMapsQuery?: () => void;
}

export const DeviceSimulator: React.FC<DeviceSimulatorProps> = ({
  deviceState,
  primeContacts,
  onUpdateDevice,
  onDoublePowerClick,
  onAcceptIncomingCall,
  onRejectIncomingCall,
  onTriggerSimulatedVoice,
  userName = 'Ashish',
  currentPersonality = 'gf',
  onSelectPersonality,
  currentVoice = 'Aoede',
  onSelectVoice,
  isAccessibilityEnabled = true,
  onToggleAccessibility,
  isFloatingOrbEnabled = false,
  onToggleFloatingOrb,
  mapsQuery,
  mapsMode = 'search',
  onExpandMaps,
  onClearMapsQuery,
}) => {
  const [currentTime, setCurrentTime] = useState('12:59');
  const [callDuration, setCallDuration] = useState(0);
  const [chatDraft, setChatDraft] = useState('');

  // Clock ticker
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setCurrentTime(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  // Call duration ticker
  useEffect(() => {
    let timer: any = null;
    if (deviceState.activeCall && deviceState.activeCall.status === 'connected') {
      timer = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [deviceState.activeCall?.status]);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleCloseApp = () => {
    onUpdateDevice(prev => ({ ...prev, openApp: null }));
  };

  const handleOpenApp = (appName: string) => {
    onUpdateDevice(prev => ({
      ...prev,
      openApp: appName,
      recentAccessibilityAction: {
        action: 'open_app',
        details: `Launched ${appName}`,
        timestamp: new Date().toLocaleTimeString(),
      }
    }));
  };

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Device Label and Hardware Controls */}
      <div className="w-full flex items-center justify-between mb-2 px-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-mono font-semibold uppercase tracking-wider text-slate-300">
            Simulated Android 14
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
            Target SDK 34
          </span>
        </div>

        {/* Hardware Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleOpenApp('Settings')}
            title="Open Mobile Device Settings"
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 hover:border-slate-600 transition-all active:scale-95 shadow-sm"
          >
            <SettingsIcon className="w-3 h-3 text-rose-400" />
            <span>Mobile Settings</span>
          </button>

          {/* Hardware Double Power Button Simulation */}
          <button
            onClick={onDoublePowerClick}
            title="Simulate hardware double power button press to trigger MYRA"
            className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition-all active:scale-95 shadow-sm"
          >
            <Sparkles className="w-3 h-3 text-rose-400 animate-pulse" />
            <span>Power Key</span>
          </button>
        </div>
      </div>

      {/* Phone Hardware Chassis */}
      <div className="relative w-[320px] sm:w-[350px] h-[640px] rounded-[44px] bg-[#0E0F19] border-[6px] border-[#1C1E30] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] ring-1 ring-white/10 overflow-hidden flex flex-col">
        
        {/* Flashlight physical beam simulation indicator */}
        {deviceState.flashlight && (
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-20 bg-amber-200/20 blur-2xl pointer-events-none z-50 animate-pulse" />
        )}

        {/* Top Notch / Status Bar */}
        <div className="h-9 px-5 pt-1.5 flex items-center justify-between text-xs text-slate-300 z-30 bg-transparent">
          <span className="font-semibold text-[11px] font-mono tracking-tight">{currentTime}</span>

          {/* Dynamic Island / Front Camera */}
          <div className="w-20 h-4 bg-black rounded-full flex items-center justify-center gap-1 border border-white/10 shadow-inner">
            <div className="w-2 h-2 rounded-full bg-slate-800 ring-1 ring-slate-700" />
            {deviceState.flashlight && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
            )}
          </div>

          {/* System status icons */}
          <div className="flex items-center gap-1.5 text-[11px]">
            {deviceState.flashlight && <Flashlight className="w-3 h-3 text-amber-400" />}
            {deviceState.wifi ? (
              <Wifi className="w-3 h-3 text-emerald-400" />
            ) : (
              <WifiOff className="w-3 h-3 text-slate-600" />
            )}
            {deviceState.bluetooth && <Bluetooth className="w-3 h-3 text-indigo-400" />}
            <span className="text-[10px] font-semibold text-slate-400">5G</span>
            <div className="flex items-center gap-0.5">
              <span className={`text-[10px] font-mono font-semibold ${
                deviceState.battery <= 20 ? 'text-amber-400' : 'text-slate-200'
              }`}>
                {deviceState.battery}%
              </span>
              {deviceState.batterySaver && (deviceState.battery <= 20 || deviceState.forceBatterySaver) ? (
                <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              ) : (
                <Battery className={`w-3.5 h-3.5 ${
                  deviceState.battery <= 20 ? 'text-amber-400' : 'text-emerald-400'
                }`} />
              )}
            </div>
          </div>
        </div>

        {/* Quick System Toggles Bar */}
        <div className="px-4 py-1.5 bg-slate-900/60 border-b border-slate-800/60 flex items-center justify-between text-[11px] text-slate-300">
          <div className="flex items-center gap-1">
            {/* Wi-Fi toggle */}
            <button
              onClick={() => onUpdateDevice(prev => ({ ...prev, wifi: !prev.wifi }))}
              title="Toggle Wi-Fi"
              className={`p-1.5 rounded-md transition-all ${
                deviceState.wifi ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800/80 text-slate-500'
              }`}
            >
              <Wifi className="w-3 h-3" />
            </button>

            {/* Bluetooth toggle */}
            <button
              onClick={() => onUpdateDevice(prev => ({ ...prev, bluetooth: !prev.bluetooth }))}
              title="Toggle Bluetooth"
              className={`p-1.5 rounded-md transition-all ${
                deviceState.bluetooth ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'bg-slate-800/80 text-slate-500'
              }`}
            >
              <Bluetooth className="w-3 h-3" />
            </button>

            {/* Flashlight toggle */}
            <button
              onClick={() => onUpdateDevice(prev => ({ ...prev, flashlight: !prev.flashlight }))}
              title="Toggle Torch"
              className={`p-1.5 rounded-md transition-all ${
                deviceState.flashlight ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800/80 text-slate-500'
              }`}
            >
              <Flashlight className="w-3 h-3" />
            </button>

            {/* Battery Saver quick toggle */}
            <button
              onClick={() => onUpdateDevice(prev => ({ ...prev, batterySaver: !prev.batterySaver }))}
              title={`Toggle Battery Saver (${deviceState.batterySaver ? 'Enabled' : 'Disabled'})`}
              className={`p-1.5 rounded-md transition-all ${
                deviceState.batterySaver && (deviceState.battery <= 20 || deviceState.forceBatterySaver)
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                  : deviceState.batterySaver
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800/80 text-slate-500'
              }`}
            >
              <Zap className="w-3 h-3" />
            </button>
          </div>

          {/* Volume slider control */}
          <div className="flex items-center gap-1.5 bg-slate-950/60 px-2 py-1 rounded-md border border-slate-800">
            {deviceState.volume === 0 ? (
              <VolumeX className="w-3 h-3 text-slate-500" />
            ) : (
              <Volume2 className="w-3 h-3 text-rose-400" />
            )}
            <input
              type="range"
              min="0"
              max="100"
              value={deviceState.volume}
              onChange={(e) => {
                const vol = parseInt(e.target.value);
                onUpdateDevice(prev => ({ ...prev, volume: vol }));
              }}
              className="w-16 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
            <span className="font-mono text-[10px] w-5 text-right">{deviceState.volume}</span>
          </div>
        </div>

        {/* Phone Content Screen Container */}
        <div className="relative flex-1 bg-gradient-to-b from-[#080811] via-[#0D0E1C] to-[#080811] overflow-hidden flex flex-col">
          
          {/* Recent Accessibility Action Notification Ripple */}
          {deviceState.recentAccessibilityAction && (
            <div className="absolute top-2 left-3 right-3 z-40 bg-purple-950/90 border border-purple-500/40 text-purple-200 text-[11px] rounded-lg px-2.5 py-1.5 flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center gap-1.5">
                <HandMetal className="w-3 h-3 text-purple-400" />
                <span className="font-mono font-semibold">{deviceState.recentAccessibilityAction.details}</span>
              </div>
              <span className="text-[9px] text-purple-400/80 font-mono">
                {deviceState.recentAccessibilityAction.timestamp}
              </span>
            </div>
          )}

          {/* SCREEN: INCOMING CALL ASSISTANT */}
          {deviceState.activeCall && deviceState.activeCall.status === 'ringing' && (
            <div className="absolute inset-0 bg-[#0B0C16]/95 backdrop-blur-md z-40 p-6 flex flex-col items-center justify-between animate-in fade-in duration-300">
              <div className="w-full text-center mt-4">
                <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold animate-pulse mb-3">
                  <PhoneCall className="w-3 h-3" /> Incoming Phone Call
                </div>
                <div className="w-24 h-24 rounded-full mx-auto bg-gradient-to-tr from-rose-500 to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-xl shadow-rose-950/80 ring-4 ring-white/10 animate-bounce">
                  {deviceState.activeCall.name.charAt(0)}
                </div>
                <h3 className="text-xl font-bold text-white mt-3">{deviceState.activeCall.name}</h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{deviceState.activeCall.phone}</p>
              </div>

              {/* MYRA Call Assistant Banner */}
              <div className="w-full bg-rose-950/40 border border-rose-500/40 rounded-xl p-3 text-center shadow-lg">
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-rose-300 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                  MYRA Call Assistant
                </div>
                <p className="text-xs text-slate-200">
                  "Caller detected: {deviceState.activeCall.name}. Say <strong>'Accept'</strong> or <strong>'Reject'</strong> to respond."
                </p>
              </div>

              {/* Accept & Reject Action Buttons */}
              <div className="w-full flex items-center justify-around pb-6">
                <button
                  onClick={onRejectIncomingCall}
                  className="flex flex-col items-center gap-1 text-slate-300 hover:text-white group"
                >
                  <div className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center shadow-lg shadow-red-950/60 ring-2 ring-red-400/50 transition-all active:scale-95">
                    <PhoneOff className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xs font-medium">Decline</span>
                </button>

                <button
                  onClick={onAcceptIncomingCall}
                  className="flex flex-col items-center gap-1 text-slate-300 hover:text-white group"
                >
                  <div className="w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-950/60 ring-2 ring-emerald-400/50 transition-all active:scale-95 animate-pulse">
                    <Phone className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xs font-medium">Answer</span>
                </button>
              </div>
            </div>
          )}

          {/* SCREEN: ACTIVE CALL CONNECTED */}
          {deviceState.activeCall && deviceState.activeCall.status === 'connected' && (
            <div className="absolute inset-0 bg-[#0A0B14] z-40 p-6 flex flex-col items-center justify-between animate-in fade-in duration-300">
              <div className="text-center mt-6">
                <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg ring-2 ring-white/10 mb-3">
                  {deviceState.activeCall.name.charAt(0)}
                </div>
                <h3 className="text-lg font-bold text-white">{deviceState.activeCall.name}</h3>
                <p className="text-xs text-emerald-400 font-mono mt-1 font-semibold flex items-center justify-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Connected: {formatDuration(callDuration)}
                </p>
              </div>

              {/* Call Controls Pad */}
              <div className="w-full grid grid-cols-3 gap-4 max-w-[240px] text-xs text-slate-300">
                <button className="flex flex-col items-center gap-1 p-2 rounded-xl bg-slate-900/90 border border-slate-800">
                  <Volume2 className="w-5 h-5 text-slate-400" />
                  <span className="text-[10px]">Speaker</span>
                </button>
                <button className="flex flex-col items-center gap-1 p-2 rounded-xl bg-slate-900/90 border border-slate-800">
                  <PhoneCall className="w-5 h-5 text-slate-400" />
                  <span className="text-[10px]">Keypad</span>
                </button>
                <button className="flex flex-col items-center gap-1 p-2 rounded-xl bg-slate-900/90 border border-slate-800">
                  <Radio className="w-5 h-5 text-slate-400" />
                  <span className="text-[10px]">Record</span>
                </button>
              </div>

              {/* End Call Button */}
              <div className="pb-6">
                <button
                  onClick={() => onUpdateDevice(prev => ({ ...prev, activeCall: null }))}
                  className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center shadow-xl shadow-red-950/80 ring-2 ring-red-400/40 active:scale-95 transition-all"
                >
                  <PhoneOff className="w-7 h-7 text-white" />
                </button>
              </div>
            </div>
          )}

          {/* SCREEN: OPEN APP VIEW */}
          {deviceState.openApp ? (
            deviceState.openApp.toLowerCase().includes('setting') ? (
              <MobileDeviceSettings
                deviceState={deviceState}
                onUpdateDevice={onUpdateDevice}
                primeContacts={primeContacts}
                userName={userName}
                currentPersonality={currentPersonality}
                onSelectPersonality={onSelectPersonality}
                currentVoice={currentVoice}
                onSelectVoice={onSelectVoice}
                isAccessibilityEnabled={isAccessibilityEnabled}
                onToggleAccessibility={onToggleAccessibility}
                isFloatingOrbEnabled={isFloatingOrbEnabled}
                onToggleFloatingOrb={onToggleFloatingOrb}
                onTriggerSimulatedVoice={onTriggerSimulatedVoice}
                onClose={handleCloseApp}
              />
            ) : deviceState.openApp.toLowerCase().includes('map') ? (
              <div className="flex-1 flex flex-col bg-[#0F101E] z-30 min-h-0">
                <div className="px-4 py-2 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCloseApp}
                      className="p-1 rounded-md text-slate-400 hover:text-white bg-slate-800/80"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="font-semibold text-xs text-white">Google Maps</span>
                  </div>
                  <button
                    onClick={handleCloseApp}
                    className="p-1 rounded-md text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 min-h-0">
                  <GoogleMapsApp
                    compact={true}
                    initialQuery={mapsQuery}
                    initialMode={mapsMode}
                    onExpand={onExpandMaps}
                    onClearInitialQuery={onClearMapsQuery}
                  />
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col bg-[#0F101E] z-30">
                {/* App Bar */}
                <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCloseApp}
                      className="p-1 rounded-md text-slate-400 hover:text-white bg-slate-800/80"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="font-semibold text-xs text-white">{deviceState.openApp}</span>
                  </div>
                  <button
                    onClick={handleCloseApp}
                    className="p-1 rounded-md text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

              {/* App Body Simulator */}
              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {deviceState.openApp.toLowerCase().includes('whatsapp') ? (
                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white text-sm">
                        {primeContacts[0]?.name.charAt(0) || 'P'}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xs font-semibold text-white">{primeContacts[0]?.name || 'Priya Sharma'}</h4>
                        <p className="text-[10px] text-emerald-400">Online • Prime Contact ({primeContacts[0]?.nickname || 'meri jaan'})</p>
                      </div>
                    </div>

                    {/* Chat Bubbles */}
                    <div className="space-y-2 pt-2">
                      <div className="p-2.5 rounded-lg rounded-tl-none bg-slate-800 text-xs text-slate-200 max-w-[80%]">
                        Hey! Kaise ho? MYRA ne bataya aapne WhatsApp open kiya! ❤️
                      </div>
                      <div className="p-2.5 rounded-lg rounded-tr-none bg-emerald-700 text-xs text-white max-w-[80%] ml-auto">
                        Haanji, testing MYRA voice assistant commands!
                      </div>
                    </div>

                    <div className="mt-6 flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800">
                      <input
                        type="text"
                        value={chatDraft}
                        onChange={(e) => setChatDraft(e.target.value)}
                        placeholder="Type a WhatsApp message..."
                        className="flex-1 bg-transparent text-xs text-white focus:outline-none"
                      />
                      <button className="p-1.5 rounded-lg bg-emerald-600 text-white">
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : deviceState.openApp.toLowerCase().includes('camera') ? (
                  <div className="h-full flex flex-col items-center justify-between py-4">
                    <div className="w-full h-48 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-tr from-purple-950/40 via-transparent to-rose-950/40" />
                      <div className="w-16 h-16 border-2 border-rose-500/60 rounded-lg flex items-center justify-center animate-pulse">
                        <span className="text-[10px] text-rose-300 font-mono">AUTOFOCUS</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400">Live Camera Viewfinder Active</p>
                    <div className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center cursor-pointer hover:bg-white/20 active:scale-90 transition-all">
                      <div className="w-12 h-12 rounded-full bg-white" />
                    </div>
                  </div>
                ) : deviceState.openApp.toLowerCase().includes('youtube') ? (
                  <div className="space-y-3">
                    <div className="h-32 rounded-xl bg-slate-900 border border-slate-800 relative overflow-hidden flex items-center justify-center">
                      <Play className="w-10 h-10 text-red-500 fill-current" />
                      <span className="absolute bottom-2 left-2 text-[10px] bg-black/80 px-2 py-0.5 rounded text-white">
                        Gemini Live API Demonstration
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-white">Exploring Real-Time Duplex Voice Architecture</h4>
                    <p className="text-[10px] text-slate-400">124K views • 2 hours ago</p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-slate-300">
                    <p className="text-xs font-semibold">{deviceState.openApp} is currently active</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Say "close app" or press the home button to minimize.
                    </p>
                  </div>
                )}
              </div>
            </div>
            )
          ) : (
            /* SCREEN: HOME SCREEN */
            <div className="flex-1 p-4 flex flex-col justify-between">
              {/* Home Widget: Clock and Futuristic Assistant Info */}
              <div className="text-center pt-3 pb-2">
                <h2 className="text-4xl font-bold font-['Chakra_Petch',sans-serif] tracking-wider text-white">
                  {currentTime}
                </h2>
                <div className="mt-1 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                  <span>Monday, Sep 14</span>
                  <span>•</span>
                  <span className="text-rose-400 font-medium">MYRA Active</span>
                </div>

                {/* Android Google Maps Quick Launch Bar */}
                <button
                  onClick={() => handleOpenApp('Google Maps')}
                  className="mt-3 w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700/70 hover:border-cyan-500/50 transition-all active:scale-[0.98] shadow-md"
                >
                  <span className="flex items-center gap-2 text-[11px] text-slate-300 font-medium">
                    <span className="w-5 h-5 rounded-md bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center">
                      <MapPin className="w-3 h-3 text-white" />
                    </span>
                    Search Google Maps...
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 font-semibold">Open</span>
                </button>
              </div>

              {/* App Grid */}
              <div className="grid grid-cols-4 gap-y-4 gap-x-2 px-1">
                {/* WhatsApp */}
                <button
                  onClick={() => handleOpenApp('WhatsApp')}
                  className="flex flex-col items-center gap-1 group active:scale-95 transition-all"
                >
                  <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-950/60 group-hover:scale-105 transition-transform">
                    <MessageSquare className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] text-slate-300 font-medium truncate w-full text-center">WhatsApp</span>
                </button>

                {/* Phone */}
                <button
                  onClick={() => handleOpenApp('Phone')}
                  className="flex flex-col items-center gap-1 group active:scale-95 transition-all"
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-950/60 group-hover:scale-105 transition-transform">
                    <Phone className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] text-slate-300 font-medium truncate w-full text-center">Phone</span>
                </button>

                {/* YouTube */}
                <button
                  onClick={() => handleOpenApp('YouTube')}
                  className="flex flex-col items-center gap-1 group active:scale-95 transition-all"
                >
                  <div className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center shadow-lg shadow-red-950/60 group-hover:scale-105 transition-transform">
                    <Youtube className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] text-slate-300 font-medium truncate w-full text-center">YouTube</span>
                </button>

                {/* Camera */}
                <button
                  onClick={() => handleOpenApp('Camera')}
                  className="flex flex-col items-center gap-1 group active:scale-95 transition-all"
                >
                  <div className="w-12 h-12 rounded-2xl bg-slate-700 flex items-center justify-center shadow-lg shadow-slate-950/60 group-hover:scale-105 transition-transform">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] text-slate-300 font-medium truncate w-full text-center">Camera</span>
                </button>

                {/* Music */}
                <button
                  onClick={() => handleOpenApp('Spotify')}
                  className="flex flex-col items-center gap-1 group active:scale-95 transition-all"
                >
                  <div className="w-12 h-12 rounded-2xl bg-green-600 flex items-center justify-center shadow-lg shadow-green-950/60 group-hover:scale-105 transition-transform">
                    <Music className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] text-slate-300 font-medium truncate w-full text-center">Spotify</span>
                </button>

                {/* Instagram */}
                <button
                  onClick={() => handleOpenApp('Instagram')}
                  className="flex flex-col items-center gap-1 group active:scale-95 transition-all"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-700 flex items-center justify-center shadow-lg shadow-pink-950/60 group-hover:scale-105 transition-transform">
                    <Share2 className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] text-slate-300 font-medium truncate w-full text-center">Instagram</span>
                </button>

                {/* Settings */}
                <button
                  onClick={() => handleOpenApp('Settings')}
                  className="flex flex-col items-center gap-1 group active:scale-95 transition-all"
                >
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center shadow-lg shadow-slate-950/60 group-hover:scale-105 transition-transform">
                    <SettingsIcon className="w-6 h-6 text-slate-300" />
                  </div>
                  <span className="text-[10px] text-slate-300 font-medium truncate w-full text-center">Settings</span>
                </button>

                {/* Prime Contacts Quick Launcher */}
                <button
                  onClick={() => onTriggerSimulatedVoice('close friend ko call karo')}
                  className="flex flex-col items-center gap-1 group active:scale-95 transition-all"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF0055] to-purple-600 flex items-center justify-center shadow-lg shadow-rose-950/60 group-hover:scale-105 transition-transform ring-1 ring-white/20">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] text-rose-300 font-medium truncate w-full text-center">Prime Call</span>
                </button>
              </div>

              {/* Prime Contacts Dock List */}
              <div className="p-2.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1.5 px-1">
                  <span className="uppercase text-rose-400 font-semibold">Prime Contacts</span>
                  <span>Voice Triggers</span>
                </div>
                <div className="flex items-center justify-between gap-1">
                  {primeContacts.slice(0, 4).map((c) => (
                    <button
                      key={c.id}
                      onClick={() => onTriggerSimulatedVoice(`${c.nickname} ko call karo`)}
                      title={`Voice Call: "${c.nickname} ko call karo"`}
                      className="flex-1 flex flex-col items-center p-1 rounded-lg hover:bg-slate-800/80 transition-colors"
                    >
                      <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${c.avatarColor} flex items-center justify-center text-xs font-bold text-white shadow-sm`}>
                        {c.name.charAt(0)}
                      </div>
                      <span className="text-[9px] text-slate-300 truncate w-14 text-center mt-1">
                        {c.nickname}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Android System Bottom Navigation Bar (Back, Home, Recents) */}
          <div className="h-9 px-12 bg-black/80 flex items-center justify-between text-slate-400 border-t border-slate-900 z-30">
            {/* Back Button */}
            <button
              onClick={() => {
                if (deviceState.openApp) {
                  handleCloseApp();
                }
                onUpdateDevice(prev => ({
                  ...prev,
                  recentAccessibilityAction: {
                    action: 'go_back',
                    details: 'Global BACK pressed',
                    timestamp: new Date().toLocaleTimeString(),
                  }
                }));
              }}
              title="Android Back Button"
              className="p-1 hover:text-white active:scale-90"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Home Button */}
            <button
              onClick={handleCloseApp}
              title="Android Home Button"
              className="w-3.5 h-3.5 rounded-full border-2 border-slate-400 hover:border-white active:scale-90"
            />

            {/* Recents Button */}
            <button
              onClick={() => {
                onUpdateDevice(prev => ({
                  ...prev,
                  recentAccessibilityAction: {
                    action: 'recents',
                    details: 'Recent Apps overview',
                    timestamp: new Date().toLocaleTimeString(),
                  }
                }));
              }}
              title="Android Recents Button"
              className="w-3.5 h-3.5 border-2 border-slate-400 rounded-sm hover:border-white active:scale-90"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
