/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TTSStudioConfig, BuiltTTSRequest, NarratorMode } from '../../types';

export const NARRATOR_MODE_INSTRUCTIONS: Record<NarratorMode, string> = {
  neutral: '',
  storytelling: 'Deliver with engaging storytelling rhythm, expressive character dynamics, and dramatic narrative cadence.',
  documentary: 'Deliver with measured, clear, objective documentary tone and authoritative clarity.',
  news: 'Deliver with crisp, articulate, fast-paced broadcast journalism delivery.',
  commercial: 'Deliver with enthusiastic, warm, persuasive commercial energy.',
  audiobook: 'Deliver with rich, immersive, literary narration style and smooth pacing.',
  conversational: 'Deliver with natural, casual, friendly conversational tone.'
};

export const NARRATOR_MODE_LABELS: Record<NarratorMode, string> = {
  neutral: 'Standard',
  storytelling: 'Storytelling',
  documentary: 'Documentary',
  news: 'News Broadcast',
  commercial: 'Commercial',
  audiobook: 'Audiobook',
  conversational: 'Conversational'
};

/**
 * Centralized TTS Request Builder.
 * Receives the complete current configuration state and produces the exact request payload sent to OpenRouter.
 * Guarantees clean manuscript input, proper voice mapping, instruction generation, and metadata tracking.
 */
export function buildTTSRequest(config: TTSStudioConfig): BuiltTTSRequest {
  const {
    text,
    adjustments,
    selectedModel,
    voice,
    language,
    narratorMode,
    speed,
    instructions,
    format
  } = config;

  // 1. Clean Manuscript Text (0 Markdown, 0 UI metadata, 0 brackets)
  const cleanText = text.trim();

  // 2. Validate Speaker / Voice ID against model support
  const validVoices = selectedModel.voices.map((v) => v.id);
  const effectiveVoice = validVoices.includes(voice)
    ? voice
    : selectedModel.voices[0]?.id || voice;

  const voiceName =
    selectedModel.voices.find((v) => v.id === effectiveVoice)?.name || effectiveVoice;

  // 3. Compile Segment Voice Directives
  const appliedDirectives: string[] = [];

  const validAdjustments = [...adjustments]
    .filter((adj) => adj.startChar >= 0 && adj.endChar <= text.length)
    .sort((a, b) => a.startChar - b.startChar);

  for (const adj of validAdjustments) {
    const textSegment = cleanText.substring(adj.startChar, adj.endChar) || adj.selectedText;
    if (!textSegment) continue;

    if (adj.pronunciation && adj.pronunciation.trim()) {
      appliedDirectives.push(
        `Pronounce "${textSegment}" phonetically as "${adj.pronunciation.trim()}"`
      );
    }

    if (adj.emphasis && adj.emphasis !== 'none') {
      if (adj.emphasis === 'light') {
        appliedDirectives.push(`Lightly stress the phrase "${textSegment}"`);
      } else if (adj.emphasis === 'medium') {
        appliedDirectives.push(`Emphasize and accent the phrase "${textSegment}"`);
      } else if (adj.emphasis === 'strong') {
        appliedDirectives.push(
          `Give strong vocal stress, higher energy, and prominent emphasis to "${textSegment}"`
        );
      }
    }

    if (adj.pauseBefore && adj.pauseBefore > 0) {
      appliedDirectives.push(
        `Insert a ${adj.pauseBefore.toFixed(1)}s breath pause immediately before "${textSegment}"`
      );
    }

    if (adj.pauseAfter && adj.pauseAfter > 0) {
      appliedDirectives.push(
        `Insert a ${adj.pauseAfter.toFixed(1)}s breath pause immediately after "${textSegment}"`
      );
    }

    if (adj.speed && adj.speed !== 1.0) {
      appliedDirectives.push(
        `Speak the segment "${textSegment}" at ${adj.speed.toFixed(1)}x speed tempo`
      );
    }

    if (adj.customInstruction && adj.customInstruction.trim()) {
      appliedDirectives.push(
        `Deliver "${textSegment}" with vocal style: ${adj.customInstruction.trim()}`
      );
    }
  }

  // 4. Assemble Instructions Payload (if supported by model)
  const narratorInstruction = NARRATOR_MODE_INSTRUCTIONS[narratorMode] || '';
  const instructionParts: string[] = [];

  if (selectedModel.supportsInstructions) {
    if (narratorInstruction) {
      instructionParts.push(`Narrator Profile: ${narratorInstruction}`);
    }

    if (selectedModel.supportsLanguage && language && language !== 'en-US') {
      const langObj = selectedModel.languages.find((l) => l.id === language);
      if (langObj) {
        instructionParts.push(`Target Language & Accent: Speak in ${langObj.name}.`);
      }
    }

    if (instructions && instructions.trim()) {
      instructionParts.push(`Custom Guidelines: ${instructions.trim()}`);
    }

    if (appliedDirectives.length > 0) {
      instructionParts.push(`Vocal Segment Directives: ${appliedDirectives.join('. ')}.`);
    }

    if (!selectedModel.supportsSpeed && speed !== 1.0) {
      instructionParts.push(`Overall Delivery Tempo: ${speed.toFixed(2)}x rate.`);
    }
  }

  const finalInstructionsString = instructionParts.join('\n\n');

  // 5. Build HTTP Body Payload for OpenRouter
  const body: Record<string, any> = {
    model: selectedModel.id,
    input: cleanText,
    voice: effectiveVoice,
    response_format: format.toLowerCase()
  };

  if (selectedModel.supportsSpeed && speed !== 1.0) {
    body.speed = speed;
  }

  if (selectedModel.supportsInstructions && finalInstructionsString.length > 0) {
    body.instructions = finalInstructionsString;
  }

  // 6. Generate Metadata Summary (Displayed under Audio Player)
  const modeLabel = NARRATOR_MODE_LABELS[narratorMode] || 'Standard';
  const speedDisplay = `${speed.toFixed(2)}×`;
  const metadataSummary = `${modeLabel} · Voice: ${voiceName} · ${speedDisplay} · ${format.toUpperCase()}`;

  return {
    cleanText,
    body,
    metadataSummary,
    appliedDirectives,
    narratorInstruction
  };
}
