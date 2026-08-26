/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Volume2, HelpCircle, Cpu, MessageSquareDot, ChevronDown, Check, X, BookOpen, Compass, Clapperboard, Mic, Newspaper, Book, GraduationCap, Wind, MessageSquare, Award, Briefcase, Sparkles, Theater, Eye, Flame, Ghost, Wand2, Smile, Heart, Hourglass, Trophy, Megaphone, Tv, UserCircle2, Zap } from 'lucide-react';
import { ModelCapability, Adjustment, NarratorMode } from '../../types';
import { AVAILABLE_MODELS } from '../../services/openrouter/capabilities';
import { NARRATOR_MODES, NarratorMode as NarratorModeData } from '../../data/narratorModes';

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  BookOpen, Compass, Clapperboard, Mic, Newspaper, Book, GraduationCap, Wind,
  MessageSquare, Award, Briefcase, Sparkles, Theater, Eye, Flame, Ghost,
  Wand2, Smile, Heart, Hourglass, Trophy, Megaphone, Tv, UserCircle2, Zap
};

function getIconComponent(iconName: string): React.ComponentType<any> {
  return ICON_MAP[iconName] || HelpCircle;
}

interface ConfigPanelProps {
  selectedModel: ModelCapability;
  setSelectedModel: (model: ModelCapability) => void;
  voice: string;
  setVoice: (voice: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  narratorMode: NarratorMode;
  setNarratorMode: (mode: NarratorMode) => void;
  format: string;
  setFormat: (format: string) => void;
  sampleRate: string;
  setSampleRate: (rate: string) => void;
  speed: number;
  setSpeed: (speed: number) => void;
  instructions: string;
  setInstructions: (inst: string) => void;
  adjustments: Adjustment[];
  setAdjustments: (adjustments: Adjustment[] | ((prev: Adjustment[]) => Adjustment[])) => void;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({
  selectedModel,
  setSelectedModel,
  voice,
  setVoice,
  language,
  setLanguage,
  narratorMode,
  setNarratorMode,
  format,
  setFormat,
  sampleRate,
  setSampleRate,
  speed,
  setSpeed,
  instructions,
  setInstructions,
  adjustments,
  setAdjustments
}) => {
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [isVoiceDropdownOpen, setIsVoiceDropdownOpen] = useState(false);
  const [isModeDropdownOpen, setIsModeDropdownOpen] = useState(false);
  const [isFormatDropdownOpen, setIsFormatDropdownOpen] = useState(false);
  const [isSampleRateDropdownOpen, setIsSampleRateDropdownOpen] = useState(false);
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);

  const modelDropdownRef = useRef<HTMLDivElement>(null);
  const voiceDropdownRef = useRef<HTMLDivElement>(null);
  const modeDropdownRef = useRef<HTMLDivElement>(null);
  const formatDropdownRef = useRef<HTMLDivElement>(null);
  const sampleRateDropdownRef = useRef<HTMLDivElement>(null);
  const languageDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsModelDropdownOpen(false);
        setIsVoiceDropdownOpen(false);
        setIsModeDropdownOpen(false);
        setIsFormatDropdownOpen(false);
        setIsSampleRateDropdownOpen(false);
        setIsLanguageDropdownOpen(false);
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(event.target as Node)) {
        setIsModelDropdownOpen(false);
      }
      if (voiceDropdownRef.current && !voiceDropdownRef.current.contains(event.target as Node)) {
        setIsVoiceDropdownOpen(false);
      }
      if (modeDropdownRef.current && !modeDropdownRef.current.contains(event.target as Node)) {
        setIsModeDropdownOpen(false);
      }
      if (formatDropdownRef.current && !formatDropdownRef.current.contains(event.target as Node)) {
        setIsFormatDropdownOpen(false);
      }
      if (sampleRateDropdownRef.current && !sampleRateDropdownRef.current.contains(event.target as Node)) {
        setIsSampleRateDropdownOpen(false);
      }
      if (languageDropdownRef.current && !languageDropdownRef.current.contains(event.target as Node)) {
        setIsLanguageDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const currentVoiceObj = useMemo(() => {
    return selectedModel.voices.find((v) => v.id === voice) || selectedModel.voices[0] || { id: '', name: 'Default' };
  }, [selectedModel.voices, voice]);

  const currentModeObj = useMemo(() => {
    return NARRATOR_MODES.find((m) => m.id === narratorMode) || NARRATOR_MODES[0];
  }, [narratorMode]);

  const handleModelSelect = (targetModel: ModelCapability) => {
    setSelectedModel(targetModel);
    setIsModelDropdownOpen(false);
    if (targetModel.voices.length > 0) {
      setVoice(targetModel.voices[0].id);
    }
    if (targetModel.languages.length > 0) {
      setLanguage(targetModel.languages[0].id);
    }
    if (targetModel.formats.length > 0) {
      setFormat(targetModel.formats[0]);
    }
    if (targetModel.sampleRates.length > 0) {
      setSampleRate(targetModel.sampleRates[0]);
    }
  };

  const handleModeSelect = (mode: NarratorModeData) => {
    setNarratorMode(mode.id as NarratorMode);
    setIsModeDropdownOpen(false);

    if (mode.defaultSpeed !== undefined && selectedModel.supportsSpeed) {
      setSpeed(mode.defaultSpeed);
    }
  };

  const IconComponent = getIconComponent(currentModeObj.iconName);

  return (
    <div className="surface rounded-3xl p-6 flex flex-col justify-between gap-5 w-full h-full overflow-y-auto scrollbar-hide">
      {/* Model Selection */}
      <div className="flex flex-col gap-2">
        <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-1">
          Synthesis Engine
        </label>
        <div className="relative" ref={modelDropdownRef}>
          <button
            onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
            type="button"
            aria-expanded={isModelDropdownOpen}
            aria-haspopup="listbox"
            className="w-full flex items-center justify-between bg-[#1A1A1A] border border-white/10 hover:border-white/20 active:bg-[#151515] rounded-2xl p-3 text-left transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-xl flex items-center justify-center font-bold text-xs uppercase shrink-0 bg-gradient-to-tr from-indigo-500/20 to-cyan-500/20 text-indigo-300 border border-indigo-500/15">
                <Cpu className="h-4 w-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-white truncate">
                  {selectedModel.name}
                </span>
                <span className="text-[10px] text-white/40 truncate">
                  {selectedModel.provider} Engine · {selectedModel.formats.join(', ').toUpperCase()}
                </span>
              </div>
            </div>
            <ChevronDown className={`h-4 w-4 text-white/40 transition-transform duration-300 shrink-0 ${isModelDropdownOpen ? 'rotate-180 text-white/70' : ''}`} />
          </button>

          {isModelDropdownOpen && (
            <div className="absolute left-0 right-0 mt-1.5 z-30 bg-[#161616] border border-white/10 rounded-2xl shadow-2xl p-2 flex flex-col gap-1 max-h-[280px] overflow-y-auto scrollbar-hide">
              {AVAILABLE_MODELS.map((model) => {
                const isSelected = selectedModel.id === model.id;
                return (
                  <button
                    key={model.id}
                    onClick={() => handleModelSelect(model)}
                    type="button"
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white/5 text-white'
                        : 'hover:bg-white/5 text-white/70 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-7 w-7 rounded-lg flex items-center justify-center font-bold text-[11px] uppercase shrink-0 bg-white/5 text-white/70">
                        <Cpu className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11px] font-medium truncate">{model.name}</span>
                        <span className="text-[10px] text-white/30 truncate leading-tight mt-0.5">
                          {model.provider} · Formats: {model.formats.join(', ').toUpperCase()}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="h-4.5 w-4.5 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                        <Check className="h-2.5 w-2.5 text-emerald-400" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Narrator Mode Selection */}
      <div className="flex flex-col gap-2">
        <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-1">
          Narrator Mode
        </label>
        <div className="relative" ref={modeDropdownRef}>
          <button
            onClick={() => setIsModeDropdownOpen(!isModeDropdownOpen)}
            type="button"
            aria-expanded={isModeDropdownOpen}
            aria-haspopup="listbox"
            className="w-full flex items-center justify-between bg-[#1A1A1A] border border-white/10 hover:border-white/20 active:bg-[#151515] rounded-2xl p-3 text-left transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-xl flex items-center justify-center font-bold text-xs uppercase shrink-0 bg-gradient-to-tr from-amber-500/20 to-rose-500/20 text-amber-300 border border-amber-500/15">
                <IconComponent className="h-4.5 w-4.5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-white truncate animate-fade-in">
                  {currentModeObj.name}
                </span>
                <span className="text-[10px] text-white/40 truncate">
                  {currentModeObj.description}
                </span>
              </div>
            </div>
            <ChevronDown className={`h-4 w-4 text-white/40 transition-transform duration-300 shrink-0 ${isModeDropdownOpen ? 'rotate-180 text-white/70' : ''}`} />
          </button>

          {isModeDropdownOpen && (
            <div className="absolute left-0 right-0 mt-1.5 z-30 bg-[#161616] border border-white/10 rounded-2xl shadow-2xl p-2 flex flex-col gap-1.5 max-h-[250px] overflow-hidden">
              <div className="overflow-y-auto flex-1 scrollbar-hide flex flex-col gap-1">
                {NARRATOR_MODES.map((mode) => {
                  const isSelected = narratorMode === mode.id;
                  const ModeIcon = getIconComponent(mode.iconName);
                  return (
                    <button
                      key={mode.id}
                      onClick={() => handleModeSelect(mode)}
                      type="button"
                      className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-white/5 text-white'
                          : 'hover:bg-white/5 text-white/70 hover:text-white'
                      }`}
                    >
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold shrink-0 ${
                        isSelected
                          ? 'bg-gradient-to-tr from-amber-500/20 to-rose-500/20 text-amber-300 border border-amber-500/15'
                          : 'bg-white/5 text-white/40 border border-white/5'
                      }`}>
                        <ModeIcon className="h-4 w-4" />
                      </div>
                      <div className="flex-grow min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-medium truncate">{mode.name}</span>
                          {isSelected && (
                            <div className="h-4.5 w-4.5 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0 ml-1">
                              <Check className="h-2 w-2 text-emerald-400" />
                            </div>
                          )}
                        </div>
                        <span className="text-[10px] text-white/30 block mt-0.5 leading-snug">
                          {mode.description}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Speaker Profiles Custom Dropdown */}
      <div className="flex flex-col">
        <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
          Speaker Profile
        </label>
        <div className="relative" ref={voiceDropdownRef}>
          <button
            onClick={() => setIsVoiceDropdownOpen(!isVoiceDropdownOpen)}
            type="button"
            aria-expanded={isVoiceDropdownOpen}
            aria-haspopup="listbox"
            className="w-full flex items-center justify-between bg-[#1A1A1A] border border-white/10 hover:border-white/20 active:bg-[#151515] rounded-2xl p-3 text-left transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-xs uppercase shrink-0 ${
                currentVoiceObj.id.includes('f_') || currentVoiceObj.name.toLowerCase().includes('female')
                  ? 'bg-gradient-to-tr from-rose-500/20 to-purple-500/20 text-rose-300 border border-rose-500/15'
                  : 'bg-gradient-to-tr from-blue-500/20 to-teal-500/20 text-blue-300 border border-blue-500/15'
              }`}>
                {currentVoiceObj.name.charAt(0)}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-white truncate">
                  {currentVoiceObj.name}
                </span>
                <span className="text-[10px] text-white/40 truncate">
                  {currentVoiceObj.id.includes('b') ? 'British Accent' : 'American Accent'} · {currentVoiceObj.id.includes('f_') || currentVoiceObj.name.toLowerCase().includes('female') ? 'Female Vocal' : 'Male Vocal'}
                </span>
              </div>
            </div>
            <ChevronDown className={`h-4 w-4 text-white/40 transition-transform duration-300 shrink-0 ${isVoiceDropdownOpen ? 'rotate-180 text-white/70' : ''}`} />
          </button>
          
          {isVoiceDropdownOpen && (
            <div className="absolute left-0 right-0 mt-1.5 z-30 bg-[#161616] border border-white/10 rounded-2xl shadow-2xl p-2 flex flex-col gap-1.5 max-h-[250px] overflow-hidden">
              <div className="overflow-y-auto flex-1 max-h-[230px] scrollbar-hide flex flex-col gap-1">
                {selectedModel.voices.map((v) => {
                  const isSelected = voice === v.id;
                  const isFemale = v.id.includes('f_') || v.name.toLowerCase().includes('female');
                  const isBritish = v.id.includes('b_') || v.id.startsWith('b') || v.name.toLowerCase().includes('british');
                  return (
                    <button
                      key={v.id}
                      onClick={() => {
                        setVoice(v.id);
                        setIsVoiceDropdownOpen(false);
                      }}
                      type="button"
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-white/5 text-white'
                          : 'hover:bg-white/5 text-white/70 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-[11px] uppercase shrink-0 ${
                          isFemale
                            ? 'bg-gradient-to-tr from-rose-500/10 to-purple-500/10 text-rose-300'
                            : 'bg-gradient-to-tr from-blue-500/10 to-teal-500/10 text-blue-300'
                        }`}>
                          {v.name.charAt(0)}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[11px] font-medium truncate">{v.name}</span>
                          <span className="text-[10px] text-white/30 truncate">
                            {isBritish ? 'UK' : 'US'} · {isFemale ? 'Female' : 'Male'}
                          </span>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="h-4.5 w-4.5 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                          <Check className="h-2.5 w-2.5 text-emerald-400" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Primary Configuration Grid */}
      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5">
        {/* Output Format */}
        <div className="flex flex-col relative" ref={formatDropdownRef}>
          <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-1.5">
            Format
          </label>
          <button
            onClick={() => setIsFormatDropdownOpen(!isFormatDropdownOpen)}
            type="button"
            aria-expanded={isFormatDropdownOpen}
            aria-haspopup="listbox"
            className="w-full flex items-center justify-between bg-[#1A1A1A] border border-white/10 hover:border-white/20 rounded-xl px-3 py-2 text-xs text-white/80 transition-all cursor-pointer text-left"
          >
            <span className="truncate">{format}</span>
            <ChevronDown className={`h-3 w-3 text-white/40 transition-transform ${isFormatDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {isFormatDropdownOpen && (
            <div className="absolute left-0 right-0 bottom-full mb-1.5 z-30 bg-[#161616] border border-white/10 rounded-xl shadow-2xl p-1 flex flex-col gap-0.5 max-h-[150px] overflow-y-auto scrollbar-hide">
              {selectedModel.formats.map((f) => {
                const isSelected = format === f;
                return (
                  <button
                    key={f}
                    onClick={() => {
                      setFormat(f);
                      setIsFormatDropdownOpen(false);
                    }}
                    type="button"
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[11px] transition-all cursor-pointer ${
                      isSelected ? 'bg-white/5 text-white' : 'hover:bg-white/5 text-white/60 hover:text-white'
                    }`}
                  >
                    <span>{f}</span>
                    {isSelected && <Check className="h-3 w-3 text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sample Rate */}
        <div className="flex flex-col relative" ref={sampleRateDropdownRef}>
          <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-1.5">
            Sample Rate
          </label>
          <button
            onClick={() => setIsSampleRateDropdownOpen(!isSampleRateDropdownOpen)}
            type="button"
            disabled={selectedModel.sampleRates.length === 0}
            aria-expanded={isSampleRateDropdownOpen}
            aria-haspopup="listbox"
            className="w-full flex items-center justify-between bg-[#1A1A1A] border border-white/10 hover:border-white/20 rounded-xl px-3 py-2 text-xs text-white/80 disabled:opacity-40 transition-all cursor-pointer text-left"
          >
            <span className="truncate">{sampleRate || 'Not Supported'}</span>
            <ChevronDown className={`h-3 w-3 text-white/40 transition-transform ${isSampleRateDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isSampleRateDropdownOpen && selectedModel.sampleRates.length > 0 && (
            <div className="absolute left-0 right-0 bottom-full mb-1.5 z-30 bg-[#161616] border border-white/10 rounded-xl shadow-2xl p-1 flex flex-col gap-0.5 max-h-[150px] overflow-y-auto scrollbar-hide">
              {selectedModel.sampleRates.map((r) => {
                const isSelected = sampleRate === r;
                return (
                  <button
                    key={r}
                    onClick={() => {
                      setSampleRate(r);
                      setIsSampleRateDropdownOpen(false);
                    }}
                    type="button"
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[11px] transition-all cursor-pointer ${
                      isSelected ? 'bg-white/5 text-white' : 'hover:bg-white/5 text-white/60 hover:text-white'
                    }`}
                  >
                    <span>{r}</span>
                    {isSelected && <Check className="h-3 w-3 text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Speed Slider */}
      <div className="pt-3 border-t border-white/5">
        <label className="flex justify-between items-center text-[10px] uppercase tracking-widest text-white/40 mb-3">
          <span className="flex items-center gap-1.5">
            Tempo Scale
            {!selectedModel.supportsSpeed && (
              <span className="text-[10px] font-mono text-amber-400/80 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                Instruction Mode
              </span>
            )}
          </span>
          <span className="text-white/70 font-mono">{speed.toFixed(2)}x</span>
        </label>
        <div className="relative flex items-center">
          <input
            type="range"
            min="0.25"
            max="2.00"
            step="0.05"
            value={Math.min(speed, 2.0)}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
          />
        </div>
      </div>

      {/* Custom/Optional Instructions */}
      <div className="flex flex-col pt-3.5 border-t border-white/5">
        <label className="flex justify-between items-center text-[10px] uppercase tracking-widest text-white/40 mb-2">
          <span className="flex items-center gap-1.5 font-bold">
            <MessageSquareDot className="h-3.5 w-3.5 text-white/50" />
            Vocal Customization
            {!selectedModel.supportsInstructions && (
              <span className="text-[10px] font-mono text-white/30 bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                Model Unsupported
              </span>
            )}
          </span>
          <span className="font-mono text-[10px] text-white/30">{instructions.length}/200</span>
        </label>
        <textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value.slice(0, 200))}
          disabled={!selectedModel.supportsInstructions}
          placeholder={
            selectedModel.supportsInstructions
              ? "Inject delivery instructions: e.g. whisper-like, corporate energetic, rhythmic pause after commas..."
              : "This model does not accept natural language delivery instructions."
          }
          className="w-full h-15 px-4 py-2.5 bg-[#1A1A1A] border border-white/10 text-white/80 text-xs rounded-xl focus:outline-none focus:border-white/20 resize-none leading-relaxed placeholder:text-white/20 disabled:opacity-40 disabled:cursor-not-allowed scrollbar-hide"
        />
        <div className="text-[10px] text-white/25 mt-1.5 leading-tight">
          {selectedModel.supportsInstructions
            ? "Configure emotional color, pacing overlays, or custom pronunciation context to guide vocal generation."
            : "Instructions parameter is omitted for models that only support pure text input."}
        </div>
      </div>

      {/* Delivery Tuning Configuration */}
      <div className="pt-3.5 border-t border-white/5 flex flex-col gap-2 shrink-0">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-white/40 font-bold">
          <span>Delivery Tuning</span>
          <span className="font-mono text-[10px] text-white/30">{adjustments.length} Active</span>
        </div>
        
        {adjustments.length > 0 ? (
          <div className="flex flex-col gap-1.5 p-3 bg-[#1A1A1A] border border-white/10 rounded-2xl max-h-[120px] overflow-y-auto scrollbar-hide">
            <div className="flex flex-wrap gap-1.5">
              {adjustments.map((adj) => (
                <div
                  key={adj.id}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] text-white/80"
                >
                  <span className="truncate max-w-[100px] font-medium">"{adj.selectedText}"</span>
                  <button
                    type="button"
                    onClick={() => setAdjustments(prev => prev.filter(a => a.id !== adj.id))}
                    className="text-white/30 hover:text-rose-400 transition-colors cursor-pointer"
                    title="Remove segment tuning"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setAdjustments([])}
              className="mt-1.5 text-left text-[10px] uppercase tracking-widest font-bold text-white/40 hover:text-rose-400 transition-colors cursor-pointer"
            >
              Clear All Tunings
            </button>
          </div>
        ) : (
          <div className="text-[10px] text-white/30 leading-normal bg-[#1A1A1A]/30 border border-dashed border-white/5 rounded-2xl p-4 text-center">
            No active segment adjustments. Highlight text segments inside the editor to customize pronunciation, pace, or focus styles.
          </div>
        )}
      </div>
    </div>
  );
};
