/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Adjustment, ModelCapability } from '../types';

export interface CompiledPayload {
  cleanText: string;
  speechInstructions: string;
  appliedDirectives: string[];
  effectiveSpeed: number;
}

/**
 * Compiles clean manuscript text and translates voice adjustments into model-supported instructions.
 * CRITICAL RULE: cleanText is NEVER modified with Markdown (**), SSML, or UI metadata tags.
 */
export function compileTextAndInstructions(
  text: string,
  adjustments: Adjustment[],
  model?: ModelCapability,
  globalSpeed: number = 1.0,
  narratorInstruction?: string
): CompiledPayload {
  const cleanText = text.trim();
  const appliedDirectives: string[] = [];

  // Sort adjustments by start character for deterministic logging
  const validAdjustments = [...adjustments]
    .filter((adj) => adj.startChar >= 0 && adj.endChar <= text.length)
    .sort((a, b) => a.startChar - b.startChar);

  for (const adj of validAdjustments) {
    const textSegment = cleanText.substring(adj.startChar, adj.endChar) || adj.selectedText;
    if (!textSegment) continue;

    // 1. Phonetic Pronunciation
    if (adj.pronunciation && adj.pronunciation.trim()) {
      appliedDirectives.push(
        `Pronounce "${textSegment}" phonetically as "${adj.pronunciation.trim()}"`
      );
    }

    // 2. Emphasis Styling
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

    // 3. Pause Before
    if (adj.pauseBefore && adj.pauseBefore > 0) {
      appliedDirectives.push(
        `Insert a ${adj.pauseBefore.toFixed(1)}s breath pause immediately before "${textSegment}"`
      );
    }

    // 4. Pause After
    if (adj.pauseAfter && adj.pauseAfter > 0) {
      appliedDirectives.push(
        `Insert a ${adj.pauseAfter.toFixed(1)}s breath pause immediately after "${textSegment}"`
      );
    }

    // 5. Segment Speed
    if (adj.speed && adj.speed !== 1.0) {
      appliedDirectives.push(
        `Speak the segment "${textSegment}" at ${adj.speed.toFixed(1)}x speed tempo`
      );
    }

    // 6. Custom Vocal Guidelines
    if (adj.customInstruction && adj.customInstruction.trim()) {
      appliedDirectives.push(
        `Deliver "${textSegment}" with vocal style: ${adj.customInstruction.trim()}`
      );
    }
  }

  // Build combined instruction string
  const instructionParts: string[] = [];

  if (narratorInstruction && narratorInstruction.trim()) {
    instructionParts.push(`Narrator Profile: ${narratorInstruction.trim()}`);
  }

  if (appliedDirectives.length > 0) {
    instructionParts.push(
      `Vocal Adjustments: ${appliedDirectives.join('. ')}.`
    );
  }

  // Model-level speed support check
  const supportsModelSpeed = model ? model.supportsSpeed : true;
  let effectiveSpeed = globalSpeed;

  if (!supportsModelSpeed && globalSpeed !== 1.0) {
    instructionParts.push(`Overall Delivery Speed: ${globalSpeed.toFixed(1)}x tempo.`);
  }

  return {
    cleanText,
    speechInstructions: instructionParts.join('\n\n'),
    appliedDirectives,
    effectiveSpeed: supportsModelSpeed ? effectiveSpeed : 1.0,
  };
}
