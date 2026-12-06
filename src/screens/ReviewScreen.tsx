import { useState } from 'react';
import { ROLE_LABELS } from '../domain/roster';
import type { NightReview, ReviewChoice } from '../domain/rosters';

type Props = {
  review: NightReview;
  onDone: (answered: NightReview) => void;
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
 * The end-of-night question (D-069, D-071).
 *
 * Asked once per person, about everyone who is not already a regular: pool
 * dancers who came, and anyone new tonight. The safe answer is already chosen
 * — back to the pool, don't save — so a tired operator can tap straight
 * through. Nothing joins the roster until this is answered, and if the app is
 * closed first, it comes back next time before anything else.
 */
export function ReviewScreen({ review, onDone }: Props) {
  const [items, setItems] = useState(review.items);
  const set = (id: string, choice: ReviewChoice) =>
    setItems((cur) => cur.map((i) => (i.dancer.id === id ? { ...i, choice } : i)));

  const saving = items.filter((i) =>
    i.from === 'pool' ? i.choice === 'regulars' : i.choice !== 'skip',
  ).length;

  return (
    <div className="shell shell--setup">
      <header className="setup-head">
        <h1 className="screen-title">End of the night</h1>
      </header>
      <p className="review__intro">
        Before {review.rosterName} closes: where does everyone from tonight belong? Nothing joins the
        group until you say so.
      </p>

      <div className="panel panel__scroll">
        <ul className="list__items">
          {items.map((item) => (
            <li key={item.dancer.id} className="dancer review__row">
              <span className="review__who">
                <span className="dancer__name">{item.dancer.name}</span>
                <span className="review__from">
                  {ROLE_LABELS[item.dancer.role]} ·{' '}
                  {item.from === 'pool' ? 'came from the pool' : 'new tonight'}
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
      </div>

      <div className="next next--pinned">
        <button
          className="next__button"
          type="button"
          onClick={() => onDone({ ...review, items })}
        >
          <span className="menu__label">Save and finish</span>
          <span className="menu__note">
            {saving === 0
              ? `${review.rosterName} stays as it was`
              : `${saving} ${saving === 1 ? 'change' : 'changes'} to ${review.rosterName}`}
          </span>
        </button>
      </div>
    </div>
  );
}
