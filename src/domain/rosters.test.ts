import { describe, expect, it } from 'vitest';
import type { Dancer, Role } from './roster';
import {
  applyReview,
  buildReview,
  checkNewName,
  checkRosterName,
  makeRoster,
  moveDancer,
  reconcileTonight,
  removeFromRoster,
  startTonight,
  syncBack,
  toggleHere,
  tonightsDancers,
  updateDancer,
  type SavedRoster,
} from './rosters';
import { CARRIED_OVER_NAME, migrateLegacyRoster } from '../storage';
import { DEFAULT_DIVISION_SETTINGS } from './divisions';

const d = (id: string, name: string, role: Role = 'leader', extra: Partial<Dancer> = {}): Dancer => ({
  id,
  name,
  role,
  ...extra,
});

function group(): SavedRoster {
  return {
    id: 'g1',
    name: 'Wednesday social',
    regulars: [d('r1', 'Ana B', 'leader'), d('r2', 'Cleo D', 'follower')],
    pool: [d('p1', 'Eli F', 'switch'), d('p2', 'Gus H', 'follower')],
    settings: {},
  };
}

describe('check-in', () => {
  it('starts with regulars in and the pool out', () => {
    const t = startTonight(group());
    expect(t.here).toEqual(['r1', 'r2']);
    expect(tonightsDancers(group(), t).map((x) => x.name)).toEqual(['Ana B', 'Cleo D']);
  });

  it('sets a regular aside and brings a pool dancer in, for tonight only', () => {
    const g = group();
    let t = startTonight(g);
    t = toggleHere(t, 'r1');
    t = toggleHere(t, 'p1');
    expect(tonightsDancers(g, t).map((x) => x.id)).toEqual(['r2', 'p1']);
    expect(g.regulars).toHaveLength(2);
    expect(g.pool).toHaveLength(2);
  });

  it('puts guests after the roster, and marks birthdays on tonight’s copy only', () => {
    const g = group();
    const t = { ...startTonight(g), guests: [d('x1', 'Ivy J', 'follower')], birthdays: ['r2', 'x1'] };
    const list = tonightsDancers(g, t);
    expect(list.map((x) => x.id)).toEqual(['r1', 'r2', 'x1']);
    expect(list.filter((x) => x.isBirthday).map((x) => x.id)).toEqual(['r2', 'x1']);
    expect(g.regulars.some((x) => x.isBirthday)).toBe(false);
  });

  it('setting someone aside clears their birthday', () => {
    const t = toggleHere({ ...startTonight(group()), birthdays: ['r1'] }, 'r1');
    expect(t.birthdays).toEqual([]);
  });

  it('forgets ids that left the roster', () => {
    const g = group();
    const t = { ...startTonight(g), here: ['r1', 'gone'], birthdays: ['gone'] };
    expect(reconcileTonight(g, t).here).toEqual(['r1']);
    expect(reconcileTonight(g, t).birthdays).toEqual([]);
  });

  it('edits a person wherever they live', () => {
    const g = group();
    const t = { ...startTonight(g), guests: [d('x1', 'Ivy J')] };
    const a = updateDancer(g, t, 'p2', { role: 'switch' });
    expect(a.roster.pool[1].role).toBe('switch');
    const b = updateDancer(g, t, 'x1', { name: 'Ivy K' });
    expect(b.tonight.guests[0].name).toBe('Ivy K');
  });

  it('moves between sections and removes from the roster', () => {
    const moved = moveDancer(group(), 'p1', 'regulars');
    expect(moved.regulars.map((x) => x.id)).toEqual(['r1', 'r2', 'p1']);
    expect(moved.pool.map((x) => x.id)).toEqual(['p2']);
    expect(removeFromRoster(moved, 'r1').regulars.map((x) => x.id)).toEqual(['r2', 'p1']);
  });
});

describe('names', () => {
  it('checks a new name against regulars, pool and guests', () => {
    const g = group();
    const t = { ...startTonight(g), guests: [d('x1', 'Ivy J')] };
    expect(checkNewName('ivy j', g, t).ok).toBe(false);
    expect(checkNewName('ana b', g, t).ok).toBe(false);
    expect(checkNewName('Zed Q', g, t).ok).toBe(true);
  });

  it('offers the pool dancer when a new name matches one', () => {
    const result = checkNewName('eli f', group(), startTonight(group()));
    expect(result.ok).toBe(false);
    expect(result.poolMatch?.id).toBe('p1');
  });

  it('lets a rename keep its own name', () => {
    expect(checkNewName('Ana B', group(), startTonight(group()), 'r1').ok).toBe(true);
  });

  it('needs a unique group name', () => {
    const all = [group()];
    expect(checkRosterName('  ', all).ok).toBe(false);
    expect(checkRosterName('wednesday SOCIAL', all).ok).toBe(false);
    expect(checkRosterName('Wednesday social', all, 'g1').ok).toBe(true);
    expect(checkRosterName('West Philly practice', all)).toEqual({
      ok: true,
      name: 'West Philly practice',
    });
  });
});

