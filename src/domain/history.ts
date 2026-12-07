/**
 * Past nights (v1.1, D-074).
 *
 * A record of who danced with whom, kept per group and per date, so an
 * organizer can look back at a practice and see the pairings. Names are stored
 * as they were on the night, not as ids, so a record still reads correctly
 * after someone is renamed or taken off the roster. Pure functions only.
 */
import type { PracticeState } from './practice';
import type { SessionState } from './session';

export type NightPair = {
  leader: string | null;
  follower: string | null;
  /** The challenge they danced, when challenges were on. */
  prompt?: string;
  /** The couple crowned at the end of a wheel night. */
  winner?: boolean;
};

export type NightLog = {
  id: string;
  /** Null when the night ran without a saved group. */
  groupId: string | null;
  groupName: string;
  /** The date the organizer gave it, as YYYY-MM-DD. */
  date: string;
  mode: 'wheel' | 'list';
  pairs: NightPair[];
  /** Everyone who was on the floor. */
  danced: string[];
  /** Regulars of the group who were not there. */
  satOut: string[];
  /** The challenge everyone danced at the end of a wheel night, if one was called (D-077). */
  allSkate?: string;
};

/** Today in the device's own time zone, as YYYY-MM-DD. */
export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Sun 6 Dec 2026". Read as a calendar date, never shifted by time zone. */
export function formatNightDate(iso: string): string {
  if (!isIsoDate(iso)) return iso;
  const [y, m, d] = iso.split('-').map(Number);
  const day = new Date(y, m - 1, d).getDay();
  return `${DAYS[day]} ${d} ${MONTHS[m - 1]} ${y}`;
}

/** The couples a wheel night produced, in the order they danced. */
export function pairsFromSession(session: SessionState): NightPair[] {
  return session.log.map((c, i) => ({
    leader: c.leader.name,
    follower: c.follower.name,
    ...(c.prompt ? { prompt: c.prompt.name } : {}),
    ...(session.winner === i ? { winner: true } : {}),
  }));
}

/** The finale of a wheel night, when there was one. */
export function allSkateOf(session: SessionState): string | undefined {
  return session.allSkate?.name;
}

/** The crowned couple of a saved night, if any. */
export function winnersOf(night: NightLog): NightPair | undefined {
  return night.pairs.find((p) => p.winner);
}

/**
 * The couples a Quick list night produced.
 *
 * The ones ticked off as danced, when any were; an organizer who never ticks
 * still gets the list they read out.
 */
export function pairsFromPractice(practice: PracticeState): NightPair[] {
  const real = practice.couples.filter((c) => c.leader || c.follower);
  const danced = real.filter((c) => c.done);
  return (danced.length ? danced : real).map((c) => ({
    leader: c.leader?.name ?? null,
    follower: c.follower?.name ?? null,
  }));
}

/** Newest first; nights on the same date keep the order they were saved in, newest first. */
export function sortNights(nights: readonly NightLog[]): NightLog[] {
  return nights
    .map((n, i) => ({ n, i }))
    .sort((a, b) => (a.n.date === b.n.date ? b.i - a.i : a.n.date < b.n.date ? 1 : -1))
    .map((x) => x.n);
}

export function describePair(p: NightPair): string {
  return [p.leader ?? 'nobody', p.follower ?? 'nobody'].join(' & ');
}
