import { describe, expect, it } from 'vitest';
import { ChatRequestSchema, SpeechRequestSchema } from '@/lib/shared/contracts';
import { estimateWavDurationSeconds, sniffAudioContainer } from '@/lib/server/audio';
import {
  SarvamError,
  callSarvamChat,
  callSarvamSpeech,
  parseMentorModelContent,
} from '@/lib/server/sarvam';
import type { RuntimeConfig } from '@/lib/server/env';

const liveConfig: RuntimeConfig = {
  sarvamApiKey: 'test-only-placeholder-key',
  sarvamModel: 'sarvam-105b',
  sarvamSttModel: 'saaras:v4',
  sarvamTtsModel: 'bulbul:v4-flash',
  sarvamSpeaker: 'simran_en_customer',
  aiEnabled: true,
  allowLiveSmoke: false,
  fixtureMode: false,
  isProduction: false,
};

describe('Contract validation (T02, T11)', () => {
  it('rejects unknown lesson IDs and unexpected extra fields', () => {
    expect(
      ChatRequestSchema.safeParse({
        message: 'Help?',
        language: 'en-IN',
        lessonId: 'unknown/lesson',
        mode: 'explain',
      }).success
    ).toBe(false);

    expect(
      ChatRequestSchema.safeParse({
        message: 'Help?',
        language: 'en-IN',
        lessonId: 'git-github/pull-requests',
        mode: 'explain',
        model: 'evil-model',
      }).success
    ).toBe(false);
  });

  it('rejects code fences and URLs in speech synthesis requests', () => {
    expect(
      SpeechRequestSchema.safeParse({
        text: 'Check https://example.com',
        language: 'en-IN',
      }).success
    ).toBe(false);

    expect(
      SpeechRequestSchema.safeParse({
        text: 'Run ```git status```',
        language: 'en-IN',
      }).success
    ).toBe(false);
  });
});

describe('Audio container sniffing and WAV duration (T05, T11)', () => {
  it('recognizes WebM and rejects arbitrary bytes', () => {
    const webm = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(sniffAudioContainer(webm)).toEqual({ mime: 'audio/webm', extension: 'webm' });
    expect(sniffAudioContainer(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]))).toBeNull();
  });

  it('computes WAV duration accurately from header', () => {
    const buf = new ArrayBuffer(44);
    const view = new DataView(buf);
    const bytes = new Uint8Array(buf);
    bytes.set([0x52, 0x49, 0x46, 0x46], 0); // RIFF
    bytes.set([0x57, 0x41, 0x56, 0x45], 8); // WAVE
    view.setUint32(28, 16000, true); // byteRate = 16000 B/s
    bytes.set([0x64, 0x61, 0x74, 0x61], 36); // data
    view.setUint32(40, 480000, true); // 30 seconds
    expect(estimateWavDurationSeconds(bytes)).toBe(30);
  });
});

describe('Sarvam adapters (T02, T06, T11)', () => {
  it('parses structured JSON replies and falls back to plain prose safely', () => {
    const jsonReply = parseMentorModelContent(
      '{"answer":"Keep git branch exact.","followUp":"Which branch is base?"}',
      'en-IN'
    );
    expect(jsonReply).toEqual({
      answer: 'Keep git branch exact.',
      followUp: 'Which branch is base?',
    });

    const prose = parseMentorModelContent('A pull request asks for review.', 'kn-IN');
    expect(prose.answer).toBe('A pull request asks for review.');
    expect(prose.followUp.length).toBeGreaterThan(0);

    const truncated = parseMentorModelContent(
      '{"answer":"Branch keeps work separate.","followUp":"Which base branch',
      'kn-IN'
    );
    expect(truncated.answer).toBe('Branch keeps work separate.');
    expect(truncated.answer).not.toContain('{"answer"');

    // Exact unclosed JSON string case observed in live Kannada reply
    const unclosed = parseMentorModelContent(
      '{"answer":"ಮೊದಲು, branch ಇಲ್ಲದೆ ಎಲ್ಲಾ changes `main` ನಲ್ಲಿ ಸೇರುತ್ತವೆ.',
      'kn-IN'
    );
    expect(unclosed.answer).toBe('ಮೊದಲು, branch ಇಲ್ಲದೆ ಎಲ್ಲಾ changes main ನಲ್ಲಿ ಸೇರುತ್ತವೆ.');
    expect(unclosed.answer).not.toContain('{"answer"');
    expect(unclosed.answer).not.toContain('`');

    const plainWithFollow = parseMentorModelContent(
      'A branch keeps your changes separate from main.\nFollow-up: Which branch are you working on?',
      'en-IN'
    );
    expect(plainWithFollow.answer).toBe('A branch keeps your changes separate from main.');
    expect(plainWithFollow.followUp).toBe('Which branch are you working on?');

    expect(() => parseMentorModelContent('   ', 'en-IN')).toThrow(SarvamError);
  });

  it('maps 403 and 429 cleanly without leaking keys', async () => {
    await expect(
      callSarvamChat({
        config: liveConfig,
        messages: [{ role: 'user', content: 'hi' }],
        fetchImpl: async () => new Response('secret-internal', { status: 403 }),
      })
    ).rejects.toMatchObject({ status: 503, code: 'UNAVAILABLE' });

    await expect(
      callSarvamSpeech({
        config: liveConfig,
        text: 'Hello learner.',
        language: 'en-IN',
        fetchImpl: async () => new Response('quota', { status: 429 }),
      })
    ).rejects.toMatchObject({ status: 429, code: 'QUOTA', retryable: true });
  });

  it('validates TTS response payload', async () => {
    await expect(
      callSarvamSpeech({
        config: liveConfig,
        text: 'Hello learner.',
        language: 'en-IN',
        fetchImpl: async () => new Response(JSON.stringify({ audios: [] }), { status: 200 }),
      })
    ).rejects.toMatchObject({ status: 502, code: 'BAD_PROVIDER_REPLY' });
  });
});
