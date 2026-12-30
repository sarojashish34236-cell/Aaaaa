export type VoiceId = 
  | 'Aoede'
  | 'Kore'
  | 'Leda'
  | 'Puck'
  | 'Charon'
  | 'Fenrir'
  | 'Orpheus'
  | 'Zephyr';

export interface VoiceOption {
  id: VoiceId;
  name: string;
  gender: 'Female' | 'Male' | 'Neutral';
  style: string;
  isDefault?: boolean;
}

export type PersonalityId = 'gf' | 'professional' | 'assistant';

export interface PersonalityOption {
  id: PersonalityId;
  label: string;
  badge: string;
  description: string;
  greetingSample: string;
  color: string;
}

export interface PrimeContact {
  id: string;
  nickname: string; // e.g. "meri jaan", "close friend"
  relation: string; // e.g. "Girlfriend", "Best Friend"
  name: string;
  phone: string;
  avatarColor: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: string;
  commandAction?: {
    type: string;
    description: string;
  };
}

export interface DeviceState {
  flashlight: boolean;
  wifi: boolean;
  bluetooth: boolean;
  volume: number;
  battery: number;
  batterySaver: boolean;
  forceBatterySaver?: boolean;
  openApp: string | null;
  activeCall: {
    name: string;
    phone: string;
    type: 'incoming' | 'outgoing';
    status: 'ringing' | 'connected' | 'rejected' | 'ended';
  } | null;
  recentAccessibilityAction: {
    action: string;
    details: string;
    timestamp: string;
  } | null;
}

export interface AndroidBlueprintFile {
  name: string;
  path: string;
  category: 'Core' | 'Audio' | 'Service' | 'UI' | 'Manifest';
  description: string;
  content: string;
}
