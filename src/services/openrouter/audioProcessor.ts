/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ProcessedAudioResult {
  blob: Blob;
  mimeType: string;
  sizeStr: string;
}

/**
 * Decode base64 string to Uint8Array
 */
export function base64ToUint8Array(base64Str: string): Uint8Array {
  // Remove data URI prefix if present
  const cleanStr = base64Str.replace(/^data:audio\/[a-zA-Z0-9-+.]+;base64,/i, '').trim();
  const binaryString = window.atob(cleanStr);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Helper to write ASCII string to DataView
 */
function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

/**
 * Wrap raw PCM bytes in a standard 44-byte WAV header
 */
export function pcmToWav(
  pcmBytes: Uint8Array,
  sampleRate = 24000,
  numChannels = 1,
  bitsPerSample = 16
): Uint8Array {
  const headerLength = 44;
  const dataLength = pcmBytes.length;
  const buffer = new ArrayBuffer(headerLength + dataLength);
  const view = new DataView(buffer);

  // RIFF
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  // WAVE
  writeString(view, 8, 'WAVE');
  // fmt 
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
  view.setUint16(20, 1, true);  // AudioFormat (1 for PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true); // ByteRate
  view.setUint16(32, numChannels * (bitsPerSample / 8), true); // BlockAlign
  view.setUint16(34, bitsPerSample, true);
  // data
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  // Copy PCM data
  new Uint8Array(buffer, headerLength).set(pcmBytes);

  return new Uint8Array(buffer);
}

/**
 * Detect format from magic bytes
 */
export function detectAudioFormat(bytes: Uint8Array): { mimeType: string; isText: boolean } {
  if (bytes.length < 4) {
    return { mimeType: 'audio/mpeg', isText: false };
  }

  // Check if text/JSON (starts with '{' 0x7B or '[' 0x5B or '<' 0x3C)
  const firstByte = bytes[0];
  if (firstByte === 0x7B || firstByte === 0x5B || firstByte === 0x3C) {
    return { mimeType: 'text/plain', isText: true };
  }

  // WAV: 'RIFF'
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
    return { mimeType: 'audio/wav', isText: false };
  }

  // MP3 ID3: 'ID3'
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    return { mimeType: 'audio/mpeg', isText: false };
  }

  // MP3 Frame Sync: 0xFF 0xFB, 0xFF 0xF3, 0xFF 0xF2, 0xFF 0xE3
  if (bytes[0] === 0xFF && (bytes[1] & 0xE0) === 0xE0) {
    return { mimeType: 'audio/mpeg', isText: false };
  }

  // OGG: 'OggS'
  if (bytes[0] === 0x4F && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) {
    return { mimeType: 'audio/ogg', isText: false };
  }

  // FLAC: 'fLaC'
  if (bytes[0] === 0x66 && bytes[1] === 0x4C && bytes[2] === 0x61 && bytes[3] === 0x43) {
    return { mimeType: 'audio/flac', isText: false };
  }

  // Fallback to MP3 or raw PCM wrap if unrecognized binary
  return { mimeType: 'audio/mpeg', isText: false };
}

/**
 * Process a raw Response arrayBuffer from OpenRouter into a clean audio Uint8Array
 */
export async function processResponseBuffer(buffer: ArrayBuffer): Promise<{ data: Uint8Array; mimeType: string }> {
  const bytes = new Uint8Array(buffer);
  if (bytes.length === 0) {
    throw new Error('Received empty audio payload from provider endpoint.');
  }

  const { mimeType, isText } = detectAudioFormat(bytes);

  // If payload is text or JSON string response
  if (isText) {
    const textDecoder = new TextDecoder('utf-8');
    const textContent = textDecoder.decode(bytes);

    try {
      const json = JSON.parse(textContent);

      // Check if JSON error message
      if (json.error) {
        const msg = typeof json.error === 'string' ? json.error : json.error.message || JSON.stringify(json.error);
        throw new Error(msg);
      }

      // Check for base64 encoded audio field
      const b64Field = json.audio || json.speech || json.b64_json || json.data?.[0]?.b64_json || json.data?.[0]?.audio;
      if (b64Field && typeof b64Field === 'string') {
        const decodedBytes = base64ToUint8Array(b64Field);
        const format = detectAudioFormat(decodedBytes);
        if (format.isText) {
          throw new Error('Base64 field did not contain valid audio data.');
        }
        return { data: decodedBytes, mimeType: format.mimeType };
      }

      throw new Error(`TTS provider returned JSON instead of binary audio: ${textContent.substring(0, 150)}`);
    } catch (e: any) {
      if (e.message && !e.message.includes('JSON')) {
        throw e;
      }
      throw new Error(`Received unplayable text response: ${textContent.substring(0, 150)}`);
    }
  }

  return { data: bytes, mimeType };
}

/**
 * Merge multiple audio Uint8Array buffers into a single playable Blob
 */
export function mergeAudioBuffers(chunks: { data: Uint8Array; mimeType: string }[]): ProcessedAudioResult {
  if (chunks.length === 0) {
    throw new Error('No audio chunks available to synthesize.');
  }

  const primaryMime = chunks[0].mimeType || 'audio/mpeg';

  // Handling WAV chunk merging
  if (primaryMime === 'audio/wav') {
    const pcmParts: Uint8Array[] = [];
    let sampleRate = 24000;
    let numChannels = 1;
    let bitsPerSample = 16;

    for (const chunk of chunks) {
      const bytes = chunk.data;
      // Check if chunk starts with 44-byte WAV header
      if (bytes.length > 44 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        numChannels = view.getUint16(22, true) || 1;
        sampleRate = view.getUint32(24, true) || 24000;
        bitsPerSample = view.getUint16(34, true) || 16;
        // Strip 44-byte WAV header and keep pure PCM payload
        pcmParts.push(bytes.subarray(44));
      } else {
        pcmParts.push(bytes);
      }
    }

    // Combine all PCM parts
    const totalPcmLen = pcmParts.reduce((acc, p) => acc + p.length, 0);
    const combinedPcm = new Uint8Array(totalPcmLen);
    let offset = 0;
    for (const p of pcmParts) {
      combinedPcm.set(p, offset);
      offset += p.length;
    }

    // Write fresh WAV header wrapping combined PCM
    const masterWav = pcmToWav(combinedPcm, sampleRate, numChannels, bitsPerSample);
    const masterBlob = new Blob([masterWav.buffer], { type: 'audio/wav' });

    const sizeInMB = masterBlob.size / (1024 * 1024);
    const sizeStr = sizeInMB < 0.1 ? `${(masterBlob.size / 1024).toFixed(1)} KB` : `${sizeInMB.toFixed(2)} MB`;

    return { blob: masterBlob, mimeType: 'audio/wav', sizeStr };
  }

  // Handling MP3 / OGG / FLAC / AAC chunk merging
  const rawBuffers = chunks.map((c) => c.data.buffer);
  const masterBlob = new Blob(rawBuffers, { type: primaryMime });

  const sizeInMB = masterBlob.size / (1024 * 1024);
  const sizeStr = sizeInMB < 0.1 ? `${(masterBlob.size / 1024).toFixed(1)} KB` : `${sizeInMB.toFixed(2)} MB`;

  return { blob: masterBlob, mimeType: primaryMime, sizeStr };
}
