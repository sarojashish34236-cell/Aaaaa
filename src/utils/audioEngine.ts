/**
 * Web Audio Engine for MYRA
 * Handles 16 kHz PCM capture for Gemini Live API and 24 kHz PCM playback.
 */

// Helper to convert Float32Array PCM (-1.0 to 1.0) to 16-bit signed PCM ArrayBuffer
export function floatTo16BitPCM(input: Float32Array): ArrayBuffer {
  const output = new DataView(new ArrayBuffer(input.length * 2));
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); // true = little-endian
  }
  return output.buffer;
}

// Convert ArrayBuffer to Base64
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

// Convert Base64 string to 16-bit PCM Int16Array
export function base64To16BitPCM(base64: string): Int16Array {
  const binaryString = window.atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Int16Array(bytes.buffer);
}

export class MyraAudioEngine {
  private inputAudioCtx: AudioContext | null = null;
  private outputAudioCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private inputSourceNode: MediaStreamAudioSourceNode | null = null;
  private inputAnalyser: AnalyserNode | null = null;
  private outputAnalyser: AnalyserNode | null = null;

  private nextPlaybackStartTime: number = 0;
  private activeSourceNodes: AudioBufferSourceNode[] = [];
  private onPcmChunkCallback: ((base64Pcm: string) => void) | null = null;
  private onVolumeChangeCallback: ((volume: number, isModel: boolean) => void) | null = null;

  private isRecording = false;
  private isSpeaking = false;
  private isSimulatedRecording = false;
  private simIntervalId: any = null;
  private animFrameId: number | null = null;

  constructor() {
    // Initialized on user interaction
  }

  public setOnPcmChunk(cb: (base64Pcm: string) => void) {
    this.onPcmChunkCallback = cb;
  }

  public setOnVolumeChange(cb: (volume: number, isModel: boolean) => void) {
    this.onVolumeChangeCallback = cb;
  }

  public async startMicrophone(): Promise<void> {
    if (this.isRecording) return;

    if (!navigator?.mediaDevices?.getUserMedia) {
      const err = new Error('Microphone API is not supported in this browser context.');
      (err as any).code = 'NOT_SUPPORTED';
      throw err;
    }

    try {
      // Create 16kHz context for Live API input
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.inputAudioCtx = new AudioContextClass({ sampleRate: 16000 });
      await this.inputAudioCtx.resume();

      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      this.inputSourceNode = this.inputAudioCtx.createMediaStreamSource(this.mediaStream);
      this.inputAnalyser = this.inputAudioCtx.createAnalyser();
      this.inputAnalyser.fftSize = 256;

      // Buffer size 2048 or 4096 gives balanced latency and streaming chunks
      this.processorNode = this.inputAudioCtx.createScriptProcessor(4096, 1, 1);

      this.processorNode.onaudioprocess = (e: AudioProcessingEvent) => {
        if (!this.isRecording) return;
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmBuffer = floatTo16BitPCM(inputData);
        const base64 = arrayBufferToBase64(pcmBuffer);

        if (this.onPcmChunkCallback) {
          this.onPcmChunkCallback(base64);
        }
      };

      this.inputSourceNode.connect(this.inputAnalyser);
      this.inputAnalyser.connect(this.processorNode);
      this.processorNode.connect(this.inputAudioCtx.destination);

      this.isRecording = true;
      this.isSimulatedRecording = false;
      this.startLevelMonitor();
    } catch (err: any) {
      this.cleanupInputNodes();
      this.isRecording = false;
      const isDenied =
        err?.name === 'NotAllowedError' ||
        err?.name === 'PermissionDeniedError' ||
        err?.message?.toLowerCase().includes('permission') ||
        err?.message?.toLowerCase().includes('denied');

      const customErr = new Error(
        isDenied
          ? 'Microphone permission was denied by the browser.'
          : (err?.message || 'Failed to initialize microphone.')
      );
      (customErr as any).code = isDenied ? 'PERMISSION_DENIED' : 'INIT_FAILED';
      (customErr as any).originalError = err;
      throw customErr;
    }
  }

  /**
   * Simulated microphone mode for environments where microphone access
   * is denied or not physically attached. Generates lively voice modulation
   * so the orb, waveform, and assistant feedback respond realistically.
   */
  public startSimulatedMicrophone(): void {
    if (this.isRecording) {
      this.stopMicrophone();
    }

    this.isRecording = true;
    this.isSimulatedRecording = true;

    if (this.simIntervalId) {
      clearInterval(this.simIntervalId);
    }

    let phase = 0;
    this.simIntervalId = setInterval(() => {
      if (!this.isRecording || !this.isSimulatedRecording) return;
      phase += 0.25;
      // Oscillate speech energy with natural peaks and troughs
      const cadence = Math.sin(phase) * 30 + Math.sin(phase * 2.3) * 15;
      const noise = (Math.random() - 0.5) * 18;
      const level = Math.max(10, Math.min(95, Math.round(50 + cadence + noise)));
      
      if (this.onVolumeChangeCallback && !this.isSpeaking) {
        this.onVolumeChangeCallback(level, false);
      }
    }, 70);
  }

