import React, { useState } from 'react';
import { 
  X, 
  Code2, 
  Copy, 
  Check, 
  FileCode, 
  FileText, 
  Download, 
  ShieldCheck, 
  Layers, 
  Cpu, 
  Terminal,
  ExternalLink
} from 'lucide-react';
import { ANDROID_BLUEPRINTS } from '../data/androidBlueprints';
import { AndroidBlueprintFile } from '../types';

interface AndroidBlueprintModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AndroidBlueprintModal: React.FC<AndroidBlueprintModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [selectedFile, setSelectedFile] = useState<AndroidBlueprintFile>(ANDROID_BLUEPRINTS[0]);
  const [copied, setCopied] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  if (!isOpen) return null;

  const handleCopyCurrent = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyAll = () => {
    const fullBlueprint = ANDROID_BLUEPRINTS.map(
      file => `// ==========================================================================\n// FILE: ${file.path}\n// DESC: ${file.description}\n// ==========================================================================\n\n${file.content}`
    ).join('\n\n\n');

    navigator.clipboard.writeText(fullBlueprint);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-5xl h-[88vh] bg-[#0E0F1B] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 to-purple-600 flex items-center justify-center shadow-md">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  MYRA Android Architecture Blueprint
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  Target SDK 34 • Kotlin
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Production-grade Android architecture: GeminiLiveClient, AudioEngine, Services, & Manifest
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-all active:scale-95"
            >
              {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAll ? 'All Files Copied!' : 'Copy Entire Blueprint'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Blueprint Specifications Quick Specs Bar */}
        <div className="px-6 py-2 bg-slate-950/80 border-b border-slate-800/80 flex flex-wrap items-center justify-between text-xs text-slate-400 font-mono gap-2">
          <div className="flex items-center gap-4">
            <span>minSdk: <strong className="text-white">26 (Android 8.0)</strong></span>
            <span>targetSdk: <strong className="text-white">34 (Android 14)</strong></span>
            <span>Audio: <strong className="text-rose-400">16kHz In / 24kHz Out</strong></span>
            <span>Duplex: <strong className="text-purple-400">OkHttp WebSocket</strong></span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <span>Kotlin 1.9</span>
            <span>•</span>
            <span>Java 17</span>
            <span>•</span>
            <span>Jetpack Compose</span>
          </div>
        </div>

        {/* Content Area: File Explorer + Code Editor */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* File Explorer Sidebar */}
          <div className="w-64 border-r border-slate-800/80 bg-slate-950/50 flex flex-col overflow-y-auto custom-scrollbar p-3 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 px-2 py-1">
              Specification Files
            </span>
            {ANDROID_BLUEPRINTS.map((file) => {
              const isSelected = file.name === selectedFile.name;
              return (
                <button
                  key={file.name}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-all ${
                    isSelected
                      ? 'bg-rose-950/30 text-rose-300 font-semibold border border-rose-500/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <FileCode className={`w-4 h-4 shrink-0 ${isSelected ? 'text-rose-400' : 'text-slate-500'}`} />
                  <div className="truncate">
                    <div className="truncate">{file.name}</div>
                    <div className="text-[9px] text-slate-500 font-mono">{file.category}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Code Viewer Panel */}
          <div className="flex-1 flex flex-col bg-[#080912] overflow-hidden">
            {/* File Path & Description Bar */}
            <div className="px-5 py-2.5 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-300 font-medium">
                  {selectedFile.path}
                </span>
              </div>

              <button
                onClick={handleCopyCurrent}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all active:scale-95"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy File'}</span>
              </button>
            </div>

            {/* Description note */}
            <div className="px-5 py-1.5 bg-slate-950/40 border-b border-slate-900 text-[11px] text-slate-400">
              {selectedFile.description}
            </div>

            {/* Code Body */}
            <div className="flex-1 overflow-auto p-4 custom-scrollbar font-mono text-xs text-slate-200 leading-relaxed bg-[#06070E]">
              <pre className="whitespace-pre">
                {selectedFile.content}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800/80 bg-slate-900/40 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Ready for copy & paste into Android Studio Flamingo / Hedgehog / Iguana / Koala</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
          >
            Close Viewer
          </button>
        </div>

      </div>
    </div>
  );
};
