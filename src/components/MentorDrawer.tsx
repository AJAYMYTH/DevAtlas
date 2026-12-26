import { useId, useRef } from 'react';
import { MessageSquare, X } from 'lucide-react';
import type { LessonId } from '@/lib/shared/contracts';
import { LESSON_MAP } from '@/lib/shared/lessons-meta';
import { MentorPanel } from './MentorPanel';

interface MentorDrawerProps {
  lessonId: LessonId;
}

export function MentorDrawer({ lessonId }: MentorDrawerProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lessonTitle = LESSON_MAP[lessonId]?.title ?? lessonId;

  const openPanel = () => {
    dialogRef.current?.showModal();
  };

  const closePanel = () => {
    dialogRef.current?.close();
  };

  return (
    <>
      <button type="button" className="da-btn da-btn-sm" onClick={openPanel}>
        <MessageSquare className="da-icon" aria-hidden="true" />
        Ask mentor about this lesson
      </button>

      <dialog ref={dialogRef} className="da-mentor-dialog" aria-labelledby={titleId}>
        <div className="da-mentor-dialog-header">
          <h1 id={titleId}>Mentor: {lessonTitle}</h1>
          <button
            type="button"
            className="da-btn da-btn-sm"
            onClick={closePanel}
            aria-label="Close mentor panel"
          >
            <X className="da-icon" aria-hidden="true" />
            Close
          </button>
        </div>
        <div className="da-mentor-dialog-body">
          <MentorPanel initialLessonId={lessonId} allowLessonSwitch={false} />
        </div>
      </dialog>
    </>
  );
}
