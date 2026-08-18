/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Pure client-side audio re-encoding utility.
 * Decodes compressed audio blobs via the browser's Web Audio API and
 * encodes them into high-quality WAV files with custom properties.
 */

export interface ExportPreset {
  id: string;
  name: string;
  description: string;
  sampleRate: number;
  channels: 'mono' | 'stereo' | 'original';
  bitDepth: 8 | 16;
}

export const EXPORT_PRESETS: ExportPreset[] = [
  {
    id: 'original',
    name: 'Original Format',
    description: 'Save in the original source format (typically MP3 / AAC). Best for storage.',
    sampleRate: 0,
    channels: 'original',
    bitDepth: 16
  },
  {
    id: 'wav-cd',
    name: 'Lossless WAV (CD Quality)',
    description: 'High-fidelity 44.1 kHz 16-bit PCM Stereo WAV. Perfect for editing.',
    sampleRate: 44100,
    channels: 'stereo',
    bitDepth: 16
  },
  {
    id: 'wav-studio',
    name: 'Lossless WAV (Studio Voice)',
    description: 'Uncompressed 48 kHz 16-bit PCM Mono. Clean, professional solo track.',
    sampleRate: 48000,
    channels: 'mono',
    bitDepth: 16
  },
  {
    id: 'wav-broadcast',
    name: 'Lossless WAV (Radio Broadcast)',
    description: 'Warm, localized 22.05 kHz 16-bit Mono. Great for podcasts and radio styling.',
    sampleRate: 22050,
    channels: 'mono',
    bitDepth: 16
  },
  {
    id: 'wav-retro',
    name: 'Retro Lo-Fi (8-Bit Telephone)',
    description: 'Resampled 8.0 kHz 8-bit PCM Mono. Classic crunchy retro/telephone effect.',
    sampleRate: 8000,
    channels: 'mono',
    bitDepth: 8
  }
];

/**
 * Convert a given AudioBuffer into a WAV file blob using specified sample rate, channel mixing, and bit depth.
 */
export function encodeWav(
  buffer: AudioBuffer,
  sampleRate: number,
  channelsOption: 'mono' | 'stereo' | 'original',
  bitDepth: 8 | 16
): Blob {
  const originalSampleRate = buffer.sampleRate;
  const targetSampleRate = sampleRate || originalSampleRate;

  // Determine channels
  let numOfChannels = buffer.numberOfChannels;
  if (channelsOption === 'mono') {
    numOfChannels = 1;
  } else if (channelsOption === 'stereo') {
    numOfChannels = Math.max(2, buffer.numberOfChannels); // force stereo
  }

  // Extract source channel data
  const srcChannels: Float32Array[] = [];
  for (let i = 0; i < buffer.numberOfChannels; i++) {
    srcChannels.push(buffer.getChannelData(i));
  }

  // Handle upmixing/downmixing if target channel count differs
  const resampledChannels: Float32Array[] = [];
  for (let c = 0; c < numOfChannels; c++) {
    let srcData = srcChannels[c % buffer.numberOfChannels];

    // If target sample rate differs, perform linear interpolation resampling
    if (targetSampleRate !== originalSampleRate) {
      srcData = resampleChannel(srcData, originalSampleRate, targetSampleRate);
    }
    resampledChannels.push(srcData);
  }

  const lengthOfSamples = resampledChannels[0].length;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numOfChannels * bytesPerSample;
  const dataSize = lengthOfSamples * blockAlign;
  const wavHeaderSize = 44;
  const totalWavSize = wavHeaderSize + dataSize;

  const bufferArray = new ArrayBuffer(totalWavSize);
  const view = new DataView(bufferArray);

  /* RIFF identifier */
  writeString(view, 0, 'RIFF');
  /* file size minus riff metadata (8 bytes) */
  view.setUint32(4, totalWavSize - 8, true);
  /* WAVE format */
  writeString(view, 8, 'WAVE');
  /* format chunk identifier */
  writeString(view, 12, 'fmt ');
  /* format chunk length (PCM is 16 bytes) */
  view.setUint32(16, 16, true);
  /* compression code (1 = uncompressed PCM) */
  view.setUint16(20, 1, true);
  /* channel count */
  view.setUint16(22, numOfChannels, true);
  /* sample rate */
  view.setUint32(24, targetSampleRate, true);
  /* byte rate (sample rate * block align) */
  view.setUint32(28, targetSampleRate * blockAlign, true);
  /* block align */
  view.setUint16(32, blockAlign, true);
  /* bits per sample */
  view.setUint16(34, bitDepth, true);
  /* data chunk identifier */
  writeString(view, 36, 'data');
  /* chunk size */
  view.setUint32(40, dataSize, true);

  // Write audio samples
  let offset = wavHeaderSize;
  for (let i = 0; i < lengthOfSamples; i++) {
    for (let c = 0; c < numOfChannels; c++) {
      const sample = Math.max(-1.0, Math.min(1.0, resampledChannels[c][i]));
      
      if (bitDepth === 8) {
        // 8-bit unsigned PCM: range 0 to 255 (128 is silence)
        const u8Sample = Math.round((sample + 1.0) * 127.5);
        view.setUint8(offset, u8Sample);
        offset += 1;
      } else {
        // 16-bit signed PCM: range -32768 to 32767
        const i16Sample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
        view.setInt16(offset, i16Sample, true);
        offset += 2;
      }
    }
  }

  return new Blob([bufferArray], { type: 'audio/wav' });
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function resampleChannel(data: Float32Array, fromRate: number, toRate: number): Float32Array {
  const ratio = fromRate / toRate;
  const newLength = Math.round(data.length / ratio);
  const result = new Float32Array(newLength);
  
  for (let i = 0; i < newLength; i++) {
    const nextIndex = i * ratio;
    const index = Math.floor(nextIndex);
    const interpolation = nextIndex - index;
    const nextValue = index + 1 < data.length ? data[index + 1] : data[index];
    result[i] = data[index] + interpolation * (nextValue - data[index]);
  }
  return result;
}

/**
 * Re-encode a remote or blob URL into a target WAV blob or original format
 */
export async function reEncodeAudio(
  sourceUrl: string,
  preset: ExportPreset
): Promise<Blob> {
  // If original preset requested, simply download the blob directly
  if (preset.id === 'original') {
    const response = await fetch(sourceUrl);
    return await response.blob();
  }

  // Create AudioContext to decode
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error('Your browser does not support Web Audio APIs required for encoding.');
  }

  const audioCtx = new AudioContextClass();
  try {
    const response = await fetch(sourceUrl);
    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

    return encodeWav(audioBuffer, preset.sampleRate, preset.channels, preset.bitDepth);
  } finally {
    await audioCtx.close();
  }
}
