import { useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DivisionPicker, EditRow } from '../components/CheckIn';
import { divisionSides, type Division, type Side } from '../domain/divisions';
import { HoldButton } from '../components/HoldButton';
import { ROSTER_TERMS, RosterTermsDialog } from '../components/RosterTerms';
import { hasSeenTip, markTipSeen } from '../storage';
import { ROLE_LABELS, makeDancer, type Dancer, type Role } from '../domain/roster';
import {
  checkNewName,
  checkRosterName,
  moveDancer,
  removeFromRoster,
  updateDancer,
  type SavedRoster,
  type Section,
  type Tonight,
} from '../domain/rosters';
import {
  describePair,
  formatNightDate,
  sortNights,
  winnersOf,
  type NightLog,
} from '../domain/history';

type Props = {
  rosters: SavedRoster[];
  nights: NightLog[];
  onCreate: (name: string) => void;
  onChange: (roster: SavedRoster) => void;
  onDelete: (id: string) => void;
  onDeleteNight: (id: string) => void;
  onBack: () => void;
};

type Tab = 'groups' | 'nights';

const ROLES: readonly Role[] = ['leader', 'follower', 'switch'];
const SIDE_LABEL: Record<Side, string> = { leaders: 'Lead', followers: 'Follow' };

/** A dancer's WSDC level for one side, as the Dancer stores it. */
const divisionPatch = (side: Side, v: Division | undefined): Partial<Dancer> =>
  side === 'leaders' ? { leadDivision: v } : { followDivision: v };

/** Nobody is checked in here: the bank edits the roster itself, not a night. */
const noNight = (r: SavedRoster): Tonight => ({ rosterId: r.id, here: [], guests: [], birthdays: [] });

const coupleCount = (n: NightLog) => `${n.pairs.length} ${n.pairs.length === 1 ? 'couple' : 'couples'}`;

/**
 * Rosters: every saved group, and every night saved from them (D-074).
 *
 * The roster's counterpart to the Prompt Bank, reached from the title screen.
 * Groups are built and tidied here between nights; who is here tonight still
 * happens at check-in. Past nights show who danced with whom, by date.
 */
