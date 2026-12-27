import { useEffect, useId, useRef, useState } from 'react';
import {
  ALL_LESSONS,
  MODULE_LABELS,
  type ModuleKey,
} from '@/lib/shared/lessons-meta';
import { SIMULATIONS } from '@/lib/shared/simulator';
import { createEmptyProgress, loadProgress, resetProgress } from '@/lib/shared/progress';
import type { ProgressState } from '@/lib/shared/contracts';

const MODULE_ORDER: readonly ModuleKey[] = [
  'mindset',
  'tools',
  'git',
  'open-source',
  'engineering',
  'ai',
];

export function ProgressView() {
  const dialogTitleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const [progress, setProgress] = useState<ProgressState>(createEmptyProgress);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [recovered, setRecovered] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const loaded = loadProgress();
    setProgress(loaded.state);
    setStorageAvailable(loaded.storageAvailable);
    setRecovered(loaded.recoveredFromCorruption);
  }, []);

  const handleResetConfirm = () => {
    const result = resetProgress();
    setProgress(result.state);
    setStorageAvailable(result.storageAvailable);
    setRecovered(false);
    setStatusMsg('Local DevAtlas progress cleared.');
    dialogRef.current?.close();
  };

  const practice = progress.practice['first-pr'];
  const solvedSims = progress.simulations ?? [];
  const completedCount = progress.completed.length;

  return (
    <div>
      {!storageAvailable && (
        <div role="status" className="da-callout da-callout-warn">
          Progress lasts for this session. Browser storage is unavailable or blocked.
        </div>
      )}

      {recovered && (
        <div role="status" className="da-callout da-callout-warn">
          Saved progress looked corrupted and was safely reset to an empty state.
        </div>
      )}

      <div className="da-card">
        <h2 style={{ fontSize: '1.2rem' }}>On-device summary</h2>
        <div className="da-grid-2" style={{ marginBlock: '0.6rem' }}>
          <div>
            <strong>Lessons completed:</strong> {completedCount} of {ALL_LESSONS.length}
          </div>
          <div>
            <strong>Simulator scenarios:</strong> {solvedSims.length} of {SIMULATIONS.length}
          </div>
          <div>
            <strong>First PR exercise:</strong>{' '}
            {practice ? (
              <span>
                {practice.best}/3 best check score ({practice.passed ? 'passed' : 'in progress'})
              </span>
            ) : (
              <span>Not started yet</span>
            )}
          </div>
        </div>
        <p className="da-hint">
          Progress is saved on this device. Reset it anytime. See <a href="/privacy/">Privacy &amp; Data</a> for details.
        </p>

        <div className="da-row" style={{ marginTop: '0.9rem' }}>
          <a href="/practice/first-pr/" className="da-btn da-btn-primary da-btn-sm">
            {practice ? 'Retry First PR exercise' : 'Start First PR exercise'}
          </a>
          <a href="/practice/simulator/" className="da-btn da-btn-sm">
            Open Engineering Simulator
          </a>
          <button
            type="button"
            className="da-btn da-btn-danger da-btn-sm"
            onClick={() => dialogRef.current?.showModal()}
          >
            Reset progress
          </button>
        </div>

        {statusMsg && (
          <p role="status" aria-live="polite" className="da-hint" style={{ marginTop: '0.5rem' }}>
            {statusMsg}
          </p>
        )}
      </div>

      <h2 style={{ fontSize: '1.25rem', marginTop: '1.5rem' }}>Engineering Simulator scenarios</h2>
      <ul className="da-lesson-list">
        {SIMULATIONS.map((sim) => {
          const solved = solvedSims.includes(sim.id);
          return (
            <li key={sim.id} className="da-lesson-item">
              <div>
                <a href="/practice/simulator/" style={{ fontWeight: 600 }}>
                  {sim.title}
                </a>
                <p className="da-hint" style={{ margin: '0.15rem 0 0 0' }}>
                  {sim.category}
                </p>
              </div>
              <span className={`da-badge ${solved ? 'da-badge-pass' : ''}`}>
                {solved ? 'Completed' : 'Not solved'}
              </span>
            </li>
          );
        })}
      </ul>

      <h2 style={{ fontSize: '1.25rem', marginTop: '1.5rem' }}>Curriculum by module</h2>
      {MODULE_ORDER.map((mod) => {
        const items = ALL_LESSONS.filter((l) => l.module === mod);
        const modDone = items.filter((l) => progress.completed.includes(l.id)).length;
        return (
          <section key={mod} style={{ marginTop: '1.25rem' }}>
            <div className="da-row" style={{ justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{MODULE_LABELS[mod]}</h3>
              <span className="da-badge">
                {modDone}/{items.length}
              </span>
            </div>
            <ul className="da-lesson-list">
              {items.map((lesson) => {
                const done = progress.completed.includes(lesson.id);
                return (
                  <li key={lesson.id} className="da-lesson-item">
                    <div>
                      <a href={lesson.href} style={{ fontWeight: 600 }}>
                        {lesson.title}
                      </a>
                      <p className="da-hint" style={{ margin: '0.15rem 0 0 0' }}>
                        {lesson.task}
                      </p>
                    </div>
                    <span className={`da-badge ${done ? 'da-badge-pass' : ''}`}>
                      {done ? 'Completed' : 'Not marked'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <dialog ref={dialogRef} aria-labelledby={dialogTitleId} className="da-card" style={{ maxWidth: '28rem', padding: '1.25rem' }}>
        <h2 id={dialogTitleId} style={{ fontSize: '1.2rem', marginTop: 0 }}>
          Reset local progress?
        </h2>
        <p>
          This removes only DevAtlas progress saved on this device (<code>devatlas.progress.v1</code>). Other site data is untouched.
        </p>
        <div className="da-row" style={{ justifyContent: 'flex-end', marginTop: '1rem' }}>
          <button
            type="button"
            className="da-btn da-btn-sm"
            autoFocus
            onClick={() => dialogRef.current?.close()}
          >
            Cancel
          </button>
          <button
            type="button"
            className="da-btn da-btn-danger da-btn-sm"
            onClick={handleResetConfirm}
          >
            Reset progress
          </button>
        </div>
      </dialog>
    </div>
  );
}
