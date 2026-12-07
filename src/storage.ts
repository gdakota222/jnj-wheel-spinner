/**
 * Device-local storage.
 *
 * Versioned keys from the start, so a later schema change can migrate rather than
 * silently corrupt a roster the night before an event. Reads are defensive: a
 * damaged value returns the fallback instead of taking the app down.
 */
import type { Dancer, Role } from './domain/roster';
import type { SessionState } from './domain/session';
import type { PracticeState } from './domain/practice';
import { isIsoDate, type NightLog } from './domain/history';
import { DEFAULT_DIVISION_SETTINGS, type DivisionSettings } from './domain/divisions';
import {
  forRoster,
  makeRoster,
  type NightReview,
  type SavedRoster,
  type Tonight,
} from './domain/rosters';

const ROSTER_KEY = 'jnj:v1:roster';
const EXCLUDED_PROMPTS_KEY = 'jnj:v1:excluded-prompts';
const SESSION_KEY = 'jnj:v1:session';
const PROBE_KEY = 'jnj:v1:probe';
const WHEEL_HINT_KEY = 'jnj:v1:seen-wheel-hint';
const ACTIVE_DECK_KEY = 'jnj:v1:active-deck';
const SEEN_ABOUT_KEY = 'jnj:v1:seen-about';

/**
 * The shape of a stored session.
 *
 * Bumped whenever SessionState changes in a way that would break a session saved
 * by an older build. v2 added the jamboree fields; v3 made the jam cover every birthday dancer at once; v4 added previousRotation; v5 made prompt draws id-based; v6 added the crowned winner; v7 added the all-skate finale. Divisions (0.16.0) did not bump it: a session saved without them simply loads with them off. A mismatch discards the saved session rather than restoring
 * something the current code cannot read — losing an in-flight session is bad,
 * but crashing on launch in front of a room is worse.
 */
const SESSION_SCHEMA = 7;

const ROLES: readonly Role[] = ['leader', 'follower', 'switch'];

function isDancer(value: unknown): value is Dancer {
  if (typeof value !== 'object' || value === null) return false;
  const d = value as Record<string, unknown>;
  return (
    typeof d.id === 'string' &&
    typeof d.name === 'string' &&
    typeof d.role === 'string' &&
    ROLES.includes(d.role as Role)
  );
}

export function loadRoster(): Dancer[] {
  try {
    const raw = localStorage.getItem(ROSTER_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isDancer);
  } catch {
    return [];
  }
}

export function saveRoster(dancers: readonly Dancer[]): void {
  try {
    localStorage.setItem(ROSTER_KEY, JSON.stringify(dancers));
  } catch {
    // Storage full or blocked (private browsing). The session still works in
    // memory; losing persistence is better than losing the app mid-event.
  }
}

/**
 * Prompts the operator has set aside in the Prompt Bank.
 *
 * Stored as ids rather than whole prompts, so a prompt that is later edited or
 * renamed stays excluded, and an id that no longer exists is simply ignored.
 */
export function loadExcludedPrompts(): string[] {
  try {
    const raw = localStorage.getItem(EXCLUDED_PROMPTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export function saveExcludedPrompts(ids: readonly string[]): void {
  try {
    localStorage.setItem(EXCLUDED_PROMPTS_KEY, JSON.stringify(ids));
  } catch {
    // See loadRoster: losing persistence is better than losing the app.
  }
}

/**
 * Can this device actually store anything?
 *
 * Private browsing and a full quota both fail silently on write, which would let
 * the app promise a saved roster it has not saved. Probing once at startup lets
 * the app *say so* rather than find out at the worst moment.
 */
export function isStorageWritable(): boolean {
  try {
    localStorage.setItem(PROBE_KEY, '1');
    localStorage.removeItem(PROBE_KEY);
    return true;
  } catch {
    return false;
  }
}

/** Loose shape check. Enough to reject anything the current code cannot use. */
function looksLikeSession(value: unknown): value is SessionState {
  if (typeof value !== 'object' || value === null) return false;
  const s = value as Record<string, unknown>;
  const pools = (v: unknown) =>
    typeof v === 'object' &&
    v !== null &&
    Array.isArray((v as Record<string, unknown>).leaders) &&
    Array.isArray((v as Record<string, unknown>).followers);
  return (
    typeof s.phase === 'string' &&
    typeof s.spinOrder === 'string' &&
    typeof s.currentPool === 'string' &&
    typeof s.wheelPool === 'string' &&
    typeof s.couplesTotal === 'number' &&
    typeof s.rotation === 'number' &&
    typeof s.promptsEnabled === 'boolean' &&
    Array.isArray(s.log) &&
    Array.isArray(s.promptDeck) &&
    Array.isArray(s.promptsRemaining) &&
    pools(s.originals) &&
    pools(s.remaining)
  );
}

export function loadSession(): SessionState | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const wrapper = parsed as Record<string, unknown>;
    if (wrapper.schema !== SESSION_SCHEMA) return null;
    if (!looksLikeSession(wrapper.state)) return null;
    // Saved before divisions existed: restore it as the plain night it was.
    return { ...wrapper.state, divisions: wrapper.state.divisions ?? DEFAULT_DIVISION_SETTINGS };
  } catch {
    return null;
  }
}

/** Returns false when the write failed, so the caller can tell the operator. */
export function saveSession(state: SessionState): boolean {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ schema: SESSION_SCHEMA, state }));
    return true;
  } catch {
    return false;
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing useful to do; a stale session is rejected on load anyway.
  }
}