export function RostersScreen({
  rosters,
  nights,
  onCreate,
  onChange,
  onDelete,
  onDeleteNight,
  onBack,
}: Props) {
  const [tab, setTab] = useState<Tab>('groups');
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const [openNightId, setOpenNightId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  /** Explained once, the first time Rosters opens (D-075). */
  const [terms, setTerms] = useState(() => !hasSeenTip('roster-terms'));
  const closeTerms = () => {
    markTipSeen('roster-terms');
    setTerms(false);
  };
  const termsDialog = terms ? <RosterTermsDialog onClose={closeTerms} /> : null;

  const sorted = sortNights(nights);
  const openNight = nights.find((n) => n.id === openNightId) ?? null;
  const openGroup = rosters.find((r) => r.id === openGroupId) ?? null;

  if (openNight) {
    return (
      <>
      {termsDialog}
      <NightView
        night={openNight}
        backLabel={openGroup ? openGroup.name : 'Rosters'}
        onBack={() => setOpenNightId(null)}
        onDelete={() => {
          onDeleteNight(openNight.id);
          setOpenNightId(null);
        }}
      />
      </>
    );
  }

  if (openGroup) {
    return (
      <>
      {termsDialog}
      <GroupView
        roster={openGroup}
        rosters={rosters}
        nights={sorted.filter((n) => n.groupId === openGroup.id)}
        onChange={onChange}
        onOpenNight={setOpenNightId}
        onDelete={() => {
          onDelete(openGroup.id);
          setOpenGroupId(null);
        }}
        onBack={() => setOpenGroupId(null)}
        onExplain={() => setTerms(true)}
      />
      </>
    );
  }

  function create(event: React.FormEvent) {
    event.preventDefault();
    const result = checkRosterName(draft, rosters);
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    onCreate(result.name);
    setDraft('');
    setError(null);
  }

  return (
    <div className="shell shell--setup">
      <header className="setup-head">
        <button className="back" type="button" onClick={onBack}>
          ← Title screen
        </button>
        <h1 className="screen-title">Rosters</h1>
      </header>

      <div className="steps" role="tablist" aria-label="Rosters">
        {(
          [
            ['groups', `Saved (${rosters.length})`],
            ['nights', `Past nights (${nights.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls="rosters-panel"
            className="steps__tab steps__tab--plain"
            onClick={() => setTab(id)}
          >
            <span className="steps__label">{label}</span>
          </button>
        ))}
      </div>

      <div className="panel panel__scroll" id="rosters-panel" role="tabpanel">
        {tab === 'groups' ? (
          rosters.length === 0 ? (
            <p className="list__empty groups__empty">
              A roster is one night&rsquo;s crowd, like &ldquo;Wednesday practice&rdquo;. Each keeps
              its own regulars, its own pool, and how it likes to run. Name one below, or run a
              night and save it as a roster at the end.
            </p>
          ) : (
            <ul className="list__items groups">
              {rosters.map((r) => {
                const count = nights.filter((n) => n.groupId === r.id).length;
                return (
                  <li key={r.id}>
                    <button
                      className="menu__item groups__pick"
                      type="button"
                      onClick={() => setOpenGroupId(r.id)}
                    >
                      <span className="menu__label">{r.name}</span>
                      <span className="menu__note">
                        {r.regulars.length} {r.regulars.length === 1 ? 'regular' : 'regulars'} ·{' '}
                        {r.pool.length} in the pool
                        {count ? ` · ${count} ${count === 1 ? 'night' : 'nights'}` : ''}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )
        ) : sorted.length === 0 ? (
          <p className="list__empty groups__empty">
            Nights you save at the end of a session show up here, by date, with who danced with
            whom.
          </p>
        ) : (
          <NightList nights={sorted} onOpen={setOpenNightId} showGroup />
        )}
        <button className="link-button terms__link" type="button" onClick={() => setTerms(true)}>
          What do Regulars, Pool and Past nights mean?
        </button>
      </div>

      {tab === 'groups' && (
        <form className="add add--compact next--pinned" onSubmit={create} noValidate>
          <label className="add__label" htmlFor="group-name">
            New roster
          </label>
          <div className="groups__new">
            <input
              id="group-name"
              className="add__input"
              type="text"
              value={draft}
              placeholder="Wednesday practice"
              autoComplete="off"
              autoCapitalize="words"
              onChange={(e) => {
                setDraft(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={error ? true : undefined}
            />
            <button className="add__submit groups__create" type="submit">
              Create
            </button>
          </div>
          {error && (
            <p className="add__error" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
      {termsDialog}
    </div>
  );
}

function NightList({
  nights,
  onOpen,
  showGroup,
}: {
  nights: NightLog[];
  onOpen: (id: string) => void;
  showGroup: boolean;
}) {
  return (
    <ul className="list__items groups">
      {nights.map((n) => (
        <li key={n.id}>
          <button className="menu__item groups__pick" type="button" onClick={() => onOpen(n.id)}>
            <span className="menu__label">{formatNightDate(n.date)}</span>
            <span className="menu__note">
              {showGroup ? `${n.groupName} · ` : ''}
              {n.mode === 'list' ? 'Quick list' : 'Wheel'} · {coupleCount(n)}
              {winnersOf(n) ? ` · 👑 ${describePair(winnersOf(n)!)}` : ''}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

type GroupViewProps = {
  roster: SavedRoster;
  rosters: SavedRoster[];
  nights: NightLog[];
  onChange: (roster: SavedRoster) => void;
  onOpenNight: (id: string) => void;
  onDelete: () => void;
  onBack: () => void;
  onExplain: () => void;
};

/** One group, opened up: its people, its past nights, its name. */
function GroupView({
  roster,
  rosters,
  nights,
  onChange,
  onOpenNight,
  onDelete,
  onBack,
  onExplain,
}: GroupViewProps) {
  const [renaming, setRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState(roster.name);
  const [renameError, setRenameError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Dancer | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('leader');
  const [section, setSection] = useState<Section>('regulars');
  /** The Add form stays folded away until wanted, so the list is what you see (D-077). */
  const [adding, setAdding] = useState(roster.regulars.length + roster.pool.length === 0);
  const [draftDivisions, setDraftDivisions] = useState<Partial<Record<Side, Division>>>({});
  const [error, setError] = useState<string | null>(null);

  const empty = noNight(roster);

  function saveRename() {
    const result = checkRosterName(renameDraft, rosters, roster.id);
    if (!result.ok) {
      setRenameError(result.reason);
      return;
    }
    onChange({ ...roster, name: result.name });
    setRenaming(false);
  }

  function add(event: React.FormEvent) {
    event.preventDefault();
    const result = checkNewName(name, roster, empty);
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    const made = makeDancer(result.name, role);
    for (const side of divisionSides(made)) Object.assign(made, divisionPatch(side, draftDivisions[side]));
    onChange({ ...roster, [section]: [...roster[section], made] });
    setName('');
    setError(null);
  }

  function row(d: Dancer, from: Section) {
    if (editingId === d.id) {
      return (
        <EditRow
          key={d.id}
          dancer={d}
          section={from}
          check={(n) => checkNewName(n, roster, empty, d.id)}
          onRename={(n) => {
            onChange(updateDancer(roster, empty, d.id, { name: n }).roster);
            setEditingId(null);
          }}
          onMove={(to) => {
            onChange(moveDancer(roster, d.id, to));
            setEditingId(null);
          }}
          onRemove={() => {
            setEditingId(null);
            setRemoving(d);
          }}
          onClose={() => setEditingId(null)}
        />
      );
    }
    return (
      <li key={d.id} className="dancer checkin__row">
        <span className="dancer__name">{d.name}</span>
        {/* WSDC level, set once here and carried into every night (D-076). */}
        <div className="division-pickers division-pickers--row">
          {divisionSides(d).map((side) => (
            <DivisionPicker
              key={side}
              id={`bank-division-${d.id}-${side}`}
              label={SIDE_LABEL[side]}
              srLabel={`${SIDE_LABEL[side]} level for ${d.name}`}
              value={side === 'leaders' ? d.leadDivision : d.followDivision}
              onChange={(v) => onChange(updateDancer(roster, empty, d.id, divisionPatch(side, v)).roster)}
            />
          ))}
        </div>
        <div className="dancer__controls">
          <label className="dancer__role">
            <span className="visually-hidden">Role for {d.name}</span>
            <select
              value={d.role}
              onChange={(e) =>
                onChange(updateDancer(roster, empty, d.id, { role: e.target.value as Role }).roster)
              }
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </label>
          <button className="dancer__remove" type="button" onClick={() => setEditingId(d.id)}>
            Edit<span className="visually-hidden"> {d.name}</span>
          </button>
        </div>
      </li>
    );
  }

  return (
    <div className="shell shell--setup">
      <header className="setup-head">
        <button className="back" type="button" onClick={onBack}>
          ← Rosters
        </button>
        <h1 className="screen-title">{roster.name}</h1>
      </header>

      <div className="panel panel__scroll">
        {renaming ? (
          <div className="edit-row__form rosters__rename">
            <label className="add__label" htmlFor="group-rename">
              Name for {roster.name}
            </label>
            <input
              id="group-rename"
              className="add__input"
              value={renameDraft}
              autoFocus
              autoComplete="off"
              onChange={(e) => {
                setRenameDraft(e.target.value);
                if (renameError) setRenameError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveRename();
                if (e.key === 'Escape') setRenaming(false);
              }}
            />
            {renameError && (
              <p className="add__error" role="alert">
                {renameError}
              </p>
            )}
            <div className="edit-row__buttons">
              <button className="dialog__cancel" type="button" onClick={() => setRenaming(false)}>
                Cancel
              </button>
              <button className="dialog__confirm" type="button" onClick={saveRename}>
                Save name
              </button>
            </div>
            <p className="groups__delete-note">
              Deleting removes {roster.name} and everyone on it from this device. Its past nights
              stay.
            </p>
            <HoldButton label={`Hold to delete ${roster.name}`} onHold={onDelete} />
          </div>
        ) : (
          <div className="edit-row__more rosters__actions">
            {!adding && (
              <button className="dancer__remove rosters__add-toggle" type="button" onClick={() => setAdding(true)}>
                + Add someone
              </button>
            )}
            <button
              className="dancer__remove"
              type="button"
              onClick={() => {
                setRenameDraft(roster.name);
                setRenameError(null);
                setRenaming(true);
              }}
            >
              Rename or delete
            </button>
            <button className="dancer__remove" type="button" onClick={onExplain}>
              Help
            </button>
          </div>
        )}
        {/* In the scroll, not pinned, and only when asked for: pinned, the form left room
            for two dancers on a phone. */}
        {adding && (
        <form className="add add--compact rosters__add" onSubmit={add} noValidate>
          <label className="add__label" htmlFor="bank-name">
            Add someone
          </label>
          <div className="groups__new">
            <input
              id="bank-name"
              className="add__input"
              type="text"
              value={name}
              placeholder="Sarah M"
              autoComplete="off"
              autoCapitalize="words"
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={error ? true : undefined}
            />
            <button className="add__submit groups__create" type="submit">
              Add
            </button>
          </div>
          <div className="rosters__opts">
            <label className="dancer__role">
              <span className="visually-hidden">Role</span>
              <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </label>
            <label className="dancer__role">
              <span className="visually-hidden">Add to</span>
              <select value={section} onChange={(e) => setSection(e.target.value as Section)}>
                <option value="regulars">To regulars</option>
                <option value="pool">To the pool</option>
              </select>
            </label>
          </div>
          <div className="division-pickers rosters__levels">
            {divisionSides({ id: '', name: '', role }).map((side) => (
              <DivisionPicker
                key={side}
                id={`bank-draft-division-${side}`}
                label={`${SIDE_LABEL[side]} level`}
                value={draftDivisions[side]}
                onChange={(v) => setDraftDivisions((cur) => ({ ...cur, [side]: v }))}
              />
            ))}
          </div>
          {error && (
            <p className="add__error" role="alert">
              {error}
            </p>
          )}
          <p className="list__caption">
            WSDC level comes with them every night. Not set counts as Novice.
          </p>
          <button className="link-button" type="button" onClick={() => setAdding(false)}>
            Done adding
          </button>
        </form>
        )}

        {(['regulars', 'pool'] as const).map((s) => (
          <section className="list" key={s} aria-labelledby={`bank-${s}`}>
            <h2 className="list__title" id={`bank-${s}`}>
              {s === 'regulars' ? 'Regulars' : 'Pool'}{' '}
              <span className="list__count">{roster[s].length || ''}</span>
            </h2>
            <p className="list__caption">{ROSTER_TERMS[s].short}</p>
            {roster[s].length === 0 ? (
              <p className="list__empty">Nobody yet. Add someone below.</p>
            ) : (
              <ul className="list__items">{roster[s].map((d) => row(d, s))}</ul>
            )}
          </section>
        ))}

        <section className="list" aria-labelledby="bank-nights">
          <h2 className="list__title" id="bank-nights">
            Past nights <span className="list__count">{nights.length || ''}</span>
          </h2>
          <p className="list__caption">{ROSTER_TERMS.nights.short}</p>
          {nights.length === 0 ? (
            <p className="list__empty">None saved yet.</p>
          ) : (
            <NightList nights={nights} onOpen={onOpenNight} showGroup={false} />
          )}
        </section>
      </div>


      {removing && (
        <ConfirmDialog
          title={`Take ${removing.name} off ${roster.name}?`}
          body="They are removed from the saved roster. Past nights still show them."
          confirmLabel="Take them off"
          destructive
          onConfirm={() => {
            onChange(removeFromRoster(roster, removing.id));
            setRemoving(null);
          }}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  );
}

type NightViewProps = {
  night: NightLog;
  backLabel: string;
  onBack: () => void;
  onDelete: () => void;
};

/** One saved night: the date, the group, and who danced with whom. */
function NightView({ night, backLabel, onBack, onDelete }: NightViewProps) {
  return (
    <div className="shell shell--setup">
      <header className="setup-head">
        <button className="back" type="button" onClick={onBack}>
          ← {backLabel}
        </button>
        <h1 className="screen-title">{formatNightDate(night.date)}</h1>
      </header>
      <p className="review__intro">
        {night.groupName} · {night.mode === 'list' ? 'Quick list' : 'Wheel'} · {coupleCount(night)}
        {night.danced.length ? ` · ${night.danced.length} danced` : ''}
      </p>

      <div className="panel panel__scroll">
        {(winnersOf(night) || night.allSkate) && (
          <dl className="summary night__summary">
            {winnersOf(night) && (
              <div className="summary__row" data-ok="true">
                <dt className="summary__term">Winners</dt>
                <dd className="summary__detail">👑 {describePair(winnersOf(night)!)}</dd>
              </div>
            )}
            {night.allSkate && (
              <div className="summary__row" data-ok="true">
                <dt className="summary__term">All-skate</dt>
                <dd className="summary__detail">{night.allSkate}</dd>
              </div>
            )}
          </dl>
        )}
        <ol className="list__items night__pairs">
          {night.pairs.map((p, i) => (
            <li key={i} className="dancer night__pair">
              <span className="night__number" aria-hidden="true">
                {i + 1}
              </span>
              <span className="review__who">
                <span className="dancer__name">
                  {describePair(p)}
                  {p.winner && <span className="night__crown"> 👑 winners</span>}
                </span>
                {p.prompt && <span className="review__from">{p.prompt}</span>}
              </span>
            </li>
          ))}
        </ol>
        {night.satOut.length > 0 && (
          <p className="list__empty">Sat out: {night.satOut.join(', ')}</p>
        )}
        <div className="rosters__delete">
          <HoldButton label="Hold to delete this night" onHold={onDelete} />
        </div>
      </div>
    </div>
  );
}
