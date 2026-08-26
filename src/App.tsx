/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useTransition, useRef } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Navbar } from './components/layout/Navbar';
import { Studio } from './pages/Studio';
import { History } from './pages/History';
import { GeneratedAudio } from './pages/GeneratedAudio';
import { ToastProvider, useToast } from './components/ui/Toast';
import { Onboarding } from './components/ui/Onboarding';
import { GenerationProgress } from './components/tts/GenerationProgress';
import { AVAILABLE_MODELS, getModelCapability } from './services/openrouter/capabilities';
import { OpenRouterTTSService } from './services/openrouter/openrouterTTS';
import { buildTTSRequest } from './services/openrouter/requestBuilder';
import { ApiConfig, AppSettings, HistoryItem, ModelCapability, Adjustment, NarratorMode, TTSStudioConfig } from './types';
import { Settings } from './pages/Settings';

function AppContent() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<string>('studio');
  const [isPending, startTransition] = useTransition();
  const [showOnboarding, setShowOnboarding] = useState(false);

  const [settings, setSettings] = useLocalStorage<AppSettings>('tts_settings', {
    theme: 'dark',
    defaultPlaybackSpeed: 1.0,
    autoPlayGenerated: true,
    rememberLastConfig: true,
    reduceMotion: false,
    compactDensity: false,
  });

  const [apiConfig, setApiConfig] = useLocalStorage<ApiConfig>('tts_api_config', {
    apiKey: 'proxy',
    selectedModelId: 'deepgram/flux-tts:free',
    connectionState: 'connected',
  });

  const [history, setHistory] = useLocalStorage<HistoryItem[]>('tts_history', []);
  const [draft, setDraft] = useLocalStorage<string>('tts_draft', '');
  const [adjustments, setAdjustments] = useLocalStorage<Adjustment[]>('tts_adjustments', []);

  const [sessionAudioCache, setSessionAudioCache] = useState<Record<string, string>>({});
  const prevCacheRef = useRef<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationChunk, setGenerationChunk] = useState<{ current: number; total: number }>({ current: 0, total: 0 });
  const [showSuccess, setShowSuccess] = useState(false);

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

  const [activeAudioUrl, setActiveAudioUrl] = useState<string | null>(null);
  const [activeAudioMetadata, setActiveAudioMetadata] = useState<string>('');
  const [lastGeneratedConfig, setLastGeneratedConfig] = useState<TTSStudioConfig | null>(null);

  // Startup health check — ping the Edge Function to verify connectivity
  useEffect(() => {
    const healthCheck = async () => {
      try {
        const resp = await fetch(
          'https://xkcttmfivzwjkhinnkzs.supabase.co/functions/v1/openrouter-proxy',
          { method: 'POST', headers: { 'Content-Type': 'application/json' } }
        );
        // Any response (even 400) means the server is reachable
        setApiConfig((prev) => ({ ...prev, connectionState: 'connected' }));
      } catch {
        setApiConfig((prev) => ({ ...prev, connectionState: 'network_error' }));
      }
    };
    healthCheck();
  }, [setApiConfig]);

  // First-run onboarding check
  useEffect(() => {
    const hasVisited = localStorage.getItem('tts_onboarded');
    if (!hasVisited) {
      setShowOnboarding(true);
    }
  }, []);

  const handleOnboardingClose = useCallback(() => {
    setShowOnboarding(false);
    localStorage.setItem('tts_onboarded', '1');
  }, []);

  // Debounced draft auto-save
  useEffect(() => {
    const timer = setTimeout(() => {
      setDraft(text);
    }, 300);
    return () => clearTimeout(timer);
  }, [text, setDraft]);

  useEffect(() => {
    if (!text) {
      setAdjustments([]);
    }
  }, [text, setAdjustments]);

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

  useEffect(() => {
    setApiConfig((prev) => ({ ...prev, selectedModelId: selectedModel.id }));
  }, [selectedModel, setApiConfig]);

  // Only revoke URLs that were removed from the cache
  useEffect(() => {
    const prevKeys = Object.keys(prevCacheRef.current);
    const currKeys = Object.keys(sessionAudioCache);

    for (const key of prevKeys) {
      if (!sessionAudioCache[key]) {
        URL.revokeObjectURL(prevCacheRef.current[key]);
      }
    }

    prevCacheRef.current = { ...sessionAudioCache };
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

  const computeStaleHash = (cfg: TTSStudioConfig) => JSON.stringify({
    text: cfg.text,
    voice: cfg.voice,
    language: cfg.language,
    narratorMode: cfg.narratorMode,
    speed: cfg.speed,
    instructions: cfg.instructions,
    format: cfg.format,
    sampleRate: cfg.sampleRate,
    modelId: cfg.selectedModel.id,
    adjustments: cfg.adjustments.map(a => ({
      pronunciation: a.pronunciation,
      emphasis: a.emphasis,
      pauseBefore: a.pauseBefore,
      pauseAfter: a.pauseAfter,
      speed: a.speed,
      customInstruction: a.customInstruction,
      text: a.selectedText
    }))
  });

  const isStale = !!(
    activeAudioUrl &&
    lastGeneratedConfig &&
    computeStaleHash(currentStudioConfig) !== computeStaleHash(lastGeneratedConfig)
  );

  const handleGenerate = async () => {
    if (!text.trim()) {
      showToast('warning', 'Script is empty', 'Please type or paste some text script to synthesize speech.');
      return;
    }

    setIsGenerating(true);
    setGenerationChunk({ current: 0, total: 0 });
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
        '',
        builtRequest.body,
        (current, total) => {
          setGenerationChunk({ current, total });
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

      setApiConfig((prev) => ({ ...prev, connectionState: 'connected' }));

      // Show success celebration
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 1500);

      showToast('success', 'Synthesis successful', `Generated ${result.size} track: ${builtRequest.metadataSummary}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'An error occurred during speech generation.';
      setApiConfig((prev) => ({ ...prev, connectionState: 'network_error' }));
      showToast('error', 'Synthesis failed', message);
    } finally {
      setIsGenerating(false);
      setGenerationChunk({ current: 0, total: 0 });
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

  const handleSetActiveTabTransition = (tab: string) => {
    startTransition(() => {
      setActiveTab(tab);
    });
  };

  return (
    <div className="min-h-screen bg-[#08090B] text-neutral-200 font-sans selection:bg-indigo-500/30 selection:text-white pb-16 md:pb-0 md:pl-[110px] flex flex-col justify-start">
      <Onboarding isOpen={showOnboarding} onClose={handleOnboardingClose} />

      <Navbar
        activeTab={activeTab}
        setActiveTab={handleSetActiveTabTransition}
        theme={settings.theme}
        setTheme={(theme) => setSettings((prev) => ({ ...prev, theme }))}
      />

      <main className="flex-grow w-full relative z-10">
        <GenerationProgress
          isGenerating={isGenerating}
          currentChunk={generationChunk.current}
          totalChunks={generationChunk.total}
        />

        <div className={`${isPending ? 'opacity-60 pointer-events-none' : ''} ${showSuccess ? 'celebrate-pulse rounded-3xl' : ''}`}>
          <div className="page-enter" key={activeTab}>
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

            {activeTab === 'settings' && (
              <Settings
                settings={settings}
                setSettings={setSettings}
                onClearHistory={handleClearHistory}
                onClearDraft={handleClearDraft}
              />
            )}
          </div>
        </div>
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
