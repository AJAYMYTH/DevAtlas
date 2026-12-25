import { useId, useRef } from 'react';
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
