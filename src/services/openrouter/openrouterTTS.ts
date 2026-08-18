/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { processResponseBuffer, mergeAudioBuffers } from './audioProcessor';

export interface SpeechRequestParams {
  model: string;
  input: string;
  voice: string;
  response_format: string;
  speed?: number;
  instructions?: string;
  [key: string]: any;
}

export interface ChunkAudioData {
  data: Uint8Array;
  mimeType: string;
}

/**
 * Utility to split long manuscript scripts into sentence/paragraph boundary chunks
 */
export function splitTextIntoChunks(text: string, maxChunkLength: number = 800): string[] {
  if (text.length <= maxChunkLength) {
    return [text];
  }

  const chunks: string[] = [];
  const paragraphs = text.split(/(\n\s*\n)/);
  let currentChunk = '';

  for (const para of paragraphs) {
    if ((currentChunk + para).length <= maxChunkLength) {
      currentChunk += para;
    } else {
      if (currentChunk.trim().length > 0) {
        chunks.push(currentChunk.trim());
        currentChunk = '';
      }

      if (para.length > maxChunkLength) {
        const sentences = para.match(/[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g) || [para];
        for (const sentence of sentences) {
          if ((currentChunk + sentence).length <= maxChunkLength) {
            currentChunk += sentence;
          } else {
            if (currentChunk.trim().length > 0) {
              chunks.push(currentChunk.trim());
              currentChunk = '';
            }
            if (sentence.length > maxChunkLength) {
              let pos = 0;
              while (pos < sentence.length) {
                const sub = sentence.slice(pos, pos + maxChunkLength);
                chunks.push(sub.trim());
                pos += maxChunkLength;
              }
              currentChunk = '';
            } else {
              currentChunk = sentence;
            }
          }
        }
      } else {
        currentChunk = para;
      }
    }
  }

  if (currentChunk.trim().length > 0) {
    chunks.push(currentChunk.trim());
  }

  return chunks.filter((c) => c.length > 0);
}

export class OpenRouterTTSService {
  private static BASE_URL = 'https://openrouter.ai/api/v1';

  /**
   * Fetches a single HTTP POST speech chunk from OpenRouter
   */
  private static async fetchSingleChunk(
    apiKey: string,
    params: SpeechRequestParams | Record<string, any>
  ): Promise<ChunkAudioData> {
    const response = await fetch(`${this.BASE_URL}/audio/speech`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey.trim()}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'FREE-TTS studio',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      let errorMessage = `Server error (HTTP ${response.status})`;
      try {
        const errorJson = await response.json();
        if (errorJson?.error?.message) {
          errorMessage = errorJson.error.message;
        } else if (errorJson?.description) {
          errorMessage = errorJson.description;
        }
      } catch {
        try {
          const errorText = await response.text();
          if (errorText) errorMessage = errorText.substring(0, 150);
        } catch {
          // Ignore
        }
      }

      const lowerMessage = errorMessage.toLowerCase();

      if (response.status === 413 || lowerMessage.includes('413') || lowerMessage.includes('payload too large')) {
        throw new Error('HTTP_413_PAYLOAD_TOO_LARGE');
      } else if (response.status === 402 || lowerMessage.includes('credit') || lowerMessage.includes('balance') || lowerMessage.includes('payment required')) {
        throw new Error('Insufficient OpenRouter credits. Please top up your OpenRouter balance or select a free TTS model in settings.');
      } else if (response.status === 401) {
        throw new Error('Your OpenRouter API key was rejected. Please check the key in API Configuration and try again.');
      } else if (response.status === 429) {
        throw new Error('Rate limit reached. Please wait a moment before trying again.');
      }

      throw new Error(errorMessage);
    }

    const buffer = await response.arrayBuffer();
    return await processResponseBuffer(buffer);
  }

  /**
   * Process chunk with adaptive size reduction on HTTP 413 error
   */
  private static async processChunkWithAdaptiveFallback(
    apiKey: string,
    baseParams: SpeechRequestParams | Record<string, any>,
    textChunk: string,
    targetChunkSize: number = 800
  ): Promise<ChunkAudioData[]> {
    const subChunks = splitTextIntoChunks(textChunk, targetChunkSize);
    const audioChunks: ChunkAudioData[] = [];

    for (const sub of subChunks) {
      const chunkParams = {
        ...baseParams,
        input: sub,
      };

      try {
        const chunkData = await this.fetchSingleChunk(apiKey, chunkParams);
        audioChunks.push(chunkData);
      } catch (err: any) {
        if (err.message === 'HTTP_413_PAYLOAD_TOO_LARGE') {
          if (targetChunkSize > 200 && sub.length > 150) {
            const smallerChunkSize = Math.max(150, Math.floor(targetChunkSize / 2));
            const fallbackParams = { ...baseParams };
            if (fallbackParams.instructions && fallbackParams.instructions.length > 250) {
              fallbackParams.instructions = fallbackParams.instructions.substring(0, 250);
            }

            const smallerChunks = await this.processChunkWithAdaptiveFallback(
              apiKey,
              fallbackParams,
              sub,
              smallerChunkSize
            );
            audioChunks.push(...smallerChunks);
          } else {
            try {
              const { instructions, ...strippedParams } = baseParams;
              const chunkData = await this.fetchSingleChunk(apiKey, { ...strippedParams, input: sub });
              audioChunks.push(chunkData);
            } catch {
              throw new Error(
                'The text segment is too large for the selected TTS provider model (HTTP 413 Payload Too Large). Please select a different TTS model or reduce segment length.'
              );
            }
          }
        } else {
          throw err;
        }
      }
    }

    return audioChunks;
  }

  /**
   * Generates speech from text using the OpenRouter TTS endpoint with automatic chunking and 413 adaptive retry
   */
  public static async generateSpeech(
    apiKey: string,
    params: SpeechRequestParams | Record<string, any>,
    onProgress?: (current: number, total: number) => void
  ): Promise<{ blob: Blob; size: string }> {
    if (!apiKey) {
      throw new Error('API key is required. Please set it in the API Configuration tab.');
    }

    if (!params.input || typeof params.input !== 'string' || params.input.trim().length === 0) {
      throw new Error('Please enter some text to generate speech.');
    }

    try {
      const fullText = params.input.trim();
      const initialChunks = splitTextIntoChunks(fullText, 800);
      const masterChunks: ChunkAudioData[] = [];

      for (let i = 0; i < initialChunks.length; i++) {
        if (onProgress) {
          onProgress(i + 1, initialChunks.length);
        }

        const chunkData = await this.processChunkWithAdaptiveFallback(
          apiKey,
          params,
          initialChunks[i],
          800
        );
        masterChunks.push(...chunkData);
      }

      if (masterChunks.length === 0) {
        throw new Error('No audio was generated.');
      }

      const merged = mergeAudioBuffers(masterChunks);

      return { blob: merged.blob, size: merged.sizeStr };
    } catch (error: any) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error. Failed to reach OpenRouter. Please check your internet connection.');
      }
      throw error;
    }
  }

  /**
   * Tests whether an API key is valid using a fast and cost-free /models endpoint check
   */
  public static async testConnection(apiKey: string): Promise<boolean> {
    if (!apiKey) {
      throw new Error('API key is empty.');
    }

    try {
      const response = await fetch(`${this.BASE_URL}/models`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey.trim()}`,
          'HTTP-Referer': window.location.origin,
          'X-Title': 'FREE-TTS studio',
        },
      });

      if (response.status === 401) {
        throw new Error('Unauthorized: Invalid API key.');
      }

      return response.ok;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to connect to OpenRouter API.');
    }
  }
}
