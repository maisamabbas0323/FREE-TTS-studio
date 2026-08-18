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
  | 'conversational';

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
  
  // Separate Text Generation API settings
  textApiKey?: string;
  textModelId?: string;
  textConnectionState?: 'not_configured' | 'checking' | 'connected' | 'invalid_key' | 'network_error' | 'provider_error';
  useSameKeyForText?: boolean;
}

export interface TextModelCapability {
  id: string;
  name: string;
  provider: string;
  description: string;
  isFree: boolean;
}

export interface Adjustment {
  id: string;
  selectedText: string;
  startChar: number;
  endChar: number;
  pronunciation?: string;
  emphasis?: 'none' | 'light' | 'medium' | 'strong';
  pauseBefore?: number; // in seconds
  pauseAfter?: number;  // in seconds
  speed?: number;       // rate (e.g. 0.5 - 2.0)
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
  duration?: number; // in seconds
  audioUrl?: string; // transient in-memory URL
  fileSize?: string; // e.g. "1.2 MB"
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
