import React, { useId, useRef, useState } from 'react';
import {
  ChatResponseSchema,
  type ChatResponse,
  type Language,
  type LessonId,
  type MentorMode,
} from '@/lib/shared/contracts';
import { LANGUAGE_HTML_ATTR, LANGUAGE_LABELS, STARTER_LESSONS } from '@/lib/shared/lessons-meta';
import { VoiceRecorder } from './VoiceRecorder';
import { SpeechPlayer } from './SpeechPlayer';

interface MentorPanelProps {
  initialLessonId?: LessonId;
  allowLessonSwitch?: boolean;
  optionalDraft?: {
    title: string;
    body: string;
  };
  optionalRepo?: string;
}

export function MentorPanel({
  initialLessonId = 'git-github/pull-requests',
  allowLessonSwitch = false,
  optionalDraft,
  optionalRepo,
}: MentorPanelProps) {
  const baseId = useId();
  const [lessonId, setLessonId] = useState<LessonId>(initialLessonId);
  const [language, setLanguage] = useState<Language>('kn-IN');
  const [mode, setMode] = useState<MentorMode>('hint');
  const [question, setQuestion] = useState('');
  const [shareDraft, setShareDraft] = useState(false);
  const [shareRepo, setShareRepo] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [reply, setReply] = useState<ChatResponse | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeLesson = STARTER_LESSONS.find((l) => l.id === lessonId) ?? STARTER_LESSONS[4];

  const handleSubmit = async (ev?: React.SyntheticEvent<HTMLFormElement>) => {
    ev?.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) {
      setErrorMsg('Enter a question before sending.');
      textareaRef.current?.focus();
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const mySeq = ++reqSeqRef.current;

    setLoading(true);
    setErrorMsg('');
    setStatusMsg('Looking up this lesson…');

    const payload: Record<string, unknown> = {
      message: trimmed,
      language,
      lessonId,
      mode,
    };

    if (shareDraft && optionalDraft && optionalDraft.title.trim() && optionalDraft.body.trim()) {
      payload.mode = 'review';
      payload.review = {
        title: optionalDraft.title.trim().slice(0, 120),
        body: optionalDraft.body.trim().slice(0, 1200),
        consentToShareDraft: true,
      };
    }

    if (shareRepo && optionalRepo) {
      payload.repo = optionalRepo;
      payload.consentToShareRepo = true;
    }

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (mySeq !== reqSeqRef.current) return;

      if (!res.ok) {
        let msg = 'Voice or mentoring is temporarily unavailable. The lesson and practice exercise stay available.';
        try {
          const errBody = (await res.json()) as { error?: { message?: string } };
          if (errBody?.error?.message) msg = errBody.error.message;
        } catch {
          // keep safe fallback
        }
        setErrorMsg(msg);
        setStatusMsg('');
        return;
      }

      const raw: unknown = await res.json();
      if (mySeq !== reqSeqRef.current) return;

      const parsed = ChatResponseSchema.safeParse(raw);
      if (!parsed.success) {
        setErrorMsg('Mentor returned an unexpected response format. Please retry.');
        setStatusMsg('');
        return;
      }

      setReply(parsed.data);
      setStatusMsg(
        parsed.data.simulated
          ? 'Simulated fixture answer ready.'
          : 'Mentor answer ready.'
      );
    } catch (err) {
      if (mySeq !== reqSeqRef.current) return;
      if (err instanceof Error && err.name === 'AbortError') {
        setStatusMsg('Request cancelled. Your question is still here.');
        return;
      }
      setErrorMsg('Could not reach the mentor right now. Keep reading the lesson or try again.');
      setStatusMsg('');
    } finally {
      if (mySeq === reqSeqRef.current) {
        setLoading(false);
        abortRef.current = null;
      }
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
    reqSeqRef.current += 1;
    setLoading(false);
    setStatusMsg('Cancelled. Your question is preserved.');
  };

  const langAttr = LANGUAGE_HTML_ATTR[language];

  return (
    <div>
      <p className="da-hint" style={{ marginBottom: '0.85rem' }}>
        Current lesson: <strong>{activeLesson?.title}</strong>
      </p>

      <form onSubmit={handleSubmit} noValidate>
        {allowLessonSwitch && (
          <div className="da-field">
            <label htmlFor={`${baseId}-lesson`}>Lesson</label>
            <select
              id={`${baseId}-lesson`}
              className="da-select"
              value={lessonId}
              onChange={(e) => setLessonId(e.target.value as LessonId)}
            >
              {STARTER_LESSONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="da-grid-2">
          <div className="da-field">
            <label htmlFor={`${baseId}-lang`}>Explanation language</label>
            <select
              id={`${baseId}-lang`}
              className="da-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
            >
              {(Object.keys(LANGUAGE_LABELS) as Language[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code]}
                </option>
              ))}
            </select>
          </div>

          <div className="da-field">
            <label htmlFor={`${baseId}-mode`}>Mentor style</label>
            <select
              id={`${baseId}-mode`}
              className="da-select"
              value={mode}
              onChange={(e) => setMode(e.target.value as MentorMode)}
            >
              <option value="hint">Hint first</option>
              <option value="explain">Explain clearly</option>
              <option value="review">Review my draft</option>
            </select>
          </div>
        </div>

        <VoiceRecorder
          language={language}
          disabled={loading}
          onTranscript={(text) => {
            setQuestion(text);
            setErrorMsg('');
            textareaRef.current?.focus();
          }}
          onFallbackFocus={() => textareaRef.current?.focus()}
        />

        <div className="da-field">
          <label htmlFor={`${baseId}-question`}>Your question</label>
          <span id={`${baseId}-qhint`} className="da-hint">
            Ask in Kannada, Hindi, or English. Technical terms stay exact. Do not paste keys or passwords.
          </span>
          <textarea
            ref={textareaRef}
            id={`${baseId}-question`}
            className="da-textarea"
            lang={langAttr}
            maxLength={2000}
            value={question}
            aria-describedby={`${baseId}-qhint`}
            placeholder="Example: Git ನಲ್ಲಿ branch ಯಾಕೆ ಬೇಕು?"
            onChange={(e) => {
              setQuestion(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            onKeyDown={(e) => {
              if (
                e.key === 'Enter' &&
                (e.metaKey || e.ctrlKey) &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                void handleSubmit();
              }
            }}
          />
        </div>

        {optionalDraft && (
          <div style={{ marginBlockEnd: '0.75rem' }}>
            <label className="da-radio-option">
              <input
                type="checkbox"
                checked={shareDraft}
                onChange={(e) => setShareDraft(e.target.checked)}
              />
              <span>Include my current PR draft for review comments (sent to Sarvam when enabled)</span>
            </label>
          </div>
        )}

        {optionalRepo && (
          <div style={{ marginBlockEnd: '0.75rem' }}>
            <label className="da-radio-option">
              <input
                type="checkbox"
                checked={shareRepo}
                onChange={(e) => setShareRepo(e.target.checked)}
              />
              <span>Include public excerpts from <code>{optionalRepo}</code></span>
            </label>
          </div>
        )}

        <p className="da-hint" style={{ marginBottom: '0.75rem' }}>
          Sending shares your question and the selected lesson excerpt with Sarvam AI when live AI is enabled.
        </p>

        <div className="da-row">
          <button type="submit" className="da-btn da-btn-primary" disabled={loading}>
            {loading ? 'Looking up this lesson…' : 'Send question'}
          </button>
          {loading && (
            <button type="button" className="da-btn" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {statusMsg && (
        <p role="status" aria-live="polite" className="da-hint" style={{ marginTop: '0.75rem' }}>
          {statusMsg}
        </p>
      )}

      {errorMsg && (
        <div role="alert" className="da-callout da-callout-error" style={{ marginTop: '0.85rem' }}>
          {errorMsg}
        </div>
      )}

      {reply && (
        <div className="da-card" style={{ marginTop: '1rem' }}>
          <div className="da-row" style={{ marginBottom: '0.5rem' }}>
            <span className="da-badge">Mentor reply</span>
            {reply.simulated && (
              <span className="da-badge da-badge-sample">Simulated local fixture</span>
            )}
            {reply.toolSelection === 'mcp-deterministic' && (
              <span className="da-badge da-badge-pass">MCP lesson lookup</span>
            )}
            {reply.toolSelection === 'mcp-model' && (
              <span className="da-badge da-badge-pass">MCP model tool call</span>
            )}
            {reply.toolSelection === 'local-fallback' && (
              <span className="da-badge da-badge-warn">Local lesson fallback</span>
            )}
          </div>

          <p lang={langAttr} style={{ margin: '0.4rem 0 0.75rem 0', whiteSpace: 'pre-wrap' }}>
            {reply.answer}
          </p>

          <p lang={langAttr} style={{ margin: '0 0 0.65rem 0', fontWeight: 600 }}>
            Follow-up: {reply.followUp}
          </p>

          <SpeechPlayer text={reply.answer} language={language} />

          {reply.sources.length > 0 && (
            <div style={{ marginTop: '0.85rem' }}>
              <span className="da-hint" style={{ fontWeight: 600 }}>Sources:</span>
              <ul className="da-source-list">
                {reply.sources.map((src) => (
                  <li key={`${src.href}:${src.label}`}>
                    <a href={src.href}>{src.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {reply.toolLog && reply.toolLog.length > 0 && (
            <div className="da-tool-log">
              Tools: {reply.toolLog.map((t) => `${t.name} (${t.ok ? 'ok' : 'failed'}, ${t.durationMs}ms)`).join(' · ')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
