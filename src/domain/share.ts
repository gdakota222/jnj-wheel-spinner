/**
 * Sharing a roster (v1.1.1, D-072, D-078, D-079).
 *
 * A roster travels as one short text code, the same code whether it is shown
 * as a QR code or copied and texted: a version tag, then the roster as compact
 * JSON, deflated and base64url'd. The tag lets an older app say "update to
 * receive this" instead of failing silently.
 *
 * What travels: the roster's name, its people (name, role, WSDC levels, and
 * whether they are a Regular or in the Pool) and How it runs. Never past nights
 * or birthdays: those belong to the sender's own nights. A share is a one-time
 * copy, not a live sync.
 *
 * Also here: matching people by name when two rosters meet, with a check for
 * names that are close but not equal ("Ana B" and "Ana Brown"), and the merge
 * itself. Pure functions, apart from the two async codec calls.
 */
import { DIVISIONS, type Division } from './divisions';
import { makeDancer, nameKey, type Dancer, type Role } from './roster';
import { forRoster, makeId, type RosterSettings, type SavedRoster, type Section } from './rosters';

export const SHARE_TAG = 'JNJR';
export const SHARE_VERSION = 1;

/** A roster as it arrives: people without this device's ids. */
export type IncomingRoster = {
  name: string;
  regulars: Dancer[];
  pool: Dancer[];
  settings: RosterSettings;
};

type CompactDancer = [name: string, role: string, lead?: string | 0, follow?: string | 0];

type CompactRoster = {
  n: string;
  r: CompactDancer[];
  p: CompactDancer[];
  s?: RosterSettings;
};

const ROLE_CODE: Record<Role, string> = { leader: 'l', follower: 'f', switch: 's' };
const CODE_ROLE: Record<string, Role> = { l: 'leader', f: 'follower', s: 'switch' };

function compactDancer(d: Dancer): CompactDancer {
  const out: CompactDancer = [d.name, ROLE_CODE[d.role]];
  if (d.leadDivision || d.followDivision) {
    out.push(d.leadDivision ?? 0);
    if (d.followDivision) out.push(d.followDivision);
  }
  return out;
}

const asDivision = (v: unknown): Division | undefined =>
  typeof v === 'string' && (DIVISIONS as readonly string[]).includes(v) ? (v as Division) : undefined;

function expandDancer(c: unknown): Dancer | null {
  if (!Array.isArray(c) || typeof c[0] !== 'string' || !c[0].trim()) return null;
  const role = CODE_ROLE[c[1] as string];
  if (!role) return null;
  const d = makeDancer(c[0].trim().slice(0, 60), role);
  const lead = asDivision(c[2]);
  const follow = asDivision(c[3]);
  if (lead) d.leadDivision = lead;
  if (follow) d.followDivision = follow;
  return d;
}

// ------------------------------------------------------------------ codec

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): Uint8Array {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
}

