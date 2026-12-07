import { describe, expect, it } from 'vitest';
import type { Dancer, Role } from './roster';
import type { SavedRoster } from './rosters';
import {
  decodeRoster,
  encodeRoster,
  freeRosterName,
  lookAlikesBetween,
  lookAlikesWithin,
  mergePeople,
  mergeRosters,
  namesLookAlike,
  rosterFromIncoming,
  type IncomingRoster,
} from './share';

const d = (id: string, name: string, role: Role = 'leader', extra: Partial<Dancer> = {}): Dancer => ({
  id,
  name,
  role,
  ...extra,
});

const mine = (): SavedRoster => ({
  id: 'm',
  name: 'Wednesday practice',
  regulars: [d('a', 'Ana B', 'leader'), d('c', 'Cleo D', 'follower', { followDivision: 'novice' })],
  pool: [d('e', 'Eli F', 'switch')],
  settings: { mode: 'list' },
});

const theirs = (): IncomingRoster => ({
  name: 'Wednesday practice',
  regulars: [d('x1', 'Ana B', 'switch', { leadDivision: 'advanced' }), d('x2', 'Gus H', 'follower')],
  pool: [d('x3', 'Cleo D', 'follower', { followDivision: 'intermediate' })],
  settings: { mode: 'wheel', order: 'followers' },
});

describe('the share code', () => {
  it('round-trips a roster, without ids, birthdays or past nights', async () => {
    const r = mine();
    r.regulars[0] = { ...r.regulars[0], isBirthday: true };
    const code = await encodeRoster(r);
    expect(code.startsWith('JNJR1.')).toBe(true);
    const back = await decodeRoster(code);
    if (!back.ok) throw new Error(back.reason);
    expect(back.roster.name).toBe('Wednesday practice');
    expect(back.roster.regulars.map((x) => [x.name, x.role])).toEqual([
      ['Ana B', 'leader'],
      ['Cleo D', 'follower'],
    ]);
    expect(back.roster.regulars[1].followDivision).toBe('novice');
    expect(back.roster.regulars[0].isBirthday).toBeUndefined();
    expect(back.roster.regulars[0].id).not.toBe('a');
    expect(back.roster.settings).toEqual({ mode: 'list' });
  });

  it('keeps 40 dancers small enough for one easy QR code', async () => {
    const big: SavedRoster = {
      ...mine(),
      regulars: Array.from({ length: 25 }, (_, i) =>
        d(`r${i}`, `Dancer Number${i} K`, i % 2 ? 'leader' : 'follower', { leadDivision: 'novice' }),
      ),
      pool: Array.from({ length: 15 }, (_, i) => d(`p${i}`, `Pool Person${i} Q`, 'switch')),
    };
    const code = await encodeRoster(big);
    expect(code.length).toBeLessThan(1000);
    expect((await decodeRoster(code)).ok).toBe(true);
  });

  it('survives the spaces and line breaks a text message adds', async () => {
    const code = await encodeRoster(mine());
    const texted = `  ${code.slice(0, 20)}\n${code.slice(20)} `;
    expect((await decodeRoster(texted)).ok).toBe(true);
  });

  it('says why a code will not open', async () => {
    expect(await decodeRoster('hello')).toEqual({ ok: false, reason: 'not-a-roster' });
    expect(await decodeRoster('JNJR9.abc')).toEqual({ ok: false, reason: 'newer' });
    expect(await decodeRoster('JNJR1.abc')).toEqual({ ok: false, reason: 'damaged' });
  });
});

describe('receiving', () => {
  it('names a second copy (2), then (3)', () => {
    const all = [mine(), { ...mine(), id: 'n', name: 'Wednesday practice (2)' }];
    expect(freeRosterName('Wednesday practice', all)).toBe('Wednesday practice (3)');
    expect(freeRosterName('Thursday', all)).toBe('Thursday');
  });

  it('saves a received roster with this device’s own ids', () => {
    const r = rosterFromIncoming(theirs(), 'X');
    expect(r.regulars.map((x) => x.name)).toEqual(['Ana B', 'Gus H']);
    expect(r.regulars[0].id).not.toBe('x1');
  });
});

