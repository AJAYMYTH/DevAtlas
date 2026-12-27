import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { PUBLISHED_LESSON_IDS, SIMULATION_IDS } from '@/lib/shared/contracts';
import { ALL_LESSONS, LESSON_MAP, STARTER_LESSONS } from '@/lib/shared/lessons-meta';
import { SIMULATIONS } from '@/lib/shared/simulator';
import { getRuntimeConfig } from '@/lib/server/env';
import {
  BodyReadError,
  apiError,
  checkRateLimit,
  isAllowedOrigin,
  readBoundedJson,
} from '@/lib/server/http';

const savedEnv = { ...process.env };

afterEach(() => {
  for (const key of ['NODE_ENV', 'AI_ENABLED', 'ALLOW_LIVE_SMOKE', 'DEVATLAS_TEST_FIXTURE', 'SARVAM_API_KEY']) {
    if (savedEnv[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = savedEnv[key];
    }
  }
});

describe('Curriculum & simulator integrity (T01, T15)', () => {
  it('keeps all 20 lessons aligned across contracts, metadata, and generated index', () => {
    expect(PUBLISHED_LESSON_IDS.length).toBe(20);
    expect(ALL_LESSONS.length).toBe(20);
    expect(STARTER_LESSONS.length).toBe(6);

    const metaIds = ALL_LESSONS.map((l) => l.id).sort();
    const contractIds = [...PUBLISHED_LESSON_IDS].sort();
    expect(metaIds).toEqual(contractIds);

    const indexPath = path.resolve(process.cwd(), 'src/generated/lessons.json');
    const raw = JSON.parse(fs.readFileSync(indexPath, 'utf8')) as {
      lessons?: Array<{ id: string; title: string; href: string; summary: string }>;
    };
    const indexLessons = raw.lessons ?? [];
    expect(indexLessons.length).toBe(20);
    expect(indexLessons.map((l) => l.id).sort()).toEqual(contractIds);

    for (const lesson of indexLessons) {
      expect(lesson.title.trim().length).toBeGreaterThan(0);
      expect(lesson.href).toMatch(/^\/[a-z0-9/-]+\/$/);
      expect(lesson.summary.trim().length).toBeGreaterThan(20);
    }
  });

  it('validates all 4 engineering simulator scenarios reference real lessons', () => {
    expect(SIMULATIONS.length).toBe(SIMULATION_IDS.length);
    const seen = new Set<string>();
    for (const sim of SIMULATIONS) {
      expect(seen.has(sim.id)).toBe(false);
      seen.add(sim.id);
      const lesson = LESSON_MAP[sim.lessonId];
      expect(lesson).toBeDefined();
      expect(sim.lessonHref).toBe(lesson.href);
      expect(sim.options.some((o) => o.id === sim.correctOptionId)).toBe(true);
      expect(sim.hint.trim().length).toBeGreaterThan(10);
      expect(sim.explanation.trim().length).toBeGreaterThan(10);
    }
  });
});

describe('Environment & HTTP boundary safety (T11, T13)', () => {
  it('parses AI flags strictly and disables fixtures in production', () => {
    process.env.NODE_ENV = 'production';
    process.env.DEVATLAS_TEST_FIXTURE = 'true';
    process.env.AI_ENABLED = 'TRUE';
    const prodCfg = getRuntimeConfig();
    expect(prodCfg.isProduction).toBe(true);
    expect(prodCfg.fixtureMode).toBe(false);
    expect(prodCfg.aiEnabled).toBe(false);

    process.env.AI_ENABLED = '1';
    expect(getRuntimeConfig().aiEnabled).toBe(false);

    process.env.AI_ENABLED = 'true';
    expect(getRuntimeConfig().aiEnabled).toBe(true);

    process.env.NODE_ENV = 'test';
    process.env.DEVATLAS_TEST_FIXTURE = 'true';
    expect(getRuntimeConfig().fixtureMode).toBe(true);
  });

  it('checks origin matching, JSON media type, size limits, and no-store error headers', async () => {
    const sameOrigin = new Request('https://devatlas.example/api/chat', {
      method: 'POST',
      headers: { origin: 'https://devatlas.example', host: 'devatlas.example' },
    });
    expect(isAllowedOrigin(sameOrigin)).toBe(true);

    const crossOrigin = new Request('https://devatlas.example/api/chat', {
      method: 'POST',
      headers: { origin: 'https://evil.example', host: 'devatlas.example' },
    });
    expect(isAllowedOrigin(crossOrigin)).toBe(false);

    const wrongType = new Request('https://devatlas.example/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: 'hi',
    });
    await expect(readBoundedJson(wrongType, 1024)).rejects.toMatchObject({
      kind: 'unsupported_media',
    });

    const tooLarge = new Request('https://devatlas.example/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ msg: 'x'.repeat(200) }),
    });
    await expect(readBoundedJson(tooLarge, 64)).rejects.toBeInstanceOf(BodyReadError);

    const errRes = apiError('QUOTA', 'Slow down.', 429, 'req-test-1', true);
    expect(errRes.status).toBe(429);
    expect(errRes.headers.get('cache-control')).toBe('no-store');
    expect(errRes.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it('enforces per-window rate limits with retryAfterSeconds', () => {
    const now = 1_700_000_000_000;
    const key = `unit-test-${Math.random()}`;
    expect(checkRateLimit('chat', key, 2, now).allowed).toBe(true);
    expect(checkRateLimit('chat', key, 2, now + 1000).allowed).toBe(true);
    const blocked = checkRateLimit('chat', key, 2, now + 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(checkRateLimit('chat', key, 2, now + 61_000).allowed).toBe(true);
  });
});
