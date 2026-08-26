/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ThemeType = 'dark' | 'light' | 'system';

export type NarratorMode =
  | 'neutral'
  | 'storytelling'
  | 'documentary'
  | 'news'
  | 'commercial'
  | 'audiobook'
  | 'conversational'
  | 'cinematic'
  | 'podcast'
  | 'educational'
  | 'calm'
  | 'professional'
  | 'corporate'
  | 'inspirational'
  | 'dramatic'
  | 'mystery'
  | 'suspense'
  | 'horror'
  | 'fantasy'
  | 'children'
  | 'meditation'
  | 'historical'
  | 'sports'
  | 'advertising'
  | 'newsanchor'
  | 'character'
  | 'energetic';

export interface AppSettings {
  theme: ThemeType;
  defaultPlaybackSpeed: number;
  autoPlayGenerated: boolean;
  rememberLastConfig: boolean;
  reduceMotion: boolean;
  compactDensity: boolean;
}

export interface ApiConfig {
  apiKey: string;
  selectedModelId: string;
  connectionState: 'not_configured' | 'checking' | 'connected' | 'invalid_key' | 'network_error' | 'provider_error';
}

export interface Adjustment {
  id: string;
  selectedText: string;
  startChar: number;
  endChar: number;
  pronunciation?: string;
  emphasis?: 'none' | 'light' | 'medium' | 'strong';
  pauseBefore?: number;
  pauseAfter?: number;
  speed?: number;
  customInstruction?: string;
}

export interface HistoryItem {
  id: string;
  text: string;
  modelId: string;
  modelName: string;
  voice: string;
  language: string;
  format: string;
  sampleRate: string;
  speed: number;
  narratorMode?: NarratorMode;
  instructions?: string;
  timestamp: number;
  duration?: number;
  audioUrl?: string;
  fileSize?: string;
  adjustments?: Adjustment[];
  metadataSummary?: string;
}

export interface ModelCapability {
  id: string;
  name: string;
  provider: string;
  voices: { id: string; name: string }[];
  languages: { id: string; name: string }[];
  formats: string[];
  sampleRates: string[];
  supportsSpeed: boolean;
  supportsInstructions: boolean;
  supportsLanguage: boolean;
  description: string;
}

export interface TTSStudioConfig {
  text: string;
  adjustments: Adjustment[];
  selectedModel: ModelCapability;
  voice: string;
  language: string;
  narratorMode: NarratorMode;
  speed: number;
  instructions: string;
  format: string;
  sampleRate: string;
}

export interface BuiltTTSRequest {
  cleanText: string;
  body: Record<string, any>;
  metadataSummary: string;
  appliedDirectives: string[];
  narratorInstruction: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}
