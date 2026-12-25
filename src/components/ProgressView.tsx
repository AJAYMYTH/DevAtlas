import { useEffect, useId, useRef, useState } from 'react';
import { STARTER_LESSONS } from '@/lib/shared/lessons-meta';
import { createEmptyProgress, loadProgress, resetProgress } from '@/lib/shared/progress';
import type { ProgressState } from '@/lib/shared/contracts';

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
        <p style={{ marginBottom: '0.5rem' }}>
          Starter lessons completed: <strong>{completedCount} of {STARTER_LESSONS.length}</strong>
        </p>
        <p style={{ marginBottom: '0.5rem' }}>
          First PR exercise:{' '}
          {practice ? (
            <strong>
              {practice.best}/3 best check score ({practice.passed ? 'passed' : 'in progress'})
            </strong>
          ) : (
            <span>Not started yet</span>
          )}
        </p>
        <p className="da-hint">
          Stored locally under <code>devatlas.progress.v1</code>. No audio, transcripts, drafts, or email are persisted. Completing this practice proves completion of this exercise only.
        </p>

        <div className="da-row" style={{ marginTop: '0.9rem' }}>
          <a href="/practice/first-pr/" className="da-btn da-btn-primary da-btn-sm">
            {practice ? 'Retry First PR exercise' : 'Start First PR exercise'}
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

      <h2 style={{ fontSize: '1.25rem', marginTop: '1.5rem' }}>Starter path</h2>
      <ul className="da-lesson-list">
        {STARTER_LESSONS.map((lesson) => {
          const done = progress.completed.includes(lesson.id);
          return (
            <li key={lesson.id} className="da-lesson-item">
              <div>
                <a href={lesson.href} style={{ fontWeight: 600 }}>
                  {lesson.title}
                </a>
                <p className="da-hint" style={{ margin: '0.2rem 0 0 0' }}>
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

      <dialog ref={dialogRef} aria-labelledby={dialogTitleId} className="da-card" style={{ maxWidth: '28rem', padding: '1.25rem' }}>
        <h1 id={dialogTitleId} style={{ fontSize: '1.2rem', marginTop: 0 }}>
          Reset local progress?
        </h1>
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
