import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, MessageSquare } from 'lucide-react';
import { SIMULATIONS } from '@/lib/shared/simulator';
import { loadProgress, recordSimulationPass } from '@/lib/shared/progress';
import type { SimulationId } from '@/lib/shared/contracts';
import { MentorPanel } from './MentorPanel';

export function SimulatorLab() {
  const [selectedId, setSelectedId] = useState<SimulationId>('prod-500');
  const [choices, setChoices] = useState<Partial<Record<SimulationId, string>>>({});
  const [checked, setChecked] = useState<Partial<Record<SimulationId, boolean>>>({});
  const [passedIds, setPassedIds] = useState<SimulationId[]>([]);
  const [storageWarning, setStorageWarning] = useState(false);
  const [showMentor, setShowMentor] = useState(false);

  useEffect(() => {
    const loaded = loadProgress();
    if (!loaded.storageAvailable) setStorageWarning(true);
    setPassedIds(loaded.state.simulations ?? []);
  }, []);

  const scenario = SIMULATIONS.find((s) => s.id === selectedId) ?? SIMULATIONS[0]!;
  const choice = choices[scenario.id] ?? '';
  const isChecked = Boolean(checked[scenario.id]);
  const isCorrect = isChecked && choice === scenario.correctOptionId;

  const handleCheck = () => {
    if (!choice) return;
    setChecked((prev) => ({ ...prev, [scenario.id]: true }));
    if (choice === scenario.correctOptionId) {
      const saved = recordSimulationPass(scenario.id);
      if (!saved.storageAvailable) setStorageWarning(true);
      setPassedIds(saved.state.simulations ?? []);
    }
  };

  return (
    <div>
      {storageWarning && (
        <div role="status" className="da-callout da-callout-warn">
          Progress lasts for this session. Local storage is unavailable or blocked.
        </div>
      )}

      <div className="da-card">
        <div className="da-row" style={{ justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <span className="da-badge">
            Scenarios solved: {passedIds.length}/{SIMULATIONS.length}
          </span>
          <span className="da-hint">Deterministic checks — works completely offline.</span>
        </div>

        <div className="da-row" role="tablist" aria-label="Engineering simulation scenarios">
          {SIMULATIONS.map((item, idx) => {
            const active = item.id === scenario.id;
            const solved = passedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`da-btn da-btn-sm ${active ? 'da-btn-primary' : ''}`}
                onClick={() => {
                  setSelectedId(item.id);
                  setShowMentor(false);
                }}
              >
                {idx + 1}. {item.category.split(' ')[0]}
                {solved ? ' ✓' : ''}
              </button>
            );
          })}
        </div>
      </div>

      <div className="da-card" role="tabpanel" aria-label={scenario.title}>
        <div className="da-row" style={{ marginBottom: '0.5rem' }}>
          <span className="da-badge">{scenario.category}</span>
          {passedIds.includes(scenario.id) && (
            <span className="da-badge da-badge-pass">Completed</span>
          )}
        </div>

        <h2 style={{ fontSize: '1.25rem', marginTop: '0.25rem' }}>{scenario.title}</h2>
        <p style={{ fontWeight: 600, marginBottom: '0.4rem' }}>{scenario.prompt}</p>
        {scenario.context && (
          <div className="da-callout" style={{ marginBlock: '0.75rem' }}>
            {scenario.context}
          </div>
        )}

        <fieldset className="da-fieldset">
          <legend>Choose your engineering decision</legend>
          {scenario.options.map((opt) => (
            <label key={opt.id} className="da-radio-option">
              <input
                type="radio"
                name={`sim-${scenario.id}`}
                value={opt.id}
                checked={choice === opt.id}
                onChange={() => {
                  setChoices((prev) => ({ ...prev, [scenario.id]: opt.id }));
                  setChecked((prev) => ({ ...prev, [scenario.id]: false }));
                }}
              />
              <span>
                <strong>{opt.id.toUpperCase()}.</strong> {opt.label}
              </span>
            </label>
          ))}
        </fieldset>

        <div className="da-row">
          <button
            type="button"
            className="da-btn da-btn-primary"
            disabled={!choice}
            onClick={handleCheck}
          >
            <CheckCircle2 className="da-icon" aria-hidden="true" />
            Check decision
          </button>
          <button
            type="button"
            className="da-btn"
            onClick={() => setShowMentor((v) => !v)}
          >
            <MessageSquare className="da-icon" aria-hidden="true" />
            {showMentor ? 'Hide mentor' : 'Ask Sarvam mentor'}
          </button>
          <a href={scenario.lessonHref} className="da-btn da-btn-sm">
            <BookOpen className="da-icon" aria-hidden="true" />
            Read related lesson
          </a>
        </div>

        {isChecked && (
          <div
            role="status"
            aria-live="polite"
            className={`da-callout ${isCorrect ? 'da-callout-success' : 'da-callout-warn'}`}
            style={{ marginTop: '1rem' }}
          >
            {isCorrect ? (
              <>
                <p style={{ margin: '0 0 0.35rem 0', fontWeight: 700 }}>
                  Good engineering call!
                </p>
                <p style={{ margin: 0 }}>{scenario.explanation}</p>
              </>
            ) : (
              <>
                <p style={{ margin: '0 0 0.35rem 0', fontWeight: 700 }}>
                  Not quite the safest first move.
                </p>
                <p style={{ margin: 0 }}>
                  <strong>Hint:</strong> {scenario.hint}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {showMentor && (
        <div className="da-card">
          <h2 style={{ fontSize: '1.15rem' }}>Ask about this scenario (Kannada, Hindi, or English)</h2>
          <MentorPanel initialLessonId={scenario.lessonId} allowLessonSwitch={true} />
        </div>
      )}
    </div>
  );
}
