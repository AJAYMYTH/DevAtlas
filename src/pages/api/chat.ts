import type { APIRoute } from 'astro';
import { ChatRequestSchema } from '@/lib/shared/contracts';
import { getRuntimeConfig } from '@/lib/server/env';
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
import { runMentorTurn } from '@/lib/server/mentor';
import { SarvamError } from '@/lib/server/sarvam';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const started = Date.now();
  const requestId = makeRequestId();

  if (!isAllowedOrigin(request)) {
    return apiError('ORIGIN_DENIED', 'Cross-origin request rejected.', 403, requestId);
  }

  const limit = checkRateLimit('chat', getClientKey(request), 6);
  if (!limit.allowed) {
    return apiError(
      'QUOTA',
      'Too many mentor requests. Please wait a moment and try again.',
      429,
      requestId,
      true,
      { 'Retry-After': String(limit.retryAfterSeconds) }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await readBoundedJson(request, 16_384);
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

  const parsed = ChatRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Invalid chat request.';
    return apiError('INVALID_INPUT', firstIssue, 400, requestId);
  }

  const config = getRuntimeConfig();

  try {
    const reply = await runMentorTurn({ input: parsed.data, config });
    logRouteEvent({
      requestId,
      route: '/api/chat',
      status: 200,
      durationMs: Date.now() - started,
      model: reply.simulated ? 'fixture' : config.sarvamModel,
      tools: reply.toolsUsed,
      simulated: Boolean(reply.simulated),
    });
    return jsonResponse(reply, 200);
  } catch (err) {
    if (err instanceof SarvamError) {
      logRouteEvent({
        requestId,
        route: '/api/chat',
        status: err.status,
        durationMs: Date.now() - started,
      });
      return apiError(err.code, err.message, err.status, requestId, err.retryable);
    }
    logRouteEvent({
      requestId,
      route: '/api/chat',
      status: 502,
      durationMs: Date.now() - started,
    });
    return apiError(
      'BAD_PROVIDER_REPLY',
      'Mentor is temporarily unavailable. Keep reading the lesson and try again.',
      502,
      requestId,
      true
    );
  }
};

export const ALL: APIRoute = async () => methodNotAllowed(makeRequestId(), 'POST');
