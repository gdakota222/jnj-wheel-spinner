/**
 * Saved rosters (v1.1, D-069 to D-071).
 *
 * A roster is one group's list: Regulars, who are in by default each night, and
 * a Pool, who are kept on file and brought in when they come. A night starts
 * with a check-in that shapes tonight only, and ends with a question about
 * everyone who is not already a regular. Pure functions, no React, no storage.
 */
import type { DivisionSettings } from './divisions';
import type { NightLog } from './history';
import { checkName, nameKey, type Dancer, type NameCheck } from './roster';

export type Section = 'regulars' | 'pool';

/** Whatever How it runs was set to last time this group ran (D-071). */
export type RosterSettings = {
  mode?: 'wheel' | 'list';
  order?: 'leaders' | 'followers' | 'random';
  promptsEnabled?: boolean;
  divisions?: DivisionSettings;
};

export type SavedRoster = {
  id: string;
  name: string;
  regulars: Dancer[];
  pool: Dancer[];
  settings: RosterSettings;
};

/**
 * Tonight's check-in for one roster.
 *
 * `here` holds roster dancer ids that are in tonight; regulars start in, the
 * pool starts out. Guests exist only here until the end-of-night question saves
 * them. Birthdays are tonight's too, and never reach the saved roster (D-069).
 */
export type Tonight = {
  rosterId: string;
  here: string[];
  guests: Dancer[];
  birthdays: string[];
};

export const MAX_ROSTER_NAME = 40;

export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Strip anything that belongs to one night, not to the person. */
export function forRoster(d: Dancer): Dancer {
  const { isBirthday: _night, ...rest } = d;
  void _night;
  return rest;
}

export function makeRoster(name: string, regulars: Dancer[] = [], settings: RosterSettings = {}): SavedRoster {
  return { id: makeId(), name, regulars: regulars.map(forRoster), pool: [], settings };
}

/** Everyone on file for the group, regulars first. */
export function everyone(roster: SavedRoster): Dancer[] {
  return [...roster.regulars, ...roster.pool];
}

export function sectionOf(roster: SavedRoster, id: string): Section | null {
  if (roster.regulars.some((d) => d.id === id)) return 'regulars';
  if (roster.pool.some((d) => d.id === id)) return 'pool';
  return null;
}

export type RosterNameCheck = { ok: true; name: string } | { ok: false; reason: string };

/** A group needs a name, and two groups on one device cannot share one. */
export function checkRosterName(
  raw: string,
  rosters: readonly SavedRoster[],
  exceptId?: string,
): RosterNameCheck {
  const name = raw.trim().replace(/\s+/g, ' ');
  if (!name) return { ok: false, reason: 'Give the roster a name.' };
  if (name.length > MAX_ROSTER_NAME)
    return { ok: false, reason: `Keep it under ${MAX_ROSTER_NAME} characters.` };
  const clash = rosters.find((r) => r.id !== exceptId && nameKey(r.name) === nameKey(name));
  if (clash) return { ok: false, reason: `There is already a roster called ${clash.name}.` };
  return { ok: true, name };
}

/**
 * A new name for tonight, checked against the whole group.
 *
 * A name that matches someone in the pool is most likely that person, so the
 * caller is told who, and can offer to bring them in instead of an error.
 */
export function checkNewName(
  raw: string,
  roster: SavedRoster,
  tonight: Tonight,
  exceptId?: string,
): NameCheck & { poolMatch?: Dancer } {
  const all = [...everyone(roster), ...tonight.guests].filter((d) => d.id !== exceptId);
  const result = checkName(raw, all);
  if (result.ok) return result;
  const key = nameKey(raw);
  const poolMatch = roster.pool.find((d) => d.id !== exceptId && nameKey(d.name) === key);
  if (poolMatch) {
    return {
      ok: false,
      reason: `${poolMatch.name} is in the pool.`,
      poolMatch,
    };
  }
  return result;
}