  public stopSimulatedMicrophone(): void {
    if (this.simIntervalId) {
      clearInterval(this.simIntervalId);
      this.simIntervalId = null;
    }
    this.isSimulatedRecording = false;
    this.isRecording = false;
    if (this.onVolumeChangeCallback && !this.isSpeaking) {
      this.onVolumeChangeCallback(0, false);
    }
  }

  private cleanupInputNodes(): void {
    if (this.processorNode) {
      try { this.processorNode.disconnect(); } catch {}
      this.processorNode = null;
    }
    if (this.inputSourceNode) {
      try { this.inputSourceNode.disconnect(); } catch {}
      this.inputSourceNode = null;
    }
    if (this.mediaStream) {
      try { this.mediaStream.getTracks().forEach(t => t.stop()); } catch {}
      this.mediaStream = null;
    }
    if (this.inputAudioCtx) {
      try { this.inputAudioCtx.close().catch(() => {}); } catch {}
      this.inputAudioCtx = null;
    }
  }

  public stopMicrophone(): void {
    if (this.isSimulatedRecording) {
      this.stopSimulatedMicrophone();
      return;
    }
    this.isRecording = false;
    this.cleanupInputNodes();
  }

  private initOutputContext(): AudioContext {
    if (!this.outputAudioCtx || this.outputAudioCtx.state === 'closed') {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      // Live API output is 24,000 Hz PCM
      this.outputAudioCtx = new AudioContextClass({ sampleRate: 24000 });
      this.outputAnalyser = this.outputAudioCtx.createAnalyser();
      this.outputAnalyser.fftSize = 256;
      this.outputAnalyser.connect(this.outputAudioCtx.destination);
    }
    if (this.outputAudioCtx.state === 'suspended') {
      this.outputAudioCtx.resume();
    }
    return this.outputAudioCtx;
  }

  public playAudioChunk(base64Pcm: string): void {
    try {
      const audioCtx = this.initOutputContext();
      const int16Array = base64To16BitPCM(base64Pcm);
      const float32Array = new Float32Array(int16Array.length);

      // Convert 16-bit integer PCM to Float32 [-1.0, 1.0]
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }

      const audioBuffer = audioCtx.createBuffer(1, float32Array.length, 24000);
      audioBuffer.getChannelData(0).set(float32Array);

      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.outputAnalyser || audioCtx.destination);

      const currentTime = audioCtx.currentTime;
      if (this.nextPlaybackStartTime < currentTime) {
        this.nextPlaybackStartTime = currentTime;
      }

      source.start(this.nextPlaybackStartTime);
      this.nextPlaybackStartTime += audioBuffer.duration;

      this.isSpeaking = true;
      this.activeSourceNodes.push(source);

      source.onended = () => {
        const index = this.activeSourceNodes.indexOf(source);
        if (index > -1) {
          this.activeSourceNodes.splice(index, 1);
        }
        if (this.activeSourceNodes.length === 0) {
          this.isSpeaking = false;
        }
      };
    } catch (err) {
      console.warn('Playback warning for 24kHz audio chunk:', err);
    }
  }

  public interrupt(): void {
    // Flush all active audio sources immediately
    this.activeSourceNodes.forEach(node => {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // already stopped
      }
    });
    this.activeSourceNodes = [];
    if (this.outputAudioCtx) {
      this.nextPlaybackStartTime = this.outputAudioCtx.currentTime;
    }
    this.isSpeaking = false;
  }

  // Web Speech API fallback for speaking when Gemini API key is absent or offline
  public speakFallback(text: string, voiceName: string = 'Aoede', onEnd?: () => void): void {
    if (!('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Choose appropriate voice
    const voices = window.speechSynthesis.getVoices();
    const femaleVoices = voices.filter(v => 
      v.name.includes('Female') || v.name.includes('Google') || v.name.includes('Zira') || v.name.includes('Samantha') || v.lang.includes('en-IN') || v.lang.includes('hi')
    );
    if (femaleVoices.length > 0) {
      utterance.voice = femaleVoices[0];
    }

    utterance.rate = 1.05;
    utterance.pitch = 1.1;

    this.isSpeaking = true;
    utterance.onend = () => {
      this.isSpeaking = false;
      onEnd?.();
    };
    utterance.onerror = () => {
      this.isSpeaking = false;
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }

  private startLevelMonitor(): void {
    const check = () => {
      if (!this.onVolumeChangeCallback) return;

      if (this.isSpeaking && this.outputAnalyser) {
        const data = new Uint8Array(this.outputAnalyser.frequencyBinCount);
        this.outputAnalyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        const normalized = Math.min(100, Math.round((avg / 255) * 160));
        this.onVolumeChangeCallback(normalized, true);
      } else if (this.isRecording && this.inputAnalyser) {
        const data = new Uint8Array(this.inputAnalyser.frequencyBinCount);
        this.inputAnalyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        const normalized = Math.min(100, Math.round((avg / 255) * 200));
        this.onVolumeChangeCallback(normalized, false);
      } else {
        this.onVolumeChangeCallback(0, false);
      }

      this.animFrameId = requestAnimationFrame(check);
    };

    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
    this.animFrameId = requestAnimationFrame(check);
  }

  public destroy(): void {
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
    this.stopMicrophone();
    this.interrupt();
    if (this.outputAudioCtx) {
      this.outputAudioCtx.close().catch(() => {});
      this.outputAudioCtx = null;
    }
  }
}
