/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, RefreshCw, Volume2, Check, Zap, Star, Sparkles } from 'lucide-react';
import { ApiConfig } from '../types';
import { useToast } from '../components/ui/Toast';
import { OpenRouterTTSService } from '../services/openrouter/openrouterTTS';
import { AVAILABLE_MODELS } from '../services/openrouter/capabilities';
import { ProviderIcon } from '../components/ui/ProviderIcon';

interface ApiConfigurationProps {
  apiConfig: ApiConfig;
  setApiConfig: (config: ApiConfig | ((val: ApiConfig) => ApiConfig)) => void;
}

export const ApiConfiguration: React.FC<ApiConfigurationProps> = ({ apiConfig, setApiConfig }) => {
  const { showToast } = useToast();

  const [isTestingAudio, setIsTestingAudio] = useState(false);

  const selectedAudioModel = apiConfig.selectedModelId || 'hexgrad/kokoro-82m';

  const handleSelectAudioModel = (modelId: string) => {
    setApiConfig((prev) => ({
      ...prev,
      selectedModelId: modelId,
      apiKey: 'proxy',
      connectionState: 'not_configured',
    }));
    showToast('info', 'Voice model updated', `Selected ${modelId}. Click "Test Connection" to verify.`);
  };

  const testAudioConnection = async () => {
    setIsTestingAudio(true);
    setApiConfig((prev) => ({ ...prev, connectionState: 'checking' }));
    try {
      await OpenRouterTTSService.testConnection('');
      setApiConfig((prev) => ({ ...prev, connectionState: 'connected' }));
      showToast('success', 'Voice proxy connected', 'Supabase Edge Function proxy is reachable and working.');
    } catch (error: any) {
      setApiConfig((prev) => ({ ...prev, connectionState: 'network_error' }));
      showToast('error', 'Proxy connection failed', error.message || 'Could not reach the proxy server.');
    } finally {
      setIsTestingAudio(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-8 pb-24 md:pb-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Model Selection
          </h1>
          <p className="text-white/40 text-xs md:text-sm mt-1">
            Choose your voice synthesis model. API keys are secured server-side via Supabase.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Secured via Supabase</span>
        </div>
      </div>

      {/* VOICE MODELS SECTION */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <Volume2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-white tracking-wide">Voice Synthesis Models</h2>
              <p className="text-[10px] text-white/30 mt-0.5">Text-to-Speech audio engine</p>
            </div>
          </div>
          <button
            type="button"
            onClick={testAudioConnection}
            disabled={isTestingAudio}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/80 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 transition-all cursor-pointer border border-white/5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isTestingAudio ? 'animate-spin' : ''}`} />
            Test Connection
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AVAILABLE_MODELS.map((model) => {
            const isSelected = selectedAudioModel === model.id;
            return (
              <button
                key={model.id}
                type="button"
                onClick={() => handleSelectAudioModel(model.id)}
                className={`relative text-left rounded-2xl p-5 border transition-all cursor-pointer group ${
                  isSelected
                    ? 'bg-emerald-500/10 border-emerald-500/30 shadow-lg shadow-emerald-500/5'
                    : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04] hover:border-white/10'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3 p-1 bg-emerald-500 rounded-full">
                    <Check className="h-3 w-3 text-white" />
                  </div>
                )}

                <div className="flex items-start gap-3.5">
                  <div className={`p-2.5 rounded-xl border ${
                    isSelected
                      ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                      : 'bg-white/5 border-white/10 text-white/40 group-hover:text-white/60'
                  }`}>
                    <ProviderIcon provider={model.provider} className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white truncate">{model.name}</h3>
                    </div>
                    <p className="text-xs text-white/30 mt-1 line-clamp-2 leading-relaxed">{model.description}</p>

                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/5 rounded-md text-[10px] font-semibold text-white/50">
                        <Volume2 className="h-2.5 w-2.5" />
                        {model.voices.length} voices
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/5 rounded-md text-[10px] font-semibold text-white/50">
                        <Sparkles className="h-2.5 w-2.5" />
                        {model.languages.length} languages
                      </span>
                      {model.supportsSpeed && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 rounded-md text-[10px] font-semibold text-emerald-400/80">
                          <Zap className="h-2.5 w-2.5" />
                          Speed
                        </span>
                      )}
                      {model.supportsInstructions && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-cyan-500/10 rounded-md text-[10px] font-semibold text-cyan-400/80">
                          <Star className="h-2.5 w-2.5" />
                          Instructions
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Security Notice */}
      <div className="bg-white/[0.01] border border-white/5 rounded-3xl p-6 flex gap-3.5 items-start">
        <ShieldCheck className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
        <div className="flex-grow min-w-0">
          <h4 className="text-xs font-bold text-white/80 tracking-wide">Server-Side Security</h4>
          <p className="text-xs text-white/40 mt-1.5 leading-relaxed">
            Your OpenRouter API key is stored securely as a secret in your Supabase Edge Function.
            All requests are proxied through Supabase — your key never reaches the browser.
          </p>
        </div>
      </div>
    </div>
  );
};
