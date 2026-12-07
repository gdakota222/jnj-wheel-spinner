import { useState } from 'react';
import { ROLE_LABELS } from '../domain/roster';
import { formatNightDate, todayIso } from '../domain/history';
import {
  checkRosterName,
  type NightReview,
  type ReviewChoice,
  type SavedRoster,
} from '../domain/rosters';

/** What the operator decided, beyond the per-person answers. */
export type ReviewOutcome = {
  answered: NightReview;
  /** For a night with no group: the new group's name, or null to keep nothing. */
  newGroupName: string | null;
  /** The date to save tonight's pairings under, or null to not save them. */
  saveNightOn: string | null;
};

type Props = {
  review: NightReview;
  rosters: SavedRoster[];
  onDone: (outcome: ReviewOutcome) => void;
};

const POOL_CHOICES: [ReviewChoice, string][] = [
  ['pool', 'Back to the pool'],
  ['regulars', 'Make a regular'],
];

const GUEST_CHOICES: [ReviewChoice, string][] = [
  ['skip', 'Don’t save'],
  ['pool', 'Pool'],
  ['regulars', 'Regulars'],
];

/**
 * The end of the night (D-069, D-071, D-074).
 *
 * Three things, each optional: where everyone who is not a regular belongs;
 * for a night run without a group, whether to keep the crowd as a new group;
 * and whether to save tonight's pairings under a date, for Past nights in
 * Rosters. The safe answers are already chosen, so a tired operator can tap
 * straight through. Nothing is kept until Save and finish, and if the app is
 * closed first, this comes back next time before anything else.
 */
export function ReviewScreen({ review, rosters, onDone }: Props) {
  const unsaved = review.rosterId === null;
  const [items, setItems] = useState(review.items);
  const [keepGroup, setKeepGroup] = useState(true);
  const [groupName, setGroupName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const pairs = review.night?.pairs.length ?? 0;
  const [saveNight, setSaveNight] = useState(pairs > 0);
  const [date, setDate] = useState(todayIso());

  const set = (id: string, choice: ReviewChoice) =>
    setItems((cur) => cur.map((i) => (i.dancer.id === id ? { ...i, choice } : i)));

  const saving = items.filter((i) =>
    i.from === 'pool' ? i.choice === 'regulars' : i.choice !== 'skip',
  ).length;
  const showPeople = items.length > 0 && (!unsaved || keepGroup);

  function finish() {
    let newGroupName: string | null = null;
    if (unsaved && keepGroup) {
      const result = checkRosterName(groupName, rosters);
      if (!result.ok) {
        setNameError(result.reason);
        return;
      }
      newGroupName = result.name;
    }
    onDone({
      answered: { ...review, items },
      newGroupName,
      saveNightOn: saveNight && pairs > 0 ? date || todayIso() : null,
    });
  }

  const summary = [
    unsaved
      ? keepGroup
        ? `New roster with ${saving} ${saving === 1 ? 'person' : 'people'}`
        : 'No roster saved'
      : saving === 0
        ? `${review.rosterName} stays as it was`
        : `${saving} ${saving === 1 ? 'change' : 'changes'} to ${review.rosterName}`,
    pairs > 0 ? (saveNight ? 'pairings saved' : 'pairings not saved') : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="shell shell--setup">
      <header className="setup-head">
        <h1 className="screen-title">End of the night</h1>
      </header>

      <div className="panel panel__scroll">
        {pairs > 0 && (
          <section className="card review__card">
            <label className="toggle-row review__toggle">
              <input
                type="checkbox"
                checked={saveNight}
                onChange={(e) => setSaveNight(e.target.checked)}
              />
              <span className="toggle-row__text">
                <span className="toggle-row__label">Save tonight&rsquo;s pairings</span>
                <span className="toggle-row__note">
                  {pairs} {pairs === 1 ? 'couple' : 'couples'}, kept in Rosters under Past nights
                </span>
              </span>
            </label>
            {saveNight && (
              <label className="review__date" htmlFor="night-date">
                <span className="add__label">Date</span>
                <input
                  id="night-date"
                  className="add__input"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
                <span className="review__from">{date ? formatNightDate(date) : ''}</span>
              </label>
            )}
          </section>
        )}

        {unsaved && items.length > 0 && (
          <section className="card review__card">
            <label className="toggle-row review__toggle">
              <input
                type="checkbox"
                checked={keepGroup}
                onChange={(e) => {
                  setKeepGroup(e.target.checked);
                  setNameError(null);
                }}
              />
              <span className="toggle-row__text">
                <span className="toggle-row__label">Save tonight as a roster</span>
                <span className="toggle-row__note">
                  Next time, pick it on the Roster tab and everyone is already there.
                </span>
              </span>
            </label>
            {keepGroup && (
              <>
                <label className="add__label" htmlFor="new-group-name">
                  Roster name
                </label>
                <input
                  id="new-group-name"
                  className="add__input"
                  type="text"
                  value={groupName}
                  placeholder="Wednesday practice"
                  autoComplete="off"
                  autoCapitalize="words"
                  onChange={(e) => {
                    setGroupName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  aria-invalid={nameError ? true : undefined}
                />
                {nameError && (
                  <p className="add__error" role="alert">
                    {nameError}
                  </p>
                )}
              </>
            )}
          </section>
        )}

        {showPeople && (
          <>
            <p className="review__intro">
              {unsaved
                ? 'Who sits in each week, and who comes now and then?'
                : `Where does everyone from tonight belong in ${review.rosterName}? Nothing joins the roster until you say so.`}
            </p>
            <ul className="list__items">
              {items.map((item) => (
                <li key={item.dancer.id} className="dancer review__row">
                  <span className="review__who">
                    <span className="dancer__name">{item.dancer.name}</span>
                    <span className="review__from">
                      {ROLE_LABELS[item.dancer.role]}
                      {unsaved ? '' : item.from === 'pool' ? ' · came from the pool' : ' · new tonight'}
                    </span>
                  </span>
                  <fieldset className="roles review__choices">
                    <legend className="visually-hidden">Where {item.dancer.name} goes</legend>
                    {(item.from === 'pool' ? POOL_CHOICES : GUEST_CHOICES).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className="roles__option"
                        aria-pressed={item.choice === value}
                        onClick={() => set(item.dancer.id, value)}
                      >
                        {label}
                      </button>
                    ))}
                  </fieldset>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="next next--pinned">
        <button className="next__button" type="button" onClick={finish}>
          <span className="menu__label">Save and finish</span>
          <span className="menu__note">{summary}</span>
        </button>
      </div>
    </div>
  );
}
