/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Maps technical model identifiers to elegant, humanized studio acoustic classifications.
 */
export function humanizeModelName(modelIdOrName: string): string {
  const clean = (modelIdOrName || '').toLowerCase();
  
  if (clean.includes('eleven') || clean.includes('multilingual')) {
    return 'Lossless Studio Acoustic';
  }
  if (clean.includes('flux') || clean.includes('deepgram')) {
    return 'Ultra-HD Master Vocal';
  }
  if (clean.includes('openai/tts-1-hd')) {
    return 'Cinema Dialogue Grade';
  }
  if (clean.includes('openai') || clean.includes('tts-1')) {
    return 'Warm Studio Vocalist';
  }
  
  // Fallback fallback to high-quality audio classification
  return 'HD Reference Vocalist';
}

/**
 * Maps standard technical voice track headers to premium tape deck labels.
 */
export function humanizeVoiceHeader(voiceName: string): string {
  return `${voiceName || 'Artist'} Vocal Recording`;
}
