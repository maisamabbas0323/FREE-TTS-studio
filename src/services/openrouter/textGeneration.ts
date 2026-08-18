/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TextModelCapability } from '../../types';

export const AVAILABLE_TEXT_MODELS: TextModelCapability[] = [
  {
    id: 'google/gemini-2.5-flash:free',
    name: 'google / gemini-2.5-flash (Free)',
    provider: 'Google',
    description: 'Ultra-fast, highly creative text model perfect for natural speech scripts, podcasts, and commercial copy. Completely free.',
    isFree: true,
  },
  {
    id: 'meta-llama/llama-3.3-70b-instruct:free',
    name: 'meta-llama / llama-3.3-70b (Free)',
    provider: 'Meta',
    description: 'State-of-the-art 70B open model with exceptional storytelling, articulate phrasing, and dramatic dialogue. Completely free.',
    isFree: true,
  },
  {
    id: 'deepseek/deepseek-r1:free',
    name: 'deepseek / deepseek-r1 (Free)',
    provider: 'DeepSeek',
    description: 'Advanced reasoning and script writing model. Excellent for documentaries, educational scripts, and technical narrations.',
    isFree: true,
  },
  {
    id: 'qwen/qwen-2.5-72b-instruct:free',
    name: 'qwen / qwen-2.5-72b (Free)',
    provider: 'Qwen',
    description: 'High-capability 72B parameter model optimized for versatile prose and multilingual voiceover scripts.',
    isFree: true,
  },
  {
    id: 'google/gemini-2.5-flash',
    name: 'google / gemini-2.5-flash',
    provider: 'Google',
    description: 'Standard paid tier Gemini 2.5 Flash for high-concurrency production script writing.',
    isFree: false,
  },
  {
    id: 'openai/gpt-4o-mini',
    name: 'openai / gpt-4o-mini',
    provider: 'OpenAI',
    description: 'Lightweight OpenAI model fine-tuned for structured storytelling, short commercial copy, and voiceovers.',
    isFree: false,
  },
];

export interface ScriptGenParams {
  topicPrompt: string;
  styleCategory?: string; // e.g. Commercial, Documentary, Audiobook, Story, Podcast
  lengthTarget?: 'short' | 'medium' | 'long' | 'full_50k';
  modelId?: string;
  apiKey: string;
}

export class OpenRouterTextService {
  private static BASE_URL = 'https://openrouter.ai/api/v1';

  /**
   * Generates a voiceover script using OpenRouter Chat Completion API
   */
  public static async generateScript(params: ScriptGenParams): Promise<string> {
    const { topicPrompt, styleCategory = 'General Voiceover', lengthTarget = 'medium', modelId = 'google/gemini-2.5-flash:free', apiKey } = params;

    if (!apiKey || !apiKey.trim()) {
      throw new Error('Please set a valid OpenRouter API key in the API Configuration tab.');
    }

    if (!topicPrompt || !topicPrompt.trim()) {
      throw new Error('Please enter a topic or prompt for your script.');
    }

    let wordCountTarget = 'approximately 150-250 words (~1,000 characters)';
    if (lengthTarget === 'short') {
      wordCountTarget = 'approximately 60-100 words (30-second promo)';
    } else if (lengthTarget === 'long') {
      wordCountTarget = 'approximately 800-1,200 words (~5,000 - 8,000 characters)';
    } else if (lengthTarget === 'full_50k') {
      wordCountTarget = 'a comprehensive, in-depth long-form manuscript up to 50,000 characters (approximately 6,000-8,000 words of full detailed narration)';
    }

    const systemPrompt = `You are a professional voiceover scriptwriter crafting a production-ready script for voice synthesis.
Your script should sound natural, rhythmically engaging, articulate, and expressive when read aloud.
CRITICAL RULES:
1. Output ONLY the spoken manuscript text. Do NOT include scene titles, speaker labels (e.g., "Narrator:"), stage directions in brackets, or markdown code blocks.
2. Target length: ${wordCountTarget}.
3. Tone and Style: ${styleCategory}.
4. Keep punctuation clean and deliberate to guide speech pauses.`;

    const userPrompt = `Write a voiceover script based on the following topic or request:
"${topicPrompt.trim()}"`;

    try {
      const response = await fetch(`${this.BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'FREE-TTS studio',
        },
        body: JSON.stringify({
          model: modelId,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        let errorMsg = `Server error (HTTP ${response.status})`;
        try {
          const errData = await response.json();
          if (errData?.error?.message) {
            errorMsg = errData.error.message;
          }
        } catch {
          // ignore json parse error
        }

        if (response.status === 401) {
          throw new Error('Invalid API key. Please verify your OpenRouter API key in the API Configuration tab.');
        } else if (response.status === 402) {
          throw new Error('Insufficient OpenRouter credits. Please select one of our free text models (e.g., "google / gemini-2.5-flash (Free)").');
        } else if (response.status === 429) {
          throw new Error('Rate limit reached. Please wait a moment and try again.');
        }

        throw new Error(errorMsg);
      }

      const data = await response.json();
      let generatedText = data?.choices?.[0]?.message?.content || '';

      if (!generatedText) {
        throw new Error('No script text was returned by the text model.');
      }

      // Clean up markdown code blocks if present
      generatedText = generatedText
        .replace(/^```[a-z]*\n?/i, '')
        .replace(/\n?```$/i, '')
        .trim();

      return generatedText;
    } catch (err: any) {
      if (err instanceof TypeError && err.message.includes('fetch')) {
        throw new Error('Network error connecting to OpenRouter. Please check your internet connection.');
      }
      throw err;
    }
  }

  /**
   * Fast connection test for Text API key
   */
  public static async testTextConnection(apiKey: string, modelId: string = 'google/gemini-2.5-flash:free'): Promise<boolean> {
    if (!apiKey || !apiKey.trim()) return false;

    try {
      const response = await fetch(`${this.BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'FREE-TTS studio',
        },
        body: JSON.stringify({
          model: modelId,
          messages: [{ role: 'user', content: 'Hi' }],
          max_tokens: 5,
        }),
      });

      return response.ok;
    } catch {
      return false;
    }
  }
}
