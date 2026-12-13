import { useEffect } from "react";
import { useLessonStore } from "@/engine/lessonStore";
import { useProgressStore } from "@/engine/progressStore";
import { engineEvents } from "@/engine/eventBus";
import { IconCheck } from "@/lib/icons";

interface CheckpointProps {
  id: string;
}

/**
 * The section's finish line. Completes itself when a widget reports the
 * section's task is done (`action:correct` with `final: true`), and always
 * offers a manual way to finish, so no one gets stuck on a widget.
 * Finishing runs the section's band into place on the lane.
 */
export function Checkpoint({ id }: CheckpointProps) {
  const lessonSlug = useLessonStore((s) => s.currentLessonSlug);
  const completeCheckpoint = useProgressStore((s) => s.completeCheckpoint);
  const isComplete = useProgressStore((s) => (lessonSlug ? s.isCheckpointComplete(lessonSlug, id) : false));

  useEffect(() => {
    if (!lessonSlug) return;
    return engineEvents.on((event) => {
      if (event.type !== "action:correct") return;
      if (event.checkpointId === id || (event.final && !event.checkpointId)) {
        completeCheckpoint(lessonSlug, id, useLessonStore.getState().currentSectionId);
      }
    });
  }, [id, lessonSlug, completeCheckpoint]);

  if (!lessonSlug) return null;

  const finish = () => {
    completeCheckpoint(lessonSlug, id, useLessonStore.getState().currentSectionId);
    engineEvents.emit({ type: "section:complete", sectionId: id });
  };

  return (
    <div className={`checkpoint${isComplete ? " is-done" : ""}`} role="status">
      <span className={`band band--${isComplete ? "stained band--run" : "hollow"}`} aria-hidden="true" />
      {isComplete ? (
        <p>
          <IconCheck size={18} /> Section done. Its band is stained on your lane.
        </p>
      ) : (
        <>
          <p>Happy with this section?</p>
          <button type="button" className="btn btn--small" onClick={finish}>
            Stain this band
          </button>
        </>
      )}
    </div>
  );
}