/** A fresh check-in: regulars in, pool out, no guests, no birthdays. */
export function startTonight(roster: SavedRoster): Tonight {
  return { rosterId: roster.id, here: roster.regulars.map((d) => d.id), guests: [], birthdays: [] };
}

/** Drop ids that no longer exist on the roster, so a stale check-in cannot misfire. */
export function reconcileTonight(roster: SavedRoster, tonight: Tonight): Tonight {
  const ids = new Set(everyone(roster).map((d) => d.id));
  const guestIds = new Set(tonight.guests.map((d) => d.id));
  return {
    ...tonight,
    here: tonight.here.filter((id) => ids.has(id)),
    birthdays: tonight.birthdays.filter((id) => ids.has(id) || guestIds.has(id)),
  };
}

/** Who is dancing tonight: regulars, then pool, then guests, with tonight's birthdays. */
export function tonightsDancers(roster: SavedRoster, tonight: Tonight): Dancer[] {
  const here = new Set(tonight.here);
  const birthdays = new Set(tonight.birthdays);
  const mark = (d: Dancer): Dancer => (birthdays.has(d.id) ? { ...d, isBirthday: true } : forRoster(d));
  return [
    ...roster.regulars.filter((d) => here.has(d.id)).map(mark),
    ...roster.pool.filter((d) => here.has(d.id)).map(mark),
    ...tonight.guests.map(mark),
  ];
}

export function toggleHere(tonight: Tonight, id: string): Tonight {
  const here = tonight.here.includes(id)
    ? tonight.here.filter((x) => x !== id)
    : [...tonight.here, id];
  // Someone set aside for tonight is not having a birthday jam tonight either.
  const birthdays = here.includes(id) ? tonight.birthdays : tonight.birthdays.filter((x) => x !== id);
  return { ...tonight, here, birthdays };
}

/** Change one dancer wherever they live: regulars, pool, or tonight's guests. */
export function updateDancer(
  roster: SavedRoster,
  tonight: Tonight,
  id: string,
  patch: Partial<Dancer>,
): { roster: SavedRoster; tonight: Tonight } {
  const apply = (list: Dancer[]) => list.map((d) => (d.id === id ? { ...d, ...patch } : d));
  return {
    roster: { ...roster, regulars: apply(roster.regulars), pool: apply(roster.pool) },
    tonight: { ...tonight, guests: apply(tonight.guests) },
  };
}

/** Move someone between Regulars and the Pool. Tonight's check-in is left as it is. */
export function moveDancer(roster: SavedRoster, id: string, to: Section): SavedRoster {
  const from: Section = to === 'regulars' ? 'pool' : 'regulars';
  const dancer = roster[from].find((d) => d.id === id);
  if (!dancer) return roster;
  return {
    ...roster,
    [from]: roster[from].filter((d) => d.id !== id),
    [to]: [...roster[to], dancer],
  };
}

export function removeFromRoster(roster: SavedRoster, id: string): SavedRoster {
  return {
    ...roster,
    regulars: roster.regulars.filter((d) => d.id !== id),
    pool: roster.pool.filter((d) => d.id !== id),
  };
}

// ------------------------------------------------------------ end of night

/** Where a person ends up after the night. */
export type ReviewChoice = 'regulars' | 'pool' | 'skip';

export type ReviewItem = {
  dancer: Dancer;
  /** A pool dancer who came, or someone new tonight. */
  from: 'pool' | 'guest';
  choice: ReviewChoice;
};

/** What a night produced, offered for saving under a date (D-074). */
export type NightDraft = Omit<NightLog, 'id' | 'date' | 'groupId' | 'groupName'>;

/** The questions waiting for an answer, kept until every one is answered. */
export type NightReview = {
  /** Null when the night ran without a saved group (D-074). */
  rosterId: string | null;
  rosterName: string;
  items: ReviewItem[];
  /** Tonight's pairings, when there were any. */
  night?: NightDraft | null;
};

/** The stand-in roster for a night run without a saved group (D-074). Never stored in the list. */
export const UNSAVED_ID = 'unsaved';