async function pipe(bytes: Uint8Array, stream: GenericTransformStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/** The share code for a roster. */
export async function encodeRoster(roster: SavedRoster): Promise<string> {
  const compact: CompactRoster = {
    n: roster.name,
    r: roster.regulars.map(compactDancer),
    p: roster.pool.map(compactDancer),
    ...(Object.keys(roster.settings).length ? { s: roster.settings } : {}),
  };
  const json = new TextEncoder().encode(JSON.stringify(compact));
  const packed = await pipe(json, new CompressionStream('deflate-raw'));
  return `${SHARE_TAG}${SHARE_VERSION}.${toBase64Url(packed)}`;
}

export type DecodeResult =
  | { ok: true; roster: IncomingRoster }
  | { ok: false; reason: 'not-a-roster' | 'newer' | 'damaged' };

/** Read a share code, from a scan or a paste. Spaces and line breaks from texting are ignored. */
export async function decodeRoster(raw: string): Promise<DecodeResult> {
  const text = raw.replace(/\s+/g, '');
  const match = /^JNJR(\d+)\.([A-Za-z0-9_-]+)$/.exec(text);
  if (!match) return { ok: false, reason: 'not-a-roster' };
  if (Number(match[1]) > SHARE_VERSION) return { ok: false, reason: 'newer' };
  try {
    const bytes = await pipe(fromBase64Url(match[2]), new DecompressionStream('deflate-raw'));
    const c = JSON.parse(new TextDecoder().decode(bytes)) as CompactRoster;
    if (typeof c?.n !== 'string' || !Array.isArray(c.r) || !Array.isArray(c.p))
      return { ok: false, reason: 'damaged' };
    const regulars = c.r.map(expandDancer).filter((d): d is Dancer => d !== null);
    const pool = c.p.map(expandDancer).filter((d): d is Dancer => d !== null);
    return {
      ok: true,
      roster: {
        name: c.n.trim().slice(0, 40) || 'Shared roster',
        regulars: dedupe(regulars),
        pool: dedupe(pool, regulars),
        settings: typeof c.s === 'object' && c.s !== null ? c.s : {},
      },
    };
  } catch {
    return { ok: false, reason: 'damaged' };
  }
}

/** A code can never smuggle in two people with one name. */
function dedupe(list: Dancer[], already: Dancer[] = []): Dancer[] {
  const seen = new Set(already.map((d) => nameKey(d.name)));
  return list.filter((d) => {
    const k = nameKey(d.name);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** What an older app says when the code is newer than it understands. */
export const DECODE_MESSAGES: Record<'not-a-roster' | 'newer' | 'damaged', string> = {
  'not-a-roster': 'That isn’t a roster code. A roster code starts with JNJR.',
  newer: 'This roster was shared from a newer version of the app. Update the app, then try again.',
  damaged: 'That code is incomplete or damaged. Ask for it to be shared again.',
};

// ------------------------------------------------------------- receiving

/** A name not yet used by any roster on the device: "Wednesday practice (2)", "(3)"... */
export function freeRosterName(name: string, rosters: readonly SavedRoster[]): string {
  const taken = new Set(rosters.map((r) => nameKey(r.name)));
  if (!taken.has(nameKey(name))) return name;
  for (let i = 2; ; i++) {
    const candidate = `${name} (${i})`;
    if (!taken.has(nameKey(candidate))) return candidate;
  }
}

/** A received roster saved as a new one on this device, with fresh ids. */
export function rosterFromIncoming(incoming: IncomingRoster, name: string): SavedRoster {
  const fresh = (d: Dancer): Dancer => ({ ...forRoster(d), id: makeId() });
  return {
    id: makeId(),
    name,
    regulars: incoming.regulars.map(fresh),
    pool: incoming.pool.map(fresh),
    settings: incoming.settings,
  };
}

// ----------------------------------------------------------- similar names

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length];
}

/**
 * Two names that may be one person: not equal, but close.
 *
 * "Ana B" and "Anna B" (a letter or two apart), and "Ana B" and "Ana Brown"
 * (same first name, one last name the start of the other). The receiver
 * decides; this only decides what to ask about.
 */
export function namesLookAlike(a: string, b: string): boolean {
  const x = nameKey(a);
  const y = nameKey(b);
  if (x === y) return false;
  const [xf, ...xr] = x.split(' ');
  const [yf, ...yr] = y.split(' ');
  const xl = xr.join(' ').replace(/\./g, '');
  const yl = yr.join(' ').replace(/\./g, '');
  const firstClose = xf === yf || (Math.min(xf.length, yf.length) >= 3 && editDistance(xf, yf) <= 1);
  if (xl && yl) {
    // Both have a last name or initial: those must agree, by prefix ("B" and "Brown") or by a
    // slip of one letter in a real last name ("Brown" and "Browne"). "Ana B" and "Ana K" differ.
    if (!firstClose) return false;
    return xl.startsWith(yl) || yl.startsWith(xl) || (Math.min(xl.length, yl.length) >= 4 && editDistance(xl, yl) <= 1);
  }
  if (firstClose) return true;
  return Math.min(x.length, y.length) >= 4 && editDistance(x, y) <= 1;
}

export type LookAlike = { a: Dancer; b: Dancer };

/** Everyone in `incoming` with no exact match in `mine` but a look-alike there. */
export function lookAlikesBetween(mine: SavedRoster, incoming: IncomingRoster): LookAlike[] {
  const ours = [...mine.regulars, ...mine.pool];
  const exact = new Set(ours.map((d) => nameKey(d.name)));
  const out: LookAlike[] = [];
  for (const d of [...incoming.regulars, ...incoming.pool]) {
    if (exact.has(nameKey(d.name))) continue;
    const twin = ours.find((o) => namesLookAlike(o.name, d.name));
    if (twin) out.push({ a: twin, b: d });
  }
  return out;
}

/** Pairs inside one roster that may be the same person, for the roster's tools. */
export function lookAlikesWithin(roster: SavedRoster): LookAlike[] {
  const all = [...roster.regulars, ...roster.pool];
  const out: LookAlike[] = [];
  for (let i = 0; i < all.length; i++)
    for (let j = i + 1; j < all.length; j++)
      if (namesLookAlike(all[i].name, all[j].name)) out.push({ a: all[i], b: all[j] });
  return out;
}

// ------------------------------------------------------------------ merge

export type Priority = 'mine' | 'theirs';

export type MergeResult = {
  roster: SavedRoster;
  added: number;
  updated: number;
  unchanged: number;
};

const sameDancer = (x: Dancer, y: Dancer) =>
  x.name === y.name &&
  x.role === y.role &&
  x.leadDivision === y.leadDivision &&
  x.followDivision === y.followDivision;

/** The winner's details, with anything it left blank filled from the other. */
function combine(winner: Dancer, other: Dancer, id: string): Dancer {
  return {
    id,
    name: winner.name,
    role: winner.role,
    ...((winner.leadDivision ?? other.leadDivision)
      ? { leadDivision: winner.leadDivision ?? other.leadDivision }
      : {}),
    ...((winner.followDivision ?? other.followDivision)
      ? { followDivision: winner.followDivision ?? other.followDivision }
      : {}),
  };
}

/**
 * Merge an incoming roster into one on this device (D-078, D-079).
 *
 * People are matched by name, or by the receiver's "same person" answers for
 * look-alikes (`sameAs`: incoming name key to this device's dancer id). Where
 * both have someone, the side with priority wins every difference, including
 * Regular or Pool, and blanks are filled from the other. New people are added.
 * Nobody is ever removed, and nobody appears twice.
 */
export function mergeRosters(
  mine: SavedRoster,
  incoming: IncomingRoster,
  priority: Priority,
  sameAs: Record<string, string> = {},
): MergeResult {
  const sections: Record<Section, Dancer[]> = { regulars: [...mine.regulars], pool: [...mine.pool] };
  let added = 0;
  let updated = 0;
  let unchanged = 0;
  const findMine = (d: Dancer) => {
    const id = sameAs[nameKey(d.name)];
    for (const s of ['regulars', 'pool'] as const) {
      const hit = sections[s].find((o) => (id ? o.id === id : nameKey(o.name) === nameKey(d.name)));
      if (hit) return { dancer: hit, section: s };
    }
    return null;
  };

  for (const [from, list] of [
    ['regulars', incoming.regulars],
    ['pool', incoming.pool],
  ] as const) {
    for (const theirs of list) {
      const found = findMine(theirs);
      if (!found) {
        sections[from].push({ ...forRoster(theirs), id: makeId() });
        added++;
        continue;
      }
      const winner = priority === 'theirs' ? theirs : found.dancer;
      const other = priority === 'theirs' ? found.dancer : theirs;
      const next = combine(winner, other, found.dancer.id);
      const to: Section = priority === 'theirs' ? from : found.section;
      if (sameDancer(next, found.dancer) && to === found.section) {
        unchanged++;
        continue;
      }
      if (to === found.section) {
        // Updated where they stand, so the list does not reshuffle.
        sections[to] = sections[to].map((o) => (o.id === found.dancer.id ? next : o));
      } else {
        sections[found.section] = sections[found.section].filter((o) => o.id !== found.dancer.id);
        sections[to].push(next);
      }
      updated++;
    }
  }

  const settings: RosterSettings =
    priority === 'theirs' ? { ...mine.settings, ...incoming.settings } : { ...incoming.settings, ...mine.settings };
  return {
    roster: { ...mine, regulars: sections.regulars, pool: sections.pool, settings },
    added,
    updated,
    unchanged,
  };
}

/**
 * Two people on one roster who are the same person: keep one, fold the other
 * in. The kept one's details win, blanks are filled from the other, and they
 * stay a Regular if either was one.
 */
export function mergePeople(roster: SavedRoster, keepId: string, dropId: string): SavedRoster {
  const all = [...roster.regulars, ...roster.pool];
  const keep = all.find((d) => d.id === keepId);
  const drop = all.find((d) => d.id === dropId);
  if (!keep || !drop || keepId === dropId) return roster;
  const regular = roster.regulars.some((d) => d.id === keepId || d.id === dropId);
  const merged = combine(keep, drop, keep.id);
  const rest = (list: Dancer[]) => list.filter((d) => d.id !== keepId && d.id !== dropId);
  const regulars = rest(roster.regulars);
  const pool = rest(roster.pool);
  // Back where the kept person was, so the list does not jump around.
  const place = (list: Dancer[], from: Dancer[]) => {
    const at = from.findIndex((d) => d.id === keepId || d.id === dropId);
    const out = [...list];
    out.splice(at < 0 ? out.length : at, 0, merged);
    return out;
  };
  return regular
    ? { ...roster, regulars: place(regulars, roster.regulars), pool }
    : { ...roster, regulars, pool: place(pool, roster.pool) };
}

/** A copy of a roster under a new name, with its own ids. */
export function copyRoster(roster: SavedRoster, name: string): SavedRoster {
  return rosterFromIncoming(roster, name);
}
