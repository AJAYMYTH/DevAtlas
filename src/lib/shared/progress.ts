import {
  ProgressStateSchema,
  type LessonId,
  type ProgressState,
  type SimulationId,
} from './contracts';

export const PROGRESS_STORAGE_KEY = 'devatlas.progress.v1';

let memoryFallback: ProgressState | null = null;

export function createEmptyProgress(): ProgressState {
  return {
    version: 1,
    completed: [],
    practice: {},
    simulations: [],
    updatedAt: new Date().toISOString(),
  };
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getBrowserStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export interface LoadProgressResult {
  state: ProgressState;
  storageAvailable: boolean;
  recoveredFromCorruption: boolean;
}

export function loadProgress(storage?: StorageLike | null): LoadProgressResult {
  const store = getBrowserStorage(storage);
  if (!store) {
    return {
      state: memoryFallback ?? createEmptyProgress(),
      storageAvailable: false,
      recoveredFromCorruption: false,
    };
  }

  try {
    const raw = store.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return {
        state: createEmptyProgress(),
        storageAvailable: true,
        recoveredFromCorruption: false,
      };
    }
    const parsedJson: unknown = JSON.parse(raw);
    const parsed = ProgressStateSchema.safeParse(parsedJson);
    if (!parsed.success) {
      return {
        state: createEmptyProgress(),
        storageAvailable: true,
        recoveredFromCorruption: true,
      };
    }
    // Deduplicate lesson IDs safely
    const uniqueCompleted = [...new Set(parsed.data.completed)];
    return {
      state: { ...parsed.data, completed: uniqueCompleted },
      storageAvailable: true,
      recoveredFromCorruption: false,
    };
  } catch {
    return {
      state: memoryFallback ?? createEmptyProgress(),
      storageAvailable: false,
      recoveredFromCorruption: false,
    };
  }
}

function persistProgress(state: ProgressState, storage?: StorageLike | null): boolean {
  const store = getBrowserStorage(storage);
  memoryFallback = state;
  if (!store) return false;
  try {
    store.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function markLessonComplete(
  lessonId: LessonId,
  storage?: StorageLike | null
): { state: ProgressState; storageAvailable: boolean } {
  const current = loadProgress(storage);
  const completedSet = new Set(current.state.completed);
  completedSet.add(lessonId);
  const next: ProgressState = {
    version: 1,
    completed: [...completedSet],
    practice: current.state.practice,
    simulations: current.state.simulations ?? [],
    updatedAt: new Date().toISOString(),
  };
  const saved = persistProgress(next, storage);
  return { state: next, storageAvailable: saved };
}

export function recordSimulationPass(
  simulationId: SimulationId,
  storage?: StorageLike | null
): { state: ProgressState; storageAvailable: boolean } {
  const current = loadProgress(storage);
  const simSet = new Set(current.state.simulations ?? []);
  simSet.add(simulationId);
  const next: ProgressState = {
    version: 1,
    completed: current.state.completed,
    practice: current.state.practice,
    simulations: [...simSet],
    updatedAt: new Date().toISOString(),
  };
  const saved = persistProgress(next, storage);
  return { state: next, storageAvailable: saved };
}

export function recordPracticeAttempt(
  result: { revision: number; score: number; passed: boolean },
  storage?: StorageLike | null
): { state: ProgressState; storageAvailable: boolean } {
  const current = loadProgress(storage);
  const existing = current.state.practice['first-pr'];
  const sameRevision = existing && existing.revision === result.revision;

  const best = sameRevision ? Math.max(existing.best, result.score) : result.score;
  const passed = sameRevision ? existing.passed || result.passed : result.passed;

  const next: ProgressState = {
    version: 1,
    completed: current.state.completed,
    practice: {
      'first-pr': {
        revision: result.revision,
        best: Math.max(0, Math.min(3, best)),
        passed,
      },
    },
    simulations: current.state.simulations ?? [],
    updatedAt: new Date().toISOString(),
  };
  const saved = persistProgress(next, storage);
  return { state: next, storageAvailable: saved };
}

export function resetProgress(storage?: StorageLike | null): {
  state: ProgressState;
  storageAvailable: boolean;
} {
  const store = getBrowserStorage(storage);
  const empty = createEmptyProgress();
  memoryFallback = empty;
  if (!store) {
    return { state: empty, storageAvailable: false };
  }
  try {
    store.removeItem(PROGRESS_STORAGE_KEY);
    return { state: empty, storageAvailable: true };
  } catch {
    return { state: empty, storageAvailable: false };
  }
}
