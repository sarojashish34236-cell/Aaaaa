import { PrimeContact, DeviceState } from '../types';

export interface ParsedCommandResult {
  matched: boolean;
  actionType: 
    | 'open_app'
    | 'close_app'
    | 'call'
    | 'sms'
    | 'whatsapp'
    | 'flashlight'
    | 'wifi'
    | 'bluetooth'
    | 'volume'
    | 'accessibility'
    | 'call_accept'
    | 'call_reject'
    | 'battery_saver'
    | 'battery_level';
  description: string;
  feedbackText: {
    gf: string;
    professional: string;
    assistant: string;
  };
  payload?: any;
}

export function parseVoiceCommand(
  text: string,
  primeContacts: PrimeContact[],
  deviceState: DeviceState
): ParsedCommandResult | null {
  const clean = text.toLowerCase().trim();

  // 1. Incoming Call acceptance / rejection
  if (deviceState.activeCall && deviceState.activeCall.status === 'ringing') {
    if (
      clean.includes('accept') ||
      clean.includes('receive') ||
      clean.includes('pick') ||
      clean.includes('utha') ||
      clean.includes('le lo') ||
      clean.includes('yes') ||
      clean.includes('haan')
    ) {
      return {
        matched: true,
        actionType: 'call_accept',
        description: `Accepted incoming call from ${deviceState.activeCall.name}`,
        feedbackText: {
          gf: `Call connect kar diya jaan, aaram se baat karo!`,
          professional: `Incoming call connected.`,
          assistant: `Call answered and connected.`,
        },
      };
    }

    if (
      clean.includes('reject') ||
      clean.includes('decline') ||
      clean.includes('cut') ||
      clean.includes('kaat') ||
      clean.includes('drop') ||
      clean.includes('no') ||
      clean.includes('nahi')
    ) {
      return {
        matched: true,
        actionType: 'call_reject',
        description: `Rejected incoming call from ${deviceState.activeCall.name}`,
        feedbackText: {
          gf: `Call cut kar diya baba, tension mat lo!`,
          professional: `Call declined and routed to voicemail.`,
          assistant: `Call has been declined.`,
        },
      };
    }
  }

  // 2. Prime Contacts & Calls
  if (clean.includes('call') || clean.includes('phone') || clean.includes('dial')) {
    // Check against prime contacts
    for (const pc of primeContacts) {
      const matchNickname = clean.includes(pc.nickname.toLowerCase());
      const matchRelation = clean.includes(pc.relation.toLowerCase());
      const matchName = clean.includes(pc.name.toLowerCase().split(' ')[0]);

      if (matchNickname || matchRelation || matchName) {
        return {
          matched: true,
          actionType: 'call',
          description: `Calling ${pc.name} (${pc.nickname})`,
          payload: { contact: pc },
          feedbackText: {
            gf: `${pc.name} (${pc.nickname}) ko call laga diya jaan, baat kar lo!`,
            professional: `Initiating call to ${pc.name}.`,
            assistant: `Calling ${pc.name} now.`,
          },
        };
      }
    }

    // Generic contact call
    if (clean.includes('close friend') || clean.includes('friend') || clean.includes('dost') || clean.includes('yaar')) {
      const target = primeContacts.find(c => c.nickname.includes('friend')) || primeContacts[1] || primeContacts[0];
      return {
        matched: true,
        actionType: 'call',
        description: `Calling ${target.name}`,
        payload: { contact: target },
        feedbackText: {
          gf: `Aapke close friend ${target.name} ko call mila diya hai!`,
          professional: `Dialing ${target.name}.`,
          assistant: `Dialing your close friend ${target.name}.`,
        },
      };
    }

    if (clean.includes('jaan') || clean.includes('gf') || clean.includes('girlfriend') || clean.includes('baby')) {
      const target = primeContacts.find(c => c.nickname.includes('jaan')) || primeContacts[0];
      return {
        matched: true,
        actionType: 'call',
        description: `Calling ${target.name}`,
        payload: { contact: target },
        feedbackText: {
          gf: `Aapki jaan ${target.name} ko call laga diya, love you bol dena!`,
          professional: `Connecting to ${target.name}.`,
          assistant: `Calling ${target.name} now.`,
        },
      };
    }
  }

  // 3. WhatsApp Messaging
  if (clean.includes('whatsapp') || clean.includes('message')) {
    let target = primeContacts[0];
    for (const pc of primeContacts) {
      if (clean.includes(pc.nickname.toLowerCase()) || clean.includes(pc.name.toLowerCase().split(' ')[0])) {
        target = pc;
        break;
      }
    }
    return {
      matched: true,
      actionType: 'whatsapp',
      description: `Opening WhatsApp chat with ${target.name}`,
      payload: { contact: target, message: 'Hey!' },
      feedbackText: {
        gf: `WhatsApp open karke ${target.name} ki chat ready kar di baby!`,
        professional: `WhatsApp messaging dispatch prepared for ${target.name}.`,
        assistant: `Opened WhatsApp chat with ${target.name}.`,
      },
    };
  }

  // 4. Flashlight
  if (clean.includes('flashlight') || clean.includes('torch')) {
    const turnOn = !clean.includes('off') && !clean.includes('band') && !clean.includes('close');
    return {
      matched: true,
      actionType: 'flashlight',
      description: `Turned Flashlight ${turnOn ? 'ON' : 'OFF'}`,
      payload: { state: turnOn },
      feedbackText: {
        gf: turnOn ? `Torch on kar di jaan, ab andhera gayab!` : `Flashlight band kar di hai!`,
        professional: `Torch state changed to ${turnOn ? 'ON' : 'OFF'}.`,
        assistant: `Flashlight switched ${turnOn ? 'on' : 'off'}.`,
      },
    };
  }

  // 5. Wi-Fi
  if (clean.includes('wifi') || clean.includes('wi-fi')) {
    const turnOn = !clean.includes('off') && !clean.includes('band');
    return {
      matched: true,
      actionType: 'wifi',
      description: `Switched Wi-Fi ${turnOn ? 'ON' : 'OFF'}`,
      payload: { state: turnOn },
      feedbackText: {
        gf: turnOn ? `Wi-Fi on ho gaya baba, badiya speed aayegi!` : `Wi-Fi off kar diya baby.`,
        professional: `Wi-Fi interface set to ${turnOn ? 'ENABLED' : 'DISABLED'}.`,
        assistant: `Wi-Fi has been turned ${turnOn ? 'on' : 'off'}.`,
      },
    };
  }

  // 6. Bluetooth
  if (clean.includes('bluetooth')) {
    const turnOn = !clean.includes('off') && !clean.includes('band');
    return {
      matched: true,
      actionType: 'bluetooth',
      description: `Switched Bluetooth ${turnOn ? 'ON' : 'OFF'}`,
      payload: { state: turnOn },
      feedbackText: {
        gf: turnOn ? `Bluetooth on kar diya, headphone connect kar lo!` : `Bluetooth band kar diya hai!`,
        professional: `Bluetooth adapter set to ${turnOn ? 'ACTIVE' : 'INACTIVE'}.`,
        assistant: `Bluetooth turned ${turnOn ? 'on' : 'off'}.`,
      },
    };
  }

  // 7. Volume
  if (clean.includes('volume') || clean.includes('sound') || clean.includes('awaz')) {
    if (clean.includes('mute') || clean.includes('shant') || clean.includes('zero')) {
      return {
        matched: true,
        actionType: 'volume',
        description: 'Muted system volume',
        payload: { level: 0 },
        feedbackText: {
          gf: 'Phone bilkul silent kar diya jaan!',
          professional: 'System audio muted.',
          assistant: 'Volume set to mute.',
        },
      };
    }
    const isUp = clean.includes('up') || clean.includes('badha') || clean.includes('increase') || clean.includes('loud');
    return {
      matched: true,
      actionType: 'volume',
      description: `Volume ${isUp ? 'increased' : 'decreased'}`,
      payload: { change: isUp ? 20 : -20 },
      feedbackText: {
        gf: isUp ? 'Volume badha diya, full beat enjoy karo!' : 'Volume thoda kam kar diya baby!',
        professional: `Volume adjusted ${isUp ? '+20%' : '-20%'}.`,
        assistant: `Adjusted volume ${isUp ? 'up' : 'down'}.`,
      },
    };
  }

  // 7.5 Battery Saver & Low Battery Simulation
  if (
    clean.includes('battery saver') ||
    clean.includes('power saving') ||
    clean.includes('low battery') ||
    clean.includes('battery bachao') ||
    clean.includes('saver mode')
  ) {
    if (clean.includes('low battery') || clean.includes('simulate low') || clean.includes('15%') || clean.includes('15 percent')) {
      return {
        matched: true,
        actionType: 'battery_level',
        description: 'Set simulated battery level to 15% (Low Battery)',
        payload: { level: 15 },
        feedbackText: {
          gf: 'Battery 15% kar di hai jaan! Low battery par MyraOrb dim ho jayega aur waveform 15 FPS pe eco mode chalega!',
          professional: 'Simulating low battery level at 15%. Eco power saving triggered.',
          assistant: 'Simulating 15% low battery condition.',
        },
      };
    }

    const turnOn = !clean.includes('off') && !clean.includes('band') && !clean.includes('disable') && !clean.includes('hatao');
    return {
      matched: true,
      actionType: 'battery_saver',
      description: `Turned Battery Saver ${turnOn ? 'ON' : 'OFF'}`,
      payload: { state: turnOn },
      feedbackText: {
        gf: turnOn
          ? 'Battery Saver ON kar diya jaan! Low battery (≤20%) par MyraOrb brightness dim hogi aur waveform 15 FPS pe power save karega!'
          : 'Battery Saver OFF kar diya! Full brightness aur 60 FPS restore ho gaya!',
        professional: `Battery Saver mode ${turnOn ? 'enabled' : 'disabled'}. Orb brightness dimming and 15 FPS waveform throttling configured.`,
        assistant: `Battery Saver turned ${turnOn ? 'on' : 'off'}.`,
      },
    };
  }

  // 7.8 Google Maps navigation & place search commands
  const navMatch =
    clean.match(/(?:navigate to|directions to|route to|way to)\s+(.+)/i) ||
    clean.match(/(.+?)\s+ka rasta(?:\s+dikhao|\s+batao)?/i);
  if (navMatch && navMatch[1]?.trim()) {
    const destination = navMatch[1].trim();
    return {
      matched: true,
      actionType: 'open_app',
      description: `Google Maps Directions: ${destination}`,
      payload: { appName: 'Google Maps', mapsMode: 'directions', mapsQuery: destination },
      feedbackText: {
        gf: `Google Maps open karke ${destination} ka route set kar diya jaan!`,
        professional: `Opening Google Maps directions to ${destination}.`,
        assistant: `Opened Google Maps directions to ${destination}.`,
      },
    };
  }

  const mapSearchMatch =
    clean.match(/(?:find|search)\s+(.+?)\s+on\s+(?:google\s+)?maps?/i) ||
    clean.match(/(?:show)\s+(.+?)\s+on\s+(?:google\s+)?maps?/i);
  if (mapSearchMatch && mapSearchMatch[1]?.trim()) {
    const query = mapSearchMatch[1].trim();
    return {
      matched: true,
      actionType: 'open_app',
      description: `Google Maps Search: ${query}`,
      payload: { appName: 'Google Maps', mapsMode: 'search', mapsQuery: query },
      feedbackText: {
        gf: `Google Maps par "${query}" search kar rahi hu baby!`,
        professional: `Searching Google Maps for ${query}.`,
        assistant: `Searching Google Maps for ${query}.`,
      },
    };
  }

  // 8. Open/Close Apps & Settings
  if (
    clean.includes('mobile setting') ||
    clean.includes('device setting') ||
    clean.includes('phone setting') ||
    clean.includes('settings') ||
    clean.includes('setting') ||
    clean.includes('open') ||
    clean.includes('launch') ||
    clean.includes('kholo') ||
    clean.includes('chalao')
  ) {
    if (
      clean.includes('setting') ||
      clean.includes('settings') ||
      clean.includes('mobile setting device') ||
      clean.includes('device settings')
    ) {
      return {
        matched: true,
        actionType: 'open_app',
        description: 'Opened Mobile Settings Device',
        payload: { appName: 'Settings' },
        feedbackText: {
          gf: 'Mobile device settings open kar di hai jaan! Wi-Fi, Bluetooth, sound, torch aur MYRA controls yahin hain.',
          professional: 'Accessing Android system and mobile device settings.',
          assistant: 'Opened mobile device settings.',
        },
      };
    }

    if (clean.includes('google map') || clean.includes('maps') || clean.includes('map')) {
      return {
        matched: true,
        actionType: 'open_app',
        description: 'Opened Google Maps',
        payload: { appName: 'Google Maps', mapsMode: 'search' },
        feedbackText: {
          gf: 'Google Maps open kar diya jaan! Kahan jaana hai batao, rasta dikha deti hu!',
          professional: 'Launching Google Maps.',
          assistant: 'Opened Google Maps.',
        },
      };
    }

    const apps = ['whatsapp', 'youtube', 'camera', 'instagram', 'spotify', 'phone', 'messages', 'gallery'];
    for (const app of apps) {
      if (clean.includes(app)) {
        const formatted = app.charAt(0).toUpperCase() + app.slice(1);
        return {
          matched: true,
          actionType: 'open_app',
          description: `Opened ${formatted}`,
          payload: { appName: formatted },
          feedbackText: {
            gf: `${formatted} open kar diya aapke liye, enjoy karo!`,
            professional: `Launched application: ${formatted}.`,
            assistant: `Opening ${formatted} for you.`,
          },
        };
      }
    }
  }

  if (clean.includes('close app') || clean.includes('band karo') || clean.includes('home screen') || clean.includes('go home')) {
    return {
      matched: true,
      actionType: 'close_app',
      description: 'Returned to Home Screen',
      feedbackText: {
        gf: 'Home screen par wapas aa gaye baba!',
        professional: 'Application minimized to Home.',
        assistant: 'Returned to Home Screen.',
      },
    };
  }

  // 9. Accessibility actions
  if (clean.includes('scroll down') || clean.includes('niche scroll')) {
    return {
      matched: true,
      actionType: 'accessibility',
      description: 'Accessibility Service: Scrolled Down',
      payload: { action: 'scroll_down' },
      feedbackText: {
        gf: 'Niche scroll kar diya jaan!',
        professional: 'Accessibility: Scrolled viewport forward.',
        assistant: 'Scrolled down via Accessibility service.',
      },
    };
  }
  if (clean.includes('scroll up') || clean.includes('upar scroll')) {
    return {
      matched: true,
      actionType: 'accessibility',
      description: 'Accessibility Service: Scrolled Up',
      payload: { action: 'scroll_up' },
      feedbackText: {
        gf: 'Upar scroll kar diya!',
        professional: 'Accessibility: Scrolled viewport backward.',
        assistant: 'Scrolled up via Accessibility service.',
      },
    };
  }
  if (clean.includes('go back') || clean.includes('back karo') || clean.includes('piche jao')) {
    return {
      matched: true,
      actionType: 'accessibility',
      description: 'Accessibility Service: Pressed Back Button',
      payload: { action: 'go_back' },
      feedbackText: {
        gf: 'Back button press kar diya!',
        professional: 'Accessibility: Global back action executed.',
        assistant: 'Navigated back.',
      },
    };
  }

  return null;
}
