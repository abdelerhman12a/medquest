// Event / modifier queue. Deterministic by construction: entries are ordered by
// (effectiveTick, id), never by insertion time or wall clock, so a replay of the same
// decisions always produces the same firing order.
import type { ScheduledEvent, Modifier } from './types.js'

export interface Queue {
  readonly pending: readonly ScheduledEvent[]
  enqueue(event: ScheduledEvent): Queue
  enqueueAll(events: readonly ScheduledEvent[]): Queue
  /** Pop every event due at or before `tick`, in deterministic order. */
  drain(tick: number): { fired: ScheduledEvent[]; rest: Queue }
  peekNextTick(): number | null
}

function sortEvents(events: readonly ScheduledEvent[]): ScheduledEvent[] {
  return [...events].sort((a, b) => {
    if (a.effectiveTick !== b.effectiveTick) return a.effectiveTick - b.effectiveTick
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
  })
}

export function createQueue(events: readonly ScheduledEvent[] = []): Queue {
  const pending = sortEvents(events)
  const freeze = (list: ScheduledEvent[]): Queue => Object.freeze(buildQueue(list))
  const buildQueue = (list: ScheduledEvent[]): Queue => ({
    pending: Object.freeze([...list]),
    enqueue: (event: ScheduledEvent) => freeze([...list, event]),
    enqueueAll: (more: readonly ScheduledEvent[]) => freeze([...list, ...more]),
    drain: (tick: number) => {
      const fired: ScheduledEvent[] = []
      const rest: ScheduledEvent[] = []
      for (const e of list) (e.effectiveTick <= tick ? fired : rest).push(e)
      return { fired, rest: freeze(rest) }
    },
    peekNextTick: () => (list.length === 0 ? null : (list[0] as ScheduledEvent).effectiveTick),
  })
  return Object.freeze(buildQueue(pending))
}

/** Tick down a modifier list; expired entries (duration <= 0) are dropped. */
export function stepModifiers(modifiers: readonly Modifier[]): Modifier[] {
  return modifiers
    .map(m => ({ ...m, durationTicks: m.durationTicks - 1 }))
    .filter(m => m.durationTicks > 0)
}

export function modifierFactor(
  modifiers: readonly Modifier[],
  appliesTo: 'vital' | 'lab',
  key: string,
): number {
  return modifiers
    .filter(m => m.appliesTo === appliesTo && m.key === key)
    .reduce((acc, m) => acc * m.multiplier, 1)
}

