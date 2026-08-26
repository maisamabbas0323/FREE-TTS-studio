/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Maps technical model identifiers to elegant, humanized studio acoustic classifications.
 */
export function humanizeModelName(modelIdOrName: string): string {
  const clean = (modelIdOrName || '').toLowerCase();
  
  if (clean.includes('flux') || clean.includes('deepgram')) {
    return 'Ultra-HD Master Vocal';
  }
  if (clean.includes('kokoro') || clean.includes('hexgrad')) {
    return 'Lossless Studio Acoustic';
  }
  
  return 'HD Reference Vocalist';
}

/**
 * Maps standard technical voice track headers to premium tape deck labels.
 */
export function humanizeVoiceHeader(voiceName: string): string {
  return `${voiceName || 'Artist'} Vocal Recording`;
}
