import type { DateRange } from "react-day-picker";

// Ported from RetroMobi's lib/dateRange.ts, minus the rental pick-up/return times.

/**
 * Decides what a click in the range calendar means. `pending` is a check-in
 * with no check-out yet. Keeping that state is the whole point: feeding
 * react-day-picker a *complete* range on every click made it take
 * `addToRange`'s complete-range path, which silently rewrote the start date.
 */
export interface SelectionResult {
  pending: Date | null;
  commit: { from: Date; to: Date } | null;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function nextSelection(pending: Date | null, next: DateRange | undefined): SelectionResult {
  // react-day-picker clears the range when you click the one day it holds.
  if (!next?.from) return { pending: null, commit: null };

  // Only a start so far — hold it, commit nothing.
  if (!next.to) return { pending: next.from, commit: null };

  // A hostel night needs a check-out after the check-in: the same day again
  // just keeps waiting for a real check-out.
  if (isSameDay(next.from, next.to)) return { pending: next.from, commit: null };

  // Clicking *earlier* than the pending check-in: the library completes this
  // backwards as {clicked → pending}, but Airbnb treats it as a new check-in.
  if (pending && isSameDay(next.to, pending) && next.from < pending) {
    return { pending: next.from, commit: null };
  }

  return { pending: null, commit: { from: next.from, to: next.to } };
}

/** "1 night", "3 nights" — for the trigger badge. */
export function formatNights(from: Date, to: Date): string {
  const n = Math.round((to.getTime() - from.getTime()) / 86_400_000);
  return `${n} night${n === 1 ? "" : "s"}`;
}

/** Today at local midnight: the first day a bed can be booked. */
export function today(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
