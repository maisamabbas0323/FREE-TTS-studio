/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ModelCapability } from '../../types';

export const AVAILABLE_MODELS: ModelCapability[] = [
  {
    id: 'hexgrad/kokoro-82m',
    name: 'hexgrad / kokoro-82m',
    provider: 'hexgrad',
    description: 'A powerful, ultra-fast, and open-source 82M parameter text-to-speech engine with highly natural pronunciation.',
    voices: [
      { id: 'af_heart', name: 'Heart (Female)' },
      { id: 'af_bella', name: 'Bella (Female)' },
      { id: 'af_nicole', name: 'Nicole (Female)' },
      { id: 'af_sarah', name: 'Sarah (Female)' },
      { id: 'am_adam', name: 'Adam (Male)' },
      { id: 'am_michael', name: 'Michael (Male)' },
      { id: 'bf_emma', name: 'Emma (British Female)' },
      { id: 'bf_isabella', name: 'Isabella (British Female)' },
      { id: 'bm_george', name: 'George (British Male)' },
      { id: 'bm_lewis', name: 'Lewis (British Male)' }
    ],
    languages: [
      { id: 'en-US', name: 'English (US)' },
      { id: 'en-GB', name: 'English (UK)' },
      { id: 'es-ES', name: 'Spanish (Spain)' },
      { id: 'fr-FR', name: 'French (France)' },
      { id: 'ja-JP', name: 'Japanese (Japan)' },
      { id: 'zh-CN', name: 'Chinese (Simplified)' }
    ],
    formats: ['MP3', 'WAV'],
    sampleRates: ['24000 Hz'],
    supportsSpeed: true,
    supportsInstructions: true,
    supportsLanguage: true
  },
  {
    id: 'deepgram/flux-tts:free',
    name: 'deepgram / flux-tts (Free)',
    provider: 'Deepgram',
    description: 'High-speed, natural English voice synthesis. Available completely for free on OpenRouter (requires zero account balance).',
    voices: [
      { id: 'flux-alexis-en', name: 'Alexis (Female)' },
      { id: 'flux-bree-en', name: 'Bree (Female)' },
      { id: 'flux-elise-en', name: 'Elise (Female)' },
      { id: 'flux-kelsey-en', name: 'Kelsey (Female)' },
      { id: 'flux-sienna-en', name: 'Sienna (Female)' },
      { id: 'flux-bruce-en', name: 'Bruce (Male)' },
      { id: 'flux-cliff-en', name: 'Cliff (Male)' },
      { id: 'flux-jack-en', name: 'Jack (Male)' },
      { id: 'flux-marcus-en', name: 'Marcus (Male)' },
      { id: 'flux-sean-en', name: 'Sean (Male)' }
    ],
    languages: [
      { id: 'en-US', name: 'English (US)' }
    ],
    formats: ['MP3', 'WAV', 'PCM'],
    sampleRates: ['24000 Hz', '16000 Hz'],
    supportsSpeed: false,
    supportsInstructions: false,
    supportsLanguage: false
  }
];

export function getModelCapability(modelId: string): ModelCapability {
  const model = AVAILABLE_MODELS.find((m) => m.id === modelId);
  return model || AVAILABLE_MODELS[0];
}
