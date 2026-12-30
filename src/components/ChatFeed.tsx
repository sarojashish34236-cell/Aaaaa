import React, { useRef, useEffect, useState } from 'react';
import { 
  Send, 
  Sparkles, 
  User, 
  Trash2, 
  Volume2, 
  CheckCircle2, 
  ArrowRightCircle,
  CornerDownLeft
} from 'lucide-react';
import { ChatMessage, PersonalityId } from '../types';
import { PERSONALITIES } from '../data/personalities';

interface ChatFeedProps {
  messages: ChatMessage[];
  currentPersonality: PersonalityId;
  isSpeaking: boolean;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  onQuickCommand: (command: string) => void;
}

const QUICK_SUGGESTIONS = [
  'Mobile setting device',
  'Battery saver on',
  'Low battery 15%',
  'Meri jaan ko call karo',
  'Close friend ko call karo',
  'WhatsApp kholo',
  'Torch on karo',
  'Volume badhao',
  'Wi-Fi off karo',
];

export const ChatFeed: React.FC<ChatFeedProps> = ({
  messages,
  currentPersonality,
  isSpeaking,
  onSendMessage,
  onClearChat,
  onQuickCommand,
}) => {
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const personality = PERSONALITIES.find(p => p.id === currentPersonality) || PERSONALITIES[0];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  return (
    <div className="flex flex-col h-full bg-[#0B0C15]/90 border border-slate-800/90 rounded-2xl overflow-hidden backdrop-blur-xl shadow-2xl">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 bg-slate-900/50">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#FF0055] animate-ping" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
            Live Stream Feed
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-300 border border-rose-500/20 font-medium">
            {personality.label}
          </span>
        </div>

        {messages.length > 0 && (
          <button
            onClick={onClearChat}
            title="Clear Chat Logs"
            className="text-slate-500 hover:text-rose-400 p-1 rounded-md transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Messages list */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar min-h-[220px] max-h-[360px] lg:max-h-[460px]"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8 text-slate-500">
            <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center mb-2 border border-slate-800">
              <Sparkles className="w-5 h-5 text-rose-400/60" />
            </div>
            <p className="text-sm font-medium text-slate-400">MYRA Conversation Log</p>
            <p className="text-xs text-slate-600 max-w-xs mt-1">
              Start speaking or tap a quick prompt below to begin interactive voice session.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isSystem = msg.role === 'system';

            if (isSystem) {
              return (
                <div key={msg.id} className="flex justify-center my-1">
                  <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-slate-400">
                    {msg.text}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} transition-all`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] text-slate-500 font-mono">
                  {isUser ? (
                    <>
                      <span>You</span>
                      <User className="w-3 h-3 text-slate-400" />
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 text-rose-400" />
                      <span className="text-rose-400 font-medium">MYRA</span>
                      {isSpeaking && (
                        <Volume2 className="w-3 h-3 text-purple-400 animate-pulse ml-1" />
                      )}
                    </>
                  )}
                  <span className="text-[10px] text-slate-600 ml-1">{msg.timestamp}</span>
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-md leading-relaxed ${
                    isUser
                      ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-tr-none'
                      : 'bg-slate-900/90 border border-slate-800 text-slate-200 rounded-tl-none ring-1 ring-white/5'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* Triggered Action Pill */}
                  {msg.commandAction && (
                    <div className="mt-2 pt-2 border-t border-white/10 flex items-center gap-1.5 text-xs text-rose-300 font-mono">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{msg.commandAction.description}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Quick Prompts Carousel */}
      <div className="px-3 py-2 border-t border-slate-800/80 bg-slate-950/40 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mr-1 shrink-0">
            Quick Prompts:
          </span>
          {QUICK_SUGGESTIONS.map((cmd, idx) => (
            <button
              key={idx}
              onClick={() => onQuickCommand(cmd)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-rose-300 border border-slate-800/90 transition-all shrink-0 active:scale-95"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      {/* Manual Message Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-800/80 bg-slate-900/60 flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Type a command or chat with MYRA (${personality.label})...`}
          className="flex-1 bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-rose-500/60 transition-colors"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="p-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-purple-600 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-95 transition-all shadow-md shadow-rose-950/40"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
