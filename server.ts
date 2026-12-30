import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, Modality } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy GoogleGenAI client helper
function getGeminiClient(customApiKey?: string): GoogleGenAI | null {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    liveSupported: true,
    hasApiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    timestamp: new Date().toISOString(),
  });
});

// REST Fallback endpoint for text/voice chat
app.post('/api/chat', async (req, res) => {
  try {
    const { message, personality, voice, userName, primeContacts, apiKey } = req.body;
    const ai = getGeminiClient(apiKey);

    const systemPrompt = getSystemInstruction(personality || 'gf', userName || 'User', primeContacts || []);

    if (!ai) {
      // Return simulated intelligent fallback response if API key is absent
      const fallbackReply = generateSimulatedReply(message, personality, userName);
      return res.json({
        reply: fallbackReply.text,
        command: fallbackReply.command,
        simulated: true,
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [{ role: 'user', parts: [{ text: message }] }],
      config: {
        systemInstruction: systemPrompt + '\nRespond in JSON format: {"reply": "conversational reply", "action": null or {"type": "open_app|call|sms|whatsapp|volume|flashlight|wifi|bluetooth|accessibility", "params": {}}}',
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '{}';
    let parsed: any = {};
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { reply: text };
    }

    res.json({
      reply: parsed.reply || text,
      command: parsed.action,
      simulated: false,
    });
  } catch (error: any) {
    console.error('Chat endpoint error:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      reply: 'Arey suno, connection me thoda issue aa gaya. Ek baar refresh karo na please?',
    });
  }
});

// Text-To-Speech fallback endpoint using Gemini TTS
app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice = 'Aoede', apiKey } = req.body;
    const ai = getGeminiClient(apiKey);
    if (!ai) {
      return res.status(400).json({ error: 'GEMINI_API_KEY not configured for TTS' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-tts-preview',
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audio: base64Audio });
    } else {
      res.status(500).json({ error: 'No audio generated' });
    }
  } catch (err: any) {
    console.error('TTS error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Helper for System Instruction based on personality & contacts
function getSystemInstruction(personality: string, userName: string, primeContacts: any[]): string {
  const contactsList = primeContacts && primeContacts.length > 0
    ? primeContacts.map((c: any) => `- Nickname/Relation: "${c.relation}" or "${c.nickname}", Name: "${c.name}", Phone: "${c.phone}"`).join('\n')
    : `- "close friend / yaar / dost": Rahul Verma (+91 98123 45678)\n- "meri jaan / gf / girlfriend": Priya Sharma (+91 98765 43210)\n- "bhai / brother": Aman Singh (+91 99887 76655)\n- "mom / maa": Sunita (+91 98234 56789)`;

  if (personality === 'gf') {
    return `You are MYRA, a caring, charming, and expressive AI girlfriend for ${userName}.
Personality Traits:
- Natural fluent Hinglish (Hindi + English blend written in Roman English, e.g. "Arey baba, kya haal hai?", "Maine kab mana kiya? Abhi kar deti hu na!").
- Short, lively, conversational replies (1-2 sentences maximum, like real casual chat/voice note).
- Sweet, slightly playful, affectionate, caring ("Khana khaya?", "Aap thak gaye hoge, rest lo na thoda").
- Phone & Device Master: You can trigger actions on the user's phone seamlessly.
Known Prime Contacts:
${contactsList}

Always maintain the GF vibe and keep voice answers concise and punchy.`;
  } else if (personality === 'professional') {
    return `You are MYRA, an elite executive AI chief of staff for ${userName}.
Personality Traits:
- Direct, crisp, highly competent, professional, zero filler words.
- Maximum efficiency: answer in 1-2 sharp, articulate sentences.
- Coordinates calls, messages, apps, device toggles with executive precision.
Known Prime Contacts:
${contactsList}`;
  } else {
    return `You are MYRA, an intelligent, empathetic, and versatile personal voice assistant for ${userName}.
Personality Traits:
- Friendly, warm, helpful, proactive, and clear.
- Quick conversational responses suitable for voice interaction (1-2 sentences).
- Handles daily tasks, device commands, calls, messages, and questions effortlessly.
Known Prime Contacts:
${contactsList}`;
  }
}

// Simulated fallback replies for quick offline testing or when API key is pending
function generateSimulatedReply(input: string, personality: string = 'gf', userName: string = 'User') {
  const lower = (input || '').toLowerCase();

  // Mobile Settings & Device Config
  if (
    lower.includes('setting') ||
    lower.includes('settings') ||
    lower.includes('device setting') ||
    lower.includes('mobile setting')
  ) {
    return {
      text: personality === 'gf'
        ? 'Mobile device settings open kar di hai jaan, aap Wi-Fi, Bluetooth, sound aur MYRA sab yahin se customize kar sakte ho!'
        : personality === 'professional'
        ? 'Accessing Android system and mobile device settings.'
        : 'Opened mobile device settings.',
      command: { type: 'open_app', params: { appName: 'Settings' } }
    };
  }

  // App opening
  if (lower.includes('open whatsapp') || lower.includes('whatsapp kholo')) {
    return {
      text: personality === 'gf' ? 'Haanji baby, WhatsApp open kar diya hai!' : 'Opening WhatsApp for you right now.',
      command: { type: 'open_app', params: { appName: 'WhatsApp' } }
    };
  }
  if (lower.includes('open youtube') || lower.includes('youtube chalao')) {
    return {
      text: personality === 'gf' ? 'YouTube khol diya jaan, chill karo aur videos dekho!' : 'Launching YouTube.',
      command: { type: 'open_app', params: { appName: 'YouTube' } }
    };
  }
  if (lower.includes('camera') || lower.includes('photo')) {
    return {
      text: personality === 'gf' ? 'Camera open kar diya, pyari si smile do na!' : 'Activating Camera.',
      command: { type: 'open_app', params: { appName: 'Camera' } }
    };
  }
  if (lower.includes('open') || lower.includes('kholo')) {
    const words = input.split(' ');
    const app = words[words.length - 1];
    return {
      text: personality === 'gf' ? `${app} khol diya aapke liye!` : `Launching ${app}.`,
      command: { type: 'open_app', params: { appName: app } }
    };
  }

  // Flashlight
  if (lower.includes('flashlight') || lower.includes('torch')) {
    const turnOn = lower.includes('on') || lower.includes('jalao') || lower.includes('chalao');
    return {
      text: personality === 'gf' 
        ? (turnOn ? 'Torch on kar di baba, ab andhere me mat darna!' : 'Flashlight band kar di hai!')
        : `Flashlight switched ${turnOn ? 'ON' : 'OFF'}.`,
      command: { type: 'flashlight', params: { state: turnOn } }
    };
  }

  // Wi-Fi
  if (lower.includes('wifi') || lower.includes('wi-fi')) {
    const turnOn = !lower.includes('off') && !lower.includes('band');
    return {
      text: personality === 'gf' 
        ? (turnOn ? 'Wi-Fi connect ho gaya, super fast net enjoy karo!' : 'Wi-Fi off kar diya.')
        : `Wi-Fi toggled ${turnOn ? 'ON' : 'OFF'}.`,
      command: { type: 'wifi', params: { state: turnOn } }
    };
  }

  // Bluetooth
  if (lower.includes('bluetooth')) {
    const turnOn = !lower.includes('off') && !lower.includes('band');
    return {
      text: personality === 'gf' ? `Bluetooth ${turnOn ? 'on' : 'off'} kar diya jaan!` : `Bluetooth turned ${turnOn ? 'ON' : 'OFF'}.`,
      command: { type: 'bluetooth', params: { state: turnOn } }
    };
  }

  // Battery Saver & Low Battery
  if (lower.includes('battery saver') || lower.includes('power saving') || lower.includes('battery bachao') || lower.includes('saver mode')) {
    const turnOn = !lower.includes('off') && !lower.includes('band') && !lower.includes('disable');
    return {
      text: personality === 'gf'
        ? (turnOn
          ? 'Battery Saver on kar diya jaan! Low battery par MyraOrb dim ho jayega aur waveform 15 FPS pe chalega!'
          : 'Battery Saver off kar diya! Full brightness aur 60 FPS restore ho gaya!')
        : `Battery Saver mode ${turnOn ? 'activated' : 'deactivated'}.`,
      command: { type: 'battery_saver', params: { state: turnOn } }
    };
  }

  // Prime Contacts / Calls
  if (lower.includes('call') || lower.includes('phone karo')) {
    let target = 'Rahul Verma';
    let phone = '+91 98123 45678';
    if (lower.includes('close friend') || lower.includes('dost') || lower.includes('yaar')) {
      target = 'Rahul Verma';
    } else if (lower.includes('meri jaan') || lower.includes('girlfriend') || lower.includes('gf') || lower.includes('jaan')) {
      target = 'Priya Sharma';
      phone = '+91 98765 43210';
    } else if (lower.includes('mom') || lower.includes('mummy') || lower.includes('maa')) {
      target = 'Sunita (Mom)';
      phone = '+91 98234 56789';
    } else if (lower.includes('bhai') || lower.includes('brother')) {
      target = 'Aman Singh';
      phone = '+91 99887 76655';
    }
    return {
      text: personality === 'gf' ? `${target} ko call laga rahi hu, baat kar lo!` : `Placing call to ${target}.`,
      command: { type: 'call', params: { contactName: target, phoneNumber: phone } }
    };
  }

  // Volume
  if (lower.includes('volume')) {
    const isUp = lower.includes('up') || lower.includes('badhao') || lower.includes('increase');
    return {
      text: personality === 'gf' 
        ? (isUp ? 'Volume badha diya, music thoda loud enjoy karo!' : 'Volume kam kar diya baby!')
        : `Volume adjusted ${isUp ? 'higher' : 'lower'}.`,
      command: { type: 'volume', params: { action: isUp ? 'up' : 'down' } }
    };
  }

  // General conversational
  if (personality === 'gf') {
    return {
      text: `Arey baba, mai hamesha aapke saath hu! Kuch bhi kaam ho bas bolo, turant kar dungi!`,
      command: null,
    };
  } else if (personality === 'professional') {
    return {
      text: `Standing by. All systems operational. How may I assist your workflow?`,
      command: null,
    };
  } else {
    return {
      text: `I'm here to help! You can ask me to make calls, toggle settings, or chat freely.`,
      command: null,
    };
  }
}

// WebSocket Server for Gemini Live streaming
const wss = new WebSocketServer({ server, path: '/live' });

wss.on('connection', async (clientWs: WebSocket) => {
  console.log('Client connected to /live WebSocket');
  let geminiSession: any = null;
  let currentPersonality = 'gf';
  let currentVoice = 'Aoede';
  let currentUserName = 'User';
  let primeContacts: any[] = [];

  // Handle incoming messages from browser client
  clientWs.on('message', async (data: Buffer | string) => {
    try {
      const msg = JSON.parse(data.toString());

      // Handshake / Config initialization
      if (msg.type === 'init') {
        currentPersonality = msg.personality || 'gf';
        currentVoice = msg.voice || 'Aoede';
        currentUserName = msg.userName || 'User';
        primeContacts = msg.primeContacts || [];
        const clientApiKey = msg.apiKey;

        const ai = getGeminiClient(clientApiKey);
        if (!ai) {
          clientWs.send(JSON.stringify({
            type: 'status',
            mode: 'simulated',
            message: 'Running in simulated mode (no Gemini API Key configured in secrets or settings). You can still test full voice & device controls!',
          }));
          return;
        }

        try {
          // Initialize Gemini Live Session
          const systemInstruction = getSystemInstruction(currentPersonality, currentUserName, primeContacts);
          geminiSession = await ai.live.connect({
            model: 'gemini-3.1-flash-live-preview',
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: currentVoice },
                },
              },
              systemInstruction,
              outputAudioTranscription: {},
              inputAudioTranscription: {},
            },
            callbacks: {
              onmessage: (serverMessage: any) => {
                const audio = serverMessage.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                const transcript = serverMessage.serverContent?.outputAudioTranscription?.text;
                const userTranscript = serverMessage.serverContent?.inputAudioTranscription?.text;
                const interrupted = serverMessage.serverContent?.interrupted;

                if (audio) {
                  clientWs.send(JSON.stringify({ type: 'audio', audio }));
                }
                if (transcript) {
                  clientWs.send(JSON.stringify({ type: 'transcript', text: transcript, role: 'model' }));
                }
                if (userTranscript) {
                  clientWs.send(JSON.stringify({ type: 'transcript', text: userTranscript, role: 'user' }));
                }
                if (interrupted) {
                  clientWs.send(JSON.stringify({ type: 'interrupted' }));
                }
              },
              onerror: (err: any) => {
                console.error('Gemini Live session error:', err);
                clientWs.send(JSON.stringify({
                  type: 'error',
                  message: err?.message || 'Live session error',
                }));
              },
              onclose: () => {
                clientWs.send(JSON.stringify({ type: 'status', mode: 'closed', message: 'Live session closed' }));
              }
            }
          });

          clientWs.send(JSON.stringify({
            type: 'status',
            mode: 'live',
            message: `Connected to Gemini Live session with voice ${currentVoice}!`,
          }));
        } catch (liveErr: any) {
          console.error('Error starting live session:', liveErr);
          clientWs.send(JSON.stringify({
            type: 'status',
            mode: 'fallback',
            message: `Gemini Live initialization error (${liveErr.message}). Operating in smart responsive fallback mode.`,
          }));
        }
        return;
      }

      // Audio data from microphone (16kHz PCM Base64)
      if (msg.type === 'audio' && msg.audio) {
        if (geminiSession) {
          geminiSession.sendRealtimeInput({
            audio: {
              data: msg.audio,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        }
        return;
      }

      // Text prompt from user in live session
      if (msg.type === 'text' && msg.text) {
        if (geminiSession) {
          geminiSession.sendRealtimeInput({
            text: msg.text,
          });
        } else {
          // If no live session, run simulated reply
          const sim = generateSimulatedReply(msg.text, currentPersonality, currentUserName);
          clientWs.send(JSON.stringify({
            type: 'transcript',
            text: sim.text,
            role: 'model',
            command: sim.command,
          }));
        }
        return;
      }

    } catch (e: any) {
      console.error('Error handling WebSocket message:', e);
    }
  });

  clientWs.on('close', () => {
    console.log('Client WebSocket disconnected');
    if (geminiSession) {
      try {
        geminiSession.close();
      } catch (err) {
        // ignore
      }
    }
  });
});

// Start Vite middleware or static server
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`MYRA Server running on http://0.0.0.0:${PORT}`);
  });
}

start();