describe('end of the night', () => {
  it('asks about pool dancers who came and every guest, with safe defaults', () => {
    const g = group();
    const t = { ...toggleHere(startTonight(g), 'p1'), guests: [d('x1', 'Ivy J')] };
    const late = d('x2', 'Kai L', 'follower'); // added during the night
    const final = [...tonightsDancers(g, t), late];
    const review = buildReview(g, t, final)!;
    expect(review.items.map((i) => [i.dancer.id, i.from, i.choice])).toEqual([
      ['p1', 'pool', 'pool'],
      ['x1', 'guest', 'skip'],
      ['x2', 'guest', 'skip'],
    ]);
  });

  it('asks about a guest who left early', () => {
    const g = group();
    const t = { ...startTonight(g), guests: [d('x1', 'Ivy J')] };
    const review = buildReview(g, t, tonightsDancers(g, startTonight(g)))!;
    expect(review.items.map((i) => i.dancer.id)).toEqual(['x1']);
  });

  it('asks nothing when only regulars came', () => {
    const g = group();
    const t = startTonight(g);
    expect(buildReview(g, t, tonightsDancers(g, t))).toBeNull();
  });

  it('never carries a birthday into the question or the roster', () => {
    const g = group();
    const t = { ...startTonight(g), guests: [d('x1', 'Ivy J')], birthdays: ['x1'] };
    const review = buildReview(g, t, tonightsDancers(g, t))!;
    expect(review.items[0].dancer.isBirthday).toBeUndefined();
    review.items[0].choice = 'regulars';
    expect(applyReview(g, review).regulars.at(-1)?.isBirthday).toBeUndefined();
  });

  it('applies the answers, and changes nothing on the defaults', () => {
    const g = group();
    const t = { ...toggleHere(startTonight(g), 'p1'), guests: [d('x1', 'Ivy J'), d('x2', 'Kai L')] };
    const review = buildReview(g, t, tonightsDancers(g, t))!;
    expect(applyReview(g, review)).toEqual(g);

    review.items[0].choice = 'regulars'; // p1
    review.items[1].choice = 'pool'; // x1
    review.items[2].choice = 'regulars'; // x2
    const next = applyReview(g, review);
    expect(next.regulars.map((x) => x.id)).toEqual(['r1', 'r2', 'p1', 'x2']);
    expect(next.pool.map((x) => x.id)).toEqual(['p2', 'x1']);
  });

  it('skips a guest whose name is now on the roster, rather than doubling them', () => {
    const g = group();
    const t = { ...startTonight(g), guests: [d('x1', 'Ivy J')] };
    const review = buildReview(g, t, tonightsDancers(g, t))!;
    review.items[0].choice = 'regulars';
    const already = { ...g, pool: [...g.pool, d('p9', 'Ivy J')] };
    expect(applyReview(already, review).regulars).toHaveLength(2);
  });

  it('saves name and division fixes back, but not a one-night role change', () => {
    const g = group();
    const final = tonightsDancers(g, startTonight(g)).map((x) =>
      x.id === 'r1' ? { ...x, name: 'Ana C', role: 'switch' as Role, leadDivision: 'novice' as const } : x,
    );
    const synced = syncBack(g, final);
    expect(synced.regulars[0]).toMatchObject({ name: 'Ana C', role: 'leader', leadDivision: 'novice' });
  });
});

describe('carrying over the 1.0 roster', () => {
  it('becomes one named group, all regulars, with no birthdays', () => {
    const legacy = [d('a', 'Ana B', 'leader', { isBirthday: true }), d('b', 'Cleo D', 'follower')];
    const divisions = { ...DEFAULT_DIVISION_SETTINGS, enabled: true };
    const [carried, ...rest] = migrateLegacyRoster(legacy, divisions);
    expect(rest).toEqual([]);
    expect(carried.name).toBe(CARRIED_OVER_NAME);
    expect(carried.regulars.map((x) => x.id)).toEqual(['a', 'b']);
    expect(carried.regulars[0].isBirthday).toBeUndefined();
    expect(carried.pool).toEqual([]);
    expect(carried.settings.divisions).toEqual(divisions);
    expect(carried.settings.mode).toBeUndefined();
  });

  it('carries nothing over from an empty list', () => {
    expect(migrateLegacyRoster([], DEFAULT_DIVISION_SETTINGS)).toEqual([]);
  });

  it('keeps the dancers’ divisions', () => {
    const [carried] = migrateLegacyRoster(
      [d('a', 'Ana B', 'leader', { leadDivision: 'advanced' })],
      DEFAULT_DIVISION_SETTINGS,
    );
    expect(carried.regulars[0].leadDivision).toBe('advanced');
  });

  it('makes groups with fresh ids', () => {
    expect(makeRoster('A').id).not.toBe(makeRoster('B').id);
  });
});
