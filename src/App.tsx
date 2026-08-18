/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useTransition } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Navbar } from './components/layout/Navbar';
import { Studio } from './pages/Studio';
import { History } from './pages/History';
import { GeneratedAudio } from './pages/GeneratedAudio';
import { ApiConfiguration } from './pages/ApiConfiguration';
import { Settings } from './pages/Settings';
import { ToastProvider, useToast } from './components/ui/Toast';
import { AVAILABLE_MODELS, getModelCapability } from './services/openrouter/capabilities';
import { OpenRouterTTSService } from './services/openrouter/openrouterTTS';
import { buildTTSRequest } from './services/openrouter/requestBuilder';
import { ApiConfig, AppSettings, HistoryItem, ModelCapability, Adjustment, NarratorMode, TTSStudioConfig } from './types';

function AppContent() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<string>('studio');
  const [isPending, startTransition] = useTransition();

  // 1. Storage & Preferences
  const [settings, setSettings] = useLocalStorage<AppSettings>('tts_settings', {
    theme: 'dark',
    defaultPlaybackSpeed: 1.0,
    autoPlayGenerated: true,
    rememberLastConfig: true,
    reduceMotion: false,
    compactDensity: false,
  });

  const [apiConfig, setApiConfig] = useLocalStorage<ApiConfig>('tts_api_config', {
    apiKey: '',
    selectedModelId: 'hexgrad/kokoro-82m',
    connectionState: 'not_configured',
    textApiKey: '',
    textModelId: 'google/gemini-2.5-flash:free',
    textConnectionState: 'not_configured',
    useSameKeyForText: true,
  });

  const [history, setHistory] = useLocalStorage<HistoryItem[]>('tts_history', []);
  const [draft, setDraft] = useLocalStorage<string>('tts_draft', '');
  const [adjustments, setAdjustments] = useLocalStorage<Adjustment[]>('tts_adjustments', []);

  // 2. Transient Session-Level States
  const [sessionAudioCache, setSessionAudioCache] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Studio Controller parameters
  const [text, setText] = useState<string>(draft);
  const [selectedModel, setSelectedModel] = useState<ModelCapability>(
    getModelCapability(apiConfig.selectedModelId)
  );
  const [voice, setVoice] = useState<string>('af_heart');
  const [language, setLanguage] = useState<string>('en-US');
  const [narratorMode, setNarratorMode] = useState<NarratorMode>('storytelling');
  const [format, setFormat] = useState<string>('MP3');
  const [sampleRate, setSampleRate] = useState<string>('24000 Hz');
  const [speed, setSpeed] = useState<number>(1.0);
  const [instructions, setInstructions] = useState<string>('');

  // Player & Stale state tracking
  const [activeAudioUrl, setActiveAudioUrl] = useState<string | null>(null);
  const [activeAudioMetadata, setActiveAudioMetadata] = useState<string>('');
  const [lastGeneratedConfig, setLastGeneratedConfig] = useState<TTSStudioConfig | null>(null);

  // Auto-save draft text changes
  useEffect(() => {
    setDraft(text);
  }, [text, setDraft]);

  // Clean adjustments if text is completely cleared
  useEffect(() => {
    if (!text) {
      setAdjustments([]);
    }
  }, [text, setAdjustments]);

  // Apply theme classes
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (settings.theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(settings.theme);
    }
  }, [settings.theme]);

  // Remember last config on mount
  useEffect(() => {
    if (settings.rememberLastConfig && history.length > 0) {
      const last = history[0];
      const model = AVAILABLE_MODELS.find((m) => m.id === last.modelId);
      if (model) {
        setSelectedModel(model);
        setVoice(last.voice);
        setLanguage(last.language);
        setFormat(last.format);
        setSampleRate(last.sampleRate);
        setSpeed(last.speed);
        if (last.narratorMode) {
          setNarratorMode(last.narratorMode);
        }
        if (last.instructions) {
          setInstructions(last.instructions);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync API config model ID
  useEffect(() => {
    setApiConfig((prev) => ({ ...prev, selectedModelId: selectedModel.id }));
  }, [selectedModel, setApiConfig]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      (Object.values(sessionAudioCache) as string[]).forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, [sessionAudioCache]);

  const currentStudioConfig: TTSStudioConfig = {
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
  };

  const isStale = !!(
    activeAudioUrl &&
    lastGeneratedConfig &&
    JSON.stringify({
      text: currentStudioConfig.text,
      voice: currentStudioConfig.voice,
      language: currentStudioConfig.language,
      narratorMode: currentStudioConfig.narratorMode,
      speed: currentStudioConfig.speed,
      instructions: currentStudioConfig.instructions,
      format: currentStudioConfig.format,
      sampleRate: currentStudioConfig.sampleRate,
      modelId: currentStudioConfig.selectedModel.id,
      adjCount: currentStudioConfig.adjustments.length
    }) !== JSON.stringify({
      text: lastGeneratedConfig.text,
      voice: lastGeneratedConfig.voice,
      language: lastGeneratedConfig.language,
      narratorMode: lastGeneratedConfig.narratorMode,
      speed: lastGeneratedConfig.speed,
      instructions: lastGeneratedConfig.instructions,
      format: lastGeneratedConfig.format,
      sampleRate: lastGeneratedConfig.sampleRate,
      modelId: lastGeneratedConfig.selectedModel.id,
      adjCount: lastGeneratedConfig.adjustments.length
    })
  );

  // 3. Main Speech Synthesis Handler
  const handleGenerate = async () => {
    if (!apiConfig.apiKey) {
      showToast('error', 'API Key Missing', 'Please navigate to API Configuration and enter your OpenRouter Key.');
      setActiveTab('api');
      return;
    }

    if (!text.trim()) {
      showToast('warning', 'Script is empty', 'Please type or paste some text script to synthesize speech.');
      return;
    }

    setIsGenerating(true);
    showToast('info', 'Synthesizing speech', 'Building real TTS request with current parameters. Please wait...');

    try {
      const activeConfig: TTSStudioConfig = {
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
      };

      const builtRequest = buildTTSRequest(activeConfig);

      const result = await OpenRouterTTSService.generateSpeech(
        apiConfig.apiKey,
        builtRequest.body,
        (current, total) => {
          if (total > 1) {
            showToast('info', 'Synthesizing script', `Processing chunk ${current} of ${total}...`);
          }
        }
      );

      const audioUrl = URL.createObjectURL(result.blob);

      const newItem: HistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        text,
        modelId: selectedModel.id,
        modelName: selectedModel.name,
        voice,
        language,
        format,
        sampleRate,
        speed,
        narratorMode,
        instructions: instructions.trim() ? instructions : undefined,
        timestamp: Date.now(),
        fileSize: result.size,
        adjustments,
        metadataSummary: builtRequest.metadataSummary
      };

      setHistory((prev) => [newItem, ...prev]);

      setSessionAudioCache((prev) => ({ ...prev, [newItem.id]: audioUrl }));

      setActiveAudioUrl(audioUrl);
      setActiveAudioMetadata(builtRequest.metadataSummary);
      setLastGeneratedConfig(activeConfig);

      if (apiConfig.connectionState !== 'connected') {
        setApiConfig((prev) => ({ ...prev, connectionState: 'connected' }));
      }

      showToast('success', 'Synthesis successful', `Generated ${result.size} track: ${builtRequest.metadataSummary}`);
    } catch (error: any) {
      console.error(error);
      showToast('error', 'Synthesis failed', error.message || 'An error occurred during speech generation.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePlayInPlayer = useCallback((audioUrl: string, title: string, metadata: string) => {
    setActiveAudioUrl(audioUrl);
    setActiveAudioMetadata(metadata);
    setActiveTab('studio');
    showToast('success', 'Track loaded to player', 'Ready to preview and control.');
  }, [showToast]);

  const handleClearActiveAudio = useCallback(() => {
    setActiveAudioUrl(null);
    setActiveAudioMetadata('');
    setLastGeneratedConfig(null);
    showToast('info', 'Active track cleared', 'The active audio preview has been cleared.');
  }, [showToast]);

  const handleRemoveFromCache = useCallback((id: string) => {
    const url = sessionAudioCache[id];
    if (url) {
      URL.revokeObjectURL(url);
    }
    setSessionAudioCache((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }, [sessionAudioCache]);

  const handleLoadToStudio = useCallback((item: HistoryItem) => {
    setText(item.text);
    if (item.adjustments) {
      setAdjustments(item.adjustments);
    } else {
      setAdjustments([]);
    }
    const model = AVAILABLE_MODELS.find((m) => m.id === item.modelId);
    if (model) {
      setSelectedModel(model);
      setVoice(item.voice);
      setLanguage(item.language);
      setFormat(item.format);
      setSampleRate(item.sampleRate);
      setSpeed(item.speed);
      if (item.narratorMode) {
        setNarratorMode(item.narratorMode);
      }
      if (item.instructions) {
        setInstructions(item.instructions);
      }
    }
    setActiveTab('studio');
    showToast('success', 'Script parameters loaded', 'The selected log parameters have been restored to your draft workspace.');
  }, [showToast]);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  const handleClearDraft = useCallback(() => {
    setText('');
    setDraft('');
  }, [setDraft]);

  const handleClearAPI = useCallback(() => {
    setApiConfig({
      apiKey: '',
      selectedModelId: apiConfig.selectedModelId,
      connectionState: 'not_configured',
    });
  }, [apiConfig.selectedModelId, setApiConfig]);

  const handleSetActiveTabTransition = (tab: string) => {
    startTransition(() => {
      setActiveTab(tab);
    });
  };

  return (
    <div className="min-h-screen bg-[#08090B] text-neutral-200 font-sans selection:bg-indigo-500/30 selection:text-white pb-16 md:pb-0 md:pl-[110px] flex flex-col justify-start">
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleSetActiveTabTransition}
        theme={settings.theme}
        setTheme={(theme) => setSettings((prev) => ({ ...prev, theme }))}
      />

      <main className="flex-grow w-full relative z-10">
        {activeTab === 'studio' && (
          <Studio
            text={text}
            setText={setText}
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
            isGenerating={isGenerating}
            onGenerate={handleGenerate}
            activeAudioUrl={activeAudioUrl}
            activeAudioMetadata={activeAudioMetadata}
            isStale={isStale}
            onClearActiveAudio={handleClearActiveAudio}
            apiConfig={apiConfig}
            setActiveTab={handleSetActiveTabTransition}
            settings={settings}
            adjustments={adjustments}
            setAdjustments={setAdjustments}
          />
        )}

        {activeTab === 'history' && (
          <History
            history={history}
            setHistory={setHistory}
            sessionAudioCache={sessionAudioCache}
            onPlayInPlayer={handlePlayInPlayer}
            onLoadToStudio={handleLoadToStudio}
          />
        )}

        {activeTab === 'audio' && (
          <GeneratedAudio
            history={history}
            sessionAudioCache={sessionAudioCache}
            onPlayInPlayer={handlePlayInPlayer}
            onRemoveFromCache={handleRemoveFromCache}
          />
        )}

        {activeTab === 'api' && (
          <ApiConfiguration
            apiConfig={apiConfig}
            setApiConfig={setApiConfig}
          />
        )}

        {activeTab === 'settings' && (
          <Settings
            settings={settings}
            setSettings={setSettings}
            onClearHistory={handleClearHistory}
            onClearDraft={handleClearDraft}
            onClearAPI={handleClearAPI}
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
