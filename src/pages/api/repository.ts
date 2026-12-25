import type { APIRoute } from 'astro';
import { RepositoryRequestSchema } from '@/lib/shared/contracts';
import { GitHubFetchError, fetchPublicRepositoryInfo } from '@/lib/server/github';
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

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const started = Date.now();
  const requestId = makeRequestId();

  if (!isAllowedOrigin(request)) {
    return apiError('ORIGIN_DENIED', 'Cross-origin request rejected.', 403, requestId);
  }

  const limit = checkRateLimit('repository', getClientKey(request), 4);
  if (!limit.allowed) {
    return apiError(
      'QUOTA',
      'Too many repository lookups. Try the bundled sample or wait a moment.',
      429,
      requestId,
      true,
      { 'Retry-After': String(limit.retryAfterSeconds) }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await readBoundedJson(request, 4096);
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

  const parsed = RepositoryRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Invalid repository input.';
    return apiError('INVALID_INPUT', firstIssue, 400, requestId);
  }

  try {
    const info = await fetchPublicRepositoryInfo(parsed.data.repo);
    logRouteEvent({
      requestId,
      route: '/api/repository',
      status: 200,
      durationMs: Date.now() - started,
    });
    return jsonResponse(info, 200);
  } catch (err) {
    if (err instanceof GitHubFetchError) {
      logRouteEvent({
        requestId,
        route: '/api/repository',
        status: err.status,
        durationMs: Date.now() - started,
      });
      return apiError(err.code, err.message, err.status, requestId, err.retryable);
    }
    return apiError(
      'BAD_PROVIDER_REPLY',
      "We couldn't read this public repository. Try the bundled sample.",
      502,
      requestId,
      true
    );
  }
};

export const ALL: APIRoute = async () => methodNotAllowed(makeRequestId(), 'POST');
