import React, { useState } from 'react';
import { 
  X, 
  User, 
  Key, 
  Volume2, 
  Sparkles, 
  Users, 
  Check, 
  Plus, 
  Trash2, 
  HelpCircle,
  Accessibility,
  Cpu,
  ShieldCheck,
  Play
} from 'lucide-react';
import { VoiceId, PersonalityId, PrimeContact } from '../types';
import { VOICES } from '../data/voices';
import { PERSONALITIES } from '../data/personalities';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveApiKey: (key: string) => void;
  userName: string;
  onSaveUserName: (name: string) => void;
  currentVoice: VoiceId;
  onSelectVoice: (voice: VoiceId) => void;
  currentPersonality: PersonalityId;
  onSelectPersonality: (p: PersonalityId) => void;
  primeContacts: PrimeContact[];
  onUpdatePrimeContacts: (contacts: PrimeContact[]) => void;
  isAccessibilityEnabled: boolean;
  onToggleAccessibility: () => void;
  onPlayVoiceSample: (sampleText: string, voice: VoiceId) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  apiKey,
  onSaveApiKey,
  userName,
  onSaveUserName,
  currentVoice,
  onSelectVoice,
  currentPersonality,
  onSelectPersonality,
  primeContacts,
  onUpdatePrimeContacts,
  isAccessibilityEnabled,
  onToggleAccessibility,
  onPlayVoiceSample,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'voices' | 'contacts' | 'system'>('general');
  const [localApiKey, setLocalApiKey] = useState(apiKey);
  const [localUserName, setLocalUserName] = useState(userName);

  // New Prime Contact Form State
  const [newNickname, setNewNickname] = useState('');
  const [newRelation, setNewRelation] = useState('');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [isAddingContact, setIsAddingContact] = useState(false);

  if (!isOpen) return null;

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNickname.trim() || !newName.trim() || !newPhone.trim()) return;

    const colors = [
      'from-pink-500 to-rose-600',
      'from-purple-500 to-indigo-600',
      'from-blue-500 to-cyan-600',
      'from-emerald-500 to-teal-600',
      'from-amber-500 to-orange-600',
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const created: PrimeContact = {
      id: `pc-${Date.now()}`,
      nickname: newNickname.trim().toLowerCase(),
      relation: newRelation.trim() || 'Contact',
      name: newName.trim(),
      phone: newPhone.trim(),
      avatarColor: randomColor,
    };

    onUpdatePrimeContacts([...primeContacts, created]);
    setNewNickname('');
    setNewRelation('');
    setNewName('');
    setNewPhone('');
    setIsAddingContact(false);
  };

  const handleDeleteContact = (id: string) => {
    onUpdatePrimeContacts(primeContacts.filter(c => c.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#0F101D] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#FF0055] to-purple-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">MYRA Settings & Intelligence</h2>
              <p className="text-xs text-slate-400">Configure Live API, Personalities, Voices & Device Automation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-800/80 bg-slate-950/40 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('general')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'general'
                ? 'border-[#FF0055] text-rose-400 bg-slate-900/80'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Personality & Profile
          </button>
          <button
            onClick={() => setActiveTab('voices')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'voices'
                ? 'border-[#FF0055] text-rose-400 bg-slate-900/80'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            AI Voices (8 Models)
          </button>
          <button
            onClick={() => setActiveTab('contacts')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'contacts'
                ? 'border-[#FF0055] text-rose-400 bg-slate-900/80'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            ⭐ Prime Contacts ({primeContacts.length})
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'system'
                ? 'border-[#FF0055] text-rose-400 bg-slate-900/80'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            System & Accessibility
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar text-slate-200 text-sm">
          
          {/* TAB: GENERAL & PERSONALITY */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              {/* User Name */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  User Name
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={localUserName}
                      onChange={(e) => setLocalUserName(e.target.value)}
                      placeholder="Enter your name..."
                      className="w-full bg-slate-900/80 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500/60"
                    />
                  </div>
                  <button
                    onClick={() => onSaveUserName(localUserName)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-all"
                  >
                    Update
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  MYRA uses this name in natural conversations and greetings.
                </p>
              </div>

              {/* Personality Modes */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5">
                  Select Personality
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PERSONALITIES.map((p) => {
                    const isSelected = p.id === currentPersonality;
                    return (
                      <div
                        key={p.id}
                        onClick={() => onSelectPersonality(p.id)}
                        className={`cursor-pointer rounded-2xl p-4 border transition-all duration-200 flex flex-col justify-between ${
                          isSelected
                            ? 'bg-rose-950/30 border-[#FF0055] ring-1 ring-[#FF0055]/50 shadow-lg shadow-rose-950/40'
                            : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-bold text-sm text-white">{p.label}</span>
                            {isSelected && <Check className="w-4 h-4 text-rose-400" />}
                          </div>
                          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/20">
                            {p.badge}
                          </span>
                          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                            {p.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPlayVoiceSample(p.greetingSample, currentVoice);
                          }}
                          className="mt-3 flex items-center gap-1.5 text-[11px] text-rose-400 hover:text-rose-300 font-medium"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Listen Greeting
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB: 8 SELECTABLE AI VOICES */}
          {activeTab === 'voices' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">Select Gemini Live AI Voice</h3>
                  <p className="text-xs text-slate-400">Aoede is the default high-expression female voice.</p>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-purple-950/60 text-purple-300 border border-purple-800/60">
                  Active: {currentVoice}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {VOICES.map((v) => {
                  const isSelected = v.id === currentVoice;
                  return (
                    <div
                      key={v.id}
                      onClick={() => onSelectVoice(v.id)}
                      className={`cursor-pointer rounded-2xl p-3.5 border transition-all duration-200 flex items-center justify-between ${
                        isSelected
                          ? 'bg-purple-950/40 border-purple-500 ring-1 ring-purple-500/50 shadow-md shadow-purple-950/50'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
                      }`}
                    >
                      <div className="flex-1 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-white">{v.name}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                            {v.gender}
                          </span>
                          {v.isDefault && (
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                              DEFAULT
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{v.style}</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPlayVoiceSample(`Hi, I am MYRA speaking with the ${v.name} voice.`, v.id);
                          }}
                          title="Preview voice"
                          className="p-2 rounded-xl bg-slate-800 hover:bg-purple-900/50 text-slate-300 hover:text-purple-300 transition-colors"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        {isSelected && <Check className="w-5 h-5 text-purple-400" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: PRIME CONTACTS */}
          {activeTab === 'contacts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white">⭐ Prime Contacts</h3>
                  <p className="text-xs text-slate-400">
                    Voice triggers like "meri jaan ko call karo" or "close friend ko message bhejo" resolve to these contacts.
                  </p>
                </div>
                <button
                  onClick={() => setIsAddingContact(!isAddingContact)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md active:scale-95 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Prime Contact</span>
                </button>
              </div>

              {/* Add New Prime Contact Form */}
              {isAddingContact && (
                <form onSubmit={handleAddContact} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 animate-in fade-in duration-200">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 font-mono">
                    New Prime Contact Mapping
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Voice Nickname Trigger</label>
                      <input
                        type="text"
                        placeholder="e.g. meri jaan, close friend, bhai"
                        value={newNickname}
                        onChange={(e) => setNewNickname(e.target.value)}
                        required
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Relation / Label</label>
                      <input
                        type="text"
                        placeholder="e.g. Girlfriend, Best Friend"
                        value={newRelation}
                        onChange={(e) => setNewRelation(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Full Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Priya Sharma"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        required
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        required
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingContact(false)}
                      className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                    >
                      Save Contact
                    </button>
                  </div>
                </form>
              )}

              {/* Contacts List */}
              <div className="space-y-2">
                {primeContacts.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-tr ${c.avatarColor} flex items-center justify-center font-bold text-white text-sm shadow-md`}>
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-white">{c.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/20 font-semibold">
                            "{c.nickname}"
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                          <span>{c.relation}</span>
                          <span>•</span>
                          <span className="font-mono">{c.phone}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteContact(c.id)}
                      title="Remove prime contact"
                      className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-slate-800 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: SYSTEM & ACCESSIBILITY */}
          {activeTab === 'system' && (
            <div className="space-y-6">
              {/* Accessibility Service */}
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Accessibility className="w-5 h-5 text-purple-400" />
                    <h4 className="font-semibold text-sm text-white">Accessibility Automation Service</h4>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      isAccessibilityEnabled ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {isAccessibilityEnabled ? 'ENABLED' : 'DISABLED'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Enables MYRA to perform simulated Android Accessibility actions across apps:
                    clicking UI elements, typing search queries, scrolling views, and triggering global back button.
                  </p>
                </div>

                <button
                  onClick={onToggleAccessibility}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all active:scale-95 ${
                    isAccessibilityEnabled
                      ? 'bg-purple-600 hover:bg-purple-500 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  {isAccessibilityEnabled ? 'Turn Off' : 'Enable Service'}
                </button>
              </div>

              {/* Gemini Model & Backend Key */}
              <div className="space-y-3">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                  Gemini Live Model Specification
                </label>
                <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-xs text-white">gemini-3.1-flash-live-preview</div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Low latency bidirectional PCM audio streaming (16 kHz in / 24 kHz out).
                    </p>
                  </div>
                  <Cpu className="w-5 h-5 text-rose-400" />
                </div>
              </div>

              {/* Optional Custom API Key */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Gemini API Key (Optional Override)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    value={localApiKey}
                    onChange={(e) => setLocalApiKey(e.target.value)}
                    placeholder="Enter custom Gemini API key (or uses platform default)..."
                    className="flex-1 bg-slate-900/80 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
                  />
                  <button
                    onClick={() => onSaveApiKey(localApiKey)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  If left empty, MYRA uses the automatically injected server key or simulated responsive engine.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800/80 bg-slate-900/40 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#FF0055] to-purple-600 hover:opacity-90 text-white text-xs font-semibold shadow-md active:scale-95 transition-all"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
