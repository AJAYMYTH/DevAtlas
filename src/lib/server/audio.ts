export const MAX_AUDIO_BYTES = 3 * 1024 * 1024; // 3 MiB
export const MAX_AUDIO_DURATION_SECONDS = 25;

export interface SniffedAudio {
  mime: string;
  extension: string;
}

/**
 * Validates audio container magic bytes so untrusted filenames/content-types
 * cannot spoof unsupported uploads.
 */
export function sniffAudioContainer(bytes: Uint8Array): SniffedAudio | null {
  if (bytes.byteLength < 12) return null;

  // WebM / Matroska: 1A 45 DF A3
  if (
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    return { mime: 'audio/webm', extension: 'webm' };
  }

  // OGG: "OggS"
  if (
    bytes[0] === 0x4f &&
    bytes[1] === 0x67 &&
    bytes[2] === 0x67 &&
    bytes[3] === 0x53
  ) {
    return { mime: 'audio/ogg', extension: 'ogg' };
  }

  // WAV: "RIFF"...."WAVE"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x41 &&
    bytes[10] === 0x56 &&
    bytes[11] === 0x45
  ) {
    return { mime: 'audio/wav', extension: 'wav' };
  }

  // MP4 / M4A: ...."ftyp"
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return { mime: 'audio/mp4', extension: 'mp4' };
  }

  // MP3: "ID3" or MPEG frame sync 0xFF 0xE0+
  if (
    (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) ||
    (bytes[0] === 0xff && ((bytes[1] ?? 0) & 0xe0) === 0xe0)
  ) {
    return { mime: 'audio/mpeg', extension: 'mp3' };
  }

  // FLAC: "fLaC"
  if (
    bytes[0] === 0x66 &&
    bytes[1] === 0x4c &&
    bytes[2] === 0x61 &&
    bytes[3] === 0x43
  ) {
    return { mime: 'audio/flac', extension: 'flac' };
  }

  return null;
}

/**
 * Estimates WAV duration directly from header metadata when present.
 * Returns null for variable-bitrate compressed formats (provider enforces 30s hard cap).
 */
export function estimateWavDurationSeconds(bytes: Uint8Array): number | null {
  if (bytes.byteLength < 44) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const byteRate = view.getUint32(28, true);
  if (!byteRate || byteRate <= 0) return null;

  // Locate "data" chunk safely
  let offset = 12;
  while (offset + 8 <= bytes.byteLength) {
    const id = String.fromCharCode(
      bytes[offset] ?? 0,
      bytes[offset + 1] ?? 0,
      bytes[offset + 2] ?? 0,
      bytes[offset + 3] ?? 0
    );
    const size = view.getUint32(offset + 4, true);
    if (id === 'data') {
      return size / byteRate;
    }
    offset += 8 + size + (size % 2);
  }
  return null;
}
