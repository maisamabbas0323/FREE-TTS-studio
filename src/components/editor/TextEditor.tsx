/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Copy, ClipboardPaste, BookOpen, Edit3, Trash2, PenTool, Loader2, Sparkles, AlertTriangle, ArrowRight, X } from 'lucide-react';
import { useToast } from '../ui/Toast';
import { Adjustment, ApiConfig } from '../../types';
import { recalculateAdjustments } from '../../utils/adjustmentTracker';
import { OpenRouterTextService } from '../../services/openrouter/textGeneration';

interface TextEditorProps {
  text: string;
  setText: (text: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  maxChars?: number;
  adjustments: Adjustment[];
  setAdjustments: (adjustments: Adjustment[] | ((prev: Adjustment[]) => Adjustment[])) => void;
  apiConfig?: ApiConfig;
  setActiveTab?: (tab: string) => void;
}

const QUICK_PRESETS = [
  { label: 'Tech Commercial', prompt: 'Write a high-energy 30-second commercial script introducing a revolutionary noise-canceling headphone line.', category: 'Commercial' },
  { label: 'Nature Documentary', prompt: 'Write an atmospheric documentary voiceover script about the hidden life of ancient redwood forests.', category: 'Documentary' },
  { label: 'Podcast Intro', prompt: 'Write a warm, welcoming intro script for a weekly technology and design podcast called Creative Horizons.', category: 'Conversational' },
  { label: 'Audiobook Scene', prompt: 'Write an intriguing chapter opening scene for a mystery suspense audiobook set in a foggy coastal town.', category: 'Storytelling' },
  { label: 'Motivational Speech', prompt: 'Write an inspiring motivational voiceover about resilience, continuous learning, and mastering one\'s craft.', category: 'Motivational' },
];

export const TextEditor: React.FC<TextEditorProps> = ({
  text,
  setText,
  onGenerate,
  isGenerating,
  maxChars = 50000,
  adjustments,
  setAdjustments,
  apiConfig,
  setActiveTab
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTabState] = useState<'edit' | 'tune'>('edit');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Script Assistant Modal State
  const [isScriptModalOpen, setIsScriptModalOpen] = useState(false);
  const [scriptPrompt, setScriptPrompt] = useState('');
  const [scriptStyle, setScriptStyle] = useState('Commercial');
  const [scriptLength, setScriptLength] = useState<'short' | 'medium' | 'long' | 'full_50k'>('medium');
  const [isWritingScript, setIsWritingScript] = useState(false);

  // Popover state for delivery tuning
  const [editingAdjustment, setEditingAdjustment] = useState<Partial<Adjustment> | null>(null);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState<{ top: number; left: number } | null>(null);
  const [selectedRange, setSelectedRange] = useState<{ start: number; end: number; text: string } | null>(null);

  const handleTextChange = (newText: string) => {
    const sliced = newText.slice(0, maxChars);
    if (adjustments.length > 0) {
      const recalculated = recalculateAdjustments(text, sliced, adjustments);
      setAdjustments(recalculated);
    }
    setText(sliced);
  };

  const handleClear = () => {
    setText('');
    setAdjustments([]);
    showToast('info', 'Workspace cleared', 'Manuscript and delivery adjustments have been emptied.');
  };

  const handleCopy = async () => {
    if (!text) {
      showToast('warning', 'Nothing to copy', 'Type or paste some text first.');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('success', 'Copied to clipboard', 'Text has been copied to your clipboard.');
    } catch {
      showToast('error', 'Copy failed', 'Failed to copy text. Please copy manually.');
    }
  };

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      if (clipboardText) {
        setText(text + (text ? '\n' : '') + clipboardText);
        showToast('success', 'Text pasted', 'Successfully pasted text from clipboard.');
      } else {
        showToast('warning', 'Clipboard empty', 'No text found in your clipboard.');
      }
    } catch {
      showToast('error', 'Paste blocked', 'Clipboard permission is required to paste directly.');
    }
  };

  const handleGenerateScriptWithAI = async () => {
    if (!scriptPrompt.trim()) {
      showToast('warning', 'Topic required', 'Please describe the topic or script you want to write.');
      return;
    }

    const key = apiConfig?.textApiKey || apiConfig?.apiKey;
    if (!key) {
      showToast('warning', 'API key required', 'Please set an OpenRouter API key in the API tab to write scripts.');
      if (setActiveTab) {
        setActiveTab('api');
      }
      return;
    }

    const modelId = apiConfig?.textModelId || 'google/gemini-2.5-flash:free';

    setIsWritingScript(true);
    try {
      const generated = await OpenRouterTextService.generateScript({
        topicPrompt: scriptPrompt,
        styleCategory: scriptStyle,
        lengthTarget: scriptLength,
        modelId,
        apiKey: key,
      });

      setText(generated);
      setAdjustments([]);
      setIsScriptModalOpen(false);
      setScriptPrompt('');
      showToast('success', 'Script created', 'Your manuscript has been drafted and loaded into the editor.');
    } catch (err: any) {
      showToast('error', 'Script writing failed', err.message || 'Could not generate script text.');
    } finally {
      setIsWritingScript(false);
    }
  };

  // Capture selection in standard textarea
  const handleTextareaSelect = (e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    if (start !== end) {
      const selectedText = target.value.substring(start, end).trim();
      if (selectedText.length > 0) {
        setSelectedRange({ start, end, text: selectedText });
      }
    } else {
      setSelectedRange(null);
    }
  };

  // Helper to chunk text for visual tuning highlights
  const getChunks = () => {
    const chunks: { text: string; isAdjusted: boolean; adjustment?: Adjustment; startChar: number; endChar: number }[] = [];
    let lastIndex = 0;

    const sorted = [...adjustments]
      .filter(a => a.startChar >= 0 && a.endChar <= text.length && a.startChar < a.endChar)
      .sort((a, b) => a.startChar - b.startChar);

    const nonOverlapping: Adjustment[] = [];
    let lastEnd = 0;
    for (const adj of sorted) {
      if (adj.startChar >= lastEnd) {
        nonOverlapping.push(adj);
        lastEnd = adj.endChar;
      }
    }

    for (const adj of nonOverlapping) {
      if (adj.startChar > lastIndex) {
        chunks.push({
          text: text.substring(lastIndex, adj.startChar),
          isAdjusted: false,
          startChar: lastIndex,
          endChar: adj.startChar
        });
      }
      chunks.push({
        text: text.substring(adj.startChar, adj.endChar),
        isAdjusted: true,
        adjustment: adj,
        startChar: adj.startChar,
        endChar: adj.endChar
      });
      lastIndex = adj.endChar;
    }

    if (lastIndex < text.length) {
      chunks.push({
        text: text.substring(lastIndex),
        isAdjusted: false,
        startChar: lastIndex,
        endChar: text.length
      });
    }

    return chunks;
  };

  const handleOpenNewTuning = () => {
    if (!selectedRange) return;
    
    const exists = adjustments.some(
      a => (selectedRange.start >= a.startChar && selectedRange.start < a.endChar) ||
           (selectedRange.end > a.startChar && selectedRange.end <= a.endChar)
    );

    if (exists) {
      showToast('warning', 'Overlapping adjustment', 'This segment already has an active delivery adjustment.');
      return;
    }

    setEditingAdjustment({
      selectedText: selectedRange.text,
      startChar: selectedRange.start,
      endChar: selectedRange.end,
      pronunciation: '',
      emphasis: 'none',
      pauseBefore: 0,
      pauseAfter: 0,
      speed: 1.0,
      customInstruction: ''
    });

    if (textareaRef.current) {
      const rect = textareaRef.current.getBoundingClientRect();
      setPopoverPosition({
        top: Math.min(rect.top + 60, window.innerHeight - 380),
        left: Math.max(20, Math.min(rect.left + 40, window.innerWidth - 340))
      });
    }

    setIsPopoverOpen(true);
  };

  const handleOpenEditTuning = (adj: Adjustment) => {
    setEditingAdjustment({ ...adj });
    if (textareaRef.current) {
      const rect = textareaRef.current.getBoundingClientRect();
      setPopoverPosition({
        top: Math.min(rect.top + 60, window.innerHeight - 380),
        left: Math.max(20, Math.min(rect.left + 40, window.innerWidth - 340))
      });
    }
    setIsPopoverOpen(true);
  };

  const handleSaveAdjustment = () => {
    if (!editingAdjustment || !editingAdjustment.selectedText) return;

    const newAdj: Adjustment = {
      id: editingAdjustment.id || `adj_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      selectedText: editingAdjustment.selectedText,
      startChar: editingAdjustment.startChar ?? 0,
      endChar: editingAdjustment.endChar ?? editingAdjustment.selectedText.length,
      pronunciation: editingAdjustment.pronunciation || undefined,
      emphasis: editingAdjustment.emphasis !== 'none' ? editingAdjustment.emphasis : undefined,
      pauseBefore: editingAdjustment.pauseBefore && editingAdjustment.pauseBefore > 0 ? editingAdjustment.pauseBefore : undefined,
      pauseAfter: editingAdjustment.pauseAfter && editingAdjustment.pauseAfter > 0 ? editingAdjustment.pauseAfter : undefined,
      speed: editingAdjustment.speed && editingAdjustment.speed !== 1.0 ? editingAdjustment.speed : undefined,
      customInstruction: editingAdjustment.customInstruction || undefined
    };

    setAdjustments(prev => {
      const filtered = prev.filter(a => a.id !== newAdj.id);
      return [...filtered, newAdj];
    });

    setIsPopoverOpen(false);
    setEditingAdjustment(null);
    setSelectedRange(null);
    showToast('success', 'Segment delivery updated', 'Delivery parameters attached to selected text.');
  };

  const handleDeleteAdjustment = (id: string) => {
    setAdjustments(prev => prev.filter(a => a.id !== id));
    setIsPopoverOpen(false);
    setEditingAdjustment(null);
    setSelectedRange(null);
    showToast('info', 'Adjustment reset', 'Delivery parameters removed for this segment.');
  };

  const charCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lineCount = text.trim() ? text.split('\n').length : 0;

  return (
    <div className="flex flex-col glass rounded-3xl overflow-hidden shadow-2xl w-full h-[520px] relative">
      {/* Editor Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/[0.01]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTabState('edit')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'edit'
                ? 'bg-white/10 text-white'
                : 'text-white/40 hover:text-white/70'
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Manuscript</span>
          </button>
          <button
            onClick={() => {
              setActiveTabState('tune');
              setSelectedRange(null);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer relative ${
              activeTab === 'tune'
                ? 'bg-white/10 text-white'
                : 'text-white/40 hover:text-white/70'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Delivery Tuner</span>
            {adjustments.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 h-4 w-4 bg-white text-[#121212] font-mono text-[9px] font-extrabold flex items-center justify-center rounded-full">
                {adjustments.length}
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Script Writer Launcher */}
          <button
            onClick={() => setIsScriptModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-emerald-400 transition-all cursor-pointer shadow-sm hover:scale-105"
            title="Write script automatically"
          >
            <PenTool className="h-3.5 w-3.5 text-emerald-400" />
            <span>Draft Script</span>
          </button>

          {/* Paste */}
          <button
            onClick={handlePaste}
            className="text-white/30 hover:text-white transition-colors cursor-pointer"
            title="Paste Clipboard"
          >
            <ClipboardPaste className="h-4.5 w-4.5" />
          </button>

          {/* Copy */}
          <button
            onClick={handleCopy}
            className="text-white/30 hover:text-white transition-colors cursor-pointer"
            title="Copy Text"
          >
            <Copy className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="relative flex-grow overflow-hidden flex flex-col bg-[#121212]">
        {activeTab === 'edit' ? (
          <div className="relative w-full h-full flex flex-col">
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => handleTextChange(e.target.value)}
              onSelect={handleTextareaSelect}
              placeholder="Paste or type your manuscript here... Highlight any phrase to adjust pronunciation, emphasis, or breath pauses."
              className="w-full h-full p-6 bg-transparent text-white placeholder:text-white/20 text-sm md:text-base leading-relaxed resize-none focus:outline-none font-sans overflow-y-auto scrollbar-hide"
            />

            {/* Selection Floating Toolbar for Delivery Tuning */}
            {selectedRange && (
              <div className="absolute bottom-6 right-6 z-30 animate-fade-in">
                <button
                  onClick={handleOpenNewTuning}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-2xl shadow-2xl flex items-center gap-2 border border-indigo-400/30 transition-all transform hover:scale-105 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Tune Selection ("{selectedRange.text.slice(0, 18)}{selectedRange.text.length > 18 ? '...' : ''}")</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Delivery Tuner View */
          <div className="w-full h-full p-6 overflow-y-auto scrollbar-hide">
            {text.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-white/30">
                <BookOpen className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-xs">Enter manuscript text first to attach segment delivery parameters.</p>
              </div>
            ) : (
              <div className="text-sm md:text-base leading-loose font-sans text-white/80 whitespace-pre-wrap">
                {getChunks().map((chunk, idx) => {
                  if (chunk.isAdjusted && chunk.adjustment) {
                    const adj = chunk.adjustment;
                    const badges = [];
                    if (adj.pronunciation) badges.push(`Phonetic: "${adj.pronunciation}"`);
                    if (adj.emphasis && adj.emphasis !== 'none') badges.push(`Stress: ${adj.emphasis}`);
                    if (adj.pauseBefore) badges.push(`Pause Pre: ${adj.pauseBefore}s`);
                    if (adj.pauseAfter) badges.push(`Pause Post: ${adj.pauseAfter}s`);
                    if (adj.speed) badges.push(`Rate: ${adj.speed}x`);
                    if (adj.customInstruction) badges.push(`Style: "${adj.customInstruction}"`);

                    return (
                      <span
                        key={idx}
                        onClick={() => handleOpenEditTuning(adj)}
                        className="inline-block relative bg-indigo-500/20 text-indigo-200 border-b-2 border-indigo-400 px-1 py-0.5 rounded cursor-pointer hover:bg-indigo-500/30 transition-all group my-0.5 mx-0.5"
                        title="Click to edit delivery tuning"
                      >
                        {chunk.text}
                        <span className="ml-1 text-[9px] font-mono font-bold bg-indigo-500/40 text-white px-1.5 py-0.5 rounded-full inline-block">
                          {badges.length} directive{badges.length > 1 ? 's' : ''}
                        </span>
                      </span>
                    );
                  }
                  return <span key={idx}>{chunk.text}</span>;
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Editor Footer */}
      <div className="flex items-center justify-between px-6 py-3 border-t border-white/5 bg-white/[0.01] text-xs text-white/40 font-mono">
        <div className="flex items-center gap-4">
          <span>{charCount.toLocaleString()} / {maxChars.toLocaleString()} chars</span>
          <span>{wordCount.toLocaleString()} words</span>
          <span>{lineCount.toLocaleString()} lines</span>
        </div>

        {text.length > 0 && (
          <button
            onClick={handleClear}
            className="text-white/30 hover:text-rose-400 text-xs transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Script Assistant Modal */}
      {isScriptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="glass rounded-3xl max-w-xl w-full p-6 md:p-8 border border-white/10 shadow-2xl flex flex-col gap-6 relative">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                  <PenTool className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">Script Writer</h3>
                  <p className="text-xs text-white/40 mt-0.5">Draft scripts using OpenRouter's free models.</p>
                </div>
              </div>
              <button
                onClick={() => setIsScriptModalOpen(false)}
                className="p-1.5 text-white/40 hover:text-white rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Topic Input */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-white/70 uppercase tracking-wider">
                Topic or Story Idea
              </label>
              <textarea
                value={scriptPrompt}
                onChange={(e) => setScriptPrompt(e.target.value)}
                placeholder="Describe your script topic (e.g., A 30-second promo for an eco-friendly espresso machine emphasizing speed and aroma)..."
                rows={3}
                className="w-full p-3 bg-[#1A1A1A] border border-white/10 text-white placeholder:text-white/20 rounded-xl text-xs focus:border-white/20 focus:outline-none resize-none"
              />
            </div>

            {/* Quick Presets */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                Quick Prompts
              </span>
              <div className="flex flex-wrap gap-2">
                {QUICK_PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setScriptPrompt(p.prompt);
                      setScriptStyle(p.category);
                    }}
                    className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs rounded-xl border border-white/5 transition-all text-left cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Options Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                  Style / Genre
                </label>
                <select
                  value={scriptStyle}
                  onChange={(e) => setScriptStyle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1A1A1A] border border-white/10 text-white rounded-xl text-xs font-semibold focus:outline-none"
                >
                  <option value="Commercial">Commercial Ad</option>
                  <option value="Documentary">Documentary</option>
                  <option value="Storytelling">Storytelling</option>
                  <option value="Conversational">Conversational Podcast</option>
                  <option value="Motivational">Motivational</option>
                  <option value="Educational">Educational</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                  Script Length
                </label>
                <select
                  value={scriptLength}
                  onChange={(e) => setScriptLength(e.target.value as any)}
                  className="w-full px-3 py-2 bg-[#1A1A1A] border border-white/10 text-white rounded-xl text-xs font-semibold focus:outline-none"
                >
                  <option value="short">Short Promo (~100 words)</option>
                  <option value="medium">Standard (~300 words)</option>
                  <option value="long">Extended Narration (~1,000 words)</option>
                  <option value="full_50k">Full Manuscript (Up to 50,000 Chars)</option>
                </select>
              </div>
            </div>

            {/* API Warning if no key */}
            {!apiConfig?.textApiKey && !apiConfig?.apiKey && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0" />
                  <span className="text-xs text-amber-200">An OpenRouter API key is required to draft scripts.</span>
                </div>
                {setActiveTab && (
                  <button
                    onClick={() => {
                      setIsScriptModalOpen(false);
                      setActiveTab('api');
                    }}
                    className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    Configure Key <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/5">
              <button
                type="button"
                onClick={() => setIsScriptModalOpen(false)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/70 text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleGenerateScriptWithAI}
                disabled={isWritingScript || !scriptPrompt.trim()}
                className="btn-primary px-5 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 disabled:opacity-40 transition-all cursor-pointer"
              >
                {isWritingScript ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Writing Script...</span>
                  </>
                ) : (
                  <>
                    <PenTool className="h-4 w-4" />
                    <span>Draft Script</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Popover Modal for Delivery Tuning */}
      {isPopoverOpen && editingAdjustment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass rounded-3xl max-w-md w-full p-6 border border-white/10 shadow-2xl flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                Delivery Parameters
              </h4>
              <button
                onClick={() => setIsPopoverOpen(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="text-xs text-white/60 bg-white/5 p-3 rounded-xl italic">
              "{editingAdjustment.selectedText}"
            </div>

            <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto scrollbar-hide">
              {/* Phonetic */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase tracking-widest font-bold text-white/40">Phonetic Spelling</label>
                <input
                  type="text"
                  value={editingAdjustment.pronunciation || ''}
                  onChange={(e) => setEditingAdjustment({ ...editingAdjustment, pronunciation: e.target.value })}
                  placeholder="e.g. Koh-koh-roh"
                  className="w-full px-3 py-2 bg-[#1A1A1A] border border-white/10 text-white rounded-xl text-xs focus:outline-none"
                />
              </div>

              {/* Stress / Emphasis */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase tracking-widest font-bold text-white/40">Vocal Stress</label>
                <select
                  value={editingAdjustment.emphasis || 'none'}
                  onChange={(e) => setEditingAdjustment({ ...editingAdjustment, emphasis: e.target.value as any })}
                  className="w-full px-3 py-2 bg-[#1A1A1A] border border-white/10 text-white rounded-xl text-xs focus:outline-none"
                >
                  <option value="none">Standard</option>
                  <option value="light">Light Stress</option>
                  <option value="medium">Medium Accent</option>
                  <option value="strong">Strong Emphasis</option>
                </select>
              </div>

              {/* Pauses */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-white/40">Pause Before (s)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={editingAdjustment.pauseBefore || 0}
                    onChange={(e) => setEditingAdjustment({ ...editingAdjustment, pauseBefore: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-[#1A1A1A] border border-white/10 text-white rounded-xl text-xs focus:outline-none font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-white/40">Pause After (s)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={editingAdjustment.pauseAfter || 0}
                    onChange={(e) => setEditingAdjustment({ ...editingAdjustment, pauseAfter: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-[#1A1A1A] border border-white/10 text-white rounded-xl text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Custom Directive */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase tracking-widest font-bold text-white/40">Delivery Style Directive</label>
                <input
                  type="text"
                  value={editingAdjustment.customInstruction || ''}
                  onChange={(e) => setEditingAdjustment({ ...editingAdjustment, customInstruction: e.target.value })}
                  placeholder="e.g. Speak with quiet whisper or dramatic flair"
                  className="w-full px-3 py-2 bg-[#1A1A1A] border border-white/10 text-white rounded-xl text-xs focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/5">
              {editingAdjustment.id ? (
                <button
                  type="button"
                  onClick={() => handleDeleteAdjustment(editingAdjustment.id!)}
                  className="px-3 py-1.5 text-rose-400 hover:text-rose-300 text-xs font-semibold"
                >
                  Remove Directive
                </button>
              ) : <div />}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPopoverOpen(false)}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white/70 text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveAdjustment}
                  className="btn-primary px-4 py-1.5 text-xs rounded-xl"
                >
                  Apply Directive
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
