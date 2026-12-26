import React, { useId, useState } from 'react';
import { FolderOpen, Search } from 'lucide-react';
import { RepositoryResponseSchema, type RepositoryResponse } from '@/lib/shared/contracts';
import { SAMPLE_REPOSITORY } from '@/lib/shared/practice';
import { normalizeGitHubRepo } from '@/lib/shared/repo';
import { MentorPanel } from './MentorPanel';

export function RepositoryView() {
  const inputId = useId();
  const [repoInput, setRepoInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<RepositoryResponse | null>(null);
  const [showMentor, setShowMentor] = useState(false);

  const handleOpenSample = () => {
    setErrorMsg('');
    setResult(SAMPLE_REPOSITORY);
  };

  const handleInspect = async (ev: React.SyntheticEvent<HTMLFormElement>) => {
    ev.preventDefault();
    setErrorMsg('');

    const normalized = normalizeGitHubRepo(repoInput);
    if (!normalized) {
      setErrorMsg(
        'Enter a public GitHub owner/repo pair (for example octocat/Hello-World) or an https://github.com/owner/repo URL.'
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/repository', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo: normalized.slug }),
      });

      if (!res.ok) {
        let msg = "We couldn't read this public repository. Try the bundled sample instead.";
        try {
          const errBody = (await res.json()) as { error?: { message?: string } };
          if (errBody?.error?.message) msg = errBody.error.message;
        } catch {
          // keep fallback
        }
        setErrorMsg(msg);
        return;
      }

      const raw: unknown = await res.json();
      const parsed = RepositoryResponseSchema.safeParse(raw);
      if (!parsed.success) {
        setErrorMsg('Received an unexpected repository format. Try the bundled sample.');
        return;
      }

      setResult(parsed.data);
    } catch {
      setErrorMsg("We couldn't reach GitHub right now. Try the bundled sample instead.");
    } finally {
      setLoading(false);
    }
  };

  const liveRepoSlug = result && !result.sample ? `${result.owner}/${result.name}` : undefined;

  // Strictly evidence-based signals computed from visible root filenames only (docs/08-MCP.md)
  const rootSet = new Set((result?.rootNames ?? []).map((n) => n.toLowerCase()));
  const orientationSignals: string[] = [];
  if (rootSet.has('readme.md') || rootSet.has('readme')) {
    orientationSignals.push('Start by reading README.md for purpose and setup notes.');
  }
  if (rootSet.has('contributing.md')) {
    orientationSignals.push('CONTRIBUTING.md is present at root — check it before opening a PR.');
  }
  if (rootSet.has('package.json')) {
    orientationSignals.push('package.json detected at root (JavaScript / Node.js ecosystem).');
  }
  if (rootSet.has('pyproject.toml') || rootSet.has('requirements.txt')) {
    orientationSignals.push('Python manifest detected at root (pyproject.toml / requirements.txt).');
  }
  if (rootSet.has('dockerfile') || rootSet.has('compose.yml') || rootSet.has('docker-compose.yml')) {
    orientationSignals.push('Container config detected at root (Dockerfile / Compose).');
  }
  if (rootSet.has('.github')) {
    orientationSignals.push('.github directory present (may hold CI workflows, templates, or guides).');
  }
  if (rootSet.has('license') || rootSet.has('license.md')) {
    orientationSignals.push('Root LICENSE file present.');
  }

  return (
    <div>
      <div className="da-card">
        <form onSubmit={handleInspect} noValidate>
          <div className="da-field">
            <label htmlFor={inputId}>Public GitHub repository</label>
            <span id={`${inputId}-hint`} className="da-hint">
              Paste owner/repo or https://github.com/owner/repo. Read-only — DevAtlas never writes to GitHub.
            </span>
            <input
              id={inputId}
              type="text"
              className="da-input"
              value={repoInput}
              aria-describedby={`${inputId}-hint`}
              placeholder="octocat/Hello-World"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              onChange={(e) => {
                setRepoInput(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
            />
          </div>

          <div className="da-row">
            <button type="submit" className="da-btn da-btn-primary" disabled={loading}>
              <Search className="da-icon" aria-hidden="true" />
              {loading ? 'Reading public metadata…' : 'Inspect repository'}
            </button>
            <button type="button" className="da-btn" onClick={handleOpenSample}>
              <FolderOpen className="da-icon" aria-hidden="true" />
              Open Issue 17 sample
            </button>
          </div>
        </form>

        <p className="da-hint" style={{ marginTop: '0.75rem' }}>
          Public excerpts are sent to Sarvam AI only if you open the mentor below and check the opt-in box.
        </p>
      </div>

      {errorMsg && (
        <div role="alert" className="da-callout da-callout-error">
          {errorMsg}{' '}
          <button type="button" className="da-btn da-btn-sm" onClick={handleOpenSample}>
            Use sample
          </button>
        </div>
      )}

      {result && (
        <div className="da-card">
          <div className="da-row" style={{ marginBottom: '0.5rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
              {result.owner}/{result.name}
            </h2>
            {result.sample ? (
              <span className="da-badge da-badge-sample">Bundled sample fixture</span>
            ) : (
              <span className="da-badge da-badge-pass">Public GitHub metadata</span>
            )}
          </div>

          {result.description && <p style={{ marginTop: '0.25rem' }}>{result.description}</p>}
          <p className="da-hint">
            Default branch: <code>{result.defaultBranch}</code> · Fetched: {result.fetchedAt}
          </p>

          {result.warnings.length > 0 && (
            <div className="da-callout da-callout-warn">
              {result.warnings.map((w, i) => (
                <div key={i}>{w}</div>
              ))}
            </div>
          )}

          {result.rootNames.length > 0 && (
            <div style={{ marginTop: '0.9rem' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>Root files</h3>
              <ul className="da-source-list">
                {result.rootNames.map((name) => (
                  <li key={name}>
                    <code style={{ padding: '0.2rem 0.45rem', background: 'var(--da-surface-raised)', borderRadius: '4px' }}>
                      {name}
                    </code>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {orientationSignals.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.35rem' }}>Quick orientation</h3>
              <p className="da-hint" style={{ marginBottom: '0.35rem' }}>
                Observed directly from root filenames only — no code was executed or inferred.
              </p>
              <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                {orientationSignals.map((sig) => (
                  <li key={sig} style={{ marginBottom: '0.25rem' }}>{sig}</li>
                ))}
              </ul>
            </div>
          )}

          {result.sources.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Source excerpts</h3>
              {result.sources.map((src) => (
                <div key={src.path} style={{ marginBottom: '1rem' }}>
                  <p style={{ margin: '0 0 0.25rem 0', fontWeight: 600 }}>
                    <a href={src.href} target="_blank" rel="noopener noreferrer">
                      {src.path}
                    </a>
                  </p>
                  <pre className="da-diff-block" style={{ whiteSpace: 'pre-wrap' }}>
                    {src.excerpt}
                  </pre>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: '0.75rem' }}>
            <button
              type="button"
              className="da-btn da-btn-sm"
              onClick={() => setShowMentor((v) => !v)}
            >
              {showMentor ? 'Hide mentor' : 'Ask mentor about finding contribution rules'}
            </button>
          </div>
        </div>
      )}

      {showMentor && result && (
        <div className="da-card">
          <h2 style={{ fontSize: '1.15rem' }}>Ask the mentor</h2>
          <MentorPanel
            initialLessonId="open-source/contributing"
            allowLessonSwitch={true}
            optionalRepo={liveRepoSlug}
          />
        </div>
      )}
    </div>
  );
}
