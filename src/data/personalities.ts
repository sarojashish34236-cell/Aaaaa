import { PersonalityOption } from '../types';

export const PERSONALITIES: PersonalityOption[] = [
  {
    id: 'gf',
    label: 'GF (Girlfriend)',
    badge: 'Hinglish • Caring & Sweet',
    description: 'Speaks in natural conversational Hinglish. Flirty, affectionate, short casual replies, caring daily check-ins.',
    greetingSample: 'Arey jaan! Kaisi chal rahi hai life? Kuch help chahiye ya bas meri yaad aa gayi?',
    color: '#FF0055',
  },
  {
    id: 'professional',
    label: 'Professional',
    badge: 'Executive • Sharp & Concise',
    description: 'Corporate chief of staff. Crisp, articulate, strictly 1-2 sentence replies, absolute operational efficiency.',
    greetingSample: 'Good day. All systems operational. State your directive and I will execute immediately.',
    color: '#8B5CF6',
  },
  {
    id: 'assistant',
    label: 'Assistant',
    badge: 'Friendly • Adaptive & Helpful',
    description: 'Warm, intuitive personal companion. Proactively manages calendar, device actions, and everyday queries.',
    greetingSample: 'Hey there! How can I assist you today? We can manage your calls, apps, or anything you need.',
    color: '#06B6D4',
  },
];
