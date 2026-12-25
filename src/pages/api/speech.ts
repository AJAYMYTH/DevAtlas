import type { APIRoute } from 'astro';
import { SpeechRequestSchema, type SpeechResponse } from '@/lib/shared/contracts';
import { getRuntimeConfig } from '@/lib/server/env';
import { buildFixtureMp3Base64 } from '@/lib/server/fixtures';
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
  readBoundedJson,
} from '@/lib/server/http';
import { SarvamError, callSarvamSpeech } from '@/lib/server/sarvam';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const started = Date.now();
  const requestId = makeRequestId();

  if (!isAllowedOrigin(request)) {
    return apiError('ORIGIN_DENIED', 'Cross-origin request rejected.', 403, requestId);
  }

  const limit = checkRateLimit('speech', getClientKey(request), 3);
  if (!limit.allowed) {
    return apiError(
      'QUOTA',
      'Too many audio playback requests. Please wait a moment.',
      429,
      requestId,
      true,
      { 'Retry-After': String(limit.retryAfterSeconds) }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await readBoundedJson(request, 8192);
  } catch (err) {
    if (err instanceof BodyReadError) {
      if (err.kind === 'too_large') return apiError('TOO_LARGE', err.message, 413, requestId);
      if (err.kind === 'unsupported_media') {
        return apiError('UNSUPPORTED_MEDIA', err.message, 415, requestId);
      }
      return apiError('INVALID_INPUT', err.message, 400, requestId);
    }
    return apiError('INVALID_INPUT', 'Could not read request body.', 400, requestId);
  }

  const parsed = SpeechRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Invalid speech request.';
    return apiError('INVALID_INPUT', firstIssue, 400, requestId);
  }

  const config = getRuntimeConfig();

  if (config.fixtureMode) {
    const payload: SpeechResponse = {
      mime: 'audio/mpeg',
      audioBase64: buildFixtureMp3Base64(),
      simulated: true,
    };
    logRouteEvent({
      requestId,
      route: '/api/speech',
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
      'Voice playback is disabled until configured. The written answer remains available.',
      503,
      requestId
    );
  }

  try {
    const audioBase64 = await callSarvamSpeech({
      config,
      text: parsed.data.text,
      language: parsed.data.language,
    });
    logRouteEvent({
      requestId,
      route: '/api/speech',
      status: 200,
      durationMs: Date.now() - started,
      model: config.sarvamTtsModel,
      simulated: false,
    });
    const payload: SpeechResponse = {
      mime: 'audio/mpeg',
      audioBase64,
    };
    return jsonResponse(payload, 200);
  } catch (err) {
    if (err instanceof SarvamError) {
      logRouteEvent({
        requestId,
        route: '/api/speech',
        status: err.status,
        durationMs: Date.now() - started,
      });
      return apiError(err.code, err.message, err.status, requestId, err.retryable);
    }
    return apiError(
      'BAD_PROVIDER_REPLY',
      'Voice playback failed. The written answer remains available.',
      502,
      requestId,
      true
    );
  }
};

export const ALL: APIRoute = async () => methodNotAllowed(makeRequestId(), 'POST');
