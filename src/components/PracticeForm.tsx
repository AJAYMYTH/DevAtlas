import React, { useEffect, useId, useState } from 'react';
import {
  EXAMPLE_STRONG_DRAFT,
  EXAMPLE_WEAK_DRAFT,
  FIRST_PR_FIXTURE,
  evaluateFirstPr,
  formatPrMarkdown,
  type CheckId,
  type OptionKey,
  type PanelKey,
  type PracticeEvaluation,
} from '@/lib/shared/practice';
import { loadProgress, recordPracticeAttempt } from '@/lib/shared/progress';
import { MentorPanel } from './MentorPanel';

interface SavedAttempt {
  title: string;
  body: string;
  evaluation: PracticeEvaluation;
}

export function PracticeForm() {
  const baseId = useId();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [answers, setAnswers] = useState<Partial<Record<CheckId, OptionKey>>>({});
  const [opened, setOpened] = useState<Record<PanelKey, boolean>>({
    diff: false,
    tree: false,
  });
  const [activePanel, setActivePanel] = useState<PanelKey | null>(null);

  const [firstAttempt, setFirstAttempt] = useState<SavedAttempt | null>(null);
  const [currentAttempt, setCurrentAttempt] = useState<SavedAttempt | null>(null);
  const [showStrongExample, setShowStrongExample] = useState(false);
  const [showMentor, setShowMentor] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const [storageWarning, setStorageWarning] = useState(false);
  const [bestSaved, setBestSaved] = useState<{ best: number; passed: boolean } | null>(null);
  const [reviewReplyChoice, setReviewReplyChoice] = useState<string>('');
  const [reviewChecked, setReviewChecked] = useState(false);

  useEffect(() => {
    const loaded = loadProgress();
    if (!loaded.storageAvailable) {
      setStorageWarning(true);
    }
    const existing = loaded.state.practice['first-pr'];
    if (existing) {
      setBestSaved({ best: existing.best, passed: existing.passed });
    }
  }, []);

  const openPanel = (panel: PanelKey) => {
    setActivePanel(panel);
    setOpened((prev) => ({ ...prev, [panel]: true }));
  };

  const handleLoadWeak = () => {
    setTitle(EXAMPLE_WEAK_DRAFT.title);
    setBody(EXAMPLE_WEAK_DRAFT.body);
    setAnswers({ change: 'a', impact: 'b', verification: 'a' });
  };

  const handleCheck = (ev: React.SyntheticEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const evaluation = evaluateFirstPr({ title, body, answers, opened }, FIRST_PR_FIXTURE);
    const snapshot: SavedAttempt = { title, body, evaluation };

    if (!firstAttempt) {
      setFirstAttempt(snapshot);
    }
    setCurrentAttempt(snapshot);
    setCopyStatus('');

    const saved = recordPracticeAttempt({
      revision: evaluation.revision,
      score: evaluation.score,
      passed: evaluation.passed,
    });
    if (!saved.storageAvailable) {
      setStorageWarning(true);
    }
    const latest = saved.state.practice['first-pr'];
    if (latest) {
      setBestSaved({ best: latest.best, passed: latest.passed });
    }
  };

  const handleRevise = () => {
    if (currentAttempt && !firstAttempt) {
      setFirstAttempt(currentAttempt);
    }
    setCurrentAttempt(null);
    setCopyStatus('');
  };

  const handleCopyMarkdown = async () => {
    if (!currentAttempt) return;
    const text = formatPrMarkdown(currentAttempt.title, currentAttempt.body, currentAttempt.evaluation);
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('Copied PR draft to clipboard.');
    } catch {
      setCopyStatus('Clipboard blocked. Select and copy the draft text below.');
    }
  };

  const diffLines = FIRST_PR_FIXTURE.diff.split('\n');
  const bothOpened = opened.diff && opened.tree;

  return (
    <div>
      <div className="da-row" style={{ marginBottom: '0.75rem' }}>
        <span className="da-badge da-badge-sample">Fictional sample · Issue #{FIRST_PR_FIXTURE.issue.number}</span>
        {bestSaved && (
          <span className={`da-badge ${bestSaved.passed ? 'da-badge-pass' : ''}`}>
            Best saved: {bestSaved.best}/3 {bestSaved.passed ? '· Passed' : ''}
          </span>
        )}
      </div>

      {storageWarning && (
        <div role="status" className="da-callout da-callout-warn">
          Progress lasts for this session. Local storage is blocked or unavailable in this browser.
        </div>
      )}

      <div className="da-card">
        <h2 style={{ fontSize: '1.2rem' }}>
          Issue #{FIRST_PR_FIXTURE.issue.number}: {FIRST_PR_FIXTURE.issue.title}
        </h2>
        <p style={{ marginBottom: '0.75rem' }}>
          <strong>CONTRIBUTING.md says:</strong> {FIRST_PR_FIXTURE.guide}
        </p>

        <div className="da-row" style={{ marginBottom: '0.75rem' }}>
          <button
            type="button"
            className={`da-btn da-btn-sm ${activePanel === 'diff' ? 'da-btn-primary' : ''}`}
            aria-expanded={activePanel === 'diff'}
            onClick={() => openPanel('diff')}
          >
            {opened.diff ? 'View diff (opened)' : 'Open diff'}
          </button>
          <button
            type="button"
            className={`da-btn da-btn-sm ${activePanel === 'tree' ? 'da-btn-primary' : ''}`}
            aria-expanded={activePanel === 'tree'}
            onClick={() => openPanel('tree')}
          >
            {opened.tree ? 'View file tree (opened)' : 'Open file tree'}
          </button>
          <button
            type="button"
            className="da-btn da-btn-sm"
            onClick={handleLoadWeak}
          >
            Try weak sample
          </button>
        </div>

        <p className="da-hint" style={{ marginBottom: '0.6rem' }}>
          Opened views: diff {opened.diff ? '✓' : '—'} · file tree {opened.tree ? '✓' : '—'}
          {!bothOpened && ' (open both before claiming manual verification)'}
        </p>

        {activePanel === 'diff' && (
          <pre className="da-diff-block" aria-label="Sample diff for README.md">
            {diffLines.map((line, idx) => {
              const cls = line.startsWith('-Open')
                ? 'da-diff-del'
                : line.startsWith('+Open')
                  ? 'da-diff-add'
                  : '';
              return (
                <span key={idx} className={cls}>
                  {line}
                  {idx < diffLines.length - 1 ? '\n' : ''}
                </span>
              );
            })}
          </pre>
        )}

        {activePanel === 'tree' && (
          <div className="da-diff-block" aria-label="Sample repository file tree">
            {FIRST_PR_FIXTURE.tree.map((file) => (
              <div key={file}>{file}</div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleCheck} noValidate>
        <div className="da-card">
          <h2 style={{ fontSize: '1.2rem' }}>Your pull request draft</h2>

          <div className="da-field">
            <label htmlFor={`${baseId}-title`}>PR title (required)</label>
            <input
              id={`${baseId}-title`}
              type="text"
              className="da-input"
              maxLength={120}
              value={title}
              placeholder="Example: Update README example path to examples/hello.py"
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="da-field">
            <label htmlFor={`${baseId}-body`}>Explanation (required)</label>
            <span id={`${baseId}-bhint`} className="da-hint">
              Describe what changed, why it helps new users, and what you actually checked.
            </span>
            <textarea
              id={`${baseId}-body`}
              className="da-textarea"
              maxLength={1200}
              aria-describedby={`${baseId}-bhint`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
        </div>

        <div className="da-card">
          <h2 style={{ fontSize: '1.2rem' }}>Skill checks (3 deterministic checks)</h2>
          <p className="da-hint" style={{ marginBottom: '0.85rem' }}>
            The score measures these three structured choices only. It does not automatically grade your free-text prose.
          </p>

          {FIRST_PR_FIXTURE.checks.map((check) => {
            const requiresViews = check.requiresOpened && check.requiresOpened.length > 0;
            return (
              <fieldset key={check.id} className="da-fieldset">
                <legend>{check.label}</legend>
                {(Object.keys(check.options) as OptionKey[]).map((optKey) => {
                  const locked =
                    Boolean(requiresViews) &&
                    optKey === 'c' &&
                    !bothOpened;
                  return (
                    <label
                      key={optKey}
                      className="da-radio-option"
                      aria-disabled={locked || undefined}
                    >
                      <input
                        type="radio"
                        name={`check-${check.id}`}
                        value={optKey}
                        checked={answers[check.id] === optKey}
                        disabled={locked}
                        onChange={() =>
                          setAnswers((prev) => ({ ...prev, [check.id]: optKey }))
                        }
                      />
                      <span>
                        <strong>{optKey.toUpperCase()}.</strong> {check.options[optKey]}
                        {locked && ' (open both diff and file tree first)'}
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            );
          })}

          <div className="da-row">
            <button type="submit" className="da-btn da-btn-primary">
              Check my draft
            </button>
            {currentAttempt && (
              <button type="button" className="da-btn" onClick={handleRevise}>
                Revise draft
              </button>
            )}
            <button
              type="button"
              className="da-btn"
              onClick={() => setShowStrongExample((v) => !v)}
            >
              {showStrongExample ? 'Hide example draft' : 'Show example walkthrough'}
            </button>
          </div>
        </div>
      </form>

      {currentAttempt && (
        <div
          role="status"
          aria-live="polite"
          className={`da-callout ${currentAttempt.evaluation.passed ? 'da-callout-success' : 'da-callout-warn'}`}
        >
          <p style={{ margin: '0 0 0.4rem 0', fontWeight: 700 }}>
            Result: {currentAttempt.evaluation.score}/{currentAttempt.evaluation.total} checks passed
            {currentAttempt.evaluation.passed
              ? ' — Exercise complete!'
              : ' — Keep revising.'}
          </p>
          {currentAttempt.evaluation.missingFields.length > 0 && (
            <p style={{ margin: '0 0 0.4rem 0' }}>
              Missing text field(s): {currentAttempt.evaluation.missingFields.join(', ')}.
            </p>
          )}
          {currentAttempt.evaluation.firstMissingHint && (
            <p style={{ margin: 0 }}>
              <strong>Next hint:</strong> {currentAttempt.evaluation.firstMissingHint}
            </p>
          )}
        </div>
      )}

      {currentAttempt && (
        <div className="da-card">
          <h2 style={{ fontSize: '1.2rem' }}>Checklist breakdown</h2>
          <ul style={{ margin: '0.5rem 0 0.75rem 0', paddingLeft: '1.2rem' }}>
            {currentAttempt.evaluation.checks.map((c) => (
              <li key={c.id} style={{ marginBottom: '0.35rem' }}>
                <strong>{c.label}</strong> —{' '}
                {c.passed ? (
                  <span style={{ color: 'var(--da-success)', fontWeight: 600 }}>Passed</span>
                ) : (
                  <span style={{ color: 'var(--da-warning)', fontWeight: 600 }}>
                    Needs work ({c.hint})
                  </span>
                )}
              </li>
            ))}
          </ul>

          <div className="da-row" style={{ marginTop: '0.85rem' }}>
            <button type="button" className="da-btn da-btn-sm" onClick={handleCopyMarkdown}>
              Copy PR markdown
            </button>
            <button
              type="button"
              className="da-btn da-btn-sm"
              onClick={() => setShowMentor((v) => !v)}
            >
              {showMentor ? 'Hide mentor review' : 'Ask mentor about my draft'}
            </button>
          </div>

          {copyStatus && (
            <p role="status" aria-live="polite" className="da-hint" style={{ marginTop: '0.4rem' }}>
              {copyStatus}
            </p>
          )}

          <pre className="da-diff-block" style={{ marginTop: '0.75rem' }}>
            {formatPrMarkdown(currentAttempt.title, currentAttempt.body, currentAttempt.evaluation)}
          </pre>
        </div>
      )}

      {firstAttempt && currentAttempt && firstAttempt !== currentAttempt && (
        <div className="da-card">
          <h2 style={{ fontSize: '1.2rem' }}>Attempt comparison</h2>
          <div className="da-grid-2">
            <div>
              <span className="da-badge">Attempt 1 ({firstAttempt.evaluation.score}/3)</span>
              <p style={{ fontWeight: 600, margin: '0.4rem 0 0.25rem 0' }}>
                {firstAttempt.title || '(Empty title)'}
              </p>
              <p className="da-hint" style={{ whiteSpace: 'pre-wrap' }}>
                {firstAttempt.body || '(Empty explanation)'}
              </p>
            </div>
            <div>
              <span className="da-badge da-badge-pass">
                Current attempt ({currentAttempt.evaluation.score}/3)
              </span>
              <p style={{ fontWeight: 600, margin: '0.4rem 0 0.25rem 0' }}>
                {currentAttempt.title || '(Empty title)'}
              </p>
              <p className="da-hint" style={{ whiteSpace: 'pre-wrap' }}>
                {currentAttempt.body || '(Empty explanation)'}
              </p>
            </div>
          </div>
        </div>
      )}

      {showStrongExample && (
        <div className="da-card">
          <h2 style={{ fontSize: '1.15rem' }}>Example stronger draft</h2>
          <p style={{ fontWeight: 600, marginBottom: '0.35rem' }}>{EXAMPLE_STRONG_DRAFT.title}</p>
          <p style={{ margin: 0 }}>{EXAMPLE_STRONG_DRAFT.body}</p>
        </div>
      )}

      {showMentor && (
        <div className="da-card">
          <h2 style={{ fontSize: '1.15rem' }}>Optional mentor feedback</h2>
          <MentorPanel
            initialLessonId="git-github/pull-requests"
            optionalDraft={{ title, body }}
          />
        </div>
      )}

      <div className="da-card">
        <h2 style={{ fontSize: '1.15rem' }}>Quick follow-on: Reviewer asks for a test</h2>
        <p style={{ marginTop: 0 }}>
          A maintainer replies: <em>"Did automated tests pass for this README change?"</em> Which reply is honest and helpful?
        </p>
        <fieldset className="da-fieldset">
          <legend>Choose your reply</legend>
          {[
            { id: 'ci', text: 'Yes, CI passed all tests.' },
            { id: 'manual', text: 'Docs-only change — no tests ran. I compared the updated path against the repository tree.' },
            { id: 'ignore', text: 'Skip replying and open another PR.' },
          ].map((opt) => (
            <label key={opt.id} className="da-radio-option">
              <input
                type="radio"
                name="review-scenario"
                value={opt.id}
                checked={reviewReplyChoice === opt.id}
                onChange={() => {
                  setReviewReplyChoice(opt.id);
                  setReviewChecked(false);
                }}
              />
              <span>{opt.text}</span>
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          className="da-btn da-btn-sm"
          onClick={() => setReviewChecked(true)}
        >
          Check reply
        </button>
        {reviewChecked && (
          <p
            role="status"
            aria-live="polite"
            className="da-hint"
            style={{
              marginTop: '0.5rem',
              color: reviewReplyChoice === 'manual' ? 'var(--da-success)' : 'var(--da-warning)',
            }}
          >
            {reviewReplyChoice === 'manual'
              ? 'Strong reply: stating the exact manual check gives the reviewer evidence they can trust.'
              : 'Hint: never claim tests ran if you only checked the file tree manually.'}
          </p>
        )}
      </div>

      <p className="da-hint">
        Next step: <a href="/git-github/reviews/">Review the code review lesson</a> or{' '}
        <a href="/progress/">check your on-device progress</a>. No external GitHub pull request is created.
      </p>
    </div>
  );
}
