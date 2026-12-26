import { describe, expect, it } from 'vitest';
import {
  EXAMPLE_STRONG_DRAFT,
  EXAMPLE_WEAK_DRAFT,
  FIRST_PR_FIXTURE,
  evaluateFirstPr,
} from '@/lib/shared/practice';
import {
  PROGRESS_STORAGE_KEY,
  loadProgress,
  markLessonComplete,
  recordPracticeAttempt,
  recordSimulationPass,
  resetProgress,
  type StorageLike,
} from '@/lib/shared/progress';
import { SIMULATIONS } from '@/lib/shared/simulator';

class MemoryStorage implements StorageLike {
  data = new Map<string, string>();
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
}

describe('First PR deterministic rubric (T03, T04)', () => {
  it('scores a, b, a as 0/3 with first missing hint', () => {
    const res = evaluateFirstPr(
      {
        title: EXAMPLE_WEAK_DRAFT.title,
        body: EXAMPLE_WEAK_DRAFT.body,
        answers: { change: 'a', impact: 'b', verification: 'a' },
        opened: { diff: false, tree: false },
      },
      FIRST_PR_FIXTURE
    );
    expect(res.score).toBe(0);
    expect(res.total).toBe(3);
    expect(res.passed).toBe(false);
    expect(res.firstMissingHint).toContain('removed (-)');
  });

  it('blocks verification point if diff and tree were not both opened (T04)', () => {
    const res = evaluateFirstPr({
      title: EXAMPLE_STRONG_DRAFT.title,
      body: EXAMPLE_STRONG_DRAFT.body,
      answers: { change: 'b', impact: 'a', verification: 'c' },
      opened: { diff: true, tree: false },
    });
    expect(res.score).toBe(2);
    expect(res.passed).toBe(false);
    const verification = res.checks.find((c) => c.id === 'verification');
    expect(verification?.passed).toBe(false);
    expect(verification?.blockedReason).toContain('tree');
  });

  it('rejects whitespace-only title or body even when checks are 3/3 (T04)', () => {
    const res = evaluateFirstPr({
      title: '   ',
      body: '\n\t  ',
      answers: { change: 'b', impact: 'a', verification: 'c' },
      opened: { diff: true, tree: true },
    });
    expect(res.score).toBe(3);
    expect(res.passed).toBe(false);
    expect(res.missingFields).toEqual(['PR title', 'PR explanation']);
  });

  it('passes at 3/3 when both views opened and both text fields present (T03)', () => {
    const res = evaluateFirstPr({
      title: EXAMPLE_STRONG_DRAFT.title,
      body: EXAMPLE_STRONG_DRAFT.body,
      answers: { change: 'b', impact: 'a', verification: 'c' },
      opened: { diff: true, tree: true },
    });
    expect(res.score).toBe(3);
    expect(res.passed).toBe(true);
    expect(res.firstMissingHint).toBeNull();
  });
});

describe('Device progress storage (T10)', () => {
  it('deduplicates completed lessons, retains best score, and preserves unrelated keys', () => {
    const store = new MemoryStorage();
    store.setItem('other-app-key', 'keep-me');

    markLessonComplete('git-github/branches', store);
    markLessonComplete('git-github/branches', store);
    recordPracticeAttempt({ revision: 1, score: 3, passed: true }, store);
    recordPracticeAttempt({ revision: 1, score: 1, passed: false }, store);

    const loaded = loadProgress(store);
    expect(loaded.storageAvailable).toBe(true);
    expect(loaded.state.completed).toEqual(['git-github/branches']);
    expect(loaded.state.practice['first-pr']).toEqual({
      revision: 1,
      best: 3,
      passed: true,
    });

    resetProgress(store);
    expect(store.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
    expect(store.getItem('other-app-key')).toBe('keep-me');
  });

  it('recovers cleanly from corrupted JSON', () => {
    const store = new MemoryStorage();
    store.setItem(PROGRESS_STORAGE_KEY, '{"version":99,"bad":true}');
    const loaded = loadProgress(store);
    expect(loaded.recoveredFromCorruption).toBe(true);
    expect(loaded.state.completed).toEqual([]);
  });

  it('falls back to in-memory state when storage throws', () => {
    const broken: StorageLike = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    const res = markLessonComplete('git-github/pull-requests', broken);
    expect(res.storageAvailable).toBe(false);
    expect(res.state.completed).toContain('git-github/pull-requests');
  });

  it('persists simulation passes without duplicates and preserves existing v1 state', () => {
    const store = new MemoryStorage();
    // Simulate older stored v1 object without `simulations` field
    store.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        completed: ['git-github/branches'],
        practice: { 'first-pr': { revision: 1, best: 3, passed: true } },
        updatedAt: '2026-12-25T06:00:00Z',
      })
    );
    expect(SIMULATIONS.length).toBe(4);
    recordSimulationPass('prod-500', store);
    recordSimulationPass('prod-500', store);
    recordSimulationPass('ai-review', store);

    const loaded = loadProgress(store);
    expect(loaded.recoveredFromCorruption).toBe(false);
    expect(loaded.state.completed).toEqual(['git-github/branches']);
    expect(loaded.state.practice['first-pr']?.best).toBe(3);
    expect(loaded.state.simulations).toEqual(['prod-500', 'ai-review']);
  });
});