/**
 * The "tap the wheel" reminder is shown once and then never again.
 *
 * It used to sit permanently beside the wheel, which pushed the wheel off centre
 * — and the wheel being dead centre matters more than a hint nobody needs twice.
 */
export function hasSeenWheelHint(): boolean {
  try {
    return localStorage.getItem(WHEEL_HINT_KEY) === '1';
  } catch {
    return true; // no storage, no nagging
  }
}

export function markWheelHintSeen(): void {
  try {
    localStorage.setItem(WHEEL_HINT_KEY, '1');
  } catch {
    // Nothing to do; the hint simply shows again next time.
  }
}

/**
 * One-time tips, by name.
 *
 * A tip teaches something the screen cannot say for itself — a gesture, mostly
 * — at the moment it becomes useful, and then gets out of the way.
 */
const TIP_PREFIX = 'jnj:v1:seen-tip:';

export type TipId = 'spin-skip' | 'practice-list' | 'roster-terms';

export function hasSeenTip(id: TipId): boolean {
  try {
    return localStorage.getItem(TIP_PREFIX + id) === '1';
  } catch {
    return true; // no storage, no nagging
  }
}

export function markTipSeen(id: TipId): void {
  try {
    localStorage.setItem(TIP_PREFIX + id, '1');
  } catch {
    // Nothing to do; the tip simply shows again next time.
  }
}

/**
 * Bring every tip back.
 *
 * Tips are remembered per device, and the device is exactly what gets handed
 * over: in the handoff rehearsal a newcomer used the owner's tablet, which had
 * seen every tip weeks earlier, so they were shown none — and never learned that
 * a double-tap skips the spin. The owner resets them before handing it over.
 */
export function resetTips(): void {
  try {
    localStorage.removeItem(WHEEL_HINT_KEY);
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith(TIP_PREFIX)) localStorage.removeItem(key);
    }
  } catch {
    // Storage unavailable: every tip already shows each time.
  }
}

/**
 * Whether the welcome page has already been shown.
 *
 * Read once at launch. Storage that cannot be read reports true — an operator on
 * a device that forgets everything should not be greeted afresh every time they
 * open the app in front of a room.
 */
export function hasSeenAbout(): boolean {
  try {
    return localStorage.getItem(SEEN_ABOUT_KEY) === '1';
  } catch {
    return true;
  }
}

export function markAboutSeen(): void {
  try {
    localStorage.setItem(SEEN_ABOUT_KEY, '1');
  } catch {
    // Nothing to do; hasSeenAbout already reports true when storage is broken.
  }
}

/**
 * Which prompt bundle a session draws from.
 *
 * Stored as an id so a bundle can be rewritten without the choice going stale,
 * and so the archived original can be selected for a side-by-side comparison.
 */
export function loadActiveDeckId(fallback: string): string {
  try {
    return localStorage.getItem(ACTIVE_DECK_KEY) ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveActiveDeckId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_DECK_KEY, id);
  } catch {
    // The choice simply resets to the default next time.
  }
}

/**
 * The running Quick list, kept separately from a wheel session.
 *
 * Its own key and its own schema number, so a change to one mode can never
 * discard the other's night. Same rule as the session: a mismatch is dropped
 * rather than half-read.
 */
const PRACTICE_KEY = 'jnj:v1:practice';
const PRACTICE_SCHEMA = 1;

function looksLikePractice(value: unknown): value is PracticeState {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  const pools = p.pools as Record<string, unknown> | undefined;
  return (
    p.kind === 'practice' &&
    Array.isArray(p.couples) &&
    typeof p.nextId === 'number' &&
    typeof p.divisions === 'object' &&
    p.divisions !== null &&
    typeof pools === 'object' &&
    pools !== null &&
    Array.isArray(pools.leaders) &&
    Array.isArray(pools.followers)
  );
}

