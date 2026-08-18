/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TextEditor } from '../components/editor/TextEditor';
import { ConfigPanel } from '../components/configuration/ConfigPanel';
import { AudioPlayer } from '../components/audio/AudioPlayer';
import { RequestInspector } from '../components/inspector/RequestInspector';
import { ModelCapability, ApiConfig, AppSettings, NarratorMode } from '../types';
import { Sparkles, Radio, Terminal } from 'lucide-react';
import { buildTTSRequest } from '../services/openrouter/requestBuilder';

interface StudioProps {
  text: string;
  setText: (text: string) => void;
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
  isGenerating: boolean;
  onGenerate: () => void;
  activeAudioUrl: string | null;
  activeAudioMetadata: string;
  isStale?: boolean;
  onClearActiveAudio?: () => void;
  apiConfig: ApiConfig;
  setActiveTab: (tab: string) => void;
  settings: AppSettings;
  adjustments: import('../types').Adjustment[];
  setAdjustments: (adjustments: import('../types').Adjustment[] | ((prev: import('../types').Adjustment[]) => import('../types').Adjustment[])) => void;
}

export const Studio: React.FC<StudioProps> = ({
  text,
  setText,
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
  isGenerating,
  onGenerate,
  activeAudioUrl,
  activeAudioMetadata,
  isStale = false,
  onClearActiveAudio,
  apiConfig,
  setActiveTab,
  settings,
  adjustments,
  setAdjustments
}) => {
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const isConnected = apiConfig.connectionState === 'connected';
  const isConfiguring = apiConfig.connectionState === 'checking';

  const builtRequest = buildTTSRequest({
    text,
    adjustments,
    selectedModel,
    voice,
    language,
    narratorMode,
    speed,
    instructions,
    format,
    sampleRate
  });

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-8 pb-24 md:pb-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-baseline gap-2">
            <span className="text-white font-extrabold tracking-tight">
              FREE-TTS
            </span>
            <span className="text-sm md:text-base font-light text-white/50 lowercase tracking-widest italic">
              studio
            </span>
          </h1>
          <p className="text-white/40 text-xs md:text-sm mt-1">
            Create natural, high-fidelity speech from your text scripts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Request Inspector Button */}
          <button
            onClick={() => setIsInspectorOpen(true)}
            type="button"
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-bold bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
            title="Inspect Clean API Request Payload"
          >
            <Terminal className="h-3.5 w-3.5 text-white/60" />
            <span>Inspect Request</span>
          </button>

          {/* Connection status badge */}
          <button
            onClick={() => setActiveTab('api')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-bold border transition-all ${
              isConnected
                ? 'bg-emerald-500/5 border-emerald-500/15 text-emerald-400 hover:bg-emerald-500/10'
                : apiConfig.connectionState === 'not_configured'
                ? 'bg-amber-500/5 border-amber-500/15 text-amber-400 hover:bg-amber-500/10'
                : 'bg-rose-500/5 border-rose-500/15 text-rose-400 hover:bg-rose-500/10'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isConnected
                  ? 'bg-emerald-400 animate-pulse'
                  : isConfiguring
                  ? 'bg-indigo-400 animate-ping'
                  : apiConfig.connectionState === 'not_configured'
                  ? 'bg-amber-400'
                  : 'bg-rose-500'
              }`}
            />
            <span>
              {isConnected
                ? 'API Connected'
                : isConfiguring
                ? 'Verifying...'
                : apiConfig.connectionState === 'not_configured'
                ? 'Configure API Key'
                : 'Connection Error'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editor (7cols on large) */}
        <div className="lg:col-span-7 w-full">
          <TextEditor
            text={text}
            setText={setText}
            onGenerate={onGenerate}
            isGenerating={isGenerating}
            maxChars={50000}
            adjustments={adjustments}
            setAdjustments={setAdjustments}
            apiConfig={apiConfig}
            setActiveTab={setActiveTab}
          />
        </div>

        {/* Control Config Panel (5cols on large) */}
        <div className="lg:col-span-5 w-full flex flex-col gap-4 h-[520px]">
          <div className="flex-grow overflow-hidden h-[444px]">
            <ConfigPanel
              selectedModel={selectedModel}
              setSelectedModel={setSelectedModel}
              voice={voice}
              setVoice={setVoice}
              language={language}
              setLanguage={setLanguage}
              narratorMode={narratorMode}
              setNarratorMode={setNarratorMode}
              format={format}
              setFormat={setFormat}
              sampleRate={sampleRate}
              setSampleRate={setSampleRate}
              speed={speed}
              setSpeed={setSpeed}
              instructions={instructions}
              setInstructions={setInstructions}
              adjustments={adjustments}
              setAdjustments={setAdjustments}
            />
          </div>

          <button
            onClick={onGenerate}
            disabled={isGenerating || !text.trim()}
            type="button"
            className="btn-primary w-full py-3.5 rounded-2xl flex items-center justify-center gap-3 shadow-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Sparkles className={`h-4.5 w-4.5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span className="uppercase tracking-[0.15em] text-xs font-bold">
              {isGenerating ? 'Synthesizing...' : 'Generate Speech'}
            </span>
          </button>
        </div>
      </div>

      {/* Generated Audio Player */}
      <div className="w-full mt-2">
        {activeAudioUrl ? (
          <AudioPlayer
            audioUrl={activeAudioUrl}
            title={text ? (text.length > 50 ? `${text.substring(0, 50)}...` : text) : 'Generated Audio'}
            metadata={activeAudioMetadata}
            isStale={isStale}
            autoPlay={settings.autoPlayGenerated}
            defaultSpeed={settings.defaultPlaybackSpeed}
            onDelete={onClearActiveAudio}
            onRegenerate={onGenerate}
          />
        ) : (
          <div className="flex flex-col items-center justify-center p-8 glass border-dashed border-white/10 rounded-3xl text-center">
            <Radio className="h-8 w-8 text-white/20 animate-pulse mb-3" />
            <h3 className="text-xs font-semibold text-white/50 uppercase tracking-widest">Speech Studio Idle</h3>
            <p className="text-xs text-white/30 mt-1.5 max-w-md">
              {isConnected
                ? "Enter your script above and click 'Generate Speech' to synthesize organic voice-overs."
                : "Setup your OpenRouter API Key under the API tab to activate natural speech synthesis."}
            </p>
          </div>
        )}
      </div>

      {/* Request Inspector Modal */}
      <RequestInspector
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        cleanText={builtRequest.cleanText}
        selectedModel={selectedModel}
        voice={voice}
        format={format}
        sampleRate={sampleRate}
        speed={speed}
        instructions={builtRequest.body.instructions || ''}
        adjustments={adjustments}
        appliedDirectives={builtRequest.appliedDirectives}
        apiKeyProvided={!!apiConfig.apiKey}
      />
    </div>
  );
};
