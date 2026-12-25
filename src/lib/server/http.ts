import crypto from 'node:crypto';
import type { ApiErrorCode, ErrorResponse } from '@/lib/shared/contracts';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export function makeRequestId(): string {
  return crypto.randomUUID().slice(0, 12);
}

export function jsonResponse(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...NO_STORE_HEADERS,
      ...extraHeaders,
    },
  });
}

export function apiError(
  code: ApiErrorCode,
  message: string,
  status: number,
  requestId: string,
  retryable = false,
  extraHeaders?: Record<string, string>
): Response {
  const payload: ErrorResponse = {
    error: { code, message, retryable },
    requestId,
  };
  return jsonResponse(payload, status, extraHeaders);
}

export function methodNotAllowed(requestId: string, allowed = 'POST'): Response {
  return apiError(
    'METHOD_NOT_ALLOWED',
    `Use ${allowed} for this endpoint.`,
    405,
    requestId,
    false,
    { Allow: allowed }
  );
}

/**
 * Rejects unintended cross-origin browser requests while permitting same-origin
 * requests and non-browser server calls without an Origin header.
 */
export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  try {
    const requestUrl = new URL(request.url);
    const originUrl = new URL(origin);
    if (originUrl.origin === requestUrl.origin) return true;

    const host = request.headers.get('host');
    if (host && originUrl.host === host) return true;

    return false;
  } catch {
    return false;
  }
}

export class BodyReadError extends Error {
  constructor(
    public readonly kind: 'too_large' | 'invalid_json' | 'unsupported_media',
    message: string
  ) {
    super(message);
  }
}

export async function readBoundedBytes(request: Request, maxBytes: number): Promise<Uint8Array> {
  const declaredLen = request.headers.get('content-length');
  if (declaredLen) {
    const n = Number(declaredLen);
    if (Number.isFinite(n) && n > maxBytes) {
      throw new BodyReadError('too_large', `Request exceeds the ${maxBytes} byte limit.`);
    }
  }

  if (!request.body) {
    return new Uint8Array(0);
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      throw new BodyReadError('too_large', `Request exceeds the ${maxBytes} byte limit.`);
    }
    chunks.push(value);
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

export async function readBoundedJson(request: Request, maxBytes = 16_384): Promise<unknown> {
  const contentType = request.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new BodyReadError('unsupported_media', 'Send Content-Type: application/json.');
  }
  const bytes = await readBoundedBytes(request, maxBytes);
  if (bytes.byteLength === 0) {
    throw new BodyReadError('invalid_json', 'Request body is empty.');
  }
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return JSON.parse(text) as unknown;
  } catch {
    throw new BodyReadError('invalid_json', 'Request body is not valid JSON.');
  }
}

/**
 * Lightweight in-process sliding-window rate limiter.
 * NOTE: Serverless hosts should also enforce Vercel WAF rate limits for global protection (docs/09-SAFETY.md).
 */
interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function getClientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp.slice(0, 64);
  return 'local-client';
}

export function checkRateLimit(
  scope: 'chat' | 'transcribe' | 'speech' | 'repository',
  clientKey: string,
  maxPerMinute: number,
  now = Date.now()
): RateLimitResult {
  const windowMs = 60_000;
  const key = `${scope}:${clientKey}`;
  const cutoff = now - windowMs;
  const bucket = buckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= maxPerMinute) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, bucket);
    return { allowed: false, retryAfterSeconds };
  }

  bucket.timestamps.push(now);
  buckets.set(key, bucket);

  // Prevent unbounded growth on long-running processes
  if (buckets.size > 2000) {
    for (const [k, v] of buckets) {
      if (v.timestamps.every((t) => t <= cutoff)) {
        buckets.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function logRouteEvent(event: {
  requestId: string;
  route: string;
  status: number;
  durationMs: number;
  model?: string;
  tools?: string[];
  simulated?: boolean;
}): void {
  // Never log request bodies, transcripts, drafts, or keys (docs/09-SAFETY.md)
  console.info(JSON.stringify(event));
}