export function loadPractice(): PracticeState | null {
  try {
    const raw = localStorage.getItem(PRACTICE_KEY);
    if (!raw) return null;
    const wrapper = JSON.parse(raw) as Record<string, unknown> | null;
    if (!wrapper || wrapper.schema !== PRACTICE_SCHEMA) return null;
    return looksLikePractice(wrapper.state) ? wrapper.state : null;
  } catch {
    return null;
  }
}

/** Returns false when the write failed, so the caller can tell the operator. */
export function savePractice(state: PracticeState): boolean {
  try {
    localStorage.setItem(PRACTICE_KEY, JSON.stringify({ schema: PRACTICE_SCHEMA, state }));
    return true;
  } catch {
    return false;
  }
}

export function clearPractice(): void {
  try {
    localStorage.removeItem(PRACTICE_KEY);
  } catch {
    // Nothing useful to do; a stale list is rejected on load anyway.
  }
}

/**
 * Matching by division, and how.
 *
 * Kept on the device rather than asked each night: a group that competes uses
 * divisions every time, and one that does not should never see them (D-058).
 */
const DIVISION_SETTINGS_KEY = 'jnj:v1:division-settings';

export function loadDivisionSettings(): DivisionSettings {
  try {
    const raw = localStorage.getItem(DIVISION_SETTINGS_KEY);
    if (!raw) return DEFAULT_DIVISION_SETTINGS;
    const p = JSON.parse(raw) as Partial<DivisionSettings> | null;
    return {
      enabled: p?.enabled === true,
      mode: p?.mode === 'merge' ? 'merge' : 'strict',
      order: p?.order === 'descending' || p?.order === 'mixed' ? p.order : 'ascending',
    };
  } catch {
    return DEFAULT_DIVISION_SETTINGS;
  }
}

