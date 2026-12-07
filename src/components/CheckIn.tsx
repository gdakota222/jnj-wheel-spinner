import { useRef, useState } from 'react';
import { ConfirmDialog } from './ConfirmDialog';
import { ROSTER_TERMS, RosterTermsDialog } from './RosterTerms';
import { hasSeenTip, markTipSeen } from '../storage';
import { useLongPress } from '../hooks/useLongPress';
import {
  DIVISIONS,
  DIVISION_LABELS,
  divisionSides,
  type Division,
  type Side,
} from '../domain/divisions';
import {
  ROLE_LABELS,
  makeDancer,
  normalizeName,
  type Dancer,
  type Role,
  type PoolProjection,
  type SizeAdvice,
} from '../domain/roster';
import {
  checkNewName,
  moveDancer,
  removeFromRoster,
  toggleHere,
  updateDancer,
  type SavedRoster,
  type Section,
  type Tonight,
} from '../domain/rosters';

const ROLES: readonly Role[] = ['leader', 'follower', 'switch'];
const SIDE_LABEL: Record<Side, string> = { leaders: 'Lead', followers: 'Follow' };

type AddAs = 'guest' | Section;

const ADD_AS_LABEL: Record<AddAs, string> = {
  guest: 'Tonight only',
  regulars: 'Regulars',
  pool: 'Pool',
};

type Props = {
  roster: SavedRoster;
  tonight: Tonight;
  onChange: (roster: SavedRoster, tonight: Tonight) => void;
  divisionsOn: boolean;
  projection: PoolProjection;
  advice: SizeAdvice;
  /** Press and hold a name: ask about tonight's birthday. */
  onBirthday: (dancer: Dancer) => void;
  /** No saved group tonight: everyone is tonight's, and saving is offered at the end (D-074). */
  unsaved?: boolean;
};

/**
 * Who is here tonight (D-069, D-070).
 *
 * Regulars start in and can be set aside; the pool starts out and is tapped in;
 * a guest can be added for tonight only. Changes to who is *here* shape tonight
 * and nothing else. Changes to a *person* — their name, role, division, or which
 * section they belong in — are edits to the group's roster, made here because
 * this is where the operator meets the list.
 */
