import type { APIRoute } from 'astro';
import { LanguageSchema, type TranscribeResponse } from '@/lib/shared/contracts';
import {
  MAX_AUDIO_BYTES,
  MAX_AUDIO_DURATION_SECONDS,
  estimateWavDurationSeconds,
  sniffAudioContainer,
} from '@/lib/server/audio';
import { getRuntimeConfig } from '@/lib/server/env';
import { buildFixtureTranscript } from '@/lib/server/fixtures';
import {
  BodyReadError,
  apiError,
  checkRateLimit,
  getClientKey,
  isAllowedOrigin,
  jsonResponse,
  logRouteEvent,
  makeRequestId,
  methodNotAllowed,
  readBoundedBytes,
} from '@/lib/server/http';
import { SarvamError, callSarvamTranscribe } from '@/lib/server/sarvam';

export const prerender = false;

const MAX_MULTIPART_BYTES = MAX_AUDIO_BYTES + 128 * 1024;

export const POST: APIRoute = async ({ request }) => {
  const started = Date.now();
  const requestId = makeRequestId();

  if (!isAllowedOrigin(request)) {
    return apiError('ORIGIN_DENIED', 'Cross-origin request rejected.', 403, requestId);
  }

  const limit = checkRateLimit('transcribe', getClientKey(request), 3);
  if (!limit.allowed) {
    return apiError(
      'QUOTA',
      'Too many transcription requests. Please wait a moment.',
      429,
      requestId,
      true,
      { 'Retry-After': String(limit.retryAfterSeconds) }
    );
  }

  const contentType = request.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('multipart/form-data')) {
    return apiError('UNSUPPORTED_MEDIA', 'Send multipart/form-data with a single audio file.', 415, requestId);
  }

  let bodyBytes: Uint8Array;
  try {
    bodyBytes = await readBoundedBytes(request, MAX_MULTIPART_BYTES);
  } catch (err) {
    if (err instanceof BodyReadError && err.kind === 'too_large') {
      return apiError('TOO_LARGE', 'Audio recording exceeds the 3 MiB limit.', 413, requestId);
    }
    return apiError('INVALID_INPUT', 'Could not read audio upload.', 400, requestId);
  }

  let form: FormData;
  try {
    const parseReq = new Request('http://local.invalid/upload', {
      method: 'POST',
      headers: { 'Content-Type': contentType },
      body: bodyBytes.slice().buffer as ArrayBuffer,
    });
    form = await parseReq.formData();
  } catch {
    return apiError('INVALID_INPUT', 'Malformed multipart form upload.', 400, requestId);
  }

  // Strictly enforce exactly one file upload
  const fileEntries: File[] = [];
  for (const [, value] of form.entries()) {
    if (value instanceof File) {
      fileEntries.push(value);
    }
  }

  if (fileEntries.length !== 1) {
    return apiError(
      'INVALID_INPUT',
      'Upload exactly one audio file.',
      400,
      requestId
    );
  }

  const file = fileEntries[0]!;
  if (file.size === 0) {
    return apiError('INVALID_INPUT', 'Audio recording is empty.', 400, requestId);
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return apiError('TOO_LARGE', 'Audio recording exceeds the 3 MiB limit.', 413, requestId);
  }

  const langEntry = form.get('language');
  let language: 'en-IN' | 'kn-IN' | 'hi-IN' | undefined;
  if (typeof langEntry === 'string' && langEntry.trim()) {
    const parsedLang = LanguageSchema.safeParse(langEntry.trim());
    if (!parsedLang.success) {
      return apiError('INVALID_INPUT', 'Unsupported language code.', 400, requestId);
    }
    language = parsedLang.data;
  }

  const audioBytes = new Uint8Array(await file.arrayBuffer());
  const sniffed = sniffAudioContainer(audioBytes);
  if (!sniffed) {
    return apiError(
      'UNSUPPORTED_MEDIA',
      'Unsupported audio format. Record with WebM/Opus, MP4, OGG, WAV, MP3, or FLAC.',
      415,
      requestId
    );
  }

  if (sniffed.extension === 'wav') {
    const duration = estimateWavDurationSeconds(audioBytes);
    if (duration !== null && duration > MAX_AUDIO_DURATION_SECONDS) {
      return apiError(
        'TOO_LARGE',
        'Audio recording exceeds the 25-second limit.',
        413,
        requestId
      );
    }
  }

  const config = getRuntimeConfig();

  if (config.fixtureMode) {
    const payload: TranscribeResponse = {
      transcript: buildFixtureTranscript(language ?? 'kn-IN'),
      simulated: true,
    };
    logRouteEvent({
      requestId,
      route: '/api/transcribe',
      status: 200,
      durationMs: Date.now() - started,
      model: 'fixture',
      simulated: true,
    });
    return jsonResponse(payload, 200);
  }

  if (!config.aiEnabled || !config.sarvamApiKey) {
    return apiError(
      'UNAVAILABLE',
      'Voice transcription is disabled until configured. You can type your question here.',
      503,
      requestId
    );
  }

  try {
    const transcript = await callSarvamTranscribe({
      config,
      audioBytes,
      mime: sniffed.mime,
      extension: sniffed.extension,
      language,
    });
    logRouteEvent({
      requestId,
      route: '/api/transcribe',
      status: 200,
      durationMs: Date.now() - started,
      model: config.sarvamSttModel,
      simulated: false,
    });
    const payload: TranscribeResponse = { transcript };
    return jsonResponse(payload, 200);
  } catch (err) {
    if (err instanceof SarvamError) {
      logRouteEvent({
        requestId,
        route: '/api/transcribe',
        status: err.status,
        durationMs: Date.now() - started,
      });
      return apiError(err.code, err.message, err.status, requestId, err.retryable);
    }
    return apiError(
      'BAD_PROVIDER_REPLY',
      'Voice transcription failed. You can type your question here.',
      502,
      requestId,
      true
    );
  }
};

export const ALL: APIRoute = async () => methodNotAllowed(makeRequestId(), 'POST');
