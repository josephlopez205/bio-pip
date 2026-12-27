export type EngineEvent =
  /**
   * The student did something right. `final` means the section's task is
   * finished (it unlocks Continue on the current <Move>); without it, it's a
   * single good answer (Pip cheers, nothing is recorded).
   */
  | { type: "action:correct"; final?: boolean; say?: string }
  | { type: "action:wrong"; say?: string }
  /** One round of an algorithm is done, e.g. a UPGMA merge. Counts toward the day's goal. */
  | { type: "round" };

type Listener = (e: EngineEvent) => void;

/**
 * A tiny pub/sub bus so widgets can emit engine events without importing
 * the Pip store / progress store directly. Keeps widgets decoupled from
 * exactly who reacts to the event, per the architecture in PLAN.md 5.6.
 */
class EventBus {
  private listeners = new Set<Listener>();

  on(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(event: EngineEvent): void {
    for (const listener of this.listeners) listener(event);
  }
}

export const engineEvents = new EventBus();
