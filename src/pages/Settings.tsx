/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Eye, Settings as Gear, Volume2, ShieldAlert, Check, RefreshCw, Sparkles, Trash2, ChevronDown } from 'lucide-react';
import { AppSettings, ThemeType } from '../types';
import { useToast } from '../components/ui/Toast';

interface SettingsProps {
  settings: AppSettings;
  setSettings: (settings: AppSettings | ((val: AppSettings) => AppSettings)) => void;
  onClearHistory: () => void;
  onClearDraft: () => void;
  onClearAPI: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  settings,
  setSettings,
  onClearHistory,
  onClearDraft,
  onClearAPI
}) => {
  const { showToast } = useToast();
  const [confirmTarget, setConfirmTarget] = useState<'history' | 'draft' | 'api' | 'all' | null>(null);
  const [isSpeedDropdownOpen, setIsSpeedDropdownOpen] = useState(false);
  
  const speedDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (speedDropdownRef.current && !speedDropdownRef.current.contains(event.target as Node)) {
        setIsSpeedDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleThemeChange = (theme: ThemeType) => {
    if (theme === 'light' || theme === 'system') {
      showToast('info', 'Light Mode coming soon', 'This application is optimized for premium Dark Mode by default.');
      setSettings((prev) => ({ ...prev, theme: 'dark' }));
    } else {
      setSettings((prev) => ({ ...prev, theme }));
      showToast('success', `${theme.charAt(0).toUpperCase() + theme.slice(1)} theme set`, `Application appearance adjusted.`);
    }
  };

  const handleSpeedSelect = (speedVal: number) => {
    setSettings((prev) => ({ ...prev, defaultPlaybackSpeed: speedVal }));
    setIsSpeedDropdownOpen(false);
    showToast('success', 'Default speed updated', `Default playback rate is now set to ${speedVal.toFixed(2)}x.`);
  };

  const handleToggleAutoPlay = () => {
    const newVal = !settings.autoPlayGenerated;
    setSettings((prev) => ({ ...prev, autoPlayGenerated: newVal }));
    showToast('success', newVal ? 'Auto-play enabled' : 'Auto-play disabled', 'Adjusted auto-play preference for speech outputs.');
  };

  const handleToggleRemember = () => {
    const newVal = !settings.rememberLastConfig;
    setSettings((prev) => ({ ...prev, rememberLastConfig: newVal }));
    showToast('success', newVal ? 'Configuration memory on' : 'Configuration memory off', 'Adjusted preference for saving parameters.');
  };

  const handleToggleReduceMotion = () => {
    const newVal = !settings.reduceMotion;
    setSettings((prev) => ({ ...prev, reduceMotion: newVal }));
    showToast('success', newVal ? 'Motion reduction active' : 'Motion reduction inactive', 'Layout transition states updated.');
  };

  const handleExecuteClear = () => {
    if (confirmTarget === 'history') {
      onClearHistory();
    } else if (confirmTarget === 'draft') {
      onClearDraft();
    } else if (confirmTarget === 'api') {
      onClearAPI();
    } else if (confirmTarget === 'all') {
      onClearHistory();
      onClearDraft();
      onClearAPI();
      setSettings({
        theme: 'dark',
        defaultPlaybackSpeed: 1.0,
        autoPlayGenerated: true,
        rememberLastConfig: true,
        reduceMotion: false,
        compactDensity: false
      });
      showToast('success', 'Factory reset completed', 'All local storage metrics have been restored to defaults.');
    }
    setConfirmTarget(null);
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto px-4 md:px-6 py-6 md:py-8 pb-24 md:pb-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Settings
          </h1>
          <p className="text-white/40 text-xs md:text-sm mt-1">
            Customize and manage your Text-to-Speech studio workspace.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column - Appearance & Audio */}
        <div className="flex flex-col gap-6">
          {/* Appearance Section */}
          <div className="surface rounded-3xl p-6 md:p-8 flex flex-col gap-5">
            <h3 className="text-xs font-bold text-white/50 uppercase tracking-widest flex items-center gap-2">
              <Eye className="h-4 w-4 text-white/40" />
              Appearance
            </h3>

            {/* Theme Selector Grid */}
            <div className="grid grid-cols-3 gap-2">
              {(['dark', 'light', 'system'] as ThemeType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => handleThemeChange(t)}
                  type="button"
                  className={`relative py-3.5 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                    settings.theme === t
                      ? 'bg-white/10 border-white/10 text-white'
                      : 'bg-transparent border-white/5 text-white/40 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {settings.theme === t && (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-white rounded-full" />
                  )}
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Audio Defaults Section */}
          <div className="surface rounded-3xl p-6 md:p-8 flex flex-col gap-5">
            <h3 className="text-xs font-bold text-white/50 uppercase tracking-widest flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-white/40" />
              Audio & Playback
            </h3>

            {/* Default Playback Speed */}
            <div className="flex items-center justify-between gap-4 py-1">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-white/80">Default Speed</span>
                <span className="text-[10px] text-white/30">Preferred default rate for player speech playback.</span>
              </div>
              <div className="relative w-28 shrink-0" ref={speedDropdownRef}>
                <button
                  onClick={() => setIsSpeedDropdownOpen(!isSpeedDropdownOpen)}
                  type="button"
                  className="w-full flex items-center justify-between bg-[#1A1A1A] border border-white/10 hover:border-white/20 active:bg-[#151515] rounded-xl px-4 py-2.5 text-xs text-white/80 transition-all cursor-pointer text-left"
                >
                  <span className="truncate">{settings.defaultPlaybackSpeed.toFixed(2)}x</span>
                  <ChevronDown className={`h-3 w-3 text-white/40 transition-transform ${isSpeedDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isSpeedDropdownOpen && (
                  <div className="absolute right-0 mt-1.5 z-30 bg-[#161616] border border-white/10 rounded-xl shadow-2xl p-1 flex flex-col gap-0.5 w-28 max-h-[180px] overflow-y-auto scrollbar-hide">
                    {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((s) => {
                      const isSelected = settings.defaultPlaybackSpeed === s;
                      return (
                        <button
                          key={s}
                          onClick={() => handleSpeedSelect(s)}
                          type="button"
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-[11px] transition-all cursor-pointer ${
                            isSelected ? 'bg-white/5 text-white font-semibold' : 'hover:bg-white/5 text-white/60 hover:text-white'
                          }`}
                        >
                          <span>{s.toFixed(2)}x</span>
                          {isSelected && <Check className="h-3 w-3 text-emerald-400" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Auto-play toggle */}
            <div className="flex items-center justify-between gap-4 py-3 border-t border-white/5">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-white/80">Auto-Play Synthesized Speech</span>
                <span className="text-[10px] text-white/30">Play generated speech clips immediately after downloading.</span>
              </div>
              <button
                onClick={handleToggleAutoPlay}
                type="button"
                className={`w-10 h-5.5 rounded-full transition-colors relative flex items-center px-0.5 flex-shrink-0 focus:outline-none cursor-pointer ${
                  settings.autoPlayGenerated ? 'bg-white' : 'bg-white/10'
                }`}
              >
                <span
                  className={`w-4.5 h-4.5 rounded-full shadow-md transform transition-transform ${
                    settings.autoPlayGenerated ? 'translate-x-4.5 bg-[#121212]' : 'translate-x-0 bg-white/40'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column - Studio & Storage reset */}
        <div className="flex flex-col gap-6">
          {/* Workspace Settings */}
          <div className="surface rounded-3xl p-6 md:p-8 flex flex-col gap-5">
            <h3 className="text-xs font-bold text-white/50 uppercase tracking-widest flex items-center gap-2">
              <Gear className="h-4 w-4 text-white/40" />
              Workspace Properties
            </h3>

            {/* Remember Last Configuration */}
            <div className="flex items-center justify-between gap-4 py-1">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-white/80">Remember Configurations</span>
                <span className="text-[10px] text-white/30">Restore last selected voice/parameters on fresh loads.</span>
              </div>
              <button
                onClick={handleToggleRemember}
                type="button"
                className={`w-10 h-5.5 rounded-full transition-colors relative flex items-center px-0.5 flex-shrink-0 focus:outline-none cursor-pointer ${
                  settings.rememberLastConfig ? 'bg-white' : 'bg-white/10'
                }`}
              >
                <span
                  className={`w-4.5 h-4.5 rounded-full shadow-md transform transition-transform ${
                    settings.rememberLastConfig ? 'translate-x-4.5 bg-[#121212]' : 'translate-x-0 bg-white/40'
                  }`}
                />
              </button>
            </div>

            {/* Reduce motion */}
            <div className="flex items-center justify-between gap-4 py-3 border-t border-white/5">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-white/80">Reduce Motion</span>
                <span className="text-[10px] text-white/30">Minimize cinematic sliding transitions across screens.</span>
              </div>
              <button
                onClick={handleToggleReduceMotion}
                type="button"
                className={`w-10 h-5.5 rounded-full transition-colors relative flex items-center px-0.5 flex-shrink-0 focus:outline-none cursor-pointer ${
                  settings.reduceMotion ? 'bg-white' : 'bg-white/10'
                }`}
              >
                <span
                  className={`w-4.5 h-4.5 rounded-full shadow-md transform transition-transform ${
                    settings.reduceMotion ? 'translate-x-4.5 bg-[#121212]' : 'translate-x-0 bg-white/40'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Destructive cleanups */}
          <div className="surface rounded-3xl p-6 md:p-8 flex flex-col gap-5">
            <h3 className="text-xs font-bold text-rose-400 uppercase tracking-widest flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              Destructive Cleanups
            </h3>

            {/* Clear draft */}
            <div className="flex items-center justify-between gap-4 py-1">
              <span className="text-xs font-semibold text-white/80">Clear Active Draft</span>
              <button
                onClick={() => setConfirmTarget('draft')}
                type="button"
                className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-xs text-white/80 font-semibold rounded-xl transition-all cursor-pointer"
              >
                Clear
              </button>
            </div>

            {/* Clear logs */}
            <div className="flex items-center justify-between gap-4 py-2 border-t border-white/5">
              <span className="text-xs font-semibold text-white/80">Clear Speech History</span>
              <button
                onClick={() => setConfirmTarget('history')}
                type="button"
                className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-xs text-white/80 font-semibold rounded-xl transition-all cursor-pointer"
              >
                Clear
              </button>
            </div>

            {/* Clear credentials */}
            <div className="flex items-center justify-between gap-4 py-2 border-t border-white/5">
              <span className="text-xs font-semibold text-white/80">Wipe Saved API Key</span>
              <button
                onClick={() => setConfirmTarget('api')}
                type="button"
                className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-rose-500/10 hover:border-rose-500/20 hover:text-rose-400 text-xs text-white/80 font-semibold rounded-xl transition-all cursor-pointer"
              >
                Erase
              </button>
            </div>

            {/* Complete factory reset */}
            <button
              onClick={() => setConfirmTarget('all')}
              type="button"
              className="mt-2 w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-xl shadow-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Factory Reset Studio
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmTarget !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass rounded-3xl max-w-md w-full p-8 border border-white/10 shadow-2xl">
            <h3 className="text-base font-bold text-white uppercase tracking-wider">
              {confirmTarget === 'draft' && 'Clear Script Draft?'}
              {confirmTarget === 'history' && 'Wipe Generation Logs?'}
              {confirmTarget === 'api' && 'Wipe Saved Credentials?'}
              {confirmTarget === 'all' && 'Factory Reset Text-To-Speech Studio?'}
            </h3>
            <p className="text-xs text-white/40 mt-2 leading-relaxed">
              {confirmTarget === 'draft' && 'Are you sure you want to empty the active writing script workspace? This action is permanent.'}
              {confirmTarget === 'history' && 'Are you sure you want to wipe all past generation log files? This action is permanent.'}
              {confirmTarget === 'api' && 'Are you sure you want to delete your OpenRouter API key from this browser sandbox? Requests will be disabled.'}
              {confirmTarget === 'all' && 'Are you sure you want to run a complete studio reset? This wipes your draft, history logs, credentials, and settings immediately.'}
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setConfirmTarget(null)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white/70 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteClear}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white rounded-xl transition-colors cursor-pointer"
              >
                Execute Wipe
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
