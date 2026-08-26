/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Clock, Trash2, ArrowUpRight, Play, RefreshCw } from 'lucide-react';
import { HistoryItem } from '../types';
import { useToast } from '../components/ui/Toast';
import { humanizeModelName, humanizeVoiceHeader } from '../utils/humanizer';

interface HistoryProps {
  history: HistoryItem[];
  setHistory: (history: HistoryItem[]) => void;
  sessionAudioCache: Record<string, string>;
  onPlayInPlayer: (audioUrl: string, title: string, metadata: string) => void;
  onLoadToStudio: (item: HistoryItem) => void;
}

export const History: React.FC<HistoryProps> = ({
  history,
  setHistory,
  sessionAudioCache,
  onPlayInPlayer,
  onLoadToStudio
}) => {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(history.filter((item) => item.id !== id));
    showToast('success', 'History item deleted', 'The selected item was removed from local logs.');
  };

  const handleClearAll = () => {
    setHistory([]);
    setShowClearConfirm(false);
    showToast('success', 'History cleared', 'All generated scripts and logs have been wiped.');
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    
    if (date.toDateString() === now.toDateString()) {
      return `Today, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }

    return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  const filteredHistory = history.filter((item) =>
    item.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.voice.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.modelName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto px-4 md:px-6 py-6 md:py-8 pb-24 md:pb-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            History
          </h1>
          <p className="text-white/40 text-xs md:text-sm mt-1">
            Browse and manage your local voice generation logs.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            type="button"
            className="px-4 py-2 bg-rose-500/5 hover:bg-rose-500 hover:text-white border border-rose-500/10 text-rose-400 text-xs font-semibold rounded-xl transition-all cursor-pointer"
          >
            Clear All History
          </button>
        )}
      </div>

      {history.length > 0 && (
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search script texts, speakers, or models..."
            className="w-full pl-11 pr-4 py-3 bg-[#1A1A1A] border border-white/10 text-white placeholder:text-white/20 rounded-xl text-sm focus:outline-none focus:border-white/20 font-mono"
            aria-label="Search history"
          />
        </div>
      )}

      {filteredHistory.length > 0 ? (
        <div className="flex flex-col gap-4">
          {filteredHistory.map((item) => {
            const cachedUrl = sessionAudioCache[item.id];
            return (
              <div
                key={item.id}
                onClick={() => onLoadToStudio(item)}
                className="group relative bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 hover:border-white/10 rounded-2xl p-5 transition-all duration-300 cursor-pointer flex flex-col md:flex-row justify-between gap-4 shadow-md"
              >
                <div className="flex-grow min-w-0 pr-4">
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span className="text-[10px] bg-indigo-500/5 border border-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full font-semibold">
                      {item.voice}
                    </span>
                    <span className="text-[10px] bg-white/5 border border-white/5 text-white/50 px-2 py-0.5 rounded-full font-mono">
                      {humanizeModelName(item.modelName)}
                    </span>
                    {item.narratorMode && item.narratorMode !== 'neutral' && (
                      <span className="text-[10px] bg-amber-500/5 text-amber-400 px-2 py-0.5 rounded-full font-mono">
                        {item.narratorMode}
                      </span>
                    )}
                    {item.speed !== 1.0 && (
                      <span className="text-[10px] bg-amber-500/5 text-amber-400 px-2 py-0.5 rounded-full font-mono">
                        {item.speed.toFixed(2)}x
                      </span>
                    )}
                    <span className="text-[10px] text-white/30 flex items-center gap-1 ml-auto md:ml-0">
                      <Clock className="h-3 w-3" />
                      {formatDate(item.timestamp)}
                    </span>
                  </div>

                  <p className="text-xs md:text-sm text-white/70 leading-relaxed font-normal line-clamp-3 group-hover:text-white transition-colors">
                    {item.text}
                  </p>

                  {item.instructions && (
                    <div className="mt-2 text-[11px] text-white/30 border-l border-white/10 pl-2 italic">
                      Instructions: "{item.instructions}"
                    </div>
                  )}
                </div>

                <div className="flex md:flex-col items-center justify-end gap-2.5 flex-shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-white/5">
                  <div className="flex items-center gap-2 w-full md:w-auto">
                    {cachedUrl ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlayInPlayer(
                            cachedUrl,
                            item.text.length > 40 ? `${item.text.substring(0, 40)}...` : item.text,
                            `${item.voice} · ${humanizeModelName(item.modelName)} · ${item.fileSize || 'Audio'}`
                          );
                        }}
                        type="button"
                        className="btn-primary p-2 rounded-xl transition-all shadow-md flex items-center gap-1.5 text-xs font-semibold px-3 py-2 cursor-pointer"
                        title="Play Speech"
                        aria-label="Play speech audio"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Play</span>
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onLoadToStudio(item);
                        }}
                        type="button"
                        className="p-2 bg-white/5 hover:bg-white/10 text-white/80 border border-white/5 rounded-xl transition-all flex items-center gap-1.5 text-xs font-semibold px-3 py-2 cursor-pointer"
                        title="Re-synthesize in Studio"
                        aria-label="Re-synthesize in studio"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Regen</span>
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onLoadToStudio(item);
                      }}
                      type="button"
                      className="p-2 text-white/30 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/5 rounded-xl transition-all md:flex hidden cursor-pointer"
                      title="Load Parameter Draft"
                      aria-label="Load to studio"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>

                    <button
                      onClick={(e) => handleDelete(item.id, e)}
                      type="button"
                      className="p-2 text-white/30 hover:text-rose-400 hover:bg-rose-500/5 rounded-xl transition-colors ml-auto md:ml-0 cursor-pointer"
                      title="Delete log"
                      aria-label="Delete history item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-white/[0.01] border border-dashed border-white/5 rounded-3xl text-center">
          <Clock className="h-10 w-10 text-white/10 mb-4 animate-pulse" />
          <h3 className="text-base font-semibold text-white/40">
            {searchQuery ? 'No search results found' : 'No speech logs yet'}
          </h3>
          <p className="text-xs text-white/30 mt-1.5 max-w-sm leading-relaxed">
            {searchQuery
              ? "We couldn't find any items matching your keywords. Try refining your search query."
              : 'Every time you generate audio, the script and metadata are recorded here for quick access.'}
          </p>
        </div>
      )}

      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="glass rounded-3xl max-w-md w-full p-8 border border-white/10 shadow-2xl">
            <h3 className="text-base font-bold text-white uppercase tracking-wider">Wipe Generation History?</h3>
            <p className="text-xs text-white/40 mt-2 leading-relaxed">
              Are you sure you want to delete all historical script logs? This action is local to your browser, permanent, and cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setShowClearConfirm(false)}
                type="button"
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white/70 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleClearAll}
                type="button"
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white rounded-xl transition-colors cursor-pointer"
              >
                Clear History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
