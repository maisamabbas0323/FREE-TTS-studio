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
  conversational: 'Deliver with natural, casual, friendly conversational tone.',
  cinematic: 'Adopt a deep, cinematic, epic trailer style. Speak with immense resonance, low pitch, sweeping dramatic weight, and theatrical intensity.',
  podcast: 'Deliver text in a relaxed, casual, and authentic podcast host persona. Sound near-mic, intimate, friendly, and unscripted.',
  educational: 'Speak like an encouraging teacher. Use a patient, slow, instructional, and highly clear voice designed for optimal comprehension.',
  calm: 'Use a gentle, soft, and soothing voice. Reduce vocal sharpness, speak with peace, warmth, and low-stress inflection.',
  professional: 'Speak with high confidence, polished vocabulary posture, and direct, credible vocal structure suitable for authoritative narration.',
  corporate: 'Use a professional, formal, structured executive style. Speak with moderate, confident pacing suitable for corporate events and annual reports.',
  inspirational: 'Infuse your delivery with motivational warmth, visionary optimism, and uplifting, slightly emotional energy designed to inspire audiences.',
  dramatic: 'Deliver text with intense dramatic gravity, emotional weight, and deep theatrical expression to convey high-stakes narrative action.',
  mystery: 'Speak in a low, curious, and highly intriguing tone. Emphasize mystery, shadow, and soft, hushed, deliberate pronunciations.',
  suspense: 'Speak with calculated tension, a slightly breathy and urgent undertone. Pause unpredictably to build a sense of impending action.',
  horror: 'Adopt a chilling, eerie, and gothic delivery. Integrate dark vocal color, whispered tones, and a scary, unsettling pacing.',
  fantasy: 'Speak in a magical, whimsical, and classical voice. Bring elements of epic folklore, ancient wisdom, and light storytelling wonder to the reading.',
  children: 'Use an animated, high-energy, playful, and friendly voice. Make vocal pitch varied and dramatic to engage young audiences with cartoon-like warmth.',
  meditation: 'Deliver text in an extremely slow, mindful, spacious, and deeply tranquil voice. Pause long between sentences to foster deep relaxation.',
  historical: 'Speak in a classic, archival, vintage, and nostalgic style. Sound dignified, wise, and historical as if reading from an ancient chronicle.',
  sports: 'Adopt a rapid-fire, enthusiastic, and high-energy sports commentator voice. Speak with urgency, excitement, and explosive emphasis.',
  advertising: 'Speak in a persuasive, charming, polished, and commercial-ready style. Sound highly marketable, enthusiastic, crisp, and brand-centered.',
  newsanchor: 'Speak like a professional television news anchor. Deliver with formal confidence, impeccable diction, and bold, declarative vocal authority.',
  character: 'Engage distinct theatrical vocal coloring, deep character acting, and narrative role-play flair to bring active dialogue to life.',
  energetic: 'Deliver with high vitality, vibrant tone, fast pacing, and punchy, upbeat emphasis designed to maximize listener adrenaline.'
};

export const NARRATOR_MODE_LABELS: Record<NarratorMode, string> = {
  neutral: 'Standard',
  storytelling: 'Storytelling',
  documentary: 'Documentary',
  news: 'News Broadcast',
  commercial: 'Commercial',
  audiobook: 'Audiobook',
  conversational: 'Conversational',
  cinematic: 'Cinematic',
  podcast: 'Podcast',
  educational: 'Educational',
  calm: 'Calm',
  professional: 'Professional',
  corporate: 'Corporate',
  inspirational: 'Inspirational',
  dramatic: 'Dramatic',
  mystery: 'Mystery',
  suspense: 'Suspense',
  horror: 'Horror',
  fantasy: 'Fantasy',
  children: 'Children',
  meditation: 'Meditation',
  historical: 'Historical',
  sports: 'Sports Commentary',
  advertising: 'Advertising',
  newsanchor: 'News Anchor',
  character: 'Character Narration',
  energetic: 'Energetic'
};

/**
 * Centralized TTS Request Builder.
 * Receives the complete current configuration state and produces the exact request payload sent to OpenRouter.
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
    format,
    sampleRate
  } = config;

  const cleanText = text.trim();

  const validVoices = selectedModel.voices.map((v) => v.id);
  const effectiveVoice = validVoices.includes(voice)
    ? voice
    : selectedModel.voices[0]?.id || voice;

  const voiceName =
    selectedModel.voices.find((v) => v.id === effectiveVoice)?.name || effectiveVoice;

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

  const body: Record<string, any> = {
    model: selectedModel.id,
    input: cleanText,
    voice: effectiveVoice,
    response_format: format.toLowerCase()
  };

  if (selectedModel.supportsSpeed && speed !== 1.0) {
    body.speed = speed;
  }

  if (sampleRate) {
    const rateNum = parseInt(sampleRate.replace(/\s*Hz/i, ''), 10);
    if (!isNaN(rateNum)) {
      body.sample_rate = rateNum;
    }
  }

  if (selectedModel.supportsInstructions && finalInstructionsString.length > 0) {
    body.instructions = finalInstructionsString;
  }

  const modeLabel = NARRATOR_MODE_LABELS[narratorMode] || 'Standard';
  const speedDisplay = `${speed.toFixed(2)}x`;
  const metadataSummary = `${modeLabel} · Voice: ${voiceName} · ${speedDisplay} · ${format.toUpperCase()}`;

  return {
    cleanText,
    body,
    metadataSummary,
    appliedDirectives,
    narratorInstruction
  };
}