export function saveDivisionSettings(settings: DivisionSettings): void {
  try {
    localStorage.setItem(DIVISION_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // The choice simply resets next time.
  }
}

/**
 * Saved rosters (v1.1).
 *
 * New keys rather than a rewrite of the old one: the 1.0 roster key is read once
 * to carry it over and then left alone, so going back to an older build still
 * finds its list. Every write is tiny and goes on every change, as before.
 */
const ROSTERS_KEY = 'jnj:v1:rosters';
const ROSTERS_SCHEMA = 1;
const TONIGHT_KEY = 'jnj:v1:tonight';
const REVIEW_KEY = 'jnj:v1:night-review';
const ACTIVE_ROSTER_KEY = 'jnj:v1:active-roster';
const HISTORY_KEY = 'jnj:v1:history';
const HISTORY_SCHEMA = 1;

/** The name the 1.0 list is given when it becomes a roster. Renamable. */
export const CARRIED_OVER_NAME = 'My roster';

function isRoster(value: unknown): value is SavedRoster {
  if (typeof value !== 'object' || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.name === 'string' &&
    Array.isArray(r.regulars) &&
    Array.isArray(r.pool)
  );
}

function cleanRoster(r: SavedRoster): SavedRoster {
  return {
    id: r.id,
    name: r.name,
    regulars: r.regulars.filter(isDancer).map(forRoster),
    pool: r.pool.filter(isDancer).map(forRoster),
    settings: typeof r.settings === 'object' && r.settings !== null ? r.settings : {},
  };
}

/**
 * Pure carry-over, for testing: the 1.0 list becomes "My roster", all regulars,
 * with the device's division settings as its remembered ones. Birthdays were
 * always per night and are dropped. An empty list carries nothing over.
 */
export function migrateLegacyRoster(
  legacy: readonly Dancer[],
  divisions: DivisionSettings,
): SavedRoster[] {
  if (legacy.length === 0) return [];
  return [makeRoster(CARRIED_OVER_NAME, [...legacy], { divisions })];
}

/**
 * Load every saved roster, carrying the 1.0 list over the first time.
 *
 * The carried-over roster is written straight away, so it is created exactly
 * once and keeps the same id from then on.
 */
export function loadRosters(): SavedRoster[] {
  try {
    const raw = localStorage.getItem(ROSTERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown> | null;
      if (parsed && parsed.schema === ROSTERS_SCHEMA && Array.isArray(parsed.rosters)) {
        return parsed.rosters.filter(isRoster).map(cleanRoster);
      }
      // A newer or damaged shape: keep it on the device untouched rather than
      // overwrite it, and run with nothing rather than half-read it.
      localStorage.setItem(`${ROSTERS_KEY}:unreadable`, raw);
    }
    const carried = migrateLegacyRoster(loadRoster(), loadDivisionSettings());
    saveRosters(carried);
    return carried;
  } catch {
    return [];
  }
}

export function saveRosters(rosters: readonly SavedRoster[]): boolean {
  try {
    localStorage.setItem(ROSTERS_KEY, JSON.stringify({ schema: ROSTERS_SCHEMA, rosters }));
    return true;
  } catch {
    return false;
  }
}

/**
 * Tonight's check-in, plus the working list once the night has started. A night
 * run without a group carries its stand-in roster, so its settings survive too.
 */
export type StoredTonight = Tonight & { dancers: Dancer[] | null; unsaved?: SavedRoster };

export function loadTonight(): StoredTonight | null {
  try {
    const raw = localStorage.getItem(TONIGHT_KEY);
    if (!raw) return null;
    const t = JSON.parse(raw) as Record<string, unknown> | null;
    if (!t || typeof t.rosterId !== 'string' || !Array.isArray(t.here) || !Array.isArray(t.guests))
      return null;
    return {
      rosterId: t.rosterId,
      here: t.here.filter((x): x is string => typeof x === 'string'),
      guests: t.guests.filter(isDancer),
      birthdays: Array.isArray(t.birthdays)
        ? t.birthdays.filter((x): x is string => typeof x === 'string')
        : [],
      dancers: Array.isArray(t.dancers) ? t.dancers.filter(isDancer) : null,
      ...(isRoster(t.unsaved) ? { unsaved: cleanRoster(t.unsaved) } : {}),
    };
  } catch {
    return null;
  }
}

export function saveTonight(tonight: StoredTonight | null): void {
  try {
    if (tonight) localStorage.setItem(TONIGHT_KEY, JSON.stringify(tonight));
    else localStorage.removeItem(TONIGHT_KEY);
  } catch {
    // The banner from the session write already covers a device that is not saving.
  }
}

/** The end-of-night questions, kept until answered — even across a closed app. */
export function loadReview(): NightReview | null {
  try {
    const raw = localStorage.getItem(REVIEW_KEY);
    if (!raw) return null;
    const r = JSON.parse(raw) as NightReview | null;
    if (!r || (typeof r.rosterId !== 'string' && r.rosterId !== null) || !Array.isArray(r.items))
      return null;
    const items = r.items.filter((i) => isDancer(i?.dancer));
    const night = r.night && Array.isArray(r.night.pairs) ? r.night : null;
    return items.length || night?.pairs.length ? { ...r, items, night } : null;
  } catch {
    return null;
  }
}

export function saveReview(review: NightReview | null): void {
  try {
    if (review) localStorage.setItem(REVIEW_KEY, JSON.stringify(review));
    else localStorage.removeItem(REVIEW_KEY);
  } catch {
    // Nothing useful to do.
  }
}

/** The group picked last, so a one-group operator lands on it. */
export function loadActiveRosterId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_ROSTER_KEY);
  } catch {
    return null;
  }
}

export function saveActiveRosterId(id: string | null): void {
  try {
    if (id) localStorage.setItem(ACTIVE_ROSTER_KEY, id);
    else localStorage.removeItem(ACTIVE_ROSTER_KEY);
  } catch {
    // Nothing to do.
  }
}

function isNight(value: unknown): value is NightLog {
  if (typeof value !== 'object' || value === null) return false;
  const n = value as Record<string, unknown>;
  return (
    typeof n.id === 'string' &&
    typeof n.groupName === 'string' &&
    isIsoDate(n.date) &&
    Array.isArray(n.pairs)
  );
}

/** Past nights, oldest first as saved. Unreadable data is kept aside, never overwritten. */
export function loadHistory(): NightLog[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (parsed && parsed.schema === HISTORY_SCHEMA && Array.isArray(parsed.nights)) {
      return parsed.nights.filter(isNight).map((n) => ({
        ...n,
        groupId: typeof n.groupId === 'string' ? n.groupId : null,
        mode: n.mode === 'list' ? 'list' : 'wheel',
        danced: Array.isArray(n.danced) ? n.danced : [],
        satOut: Array.isArray(n.satOut) ? n.satOut : [],
      }));
    }
    localStorage.setItem(`${HISTORY_KEY}:unreadable`, raw);
    return [];
  } catch {
    return [];
  }
}

export function saveHistory(nights: readonly NightLog[]): boolean {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify({ schema: HISTORY_SCHEMA, nights }));
    return true;
  } catch {
    return false;
  }
}
