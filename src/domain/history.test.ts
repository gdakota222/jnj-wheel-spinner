import { describe, expect, it } from 'vitest';
import { formatNightDate, isIsoDate, sortNights, todayIso, type NightLog } from './history';
import { buildUnsavedReview, applyReview, makeRoster, startTonight, unsavedRoster } from './rosters';
import type { Dancer } from './roster';

const night = (id: string, date: string): NightLog => ({
  id,
  groupId: null,
  groupName: 'G',
  date,
  mode: 'list',
  pairs: [{ leader: 'A', follower: 'B' }],
  danced: [],
  satOut: [],
});

describe('past nights', () => {
  it('dates in local time, as YYYY-MM-DD', () => {
    expect(todayIso(new Date(2026, 11, 6, 23, 30))).toBe('2026-12-06');
    expect(isIsoDate('2026-12-06')).toBe(true);
    expect(isIsoDate('Dec 6')).toBe(false);
  });

  it('reads a date as a calendar date, with its weekday', () => {
    expect(formatNightDate('2026-12-06')).toBe('Sun 6 Dec 2026');
  });

  it('lists newest first, and the later save first on the same date', () => {
    const list = sortNights([night('a', '2026-12-01'), night('b', '2026-12-06'), night('c', '2026-12-06')]);
    expect(list.map((n) => n.id)).toEqual(['c', 'b', 'a']);
  });
});

describe('a night with no group', () => {
  const people: Dancer[] = [
    { id: 'x', name: 'Ana B', role: 'leader', isBirthday: true },
    { id: 'y', name: 'Cleo D', role: 'follower' },
  ];

  it('offers everyone as regulars of a new group, without birthdays', () => {
    const t = { ...startTonight(unsavedRoster()), guests: people };
    const review = buildUnsavedReview(t, people, null)!;
    expect(review.rosterId).toBeNull();
    expect(review.items.map((i) => i.choice)).toEqual(['regulars', 'regulars']);
    expect(review.items[0].dancer.isBirthday).toBeUndefined();
  });

  it('becomes a group with the people sorted where they were put', () => {
    const review = buildUnsavedReview(null, people, null)!;
    review.items[1].choice = 'pool';
    const g = applyReview(makeRoster('Wednesday practice'), review);
    expect(g.regulars.map((d) => d.name)).toEqual(['Ana B']);
    expect(g.pool.map((d) => d.name)).toEqual(['Cleo D']);
  });

  it('asks nothing when nobody came and nothing was danced', () => {
    expect(buildUnsavedReview(null, [], null)).toBeNull();
  });
});

describe('a wheel night saved', () => {
  it('keeps each couple’s challenge, the crowned couple and the all-skate', async () => {
    const { pairsFromSession, allSkateOf } = await import('./history');
    const leader = { id: 'a', name: 'Ana B', role: 'leader' as const };
    const follower = { id: 'b', name: 'Cleo D', role: 'follower' as const };
    const session = {
      log: [
        { leader, follower, prompt: { id: 'p', name: 'Freeze frame', description: '' } },
        { leader: follower, follower: leader, prompt: null },
      ],
      winner: 1,
      allSkate: { id: 's', name: 'Everybody spins', description: '' },
    } as unknown as Parameters<typeof pairsFromSession>[0];
    expect(pairsFromSession(session)).toEqual([
      { leader: 'Ana B', follower: 'Cleo D', prompt: 'Freeze frame' },
      { leader: 'Cleo D', follower: 'Ana B', winner: true },
    ]);
    expect(allSkateOf(session)).toBe('Everybody spins');
  });
});