export function CheckIn({
  roster,
  tonight,
  onChange,
  divisionsOn,
  projection,
  advice,
  onBirthday,
  unsaved = false,
}: Props) {
  const [draftName, setDraftName] = useState('');
  const [draftRole, setDraftRole] = useState<Role>('leader');
  const [draftDivisions, setDraftDivisions] = useState<Partial<Record<Side, Division>>>({});
  const [addAs, setAddAs] = useState<AddAs>(
    !unsaved && roster.regulars.length === 0 ? 'regulars' : 'guest',
  );
  const [error, setError] = useState<string | null>(null);
  const [poolMatch, setPoolMatch] = useState<Dancer | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Dancer | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  /**
   * On a roster that already has people, the Add form waits behind a button, so
   * the list is what you see first (D-077). An empty roster or a night with no
   * roster opens with it, since adding is the only thing to do.
   */
  const [adding, setAdding] = useState(
    unsaved || roster.regulars.length + roster.pool.length === 0,
  );
  /** Explained once, the first time a roster's lists appear (D-075). */
  const [terms, setTerms] = useState(() => !unsaved && !hasSeenTip('roster-terms'));
  const closeTerms = () => {
    markTipSeen('roster-terms');
    setTerms(false);
  };

  const here = new Set(tonight.here);
  const birthdays = new Set(tonight.birthdays);
  const regularsHere = roster.regulars.filter((d) => here.has(d.id)).length;
  const poolHere = roster.pool.filter((d) => here.has(d.id)).length;

  function add(event: React.FormEvent) {
    event.preventDefault();
    const result = checkNewName(draftName, roster, tonight);
    if (!result.ok) {
      setError(result.reason);
      setPoolMatch(result.poolMatch ?? null);
      return;
    }
    const made = makeDancer(result.name, draftRole);
    if (divisionsOn) {
      const sides = divisionSides(made);
      if (sides.includes('leaders') && draftDivisions.leaders) made.leadDivision = draftDivisions.leaders;
      if (sides.includes('followers') && draftDivisions.followers)
        made.followDivision = draftDivisions.followers;
    }
    if (addAs === 'guest') {
      onChange(roster, { ...tonight, guests: [...tonight.guests, made] });
    } else {
      // Added to the roster and in tonight: they are standing in front of you.
      onChange(
        { ...roster, [addAs]: [...roster[addAs], made] },
        { ...tonight, here: [...tonight.here, made.id] },
      );
    }
    setDraftName('');
    setError(null);
    setPoolMatch(null);
    inputRef.current?.focus();
  }

  function bringIn(d: Dancer) {
    if (!here.has(d.id)) onChange(roster, toggleHere(tonight, d.id));
    setDraftName('');
    setError(null);
    setPoolMatch(null);
  }

  function patch(id: string, p: Partial<Dancer>) {
    const next = updateDancer(roster, tonight, id, p);
    onChange(next.roster, next.tonight);
  }

  function row(d: Dancer, section: Section | 'guest') {
    const isHere = section === 'guest' || here.has(d.id);
    if (editingId === d.id) {
      return (
        <EditRow
          key={d.id}
          dancer={d}
          section={section}
          check={(name) => checkNewName(name, roster, tonight, d.id)}
          onRename={(name) => {
            patch(d.id, { name });
            setEditingId(null);
          }}
          onMove={(to) => {
            onChange(moveDancer(roster, d.id, to), tonight);
            setEditingId(null);
          }}
          onRemove={() => {
            setEditingId(null);
            if (section === 'guest') {
              onChange(roster, {
                ...tonight,
                guests: tonight.guests.filter((g) => g.id !== d.id),
                birthdays: tonight.birthdays.filter((b) => b !== d.id),
              });
            } else setRemoving(d);
          }}
          onClose={() => setEditingId(null)}
        />
      );
    }
    return (
      <li
        key={d.id}
        className="dancer checkin__row"
        data-here={isHere}
        data-birthday={birthdays.has(d.id)}
      >
        {section !== 'guest' && (
          <button
            type="button"
            className="checkin__toggle"
            aria-pressed={isHere}
            onClick={() => onChange(roster, toggleHere(tonight, d.id))}
          >
            <span aria-hidden="true">{isHere ? '✓' : ''}</span>
            <span className="visually-hidden">
              {d.name} {isHere ? 'is here tonight' : 'is not here tonight'}
            </span>
          </button>
        )}
        <DancerName
          dancer={{ ...d, isBirthday: birthdays.has(d.id) }}
          onHold={() => (isHere ? onBirthday(d) : undefined)}
        />
        {divisionsOn && isHere && (
          <div className="division-pickers division-pickers--row">
            {divisionSides(d).map((side) => (
              <DivisionPicker
                key={side}
                id={`division-${d.id}-${side}`}
                label={SIDE_LABEL[side]}
                srLabel={`${SIDE_LABEL[side]} division for ${d.name}`}
                value={side === 'leaders' ? d.leadDivision : d.followDivision}
                onChange={(v) =>
                  patch(d.id, side === 'leaders' ? { leadDivision: v } : { followDivision: v })
                }
              />
            ))}
          </div>
        )}
        <div className="dancer__controls">
          <label className="dancer__role">
            <span className="visually-hidden">Role for {d.name}</span>
            <select value={d.role} onChange={(e) => patch(d.id, { role: e.target.value as Role })}>
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </select>
          </label>
          <button className="dancer__remove" type="button" onClick={() => setEditingId(d.id)}>
            Edit
            <span className="visually-hidden"> {d.name}</span>
          </button>
        </div>
      </li>
    );
  }

  return (
    <>
      {!adding ? (
        <button className="menu__item checkin__add-toggle" type="button" onClick={() => setAdding(true)}>
          <span className="menu__label">+ Add a dancer</span>
        </button>
      ) : (
      <form className="add" onSubmit={add} noValidate>
        <label className="add__label" htmlFor="dancer-name">
          Add a dancer
        </label>
        <input
          id="dancer-name"
          ref={inputRef}
          className="add__input"
          type="text"
          value={draftName}
          placeholder="Sarah M"
          autoComplete="off"
          autoCapitalize="words"
          onChange={(e) => {
            setDraftName(e.target.value);
            if (error) setError(null);
            if (poolMatch) setPoolMatch(null);
          }}
          aria-describedby={error ? 'name-error' : 'name-hint'}
          aria-invalid={error ? true : undefined}
        />
        <p className="add__hint" id="name-hint">
          Include a last name or initial so no two dancers can be confused.
        </p>

        <fieldset className="roles">
          <legend className="add__label">Role</legend>
          {ROLES.map((role) => (
            <button
              key={role}
              type="button"
              className="roles__option"
              aria-pressed={draftRole === role}
              onClick={() => setDraftRole(role)}
            >
              {ROLE_LABELS[role]}
            </button>
          ))}
        </fieldset>

        {divisionsOn && (
          <div className="division-pickers">
            {divisionSides({ id: '', name: '', role: draftRole }).map((side) => (
              <DivisionPicker
                key={side}
                id={`draft-division-${side}`}
                label={`${SIDE_LABEL[side]} division`}
                value={draftDivisions[side]}
                onChange={(v) => setDraftDivisions((cur) => ({ ...cur, [side]: v }))}
              />
            ))}
          </div>
        )}

        {!unsaved && (
        <fieldset className="roles">
          <legend className="add__label">Save to</legend>
          {(['guest', 'regulars', 'pool'] as const).map((value) => (
            <button
              key={value}
              type="button"
              className="roles__option"
              aria-pressed={addAs === value}
              onClick={() => setAddAs(value)}
            >
              {ADD_AS_LABEL[value]}
            </button>
          ))}
        </fieldset>
        )}

        {error && (
          <p className="add__error" id="name-error" role="alert">
            {error}{' '}
            {poolMatch && (
              <button className="link-button" type="button" onClick={() => bringIn(poolMatch)}>
                Bring {poolMatch.name} in tonight
              </button>
            )}
          </p>
        )}

        <button className="add__submit" type="submit">
          {unsaved ? 'Add' : addAs === 'guest' ? 'Add for tonight' : `Add to ${ADD_AS_LABEL[addAs].toLowerCase()}`}
        </button>
        {!unsaved && (
          <button className="link-button" type="button" onClick={() => setAdding(false)}>
            Done adding
          </button>
        )}
      </form>
      )}

      <section className="advice" data-level={advice.level} aria-live="polite">
        <h2 className="advice__headline">{advice.headline}</h2>
        <p className="advice__detail">{advice.detail}</p>
        <dl className="counts">
          <div className="counts__item">
            <dt>Leaders</dt>
            <dd>{projection.leaders}</dd>
          </div>
          <div className="counts__item">
            <dt>Followers</dt>
            <dd>{projection.followers}</dd>
          </div>
          <div className="counts__item">
            <dt>Switches</dt>
            <dd>{projection.switches}</dd>
          </div>
        </dl>
        {projection.switches > 0 && projection.couples > 0 && (
          <p className="advice__note">
            With switches shared out, that dances as {projection.balancedLeaders} leaders and{' '}
            {projection.balancedFollowers} followers.
          </p>
        )}
      </section>

      {unsaved ? (
        <section className="list" aria-labelledby="guests-title">
          <h2 className="list__title" id="guests-title">
            Tonight <span className="list__count">{tonight.guests.length || ''}</span>
          </h2>
          {tonight.guests.length === 0 ? (
            <p className="list__empty">
              Add everyone who is here. At the end of the night you can save them as a roster.
            </p>
          ) : (
            <ul className="list__items">{tonight.guests.map((d) => row(d, 'guest'))}</ul>
          )}
        </section>
      ) : (
      <>
      <button className="link-button terms__link" type="button" onClick={() => setTerms(true)}>
        What do Regulars and Pool mean?
      </button>
      <section className="list" aria-labelledby="regulars-title">
        <h2 className="list__title" id="regulars-title">
          Regulars{' '}
          <span className="list__count">
            {roster.regulars.length === 0
              ? ''
              : `${regularsHere} of ${roster.regulars.length} here`}
          </span>
        </h2>
        <p className="list__caption">{ROSTER_TERMS.regulars.short}</p>
        {roster.regulars.length === 0 ? (
          <p className="list__empty">Nobody yet. Add someone above with Save to: Regulars.</p>
        ) : (
          <ul className="list__items">{roster.regulars.map((d) => row(d, 'regulars'))}</ul>
        )}
      </section>

      <section className="list" aria-labelledby="pool-title">
        <h2 className="list__title" id="pool-title">
          Pool{' '}
          <span className="list__count">
            {roster.pool.length === 0 ? '' : `${poolHere} of ${roster.pool.length} here`}
          </span>
        </h2>
        <p className="list__caption">{ROSTER_TERMS.pool.short}</p>
        {roster.pool.length === 0 ? (
          <p className="list__empty">Nobody yet.</p>
        ) : (
          <ul className="list__items">{roster.pool.map((d) => row(d, 'pool'))}</ul>
        )}
      </section>

      {tonight.guests.length > 0 && (
        <section className="list" aria-labelledby="guests-title">
          <h2 className="list__title" id="guests-title">
            Tonight only <span className="list__count">{tonight.guests.length}</span>
          </h2>
          <p className="list__caption">{ROSTER_TERMS.guests.short}</p>
          <ul className="list__items">{tonight.guests.map((d) => row(d, 'guest'))}</ul>
        </section>
      )}
      </>
      )}

      {terms && <RosterTermsDialog onClose={closeTerms} />}

      {removing && (
        <ConfirmDialog
          title={`Take ${removing.name} off ${roster.name}?`}
          body="They are removed from the saved roster, not just tonight. To leave them on file, untick them instead."
          confirmLabel="Take them off"
          destructive
          onConfirm={() => {
            onChange(removeFromRoster(roster, removing.id), {
              ...tonight,
              here: tonight.here.filter((id) => id !== removing.id),
              birthdays: tonight.birthdays.filter((id) => id !== removing.id),
            });
            setRemoving(null);
          }}
          onCancel={() => setRemoving(null)}
        />
      )}
    </>
  );
}

