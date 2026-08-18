/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Music, Play, Download, Trash2, ShieldAlert, FileAudio, Loader2, Check } from 'lucide-react';
import { HistoryItem } from '../types';
import { useToast } from '../components/ui/Toast';
import { EXPORT_PRESETS, reEncodeAudio, ExportPreset } from '../lib/audioEncoder';
import { humanizeModelName, humanizeVoiceHeader } from '../utils/humanizer';

interface GeneratedAudioProps {
  history: HistoryItem[];
  sessionAudioCache: Record<string, string>; // Maps ID to object URL
  onPlayInPlayer: (audioUrl: string, title: string, metadata: string) => void;
  onRemoveFromCache: (id: string) => void;
}

export const GeneratedAudio: React.FC<GeneratedAudioProps> = ({
  history,
  sessionAudioCache,
  onPlayInPlayer,
  onRemoveFromCache
}) => {
  const { showToast } = useToast();
  const [exportingTrack, setExportingTrack] = useState<HistoryItem | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<ExportPreset>(EXPORT_PRESETS[0]);
  const [isReencoding, setIsReencoding] = useState(false);

  // Filter history to only those items that exist in our active session cache
  const activeAudioItems = history.filter((item) => !!sessionAudioCache[item.id]);

  const handleOpenExportModal = (item: HistoryItem) => {
    setExportingTrack(item);
    setSelectedPreset(EXPORT_PRESETS[0]); // default to original
  };

  const handleExecuteExport = async () => {
    if (!exportingTrack) return;
    const url = sessionAudioCache[exportingTrack.id];
    if (!url) {
      showToast('error', 'Audio cache cleared', 'The track data is no longer present in browser cache.');
      setExportingTrack(null);
      return;
    }

    setIsReencoding(true);
    try {
      const exportedBlob = await reEncodeAudio(url, selectedPreset);
      const exportUrl = URL.createObjectURL(exportedBlob);

      const link = document.createElement('a');
      link.href = exportUrl;
      
      // File extension based on preset format
      const extension = selectedPreset.id === 'original' 
        ? (exportingTrack.format?.toLowerCase() || 'mp3') 
        : 'wav';
        
      link.download = `sonora-track-${exportingTrack.voice.toLowerCase()}-${selectedPreset.id}-${exportingTrack.id}.${extension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up temporary object URL
      setTimeout(() => {
        URL.revokeObjectURL(exportUrl);
      }, 100);

      showToast('success', 'Export finished', `Successfully re-encoded track as ${selectedPreset.name}!`);
      setExportingTrack(null);
    } catch (error: any) {
      console.error(error);
      showToast('error', 'Export failed', error.message || 'An error occurred during audio re-encoding.');
    } finally {
      setIsReencoding(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto px-4 md:px-6 py-6 md:py-8 pb-24 md:pb-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Generated Audio
          </h1>
          <p className="text-white/40 text-xs md:text-sm mt-1">
            Active session tape deck. Preview and export audio files generated in this workspace.
          </p>
        </div>
      </div>

      {/* Warning note about browser memory */}
      {activeAudioItems.length > 0 && (
        <div className="bg-white/[0.01] border border-white/5 rounded-3xl p-5 flex gap-3 items-start">
          <ShieldAlert className="h-5 w-5 text-indigo-400 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-white/40 leading-relaxed">
            These files are hosted as in-memory data blobs. If you refresh or close this browser tab, these active audio playbacks will be cleared from browser cache. Make sure to download any files you'd like to preserve!
          </p>
        </div>
      )}

      {/* Grid List of Tracks */}
      {activeAudioItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {activeAudioItems.map((item) => {
            const url = sessionAudioCache[item.id];
            return (
              <div
                key={item.id}
                className="surface rounded-3xl p-6 flex flex-col justify-between gap-4 shadow-xl hover:border-white/10 transition-all duration-300 relative group overflow-hidden"
              >
                {/* Background decorative sound wave pattern */}
                <div className="absolute right-0 bottom-0 opacity-[0.02] pointer-events-none transform translate-y-2 translate-x-2 text-indigo-400">
                  <Music className="h-24 w-24" />
                </div>

                <div className="flex items-start justify-between gap-3 relative z-10">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-white/5 text-white/70 rounded-xl border border-white/5">
                      <FileAudio className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white tracking-wide truncate max-w-[180px]">
                        {humanizeVoiceHeader(item.voice)}
                      </h4>
                      <p className="text-[10px] text-white/30 mt-0.5 font-mono">
                        {item.format} • {item.sampleRate} • {item.fileSize || 'Unknown Size'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onRemoveFromCache(item.id);
                      showToast('info', 'File cleared from cache', 'Speech data cleared from transient memory.');
                    }}
                    type="button"
                    className="p-1.5 text-white/30 hover:text-rose-400 hover:bg-rose-500/5 rounded-lg transition-all cursor-pointer"
                    title="Clear from memory"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-xs text-white/50 leading-normal line-clamp-2 italic font-normal pl-3 border-l border-white/10 mt-1 relative z-10">
                  "{item.text}"
                </p>

                {/* Foot Controls */}
                <div className="flex items-center gap-2.5 border-t border-white/5 pt-3.5 mt-1 relative z-10">
                  <button
                    onClick={() => {
                      onPlayInPlayer(
                        url,
                        item.text.length > 50 ? `${item.text.substring(0, 50)}...` : item.text,
                        `${item.voice} • ${humanizeModelName(item.modelName)} • ${item.fileSize || 'Track'}`
                      );
                    }}
                    type="button"
                    className="flex-grow flex items-center justify-center gap-1.5 py-2 px-3 btn-primary text-xs font-semibold shadow-md transition-all cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Preview Track
                  </button>
                  <button
                    onClick={() => handleOpenExportModal(item)}
                    type="button"
                    className="py-2 px-3 bg-white/5 hover:bg-white/10 text-white/80 rounded-xl text-xs font-semibold border border-white/5 transition-all cursor-pointer"
                    title="Export / Download Track"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 px-4 bg-white/[0.01] border border-dashed border-white/5 rounded-3xl text-center">
          <Music className="h-10 w-10 text-white/10 mb-4 animate-pulse" />
          <h3 className="text-base font-semibold text-white/40">Audio Tape Deck Empty</h3>
          <p className="text-xs text-white/30 mt-1.5 max-w-sm leading-relaxed">
            There are no generated speech files in your transient active memory session. Head to the **Studio** workspace to generate your first voice track!
          </p>
        </div>
      )}

      {/* Advanced Re-encoding Export Modal */}
      {exportingTrack && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass rounded-3xl max-w-lg w-full p-6 md:p-8 border border-white/10 shadow-2xl relative flex flex-col gap-5 overflow-hidden">
            {/* Modal Header */}
            <div>
              <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                Audio Export Suite
              </span>
              <h3 className="text-base md:text-lg font-extrabold text-white uppercase tracking-wider mt-2.5">
                Export & Re-encode Track
              </h3>
              <p className="text-xs text-white/40 mt-1 leading-normal line-clamp-1">
                Voice: <span className="text-white/70 font-semibold">{exportingTrack.voice}</span> • Text: "{exportingTrack.text}"
              </p>
            </div>

            {/* Presets List */}
            <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
              <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold block mb-1">
                Select Output Format & Quality
              </label>
              
              {EXPORT_PRESETS.map((preset) => {
                const isSelected = selectedPreset.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => !isReencoding && setSelectedPreset(preset)}
                    disabled={isReencoding}
                    type="button"
                    className={`text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-white/10 border-white/20 shadow-md'
                        : 'bg-white/[0.01] border-white/5 hover:border-white/10 hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="min-w-0 flex-grow">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-white/80'}`}>
                          {preset.name}
                        </span>
                        {preset.sampleRate > 0 && (
                          <span className="text-[9px] bg-white/5 text-white/50 px-1.5 py-0.5 rounded font-mono">
                            {preset.sampleRate / 1000}kHz
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-white/40 mt-1 leading-relaxed">
                        {preset.description}
                      </p>
                    </div>
                    {isSelected && (
                      <div className="p-1.5 bg-white text-[#050505] rounded-full flex-shrink-0">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Export Action Controls */}
            <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-white/5">
              <button
                onClick={() => !isReencoding && setExportingTrack(null)}
                disabled={isReencoding}
                type="button"
                className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-xs font-bold text-white/70 rounded-xl transition-all cursor-pointer disabled:opacity-30"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteExport}
                disabled={isReencoding}
                type="button"
                className="btn-primary px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isReencoding ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-neutral-900" />
                    Re-encoding Audio...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Convert & Save
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
