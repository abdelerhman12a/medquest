// Append-only decision log.
// Entries are frozen on write and the array is never mutated in place: a "rewind" adds a new
// entry describing the rewind, it never deletes the decisions that were rolled back. That is
// what makes the log an audit trail rather than a cursor.
import type { LogEntry } from './types.js'

export function createLog(): readonly LogEntry[] {
  return Object.freeze([])
}

export function appendEntry(log: readonly LogEntry[], entry: Omit<LogEntry, 'seq'>): readonly LogEntry[] {
  const next: LogEntry = Object.freeze({ ...entry, seq: log.length })
  return Object.freeze([...log, next])
}

export function assertAppendOnly(before: readonly LogEntry[], after: readonly LogEntry[]): void {
  if (after.length < before.length) {
    throw new Error(`log shrank: ${before.length} -> ${after.length}`)
  }
  for (let i = 0; i < before.length; i++) {
    const b = before[i] as LogEntry
    const a = after[i] as LogEntry
    if (a.seq !== b.seq || a.type !== b.type || a.optionId !== b.optionId || a.tick !== b.tick) {
      throw new Error(`log entry ${i} was mutated`)
    }
  }
}

export function decisionsOf(log: readonly LogEntry[]): LogEntry[] {
  return log.filter(e => e.type === 'decision' || e.type === 'prediction')
}

export function countRewinds(log: readonly LogEntry[]): number {
  return log.filter(e => e.type === 'rewind').length
}

