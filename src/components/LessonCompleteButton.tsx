import { useEffect, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import type { LessonId } from '@/lib/shared/contracts';
import { loadProgress, markLessonComplete } from '@/lib/shared/progress';

interface LessonCompleteButtonProps {
  lessonId: LessonId;
}

export function LessonCompleteButton({ lessonId }: LessonCompleteButtonProps) {
  const [completed, setCompleted] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const loaded = loadProgress();
    setCompleted(loaded.state.completed.includes(lessonId));
  }, [lessonId]);

  const handleMark = () => {
    const res = markLessonComplete(lessonId);
    setCompleted(true);
    setNotice(
      res.storageAvailable
        ? 'Marked complete on this device.'
        : 'Marked complete for this session.'
    );
  };

  return (
    <div className="da-row">
      {completed ? (
        <span className="da-badge da-badge-pass">
          <CheckCircle2 className="da-icon" style={{ width: 14, height: 14 }} aria-hidden="true" />
          Lesson completed
        </span>
      ) : (
        <button type="button" className="da-btn da-btn-sm" onClick={handleMark}>
          <Circle className="da-icon" aria-hidden="true" />
          Mark lesson complete
        </button>
      )}
      {notice && (
        <span role="status" aria-live="polite" className="da-hint">
          {notice}
        </span>
      )}
    </div>
  );
}