export type EditRowProps = {
  dancer: Dancer;
  section: Section | 'guest';
  check: (name: string) => { ok: true; name: string } | { ok: false; reason: string };
  onRename: (name: string) => void;
  onMove: (to: Section) => void;
  onRemove: () => void;
  onClose: () => void;
};

/** One dancer opened up: fix the name, move between sections, or take them off. */
export function EditRow({ dancer, section, check, onRename, onMove, onRemove, onClose }: EditRowProps) {
  const [draft, setDraft] = useState(dancer.name);
  const [error, setError] = useState<string | null>(null);

  function save() {
    const result = check(draft);
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    if (result.name !== dancer.name) onRename(result.name);
    else onClose();
  }

  return (
    <li className="dancer dancer--editing">
      <div className="edit-row__form">
        <label className="add__label" htmlFor={`rename-${dancer.id}`}>
          Name for {dancer.name}
        </label>
        <input
          id={`rename-${dancer.id}`}
          className="add__input"
          value={draft}
          autoFocus
          autoComplete="off"
          autoCapitalize="words"
          onChange={(e) => {
            setDraft(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
            if (e.key === 'Escape') onClose();
          }}
          aria-invalid={error ? true : undefined}
        />
        {error && (
          <p className="add__error" role="alert">
            {error}
          </p>
        )}
        <div className="edit-row__buttons">
          <button className="dialog__cancel" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="dialog__confirm"
            type="button"
            onClick={save}
            disabled={normalizeName(draft).length === 0}
          >
            Save name
          </button>
        </div>
        <div className="edit-row__more">
          {section === 'regulars' && (
            <button className="dancer__remove" type="button" onClick={() => onMove('pool')}>
              Move to pool
            </button>
          )}
          {section === 'pool' && (
            <button className="dancer__remove" type="button" onClick={() => onMove('regulars')}>
              Move to regulars
            </button>
          )}
          <button className="dancer__remove" type="button" onClick={onRemove}>
            {section === 'guest' ? 'Remove for tonight' : 'Take off roster'}
          </button>
        </div>
      </div>
    </li>
  );
}

type DancerNameProps = {
  dancer: Dancer;
  onHold: () => void;
};

/**
 * The dancer's name, which doubles as the hidden way to mark a birthday dancer:
 * press and hold. Undiscoverable on purpose — nobody should stumble into it —
 * and always confirmed, so a stray hold costs one tap.
 */
export function DancerName({ dancer, onHold }: DancerNameProps) {
  const hold = useLongPress(onHold);
  return (
    <span className="dancer__name" {...hold}>
      {dancer.name}
      {dancer.isBirthday && (
        <span className="dancer__birthday" title="Birthday dancer, tonight only">
          🎉 birthday
        </span>
      )}
    </span>
  );
}

type DivisionPickerProps = {
  id: string;
  label: string;
  /** A fuller name for screen readers, when the visible label is short. */
  srLabel?: string;
  value: Division | undefined;
  onChange: (next: Division | undefined) => void;
};

/** One role's division. "Not set" is a real choice and is matched as Novice (D-061). */
export function DivisionPicker({ id, label, srLabel, value, onChange }: DivisionPickerProps) {
  return (
    <label className="division-picker" htmlFor={id}>
      <span className="division-picker__label" aria-hidden={srLabel ? true : undefined}>
        {label}
      </span>
      {srLabel && <span className="visually-hidden">{srLabel}</span>}
      <select
        id={id}
        value={value ?? ''}
        data-unset={value === undefined}
        onChange={(e) => onChange(e.target.value === '' ? undefined : (e.target.value as Division))}
      >
        <option value="">Not set (Novice)</option>
        {DIVISIONS.map((d) => (
          <option key={d} value={d}>
            {DIVISION_LABELS[d]}
          </option>
        ))}
      </select>
    </label>
  );
}
