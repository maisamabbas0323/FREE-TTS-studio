/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Eye, EyeOff, ShieldAlert, RefreshCw, Trash2, HelpCircle, Volume2, PenTool, CheckCircle2 } from 'lucide-react';
import { ApiConfig } from '../types';
import { useToast } from '../components/ui/Toast';
import { OpenRouterTTSService } from '../services/openrouter/openrouterTTS';
import { OpenRouterTextService } from '../services/openrouter/textGeneration';

interface ApiConfigurationProps {
  apiConfig: ApiConfig;
  setApiConfig: (config: ApiConfig | ((val: ApiConfig) => ApiConfig)) => void;
}

export const ApiConfiguration: React.FC<ApiConfigurationProps> = ({ apiConfig, setApiConfig }) => {
  const { showToast } = useToast();

  // Voice Synthesis State (Card 1)
  const [audioKeyInput, setAudioKeyInput] = useState(apiConfig.apiKey || '');
  const [audioModelInput, setAudioModelInput] = useState(apiConfig.selectedModelId || 'hexgrad/kokoro-82m');
  const [showAudioKey, setShowAudioKey] = useState(false);
  const [isTestingAudio, setIsTestingAudio] = useState(false);

  // Script Writer State (Card 2)
  const [textKeyInput, setTextKeyInput] = useState(apiConfig.textApiKey || '');
  const [textModelInput, setTextModelInput] = useState(apiConfig.textModelId || 'google/gemini-2.5-flash:free');
  const [showTextKey, setShowTextKey] = useState(false);
  const [isTestingText, setIsTestingText] = useState(false);

  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);

  // Save Card 1 (Voice Synthesis)
  const handleSaveAudio = () => {
    const key = audioKeyInput.trim();
    const model = audioModelInput.trim();

    if (!key) {
      showToast('warning', 'API key required', 'Please enter your API Key for Voice Synthesis.');
      return;
    }

    setApiConfig((prev) => ({
      ...prev,
      apiKey: key,
      selectedModelId: model || 'hexgrad/kokoro-82m',
      connectionState: 'checking',
    }));

    showToast('success', 'Voice settings saved', 'Voice Synthesis API key and model saved.');
    testAudioKey(key);
  };

  // Save Card 2 (Script Writing)
  const handleSaveText = () => {
    const key = textKeyInput.trim();
    const model = textModelInput.trim();

    if (!key) {
      showToast('warning', 'API key required', 'Please enter your API Key for Script Writing.');
      return;
    }

    setApiConfig((prev) => ({
      ...prev,
      textApiKey: key,
      textModelId: model || 'google/gemini-2.5-flash:free',
      textConnectionState: 'checking',
    }));

    showToast('success', 'Script settings saved', 'Script Writing API key and model saved.');
    testTextKey(key, model);
  };

  const handleEraseAll = () => {
    setApiConfig({
      apiKey: '',
      selectedModelId: 'hexgrad/kokoro-82m',
      connectionState: 'not_configured',
      textApiKey: '',
      textModelId: 'google/gemini-2.5-flash:free',
      textConnectionState: 'not_configured',
      useSameKeyForText: false,
    });
    setAudioKeyInput('');
    setTextKeyInput('');
    setShowRemoveConfirm(false);
    showToast('info', 'Credentials cleared', 'All API keys have been removed.');
  };

  const testAudioKey = async (keyToTest: string) => {
    if (!keyToTest) return;
    setIsTestingAudio(true);
    setApiConfig((prev) => ({ ...prev, connectionState: 'checking' }));

    try {
      const isValid = await OpenRouterTTSService.testConnection(keyToTest);
      if (isValid) {
        setApiConfig((prev) => ({ ...prev, connectionState: 'connected' }));
        showToast('success', 'Voice API validated', 'Connected successfully to OpenRouter voice endpoints.');
      } else {
        setApiConfig((prev) => ({ ...prev, connectionState: 'invalid_key' }));
        showToast('error', 'Voice API failed', 'Invalid API key or model configuration.');
      }
    } catch (error: any) {
      setApiConfig((prev) => ({ ...prev, connectionState: 'network_error' }));
      showToast('error', 'Network error', error.message || 'Could not reach voice API server.');
    } finally {
      setIsTestingAudio(false);
    }
  };

  const testTextKey = async (keyToTest: string, modelToTest: string) => {
    if (!keyToTest) return;
    setIsTestingText(true);
    setApiConfig((prev) => ({ ...prev, textConnectionState: 'checking' }));

    try {
      const isValid = await OpenRouterTextService.testTextConnection(keyToTest, modelToTest);
      if (isValid) {
        setApiConfig((prev) => ({ ...prev, textConnectionState: 'connected' }));
        showToast('success', 'Script API validated', 'Connected successfully to script model.');
      } else {
        setApiConfig((prev) => ({ ...prev, textConnectionState: 'invalid_key' }));
        showToast('error', 'Script API failed', 'Invalid API key or model identifier.');
      }
    } catch {
      setApiConfig((prev) => ({ ...prev, textConnectionState: 'network_error' }));
      showToast('error', 'Network error', 'Could not reach script API server.');
    } finally {
      setIsTestingText(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto px-4 md:px-6 py-6 md:py-8 pb-24 md:pb-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            API Settings
          </h1>
          <p className="text-white/40 text-xs md:text-sm mt-1">
            Configure independent API keys and model names for Voice Synthesis and Script Writing.
          </p>
        </div>

        {(apiConfig.apiKey || apiConfig.textApiKey) && (
          <button
            type="button"
            onClick={() => setShowRemoveConfirm(true)}
            className="px-3.5 py-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Saved Keys
          </button>
        )}
      </div>

      {/* Two Independent Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* CARD 1: Voice Synthesis API */}
        <div className="surface rounded-3xl p-6 md:p-8 flex flex-col gap-6 border border-white/10 shadow-2xl relative">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                <Volume2 className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">Voice Synthesis</h3>
                <p className="text-[11px] text-white/40 mt-0.5">Text-to-Speech audio engine settings</p>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
              <span
                className={`w-2 h-2 rounded-full ${
                  apiConfig.connectionState === 'connected'
                    ? 'bg-emerald-400 animate-pulse'
                    : apiConfig.connectionState === 'checking'
                    ? 'bg-indigo-400 animate-ping'
                    : 'bg-white/20'
                }`}
              />
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                {apiConfig.connectionState === 'connected' && 'Connected'}
                {apiConfig.connectionState === 'checking' && 'Testing...'}
                {apiConfig.connectionState === 'not_configured' && 'Not Configured'}
                {apiConfig.connectionState === 'invalid_key' && 'Invalid Key'}
                {apiConfig.connectionState === 'network_error' && 'Network Error'}
              </span>
            </div>
          </div>

          {/* Voice API Key Field */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-white/50 uppercase tracking-widest">
              Voice API Key
            </label>
            <div className="relative">
              <input
                type={showAudioKey ? 'text' : 'password'}
                value={audioKeyInput}
                onChange={(e) => setAudioKeyInput(e.target.value)}
                placeholder="sk-or-v1-..."
                className="w-full pl-4 pr-12 py-3 bg-[#1A1A1A] border border-white/10 text-white placeholder:text-white/20 rounded-xl text-xs focus:border-white/20 focus:outline-none font-mono"
              />
              <button
                type="button"
                onClick={() => setShowAudioKey(!showAudioKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/40 hover:text-white transition-colors"
              >
                {showAudioKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Voice Model Name Field */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-white/50 uppercase tracking-widest">
              Voice Model Identifier
            </label>
            <input
              type="text"
              value={audioModelInput}
              onChange={(e) => setAudioModelInput(e.target.value)}
              placeholder="e.g. deepgram/flux-tts:free"
              className="w-full px-4 py-3 bg-[#1A1A1A] border border-white/10 text-white placeholder:text-white/20 rounded-xl text-xs font-semibold focus:border-white/20 focus:outline-none font-mono"
            />
          </div>

          {/* Voice Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-2">
            <button
              type="button"
              onClick={() => testAudioKey(audioKeyInput)}
              disabled={isTestingAudio || !audioKeyInput.trim()}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/80 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 transition-all cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isTestingAudio ? 'animate-spin' : ''}`} />
              Test Voice Key
            </button>
            <button
              type="button"
              onClick={handleSaveAudio}
              className="btn-primary px-5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              Save Voice Settings
            </button>
          </div>
        </div>

        {/* CARD 2: Script Writing API */}
        <div className="surface rounded-3xl p-6 md:p-8 flex flex-col gap-6 border border-white/10 shadow-2xl relative">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl">
                <PenTool className="h-5 w-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">Script Writer</h3>
                <p className="text-[11px] text-white/40 mt-0.5">Text generation model settings</p>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
              <span
                className={`w-2 h-2 rounded-full ${
                  apiConfig.textConnectionState === 'connected'
                    ? 'bg-emerald-400 animate-pulse'
                    : apiConfig.textConnectionState === 'checking'
                    ? 'bg-indigo-400 animate-ping'
                    : 'bg-white/20'
                }`}
              />
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                {apiConfig.textConnectionState === 'connected' && 'Connected'}
                {apiConfig.textConnectionState === 'checking' && 'Testing...'}
                {(!apiConfig.textConnectionState || apiConfig.textConnectionState === 'not_configured') && 'Not Configured'}
                {apiConfig.textConnectionState === 'invalid_key' && 'Invalid Key'}
                {apiConfig.textConnectionState === 'network_error' && 'Network Error'}
              </span>
            </div>
          </div>

          {/* Script API Key Field */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-white/50 uppercase tracking-widest">
              Script API Key
            </label>
            <div className="relative">
              <input
                type={showTextKey ? 'text' : 'password'}
                value={textKeyInput}
                onChange={(e) => setTextKeyInput(e.target.value)}
                placeholder="sk-or-v1-..."
                className="w-full pl-4 pr-12 py-3 bg-[#1A1A1A] border border-white/10 text-white placeholder:text-white/20 rounded-xl text-xs focus:border-white/20 focus:outline-none font-mono"
              />
              <button
                type="button"
                onClick={() => setShowTextKey(!showTextKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/40 hover:text-white transition-colors"
              >
                {showTextKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Script Model Name Field */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-white/50 uppercase tracking-widest">
              Script Model Identifier
            </label>
            <input
              type="text"
              value={textModelInput}
              onChange={(e) => setTextModelInput(e.target.value)}
              placeholder="e.g. google/gemma-2-9b-it:free"
              className="w-full px-4 py-3 bg-[#1A1A1A] border border-white/10 text-white placeholder:text-white/20 rounded-xl text-xs font-semibold focus:border-white/20 focus:outline-none font-mono"
            />
          </div>

          {/* Script Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-2">
            <button
              type="button"
              onClick={() => testTextKey(textKeyInput, textModelInput)}
              disabled={isTestingText || !textKeyInput.trim()}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/80 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 transition-all cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isTestingText ? 'animate-spin' : ''}`} />
              Test Script Key
            </button>
            <button
              type="button"
              onClick={handleSaveText}
              className="btn-primary px-5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              Save Script Settings
            </button>
          </div>
        </div>
      </div>

      {/* Info Notice */}
      <div className="bg-white/[0.01] border border-white/5 rounded-3xl p-6 flex gap-3.5 items-start">
        <ShieldAlert className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <div className="flex-grow min-w-0">
          <h4 className="text-xs font-bold text-white/80 tracking-wide">Client Storage Security</h4>
          <p className="text-[11px] text-white/40 mt-1.5 leading-relaxed">
            API keys and custom model names are stored strictly in your local browser's <span className="font-mono text-white/60">localStorage</span>. Requests are executed directly from your browser sandbox without intermediate backend proxy servers.
          </p>
        </div>
      </div>

      {/* Remove Confirmation Modal */}
      {showRemoveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass rounded-3xl max-w-md w-full p-8 border border-white/10 shadow-2xl">
            <h3 className="text-base font-bold text-white uppercase tracking-wider">Erase Saved Credentials?</h3>
            <p className="text-xs text-white/40 mt-2 leading-relaxed">
              Are you sure you want to remove your saved API keys? This will clear local browser credentials for voice synthesis and automatic script writing.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setShowRemoveConfirm(false)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white/70 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleEraseAll}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white rounded-xl transition-colors cursor-pointer"
              >
                Erase Credentials
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