export function unsavedRoster(settings: RosterSettings = {}): SavedRoster {
  return { id: UNSAVED_ID, name: 'Tonight', regulars: [], pool: [], settings };
}

/**
 * The end of a night with no group: everyone who came is offered as a new
 * group, regulars by default, since they are the crowd that turned up.
 */
export function buildUnsavedReview(
  tonight: Tonight | null,
  finalDancers: readonly Dancer[],
  night: NightDraft | null,
): NightReview | null {
  const seen = new Set<string>();
  const items: ReviewItem[] = [];
  for (const d of [...finalDancers, ...(tonight?.guests ?? [])]) {
    if (seen.has(d.id)) continue;
    seen.add(d.id);
    items.push({ dancer: forRoster(d), from: 'guest', choice: 'regulars' });
  }
  if (!items.length && !night?.pairs.length) return null;
  return { rosterId: null, rosterName: '', items, night };
}

/**
 * What the app asks once the night is over (D-069, D-071).
 *
 * Every pool dancer who came, and every guest — added at check-in or during the
 * night. Defaults are the safe answers: back to the pool, don't save. Tonight's
 * pairings come along to be saved under a date (D-074). Returns null when there
 * is nothing to ask and nothing to save.
 */
export function buildReview(
  roster: SavedRoster,
  tonight: Tonight | null,
  finalDancers: readonly Dancer[],
  night: NightDraft | null = null,
): NightReview | null {
  const onFile = new Set(everyone(roster).map((d) => d.id));
  const items: ReviewItem[] = [];
  const seen = new Set<string>();
  const here = new Set(tonight?.here ?? []);

  for (const d of roster.pool) {
    if (here.has(d.id)) {
      items.push({ dancer: forRoster(latest(d, finalDancers)), from: 'pool', choice: 'pool' });
      seen.add(d.id);
    }
  }
  const guests = [...(tonight?.guests ?? []), ...finalDancers.filter((d) => !onFile.has(d.id))];
  for (const g of guests) {
    if (seen.has(g.id) || onFile.has(g.id)) continue;
    seen.add(g.id);
    items.push({ dancer: forRoster(latest(g, finalDancers)), from: 'guest', choice: 'skip' });
  }
  if (!items.length && !night?.pairs.length) return null;
  return { rosterId: roster.id, rosterName: roster.name, items, night };
}

/** The dancer as they ended the night, if they were still on the floor. */
function latest(d: Dancer, finalDancers: readonly Dancer[]): Dancer {
  return finalDancers.find((f) => f.id === d.id) ?? d;
}

/**
 * Fixes made to a person during the night go back to the roster: a corrected
 * name or division is about the person. A role change is not — someone may lead
 * for one night only — so roles stay as they were saved (D-071).
 */
export function syncBack(roster: SavedRoster, finalDancers: readonly Dancer[]): SavedRoster {
  const byId = new Map(finalDancers.map((d) => [d.id, d]));
  const fix = (d: Dancer): Dancer => {
    const f = byId.get(d.id);
    if (!f) return d;
    return { ...d, name: f.name, leadDivision: f.leadDivision, followDivision: f.followDivision };
  };
  return { ...roster, regulars: roster.regulars.map(fix), pool: roster.pool.map(fix) };
}

/** Apply the answers. A name that now clashes on the roster is skipped, never doubled. */
export function applyReview(roster: SavedRoster, review: NightReview): SavedRoster {
  let next = roster;
  for (const item of review.items) {
    const id = item.dancer.id;
    const section = sectionOf(next, id);
    if (item.from === 'pool') {
      if (section === 'pool' && item.choice === 'regulars') next = moveDancer(next, id, 'regulars');
      continue;
    }
    if (item.choice === 'skip' || section !== null) continue;
    const clash = everyone(next).some((d) => nameKey(d.name) === nameKey(item.dancer.name));
    if (clash) continue;
    const dancer = forRoster(item.dancer);
    next =
      item.choice === 'regulars'
        ? { ...next, regulars: [...next.regulars, dancer] }
        : { ...next, pool: [...next.pool, dancer] };
  }
  return next;
}
