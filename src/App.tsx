import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MyraHeader } from './components/MyraHeader';
import { MyraOrb } from './components/MyraOrb';
import { AudioWaveform } from './components/AudioWaveform';
import { ChatFeed } from './components/ChatFeed';
import { DeviceSimulator } from './components/DeviceSimulator';
import { FloatingOrbOverlay } from './components/FloatingOrbOverlay';
import { SettingsModal } from './components/SettingsModal';
import { AndroidBlueprintModal } from './components/AndroidBlueprintModal';
import { GoogleMapsApp } from './components/GoogleMapsApp';
import { MyraAudioEngine } from './utils/audioEngine';
import { parseVoiceCommand } from './utils/commandParser';
import { 
  VoiceId, 
  PersonalityId, 
  PrimeContact, 
  ChatMessage, 
  DeviceState 
} from './types';
import { DEFAULT_PRIME_CONTACTS } from './data/defaultContacts';
import { PERSONALITIES } from './data/personalities';
import { 
  Radio, 
  Sparkles, 
  Zap, 
  Phone, 
  Layers, 
  Activity, 
  Smartphone, 
  CheckCircle2,
  Mic,
  MicOff,
  X,
  AlertTriangle,
  MapPin
} from 'lucide-react';

export default function App() {
  // Personality & Voice Configuration (GF Hinglish default, Aoede voice default)
  const [currentPersonality, setCurrentPersonality] = useState<PersonalityId>('gf');
  const [currentVoice, setCurrentVoice] = useState<VoiceId>('Aoede');
  const [userName, setUserName] = useState<string>('Ashish');
  const [apiKey, setApiKey] = useState<string>('');
  const [primeContacts, setPrimeContacts] = useState<PrimeContact[]>(DEFAULT_PRIME_CONTACTS);

  // Microphone permission & fallback simulation state
  const [micPermissionDenied, setMicPermissionDenied] = useState<boolean>(false);
  const [isSimulatedVoiceMode, setIsSimulatedVoiceMode] = useState<boolean>(false);
  const [showMicPermissionNotice, setShowMicPermissionNotice] = useState<boolean>(false);

  // Device Simulation State
  const [deviceState, setDeviceState] = useState<DeviceState>({
    flashlight: false,
    wifi: true,
    bluetooth: true,
    volume: 70,
    battery: 88,
    batterySaver: true,
    forceBatterySaver: false,
    openApp: null,
    activeCall: null,
    recentAccessibilityAction: null,
  });

  // Calculate whether Battery Saver mode is actively engaged
  const isBatterySaverActive = Boolean(
    deviceState.batterySaver && (deviceState.battery <= 20 || deviceState.forceBatterySaver)
  );

  // Audio & Live Streaming State
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [audioLevel, setAudioLevel] = useState<number>(0);

  // Floating Orb & Modals
  const [isFloatingOrbEnabled, setIsFloatingOrbEnabled] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isBlueprintOpen, setIsBlueprintOpen] = useState<boolean>(false);
  const [isMapsModalOpen, setIsMapsModalOpen] = useState<boolean>(false);
  const [mapsQuery, setMapsQuery] = useState<string>('');
  const [mapsMode, setMapsMode] = useState<'search' | 'directions'>('search');
  const [isMapsQuotaExceeded, setIsMapsQuotaExceeded] = useState<boolean>(false);
  const [isAccessibilityEnabled, setIsAccessibilityEnabled] = useState<boolean>(true);

  // Listen for Google Maps Platform quota-exceeded events (Case A)
  useEffect(() => {
    const handleQuotaExceeded = () => {
      setIsMapsQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  // Chat conversation history
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'model',
      text: 'Arey suno! Mai MYRA hu, aapki AI girlfriend. Aapka phone control karna ho, call lagana ho ya baatein karni ho, bas mujhe bolo!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  // Audio Engine & WebSocket references
  const audioEngineRef = useRef<MyraAudioEngine | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const speechRecognizerRef = useRef<any>(null);

  // Initialize Web Audio Engine
  useEffect(() => {
    const engine = new MyraAudioEngine();
    audioEngineRef.current = engine;

    engine.setOnVolumeChange((vol, speaking) => {
      setAudioLevel(vol);
      setIsSpeaking(speaking);
    });

    // Initialize Browser Speech Recognition as secondary quick transcription buffer
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognitionClass) {
      try {
        const recognizer = new SpeechRecognitionClass();
        recognizer.continuous = true;
        recognizer.interimResults = true;
        recognizer.lang = 'hi-IN'; // Optimized for Hinglish / Indian English / Hindi

        recognizer.onresult = (event: any) => {
          const current = event.resultIndex;
          const transcript = event.results[current][0].transcript;
          if (event.results[current].isFinal) {
            handleUserUtterance(transcript);
          }
        };

        recognizer.onerror = () => {};
        speechRecognizerRef.current = recognizer;
      } catch (err) {
        console.warn('SpeechRecognition unavailable in this environment');
      }
    }

    // Connect to Backend WebSocket (/live)
    connectWebSocket();

    return () => {
      engine.destroy();
      if (wsRef.current) wsRef.current.close();
      if (speechRecognizerRef.current) speechRecognizerRef.current.stop();
    };
  }, []);

  // Connect WebSocket to /live
  const connectWebSocket = useCallback(() => {
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/live`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('Connected to MYRA Live WebSocket');
        setIsConnected(true);
        // Send initial handshake configuration
        ws.send(JSON.stringify({
          type: 'init',
          personality: currentPersonality,
          voice: currentVoice,
          userName: userName,
          primeContacts: primeContacts,
          apiKey: apiKey,
        }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'audio' && data.audio) {
            // Playback 24kHz PCM from Gemini Live
            audioEngineRef.current?.playAudioChunk(data.audio);
          }

          if (data.type === 'transcript') {
            if (data.role === 'model') {
              addMessage('model', data.text, data.command);
              if (data.command) {
                executeCommand(data.command);
              }
            } else if (data.role === 'user') {
              addMessage('user', data.text);
              checkVoiceCommand(data.text);
            }
          }

          if (data.type === 'interrupted') {
            audioEngineRef.current?.interrupt();
            setIsSpeaking(false);
          }

        } catch (e) {
          console.error('Error handling WS event:', e);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        // Try reconnect after 3 seconds
        setTimeout(connectWebSocket, 3000);
      };

      ws.onerror = (err) => {
        console.warn('WebSocket status:', err);
      };

      wsRef.current = ws;
    } catch (e) {
      console.error('WebSocket connection error:', e);
    }
  }, [currentPersonality, currentVoice, userName, primeContacts, apiKey]);

  // Hook audio chunks to WebSocket
  useEffect(() => {
    if (!audioEngineRef.current) return;
    audioEngineRef.current.setOnPcmChunk((base64Pcm: string) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: 'audio',
          audio: base64Pcm,
        }));
      }
    });
  }, []);

  // Update WebSocket config whenever personality/voice/contacts change
  useEffect(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'init',
        personality: currentPersonality,
        voice: currentVoice,
        userName: userName,
        primeContacts: primeContacts,
        apiKey: apiKey,
      }));
    }
  }, [currentPersonality, currentVoice, userName, primeContacts, apiKey]);

  // Helper to append chat messages
  const addMessage = (role: 'user' | 'model' | 'system', text: string, command?: any) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random()}`,
      role,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      commandAction: command ? {
        type: command.type,
        description: command.description || `${command.type} triggered`,
      } : undefined,
    };
    setMessages(prev => [...prev, newMsg]);
  };

  // Toggle Microphone with graceful permission fallback
  const handleToggleMic = async () => {
    if (isRecording) {
      audioEngineRef.current?.stopMicrophone();
      setIsRecording(false);
      try {
        speechRecognizerRef.current?.stop();
      } catch {}
      return;
    }

    // If currently in simulated voice mode, start synthetic audio modulation
    if (isSimulatedVoiceMode) {
      audioEngineRef.current?.startSimulatedMicrophone();
      setIsRecording(true);
      return;
    }

    try {
      await audioEngineRef.current?.startMicrophone();
      setIsRecording(true);
      setMicPermissionDenied(false);
      setShowMicPermissionNotice(false);
      try {
        speechRecognizerRef.current?.start();
      } catch {}
    } catch (err: any) {
      // Gracefully handle denied or blocked mic permission without console.error
      console.warn('Microphone permission not granted; switching to simulated voice mode:', err?.message || err);
      setMicPermissionDenied(true);
      setShowMicPermissionNotice(true);
      
      // Automatic seamless fallback to simulated voice mode
      setIsSimulatedVoiceMode(true);
      audioEngineRef.current?.startSimulatedMicrophone();
      setIsRecording(true);

      addMessage(
        'system',
        '🎙️ Microphone permission was denied by browser or iframe. Switched to Simulated Voice Mode — the orb & audio waveforms animate realistically and you can speak using prompt chips or text!'
      );
    }
  };

  // Re-attempt requesting real microphone permission
  const handleRetryRealMic = async () => {
    try {
      audioEngineRef.current?.stopMicrophone();
      setIsRecording(false);
      await audioEngineRef.current?.startMicrophone();
      setIsRecording(true);
      setIsSimulatedVoiceMode(false);
      setMicPermissionDenied(false);
      setShowMicPermissionNotice(false);
      try {
        speechRecognizerRef.current?.start();
      } catch {}
      addMessage('system', '🎙️ Live hardware microphone connected (16kHz PCM duplex streaming active).');
    } catch (err: any) {
      console.warn('Microphone retry permission not granted:', err?.message || err);
      setMicPermissionDenied(true);
      setShowMicPermissionNotice(true);
      setIsSimulatedVoiceMode(true);
      audioEngineRef.current?.startSimulatedMicrophone();
      setIsRecording(true);
    }
  };

  // Explicit switch between Live Hardware Mic and Simulated Voice Mode
  const handleToggleSimulatedVoiceMode = () => {
    if (isSimulatedVoiceMode) {
      audioEngineRef.current?.stopMicrophone();
      setIsRecording(false);
      setIsSimulatedVoiceMode(false);
      setShowMicPermissionNotice(false);
      addMessage('system', '🎙️ Switched to Live Microphone mode. Click the Orb or mic button to record.');
    } else {
      audioEngineRef.current?.stopMicrophone();
      setIsSimulatedVoiceMode(true);
      setShowMicPermissionNotice(false);
      audioEngineRef.current?.startSimulatedMicrophone();
      setIsRecording(true);
      addMessage('system', '✨ Switched to Simulated Voice Mode. Orb and waveforms animate dynamically; use prompt buttons or chat.');
    }
  };

  // Handle Interruptions
  const handleInterrupt = () => {
    audioEngineRef.current?.interrupt();
    setIsSpeaking(false);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'interrupted' }));
    }
  };

  // Execute parsed device command onto the simulated Android system
  const executeCommand = (cmd: any) => {
    if (!cmd) return;
    const { actionType, payload, description } = cmd;

    if (actionType === 'open_app') {
      const appName = payload?.appName || 'App';
      if (appName.toLowerCase().includes('map')) {
        if (payload?.mapsMode) {
          setMapsMode(payload.mapsMode);
        }
        if (payload?.mapsQuery) {
          setMapsQuery(payload.mapsQuery);
        }
      }
    }

    setDeviceState(prev => {
      const next = { ...prev };

      switch (actionType) {
        case 'open_app': {
          const appName = payload?.appName || 'App';
          next.openApp = appName;
          next.recentAccessibilityAction = {
            action: 'open_app',
            details: `Launched ${appName}`,
            timestamp: new Date().toLocaleTimeString(),
          };
          break;
        }

        case 'close_app':
          next.openApp = null;
          next.recentAccessibilityAction = {
            action: 'close_app',
            details: 'Returned to Home Screen',
            timestamp: new Date().toLocaleTimeString(),
          };
          break;

        case 'call':
          if (payload?.contact) {
            next.activeCall = {
              name: payload.contact.name,
              phone: payload.contact.phone,
              type: 'outgoing',
              status: 'connected',
            };
          }
          break;

        case 'whatsapp':
          next.openApp = 'WhatsApp';
          next.recentAccessibilityAction = {
            action: 'whatsapp',
            details: `Chat opened with ${payload?.contact?.name || 'Contact'}`,
            timestamp: new Date().toLocaleTimeString(),
          };
          break;

        case 'flashlight':
          next.flashlight = payload?.state !== undefined ? payload.state : !prev.flashlight;
          break;

        case 'wifi':
          next.wifi = payload?.state !== undefined ? payload.state : !prev.wifi;
          break;

        case 'bluetooth':
          next.bluetooth = payload?.state !== undefined ? payload.state : !prev.bluetooth;
          break;

        case 'volume':
          if (payload?.level !== undefined) {
            next.volume = payload.level;
          } else if (payload?.change !== undefined) {
            next.volume = Math.max(0, Math.min(100, prev.volume + payload.change));
          }
          break;

        case 'call_accept':
          if (next.activeCall) {
            next.activeCall = { ...next.activeCall, status: 'connected' };
          }
          break;

        case 'call_reject':
          next.activeCall = null;
          break;

        case 'accessibility':
          next.recentAccessibilityAction = {
            action: payload?.action || 'click',
            details: `Accessibility: ${payload?.action?.replace('_', ' ').toUpperCase()}`,
            timestamp: new Date().toLocaleTimeString(),
          };
          if (payload?.action === 'go_back') {
            next.openApp = null;
          }
          break;

        case 'battery_saver':
          next.batterySaver = payload?.state !== undefined ? payload.state : !prev.batterySaver;
          next.recentAccessibilityAction = {
            action: 'battery_saver',
            details: `Battery Saver ${next.batterySaver ? 'Enabled' : 'Disabled'}`,
            timestamp: new Date().toLocaleTimeString(),
          };
          break;

        case 'battery_level':
          if (payload?.level !== undefined) {
            next.battery = Math.max(0, Math.min(100, payload.level));
            next.recentAccessibilityAction = {
              action: 'battery_level',
              details: `Simulated Battery: ${next.battery}%`,
              timestamp: new Date().toLocaleTimeString(),
            };
          }
          break;

        default:
          break;
      }

      return next;
    });
  };

  // Inspect and parse spoken commands locally and respond with voice
  const checkVoiceCommand = (text: string) => {
    const parsed = parseVoiceCommand(text, primeContacts, deviceState);
    if (parsed && parsed.matched) {
      executeCommand(parsed);
      const personalityReply = parsed.feedbackText[currentPersonality] || parsed.feedbackText.gf;
      addMessage('model', personalityReply, parsed);
      
      // Speak out feedback using speech engine if not already streamed from Live API
      audioEngineRef.current?.speakFallback(personalityReply, currentVoice);
    }
  };

  // Handle user text submission or recognized voice utterance
  const handleUserUtterance = async (text: string) => {
    if (!text.trim()) return;
    addMessage('user', text);

    // First check for immediate command triggers
    const parsed = parseVoiceCommand(text, primeContacts, deviceState);
    if (parsed && parsed.matched) {
      executeCommand(parsed);
      const reply = parsed.feedbackText[currentPersonality] || parsed.feedbackText.gf;
      addMessage('model', reply, parsed);
      audioEngineRef.current?.speakFallback(reply, currentVoice);
      return;
    }

    // Forward to Gemini Live over WebSocket if connected
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'text',
        text: text,
      }));
      return;
    }

    // Fallback REST endpoint call
    setIsProcessing(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          personality: currentPersonality,
          voice: currentVoice,
          userName,
          primeContacts,
          apiKey,
        }),
      });
      const data = await res.json();
      setIsProcessing(false);

      if (data.reply) {
        addMessage('model', data.reply, data.command);
        if (data.command) {
          executeCommand(data.command);
        }
        audioEngineRef.current?.speakFallback(data.reply, currentVoice);
      }
    } catch (err) {
      setIsProcessing(false);
      const fallback = 'Arey baba, mai sun rahi hu! Aapka phone control bilkul ready hai.';
      addMessage('model', fallback);
      audioEngineRef.current?.speakFallback(fallback, currentVoice);
    }
  };

  // Simulate Incoming Call Assistant Feature
  const handleTriggerIncomingCall = () => {
    const caller = primeContacts[1] || primeContacts[0]; // Rahul Verma or Priya
    setDeviceState(prev => ({
      ...prev,
      activeCall: {
        name: caller.name,
        phone: caller.phone,
        type: 'incoming',
        status: 'ringing',
      },
    }));

    const incomingPrompt = currentPersonality === 'gf'
      ? `Arey jaan, ${caller.name} ka call aa raha hai! Utha lu ya cut kar du?`
      : currentPersonality === 'professional'
      ? `Incoming call from ${caller.name}. Do you want me to accept or decline the call?`
      : `Incoming call from ${caller.name}. Should I accept or reject the call?`;

    addMessage('model', incomingPrompt);
    audioEngineRef.current?.speakFallback(incomingPrompt, currentVoice);
  };

  const handleAcceptIncomingCall = () => {
    executeCommand({ actionType: 'call_accept' });
    const reply = currentPersonality === 'gf'
      ? 'Call connect kar diya jaan, baat kar lo!'
      : 'Call connected successfully.';
    addMessage('model', reply);
    audioEngineRef.current?.speakFallback(reply, currentVoice);
  };

  const handleRejectIncomingCall = () => {
    executeCommand({ actionType: 'call_reject' });
    const reply = currentPersonality === 'gf'
      ? 'Call cut kar diya baby, tension mat lo!'
      : 'Call declined.';
    addMessage('model', reply);
    audioEngineRef.current?.speakFallback(reply, currentVoice);
  };

  // Double Power Button Hardware Simulator
  const handleDoublePowerClick = () => {
    setIsFloatingOrbEnabled(prev => !prev);
    const notification = !isFloatingOrbEnabled
      ? '🫧 Floating MYRA Orb launched via double power-button trigger!'
      : '🫧 Floating MYRA Orb dismissed.';
    addMessage('system', notification);
  };

  return (
    <div className="min-h-screen bg-[#07070B] text-slate-100 flex flex-col selection:bg-rose-500/30 selection:text-rose-200">
      
      {/* Google Maps Platform Quota Exceeded Banner (Case A) */}
      {isMapsQuotaExceeded && (
        <div
          role="alert"
          className="sticky top-0 z-50 w-full bg-amber-950/95 border-b border-amber-500/50 text-amber-100 px-4 py-2.5 text-xs backdrop-blur-md shadow-lg"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <p className="leading-snug">
                Google Maps Platform quota reached. If you are the app owner, visit{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-amber-300 hover:text-amber-200"
                >
                  maps developer site
                </a>{' '}
                for instructions to update your account.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsMapsQuotaExceeded(false)}
              className="p-1 rounded-md text-amber-300 hover:text-white hover:bg-amber-900/60 shrink-0"
              aria-label="Dismiss quota notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top Header */}
      <MyraHeader
        currentPersonality={currentPersonality}
        currentVoice={currentVoice}
        isConnected={isConnected}
        isRecording={isRecording}
        isSpeaking={isSpeaking}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenBlueprints={() => setIsBlueprintOpen(true)}
        onOpenMaps={() => setIsMapsModalOpen(true)}
        onTriggerIncomingCall={handleTriggerIncomingCall}
        onToggleFloatingOrb={() => setIsFloatingOrbEnabled(prev => !prev)}
        isFloatingOrbEnabled={isFloatingOrbEnabled}
      />

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left / Center Column: Futuristic Orb, Waveform & Real-Time Conversation Stream */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Microphone Permission Notice Banner */}
          {showMicPermissionNotice && (
            <div className="rounded-2xl bg-gradient-to-r from-amber-950/60 via-slate-900/90 to-amber-950/60 border border-amber-500/50 p-4 shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                  <MicOff className="w-5 h-5 text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold font-mono tracking-wider text-amber-300 uppercase flex items-center gap-2">
                      <span>Microphone Access Blocked or Restricted</span>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 border border-amber-500/40 text-amber-300 font-sans font-bold">
                        SIMULATED MODE ACTIVE
                      </span>
                    </h4>
                    <button
                      onClick={() => setShowMicPermissionNotice(false)}
                      className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors"
                      title="Dismiss notice"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Browser microphone permission was not granted. MYRA has automatically engaged <strong className="text-amber-300">Simulated Voice Mode</strong> so the orb & waveforms still animate and you can talk using quick voice buttons or chat.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-2.5">
                    <button
                      onClick={handleRetryRealMic}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 transition-all flex items-center gap-1.5 active:scale-95"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>Retry Real Microphone</span>
                    </button>
                    <button
                      onClick={() => setShowMicPermissionNotice(false)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
                    >
                      <span>Continue with Simulated Voice</span>
                    </button>
                    <span className="text-[10px] text-slate-400">
                      (To allow hardware mic: Click the tune/lock icon in browser address bar)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Futuristic Audio Visualizer Card */}
          <div className="relative rounded-3xl bg-gradient-to-b from-[#0F101F]/90 via-[#0B0C16]/90 to-[#07070E]/90 border border-slate-800/80 p-6 backdrop-blur-2xl shadow-2xl overflow-hidden ring-1 ring-white/5">
            
            {/* Top Badge & Voice Info */}
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${
                  isBatterySaverActive 
                    ? 'bg-amber-400' 
                    : isSimulatedVoiceMode 
                    ? 'bg-cyan-400 animate-pulse' 
                    : 'bg-[#FF0055] animate-ping'
                }`} />
                <span className={`font-mono font-bold tracking-wider uppercase ${
                  isBatterySaverActive 
                    ? 'text-amber-400' 
                    : isSimulatedVoiceMode 
                    ? 'text-cyan-400' 
                    : 'text-rose-400'
                }`}>
                  {isBatterySaverActive 
                    ? 'Gemini Live (Battery Saver Active)' 
                    : isSimulatedVoiceMode 
                    ? 'Gemini Live (Simulated Voice Mode)' 
                    : 'Gemini Live Core'}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                <span className="text-purple-300">Voice: {currentVoice}</span>
                <span>•</span>
                <span className={isBatterySaverActive ? 'text-amber-400 font-semibold' : 'text-slate-500'}>
                  {isBatterySaverActive 
                    ? '15 FPS Waveform' 
                    : isSimulatedVoiceMode 
                    ? 'Synthesized Stream' 
                    : '16kHz In / 24kHz Out'}
                </span>
              </div>
            </div>

            {/* Glowing 3D Animated Orb (dims brightness in Battery Saver mode) */}
            <MyraOrb
              isRecording={isRecording}
              isSpeaking={isSpeaking}
              isProcessing={isProcessing}
              audioLevel={audioLevel}
              currentPersonality={currentPersonality}
              isBatterySaverActive={isBatterySaverActive}
              isSimulatedVoiceMode={isSimulatedVoiceMode}
              micPermissionDenied={micPermissionDenied}
              onToggleMic={handleToggleMic}
              onInterrupt={handleInterrupt}
              onToggleSimulatedVoiceMode={handleToggleSimulatedVoiceMode}
            />

            {/* Dynamic Equalizer Audio Waveform (throttles to 15 FPS in Battery Saver mode) */}
            <div className="mt-4">
              <AudioWaveform
                audioLevel={audioLevel}
                isRecording={isRecording}
                isSpeaking={isSpeaking}
                isBatterySaverActive={isBatterySaverActive}
              />
            </div>

            {/* Quick One-Tap Voice Triggers Bar */}
            <div className="mt-4 pt-3.5 border-t border-slate-800/80">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2 font-mono">
                <span className="flex items-center gap-1.5 text-rose-300 font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                  Quick Voice Triggers
                </span>
                <span className="text-[10px] text-slate-500">Tap to speak instant command</span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {[
                  { label: '🔦 Torch On', cmd: 'MYRA torch on karo' },
                  { label: '🗺️ Open Maps', cmd: 'Open Google Maps' },
                  { label: '🔋 Battery Saver On', cmd: 'Turn on battery saver' },
                  { label: '⚡ Low Battery (15%)', cmd: 'Simulate low battery 15 percent' },
                  { label: '📞 Call Ashish', cmd: 'Ashish ko call lagao' },
                  { label: '💬 Open WhatsApp', cmd: 'WhatsApp open karo' },
                  { label: '🔊 Volume Up', cmd: 'Volume badhao' },
                  { label: '💖 Tum kaun ho?', cmd: 'MYRA tum kaun ho aur kya kar sakti ho?' },
                  { label: '📱 Open Settings', cmd: 'Settings open karo' },
                ].map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleUserUtterance(chip.cmd)}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 whitespace-nowrap transition-all active:scale-95 shadow-sm"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Conversation Transcript & Action Logs Feed */}
          <div className="flex-1">
            <ChatFeed
              messages={messages}
              currentPersonality={currentPersonality}
              isSpeaking={isSpeaking}
              onSendMessage={handleUserUtterance}
              onClearChat={() => setMessages([])}
              onQuickCommand={handleUserUtterance}
            />
          </div>

        </div>

        {/* Right Column: Android 14 Simulated Device Screen */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <DeviceSimulator
            deviceState={deviceState}
            primeContacts={primeContacts}
            onUpdateDevice={setDeviceState}
            onDoublePowerClick={handleDoublePowerClick}
            onAcceptIncomingCall={handleAcceptIncomingCall}
            onRejectIncomingCall={handleRejectIncomingCall}
            onTriggerSimulatedVoice={handleUserUtterance}
            userName={userName}
            currentPersonality={currentPersonality}
            onSelectPersonality={setCurrentPersonality}
            currentVoice={currentVoice}
            onSelectVoice={setCurrentVoice}
            isAccessibilityEnabled={isAccessibilityEnabled}
            onToggleAccessibility={() => setIsAccessibilityEnabled(prev => !prev)}
            isFloatingOrbEnabled={isFloatingOrbEnabled}
            onToggleFloatingOrb={() => setIsFloatingOrbEnabled(prev => !prev)}
            mapsQuery={mapsQuery}
            mapsMode={mapsMode}
            onExpandMaps={() => setIsMapsModalOpen(true)}
            onClearMapsQuery={() => setMapsQuery('')}
          />
        </div>

      </main>

      {/* Draggable Floating Orb Overlay Widget */}
      <FloatingOrbOverlay
        isVisible={isFloatingOrbEnabled}
        isRecording={isRecording}
        isSpeaking={isSpeaking}
        audioLevel={audioLevel}
        currentPersonality={currentPersonality}
        isBatterySaverActive={isBatterySaverActive}
        onToggleMic={handleToggleMic}
        onClose={() => setIsFloatingOrbEnabled(false)}
      />

      {/* Settings Modal (Voices, Personalities, Prime Contacts, API Key) */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={setApiKey}
        userName={userName}
        onSaveUserName={setUserName}
        currentVoice={currentVoice}
        onSelectVoice={setCurrentVoice}
        currentPersonality={currentPersonality}
        onSelectPersonality={setCurrentPersonality}
        primeContacts={primeContacts}
        onUpdatePrimeContacts={setPrimeContacts}
        isAccessibilityEnabled={isAccessibilityEnabled}
        onToggleAccessibility={() => setIsAccessibilityEnabled(prev => !prev)}
        onPlayVoiceSample={(text, voice) => audioEngineRef.current?.speakFallback(text, voice)}
      />

      {/* Android Kotlin Production Code Inspector */}
      <AndroidBlueprintModal
        isOpen={isBlueprintOpen}
        onClose={() => setIsBlueprintOpen(false)}
      />

      {/* Full-Screen Interactive Google Maps Modal */}
      {isMapsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
          <div className="w-full max-w-5xl h-[85vh] rounded-2xl overflow-hidden border border-slate-700/80 bg-[#0A0B14] shadow-2xl flex flex-col">
            <div className="px-4 py-3 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-tight">Google Maps</h3>
                  <p className="text-[10px] text-slate-400">
                    Search places, inspect details, and calculate routes
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMapsModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                aria-label="Close Google Maps"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <GoogleMapsApp
                compact={false}
                initialQuery={mapsQuery}
                initialMode={mapsMode}
                onClose={() => setIsMapsModalOpen(false)}
                onClearInitialQuery={() => setMapsQuery('')}
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