describe('names that look alike', () => {
  it('flags a letter apart, and a last name against its initial', () => {
    expect(namesLookAlike('Ana B', 'Anna B')).toBe(true);
    expect(namesLookAlike('Ana B', 'Ana Brown')).toBe(true);
    expect(namesLookAlike('Ana B', 'ana b')).toBe(false); // that is an exact match
    expect(namesLookAlike('Ana B', 'Cleo D')).toBe(false);
    expect(namesLookAlike('Ana B', 'Ana K')).toBe(false);
  });

  it('asks only about incoming people with no exact match', () => {
    const t = { ...theirs(), regulars: [d('x1', 'Ana Brown'), d('x9', 'Cleo D', 'follower')] };
    expect(lookAlikesBetween(mine(), t).map((p) => [p.a.name, p.b.name])).toEqual([
      ['Ana B', 'Ana Brown'],
    ]);
  });

  it('finds look-alikes inside one roster', () => {
    const r = { ...mine(), pool: [d('z', 'Anna B')] };
    expect(lookAlikesWithin(r).map((p) => [p.a.id, p.b.id])).toEqual([['a', 'z']]);
  });
});

describe('merging', () => {
  it('with mine first: my details win, blanks are filled, new people are added', () => {
    const { roster, added, updated, unchanged } = mergeRosters(mine(), theirs(), 'mine');
    const ana = roster.regulars.find((x) => x.name === 'Ana B')!;
    expect(ana).toMatchObject({ id: 'a', role: 'leader', leadDivision: 'advanced' });
    const cleo = roster.regulars.find((x) => x.name === 'Cleo D')!;
    expect(cleo.followDivision).toBe('novice');
    expect(roster.regulars.map((x) => x.name)).toContain('Gus H');
    expect(roster.pool.map((x) => x.name)).toEqual(['Eli F']);
    expect([added, updated, unchanged]).toEqual([1, 1, 1]);
    expect(roster.settings.mode).toBe('list');
  });

  it('with theirs first: their details and sections win', () => {
    const { roster } = mergeRosters(mine(), theirs(), 'theirs');
    expect(roster.regulars.find((x) => x.name === 'Ana B')).toMatchObject({ id: 'a', role: 'switch' });
    expect(roster.pool.find((x) => x.name === 'Cleo D')).toMatchObject({ followDivision: 'intermediate' });
    expect(roster.regulars.some((x) => x.name === 'Cleo D')).toBe(false);
    expect(roster.settings.mode).toBe('wheel');
  });

  it('never removes anyone, and never doubles anyone', () => {
    const { roster } = mergeRosters(mine(), { ...theirs(), regulars: [], pool: [] }, 'theirs');
    expect([...roster.regulars, ...roster.pool]).toHaveLength(3);
    const twice = mergeRosters(mergeRosters(mine(), theirs(), 'mine').roster, theirs(), 'mine');
    const names = [...twice.roster.regulars, ...twice.roster.pool].map((x) => x.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('treats a confirmed look-alike as the same person', () => {
    const t = { ...theirs(), regulars: [d('x1', 'Ana Brown', 'leader', { leadDivision: 'novice' })], pool: [] };
    const { roster, added } = mergeRosters(mine(), t, 'mine', { 'ana brown': 'a' });
    expect(added).toBe(0);
    expect(roster.regulars[0]).toMatchObject({ id: 'a', name: 'Ana B', leadDivision: 'novice' });
  });
});

describe('merging two people on one roster', () => {
  it('keeps one, fills blanks from the other, and stays a regular if either was', () => {
    const r = { ...mine(), pool: [d('z', 'Anna B', 'leader', { leadDivision: 'allstar' })] };
    const next = mergePeople(r, 'z', 'a');
    expect(next.pool).toEqual([]);
    expect(next.regulars[0]).toMatchObject({ id: 'z', name: 'Anna B', leadDivision: 'allstar' });
    expect(next.regulars).toHaveLength(2);
  });
});
