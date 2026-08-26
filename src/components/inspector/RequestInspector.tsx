/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Terminal, Copy, Check, X, Code, Sliders, ShieldCheck } from 'lucide-react';
import { ModelCapability, Adjustment, NarratorMode } from '../../types';
import { NARRATOR_MODE_INSTRUCTIONS } from '../../services/openrouter/requestBuilder';

interface RequestInspectorProps {
  isOpen: boolean;
  onClose: () => void;
  cleanText: string;
  selectedModel: ModelCapability;
  voice: string;
  format: string;
  sampleRate: string;
  speed: number;
  instructions: string;
  narratorMode: NarratorMode;
  adjustments: Adjustment[];
  appliedDirectives: string[];
  apiKeyProvided: boolean;
}

export const RequestInspector: React.FC<RequestInspectorProps> = ({
  isOpen,
  onClose,
  cleanText,
  selectedModel,
  voice,
  format,
  sampleRate,
  speed,
  instructions,
  narratorMode,
  adjustments,
  appliedDirectives,
  apiKeyProvided,
}) => {
  const [copied, setCopied] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Focus trap: focus first focusable element when opened, trap tab inside
  useEffect(() => {
    if (isOpen && closeButtonRef.current) {
      closeButtonRef.current.focus();
    }
  }, [isOpen]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
      return;
    }
    if (e.key === 'Tab' && modalRef.current) {
      const focusable = modalRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const narratorInstruction = NARRATOR_MODE_INSTRUCTIONS[narratorMode] || '';

  const compiledInstructions: string[] = [];
  if (selectedModel.supportsInstructions) {
    if (narratorInstruction) {
      compiledInstructions.push(`Narrator Profile: ${narratorInstruction}`);
    }
    if (instructions && instructions.trim()) {
      compiledInstructions.push(`Custom Guidelines: ${instructions.trim()}`);
    }
    if (appliedDirectives.length > 0) {
      compiledInstructions.push(`Vocal Segment Directives: ${appliedDirectives.join('. ')}.`);
    }
    if (!selectedModel.supportsSpeed && speed !== 1.0) {
      compiledInstructions.push(`Overall Delivery Tempo: ${speed.toFixed(2)}x rate.`);
    }
  }

  const compiledInstructionsString = compiledInstructions.join('\n\n');

  const requestBody: Record<string, any> = {
    model: selectedModel.id,
    input: cleanText,
    voice: voice,
    response_format: format.toLowerCase(),
  };

  if (selectedModel.supportsSpeed && speed !== 1.0) {
    requestBody.speed = speed;
  }

  if (sampleRate) {
    const rateNum = parseInt(sampleRate.replace(/\s*Hz/i, ''), 10);
    if (!isNaN(rateNum)) {
      requestBody.sample_rate = rateNum;
    }
  }

  if (compiledInstructionsString.length > 0) {
    requestBody.instructions = compiledInstructionsString;
  }

  const rawJsonPreview = JSON.stringify(requestBody, null, 2);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(rawJsonPreview);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[9999] overflow-y-auto" role="dialog" aria-modal="true" aria-label="API Request Inspector">
      <div ref={modalRef} className="bg-[#12141A] border border-white/10 rounded-3xl w-full max-w-2xl shadow-2xl p-6 md:p-8 flex flex-col gap-6 my-auto relative max-h-[90vh] overflow-y-auto scrollbar-hide">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white">
              <Terminal className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white tracking-wide">
                  API Request Inspector
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold uppercase">
                  Audit Ready
                </span>
              </div>
              <span className="text-[11px] text-white/40 mt-0.5">
                Verify clean text payload and model voice parameters
              </span>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="text-white/40 hover:text-white transition-colors p-2 rounded-xl hover:bg-white/5 cursor-pointer"
            aria-label="Close inspector"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center justify-between p-3.5 bg-white/[0.02] border border-white/5 rounded-2xl">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="text-xs text-white/70">
              API Key: <code className="text-emerald-400 font-mono text-[11px]">Secured server-side via Supabase proxy</code>
            </span>
          </div>
          <span className="text-[10px] uppercase font-mono font-bold text-white/30">
            {apiKeyProvided ? 'Configured' : 'Missing'}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 flex items-center gap-1.5">
              <Code className="h-3.5 w-3.5 text-white/40" />
              <span>Clean Text Sent To Provider ("input")</span>
            </label>
            <span className="text-[10px] font-mono text-emerald-400">
              {cleanText.length} chars · 0 Markdown
            </span>
          </div>
          <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-4 text-xs font-mono text-white/90 leading-relaxed max-h-[140px] overflow-y-auto scrollbar-hide select-text">
            {cleanText || <span className="text-white/20 italic">No manuscript text entered</span>}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white/[0.02] border border-white/5 p-3 rounded-2xl flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">Model ID</span>
            <span className="text-xs font-semibold text-white/90 truncate" title={selectedModel.id}>
              {selectedModel.name}
            </span>
          </div>

          <div className="bg-white/[0.02] border border-white/5 p-3 rounded-2xl flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">Voice ID</span>
            <span className="text-xs font-semibold text-white/90 truncate">{voice}</span>
          </div>

          <div className="bg-white/[0.02] border border-white/5 p-3 rounded-2xl flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">Speed Tempo</span>
            <span className="text-xs font-semibold text-white/90">
              {selectedModel.supportsSpeed ? `${speed}x (Native)` : '1.0x (Instruction)'}
            </span>
          </div>

          <div className="bg-white/[0.02] border border-white/5 p-3 rounded-2xl flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">Format</span>
            <span className="text-xs font-semibold text-white/90">{format} ({sampleRate})</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-white/50 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5 text-white/40" />
              <span>Applied Voice Directives ({appliedDirectives.length})</span>
            </span>
            <span className="text-white/30 font-mono text-[10px]">
              Translated for {selectedModel.provider}
            </span>
          </label>

          {appliedDirectives.length > 0 ? (
            <div className="flex flex-col gap-2 bg-[#1A1A1A] border border-white/10 rounded-2xl p-3.5 max-h-[120px] overflow-y-auto scrollbar-hide">
              {appliedDirectives.map((dir, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-white/80">
                  <span className="text-emerald-400 font-bold text-[10px] mt-0.5">·</span>
                  <span>{dir}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-white/30 italic p-3.5 bg-white/[0.02] border border-white/5 rounded-2xl text-center">
              No segment voice adjustments active. Generation will use clean text with default narrator parameters.
            </div>
          )}
        </div>

        {compiledInstructionsString.length > 0 && (
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/50">
              Compiled Instructions String (Actual Content Sent)
            </label>
            <div className="bg-[#0A0C0E] border border-white/10 rounded-2xl p-4 text-[11px] font-mono text-amber-300/80 whitespace-pre-wrap max-h-[140px] overflow-y-auto scrollbar-hide leading-relaxed">
              {compiledInstructionsString}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold uppercase tracking-widest text-white/50">
              Raw HTTP POST Payload (JSON)
            </label>
            <button
              onClick={handleCopyJson}
              className="flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 rounded-lg text-[10px] font-mono transition-all cursor-pointer"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>
          </div>
          <pre className="bg-[#0A0C0E] border border-white/10 rounded-2xl p-4 text-xs font-mono text-emerald-300/90 overflow-x-auto scrollbar-hide">
            {rawJsonPreview}
          </pre>
        </div>

        <div className="border-t border-white/5 pt-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white text-black font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-white/90 transition-all cursor-pointer"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
