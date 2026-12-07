import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckIn } from '../components/CheckIn';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { HoldButton } from '../components/HoldButton';
import type { StartChoice } from '../App';
import {
  countCouples,
  dancersMissingDivision,
  unpairableGroups,
  type DivisionSettings,
} from '../domain/divisions';
import { adviseOnSize, buildPools, projectPools, type Dancer } from '../domain/roster';
import {
  UNSAVED_ID,
  checkRosterName,
  tonightsDancers,
  type RosterSettings,
  type SavedRoster,
  type Tonight,
} from '../domain/rosters';
import type { SpinOrder } from '../domain/session';

type Props = {
  roster: SavedRoster;
  /** Every saved group. With none, there is no Group step (D-074). */
  groups: SavedRoster[];
  /** Choose tonight's roster, or null for a night with none; optionally open on a step. */
  onPickGroup: (id: string | null, open?: StepId) => void;
  /** The step to open on: Roster for a fresh Start a Session, Who's here after Edit. */
  startOn: StepId | null;
  /** Make a new roster from the Roster tab, and run tonight on it. */
  onCreateRoster: (name: string) => void;
  tonight: Tonight;
  /** One update for both, because adding a regular changes the roster and tonight together. */
  onChange: (roster: SavedRoster, tonight: Tonight) => void;
  onBack: () => void;
  onStartSession: (choice: StartChoice, remember: RosterSettings) => void;
  divisionSettings: DivisionSettings;
  onDivisionSettingsChange: (next: DivisionSettings) => void;
  /** How many challenges are left in play after Prompt Bank set-asides. */
  promptsInPlay: number;
  /** The bundle a session would draw from. */
  deckName: string;
  deckTotal: number;
  /** True when every bundle is being drawn from at once. */
  mixedBundles: boolean;
  onEditBundles: () => void;
};

type OrderChoice = SpinOrder | 'random';

/**
 * The wheel, or the Quick list for practice (D-056). Asked on a group's first
 * night, then remembered for that group and pre-filled (D-071 supersedes the
 * "never stored" half of D-056).
 */
type Mode = 'wheel' | 'list';

/**
 * Setting up is three steps, not one long page.
 *
 * A colleague meeting the app cold at the first real event scrolled past the
 * roster, the counts, the spin order and the challenges question before finding
 * the button that actually starts the night. Splitting the work means the thing
 * to press next is never below the fold.
 *
 * The steps are numbered and ordered because someone who has never run this
 * needs telling what setting up involves. They are also directly tappable,
 * because someone running their fifth event should not have to walk a wizard to
 * change one answer.
 *
 * How it runs comes first because it shapes the roster: matching by division
 * puts a division picker on every dancer, so that choice is made before the
 * names go in rather than discovered after. Once a group has run a night its
 * answers are remembered, and setup opens on the check-in instead.
 */
const ALL_STEPS = [
  { id: 'roster', label: 'Roster' },
  { id: 'running', label: 'How it runs' },
  { id: 'dancers', label: 'Who’s here' },
  { id: 'start', label: 'Start' },
] as const;

export type StepId = (typeof ALL_STEPS)[number]['id'];

export function RosterScreen({
  roster,
  groups,
  onPickGroup,
  startOn,
  onCreateRoster,
  tonight,
  onChange,
  onBack,
  onStartSession,
  divisionSettings,
  onDivisionSettingsChange,
  promptsInPlay,
  deckName,
  deckTotal,
  mixedBundles,
  onEditBundles,
}: Props) {
  const remembered = roster.settings;
  const unsaved = roster.id === UNSAVED_ID;
  /** Group comes first, as a tab like the others, and only once a group exists (D-074). */
  const STEPS = groups.length > 0 ? ALL_STEPS : ALL_STEPS.slice(1);
  const autoStep: StepId =
    remembered.mode === 'list' || (remembered.mode === 'wheel' && remembered.promptsEnabled !== undefined)
      ? 'dancers'
      : 'running';
  const [mode, setMode] = useState<Mode | null>(remembered.mode ?? null);
  const [orderChoice, setOrderChoice] = useState<OrderChoice>(remembered.order ?? 'leaders');
  const [promptsEnabled, setPromptsEnabled] = useState<boolean | null>(
    remembered.mode === 'wheel' ? (remembered.promptsEnabled ?? null) : null,
  );
  const [step, setStep] = useState<StepId>(
    startOn === 'roster' && groups.length > 0 ? 'roster' : (startOn ?? autoStep),
  );
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newError, setNewError] = useState<string | null>(null);

  function createRoster(event: React.FormEvent) {
    event.preventDefault();
    const result = checkRosterName(newName, groups);
    if (!result.ok) {
      setNewError(result.reason);
      return;
    }
    onCreateRoster(result.name);
  }

  const [birthdayCandidate, setBirthdayCandidate] = useState<Dancer | null>(null);
  const runningRef = useRef<HTMLDivElement>(null);
  /** The question to bring up next on How it runs. A fresh object per answer, so
      answering the same question twice still scrolls. */
  const [nextQuestion, setNextQuestion] = useState<{ id: string } | null>(null);

  /** Tonight's dancers, as the session will see them. */
  const dancers = useMemo(() => tonightsDancers(roster, tonight), [roster, tonight]);

  /**
   * Each answer on How it runs brings the next question up to the top, so the
   * operator taps down the page instead of scrolling it. Only ever downward: an
   * answer whose next question is already above the top leaves the page where
   * it is, so looking back up is never fought.
   *
   * The scroll is done on the panel by hand rather than with scrollIntoView,
   * which would also scroll the overflow-hidden shell and push the pinned step
   * bar off the top.
   */
  useEffect(() => {
    const panel = runningRef.current;
    const target = nextQuestion && panel?.querySelector(`[data-question="${nextQuestion.id}"]`);
    if (!panel || !target) return;
    const gap = 8;
    const top =
      panel.scrollTop + target.getBoundingClientRect().top - panel.getBoundingClientRect().top - gap;
    if (top <= panel.scrollTop) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    panel.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  }, [nextQuestion]);

  const bringUp = (id: string | null) => setNextQuestion(id ? { id } : null);

  /** Divisions apply to both the wheel and the Quick list (D-062). */
  const applied = divisionSettings;

  /** The event's shape — counted within divisions when matching by division applies. */
  const projection = useMemo(() => {
    const p = projectPools(dancers);
    if (!applied.enabled || p.couples === 0) return p;
    return { ...p, couples: countCouples(buildPools(dancers), applied) };
  }, [dancers, applied]);
  const advice = useMemo(
    () => adviseOnSize(projection, { practice: mode === 'list' }),
    [projection, mode],
  );
  const divisionsOn = divisionSettings.enabled;
  const setDivisions = (patch: Partial<DivisionSettings>) =>
    onDivisionSettingsChange({ ...divisionSettings, ...patch });
  /** Who goes without a partner under Strict — warned about before the start (D-060). */
  const unpairable = useMemo(
    () => unpairableGroups(buildPools(dancers), applied),
    [dancers, applied],
  );
  /** Matched as Novice only because nothing was set — said, never silent (D-061). */
  const missingDivision = useMemo(
    () => (applied.enabled ? dancersMissingDivision(dancers) : []),
    [dancers, applied],
  );

  /** What is still missing, in the words the operator will be shown. */
  const dancersReady = projection.couples > 0;
  const runningReady = mode === 'list' || (mode === 'wheel' && promptsEnabled !== null);
  const blocker = !dancersReady
    ? 'Needs at least one leader and one follower'
    : mode === null
      ? 'Choose the wheel or the Quick list'
      : !runningReady
        ? 'Choose whether to use challenges'
        : null;

  function start() {
    const remember: RosterSettings = {
      ...remembered,
      mode: mode ?? undefined,
      divisions: divisionSettings,
      ...(mode === 'wheel' ? { order: orderChoice, promptsEnabled: promptsEnabled === true } : {}),
    };
    if (mode === 'list') {
      onStartSession({ mode: 'list' }, remember);
      return;
    }
    onStartSession(
      {
        mode: 'wheel',
        order:
          orderChoice === 'random' ? (Math.random() < 0.5 ? 'leaders' : 'followers') : orderChoice,
        promptsEnabled: promptsEnabled === true,
      },
      remember,
    );
  }

  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const nextStep = STEPS[stepIndex + 1];

  const stepDone: Record<StepId, boolean> = {
    roster: true,
    dancers: dancersReady,
    running: runningReady,
    start: dancersReady && runningReady,
  };

  /** Birthdays are tonight's only, and never reach the saved roster (D-069). */
  function toggleBirthday(dancer: Dancer) {
    const on = tonight.birthdays.includes(dancer.id);
    onChange(roster, {
      ...tonight,
      birthdays: on
        ? tonight.birthdays.filter((id) => id !== dancer.id)
        : [...tonight.birthdays, dancer.id],
    });
    setBirthdayCandidate(null);
  }
  const candidateIsBirthday = birthdayCandidate
    ? tonight.birthdays.includes(birthdayCandidate.id)
    : false;

  return (
    <div className="shell shell--setup">
      <header className="setup-head">
        <button
          className="back"
          type="button"
          onClick={() => (stepIndex === 0 ? onBack() : setStep(STEPS[stepIndex - 1].id))}
        >
          {stepIndex === 0 ? '← Title screen' : `← ${STEPS[stepIndex - 1].label}`}
        </button>
        <h1 className="screen-title">{unsaved ? 'Tonight' : roster.name}</h1>
      </header>

      {/* Where you are, what is left, and a way straight to any of it. */}
      <nav className="steps" aria-label="Setup steps">
        {STEPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="steps__tab"
            aria-current={s.id === step ? 'step' : undefined}
            data-done={stepDone[s.id]}
            onClick={() => setStep(s.id)}
          >
            <span className="steps__number" aria-hidden="true">
              {stepDone[s.id] ? '✓' : i + 1}
            </span>
            <span className="steps__label">{s.label}</span>
            <span className="visually-hidden">
              {stepDone[s.id] ? ' — done' : ' — not finished'}
            </span>
          </button>
        ))}
      </nav>

      {step === 'roster' && (
        <div className="panel panel__scroll">
          <ul className="list__items groups">
            {groups.map((g) => (
              <li key={g.id} className="groups__row">
                <button
                  className="menu__item groups__pick"
                  type="button"
                  aria-pressed={g.id === roster.id}
                  onClick={() => (g.id === roster.id ? setStep(autoStep) : onPickGroup(g.id))}
                >
                  <span className="menu__label">{g.name}</span>
                  <span className="menu__note">
                    {g.regulars.length} {g.regulars.length === 1 ? 'regular' : 'regulars'} ·{' '}
                    {g.pool.length} in the pool
                  </span>
                </button>
                {/* Straight to Who's here: who is sitting in and who is out tonight. */}
                <button
                  className="dancer__remove groups__edit"
                  type="button"
                  onClick={() => (g.id === roster.id ? setStep('dancers') : onPickGroup(g.id, 'dancers'))}
                >
                  Edit<span className="visually-hidden"> who is here from {g.name}</span>
                </button>
              </li>
            ))}
            <li>
              <button
                className="menu__item groups__pick"
                type="button"
                aria-pressed={unsaved}
                onClick={() => (unsaved ? setStep(autoStep) : onPickGroup(null))}
              >
                <span className="menu__label">No roster, just tonight</span>
                <span className="menu__note">Save it as a roster at the end, if you like</span>
              </button>
            </li>
            <li>
              {creating ? (
                <form className="add add--compact" onSubmit={createRoster} noValidate>
                  <label className="add__label" htmlFor="new-roster-name">
                    New roster
                  </label>
                  <div className="groups__new">
                    <input
                      id="new-roster-name"
                      className="add__input"
                      type="text"
                      value={newName}
                      placeholder="Wednesday practice"
                      autoFocus
                      autoComplete="off"
                      autoCapitalize="words"
                      onChange={(e) => {
                        setNewName(e.target.value);
                        if (newError) setNewError(null);
                      }}
                      aria-invalid={newError ? true : undefined}
                    />
                    <button className="add__submit groups__create" type="submit">
                      Create
                    </button>
                  </div>
                  {newError && (
                    <p className="add__error" role="alert">
                      {newError}
                    </p>
                  )}
                </form>
              ) : (
                <button className="menu__item groups__pick groups__add" type="button" onClick={() => setCreating(true)}>
                  <span className="menu__label">+ New roster</span>
                  <span className="menu__note">Name it, then add who is here</span>
                </button>
              )}
            </li>
          </ul>
          <p className="list__empty">Rename, delete and past nights are in Rosters on the title screen.</p>
        </div>
      )}

      {step === 'dancers' && (
        <div className="panel panel__scroll">
          {/* This step scrolls as one. Pinning the form as well was tried and
              undone: on a 375px phone the form and the counts come to more than
              the height the panel has. The pinned step bar and primary button
              keep the way on in view. */}
          <CheckIn
            roster={roster}
            tonight={tonight}
            onChange={onChange}
            divisionsOn={divisionsOn}
            projection={projection}
            advice={advice}
            onBirthday={setBirthdayCandidate}
            unsaved={unsaved}
          />
        </div>
      )}

      {step === 'running' && (
        <div className="panel panel__scroll" ref={runningRef}>
          <section className="card">
            <h2 className="card__title">The wheel, or a quick list?</h2>
            <p className="card__body">
              The wheel draws each couple in front of the room. The Quick list pairs everyone at
              once, for practice — no spinning, just the list.
            </p>
            <fieldset className="roles roles--stacked">
              <legend className="visually-hidden">How the night runs</legend>
              <button
                type="button"
                className="roles__option"
                aria-pressed={mode === 'wheel'}
                onClick={() => {
                  setMode('wheel');
                  bringUp('divisions-toggle');
                }}
              >
                The wheel — spin for every couple
              </button>
              <button
                type="button"
                className="roles__option"
                aria-pressed={mode === 'list'}
                onClick={() => {
                  setMode('list');
                  bringUp('divisions-toggle');
                }}
              >
                Quick list — every pairing at once
              </button>
            </fieldset>
          </section>

          {/* Optional, and off unless turned on — divisions serve the groups
              preparing for competition, not every night (D-058). Asked here,
              before the roster, because turning it on changes the Dancers step. */}
          <label className="toggle-row" data-question="divisions-toggle">
            <input
              type="checkbox"
              checked={divisionsOn}
              onChange={(e) => {
                setDivisions({ enabled: e.target.checked });
                bringUp(
                  e.target.checked && mode !== null
                    ? 'divisions'
                    : mode === 'wheel'
                      ? 'order'
                      : null,
                );
              }}
            />
            <span className="toggle-row__text">
              <span className="toggle-row__label">Match by division</span>
              <span className="toggle-row__note">
                {divisionsOn
                  ? 'Couples are paired within Newcomer, Novice, Intermediate and up.'
                  : 'Optional — for competition practice.'}
              </span>
            </span>
          </label>

          {divisionsOn && mode !== null && (
            <section className="card" data-question="divisions">
              <h2 className="card__title">Divisions</h2>
              <p className="card__body">
                {mode === 'wheel'
                  ? 'The first spin draws from everyone. The second wheel shows only partners in the same division, and says which.'
                  : 'Couples are paired within their division.'}{' '}
                When a division has nobody on one side:
              </p>
              <fieldset className="roles roles--stacked">
                <legend className="visually-hidden">Strict or merge</legend>
                <button
                  type="button"
                  className="roles__option"
                  aria-pressed={divisionSettings.mode === 'strict'}
                  onClick={() => {
                    setDivisions({ mode: 'strict' });
                    bringUp(mode === 'list' ? 'division-order' : 'order');
                  }}
                >
                  Strict — they go without a partner
                </button>
                <button
                  type="button"
                  className="roles__option"
                  aria-pressed={divisionSettings.mode === 'merge'}
                  onClick={() => {
                    setDivisions({ mode: 'merge' });
                    bringUp(mode === 'list' ? 'division-order' : 'order');
                  }}
                >
                  Merge — they dance one division down
                </button>
              </fieldset>
              {mode === 'list' && (
                <>
                  <p className="card__body" data-question="division-order">
                    Which division goes first?
                  </p>
                  <fieldset className="roles roles--stacked">
                    <legend className="visually-hidden">Division order</legend>
                    {(
                      [
                        ['ascending', 'Lowest first — Newcomer up'],
                        ['descending', 'Highest first — Champions down'],
                        ['mixed', 'Mixed — all divisions shuffled together'],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className="roles__option"
                        aria-pressed={divisionSettings.order === value}
                        onClick={() => setDivisions({ order: value })}
                      >
                        {label}
                      </button>
                    ))}
                  </fieldset>
                </>
              )}
            </section>
          )}

          {mode === 'wheel' && (
          <>
          <section className="card" data-question="order">
            <h2 className="card__title">Which role is drawn first?</h2>
            <p className="card__body">
              Set once and locked for the whole session, so the room learns the rhythm of the draw.
            </p>
            <fieldset className="roles roles--stacked">
              <legend className="visually-hidden">Spin order</legend>
              {(
                [
                  ['leaders', 'Leaders first'],
                  ['followers', 'Followers first'],
                  ['random', 'Let the app decide'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className="roles__option"
                  aria-pressed={orderChoice === value}
                  onClick={() => {
                    setOrderChoice(value);
                    bringUp('challenges');
                  }}
                >
                  {label}
                </button>
              ))}
            </fieldset>
          </section>

          {/* Asked on a group's first night, then remembered (D-071 supersedes D-015's
              "never defaulted"; the Start summary keeps every answer visible). A default set the wrong way is only
              discovered mid-session, when changing it is disruptive — and asking
              makes the feature visible to an organiser who has never seen the app. */}
          <section className="card" data-question="challenges">
            <h2 className="card__title">Dance challenges?</h2>
            <p className="card__body">
              Each couple can draw a challenge to dance — a named constraint like{' '}
              <em>A Whole New Level</em>. Or run it as a plain pairing wheel.
            </p>
            {/* What a session would actually draw from, said here rather than left
                to be discovered in the Prompt Bank. */}
            <div className="bundle-box">
              <p className="bundle-box__name">
                {deckName}
                {mixedBundles && <span className="bundle-box__mixed">mixed</span>}
              </p>
              <p className="bundle-box__count">
                {promptsInPlay === 0
                  ? 'Everything here is set aside — nothing left to draw.'
                  : promptsInPlay === deckTotal
                    ? `All ${deckTotal} challenges in play.`
                    : `${promptsInPlay} of ${deckTotal} challenges in play.`}
              </p>
              <button className="bundle-box__edit" type="button" onClick={onEditBundles}>
                Edit bundles
              </button>
            </div>
            <fieldset className="roles roles--stacked">
              <legend className="visually-hidden">Prompts on or off</legend>
              <button
                type="button"
                className="roles__option"
                aria-pressed={promptsEnabled === true}
                onClick={() => setPromptsEnabled(true)}
                disabled={promptsInPlay === 0}
              >
                Yes — draw a challenge for each couple
              </button>
              <button
                type="button"
                className="roles__option"
                aria-pressed={promptsEnabled === false}
                onClick={() => setPromptsEnabled(false)}
              >
                No — just pair them up
              </button>
            </fieldset>
          </section>
          </>
          )}
        </div>
      )}

      {step === 'start' && (
        <div className="panel panel__scroll">
          {/* Everything decided, in one place, before anything is committed — the
              last chance to catch an answer set two steps ago. */}
          <section className="card">
            <h2 className="card__title">Ready to run</h2>
            <dl className="summary">
              {groups.length > 0 && (
                <SummaryRow
                  term="Roster"
                  detail={unsaved ? 'No roster, just tonight' : roster.name}
                  ok
                  onFix={() => setStep('roster')}
                />
              )}
              <SummaryRow
                term="Dancers"
                detail={
                  dancersReady
                    ? `${dancers.length} here tonight · ${projection.couples} ${
                        projection.couples === 1 ? 'couple' : 'couples'
                      } will dance`
                    : 'Not enough to pair yet'
                }
                ok={dancersReady}
                onFix={() => setStep('dancers')}
              />
              <SummaryRow
                term="Runs as"
                detail={
                  mode === null
                    ? 'Not answered yet'
                    : mode === 'wheel'
                      ? 'The wheel'
                      : 'Quick list — every pairing at once'
                }
                ok={mode !== null}
                onFix={() => setStep('running')}
              />
              {divisionsOn && (
                <SummaryRow
                  term="Divisions"
                  detail={
                    mode === 'wheel'
                      ? `${divisionSettings.mode === 'strict' ? 'Strict' : 'Merge'} · second wheel shows the same division`
                      : `${divisionSettings.mode === 'strict' ? 'Strict' : 'Merge'} · ${
                          divisionSettings.order === 'ascending'
                            ? 'lowest first'
                            : divisionSettings.order === 'descending'
                              ? 'highest first'
                              : 'mixed'
                        }`
                  }
                  ok
                  onFix={() => setStep('running')}
                />
              )}
              {mode === 'wheel' && (
              <>
              <SummaryRow
                term="Drawn first"
                detail={
                  orderChoice === 'random'
                    ? 'The app decides, once, at the start'
                    : orderChoice === 'leaders'
                      ? 'Leaders'
                      : 'Followers'
                }
                ok
                onFix={() => setStep('running')}
              />
              <SummaryRow
                term="Challenges"
                detail={
                  promptsEnabled === null
                    ? 'Not answered yet'
                    : promptsEnabled
                      ? `${deckName} · ${promptsInPlay} in play`
                      : 'Off — pairing only'
                }
                ok={runningReady}
                onFix={() => setStep('running')}
              />
              </>
              )}
            </dl>
          </section>

          {unpairable.length > 0 && dancersReady && (
            <section className="warning-card" role="alert">
              <h2 className="warning-card__title">Some dancers have no partner in their division</h2>
              <ul className="warning-card__list">
                {unpairable.map((u) => (
                  <li key={u.label}>
                    <strong>{u.dancers.map((d) => d.name).join(', ')}</strong> —{' '}
                    {u.label} {u.side === 'leaders' ? 'leading' : 'following'}, with no{' '}
                    {u.label} {u.side === 'leaders' ? 'followers' : 'leaders'}.
                  </li>
                ))}
              </ul>
              <p className="warning-card__body">
                {mode === 'wheel'
                  ? 'With Strict on they will not be on the wheel tonight. Let them know — or switch to Merge.'
                  : 'With Strict on they will not be matched. Let them know — or switch to Merge, or pair them by hand once the night starts.'}
              </p>
              <button
                className="warning-card__fix"
                type="button"
                onClick={() => setDivisions({ mode: 'merge' })}
              >
                Switch to Merge
              </button>
            </section>
          )}

          {missingDivision.length > 0 && (
            <p className="summary__note summary__note--warn">
              No division set for {missingDivision.map((d) => d.name).join(', ')} — matched as
              Novice.{' '}
              <button className="link-button" type="button" onClick={() => setStep('dancers')}>
                Set divisions
              </button>
            </p>
          )}

          {projection.switches > 0 && dancersReady && (
            <p className="summary__note">
              Switches are shared out automatically to keep the pools even. Nobody assigns them by
              hand.
            </p>
          )}
        </div>
      )}

      {birthdayCandidate && (
        <ConfirmDialog
          title={
            candidateIsBirthday
              ? `Remove the birthday from ${birthdayCandidate.name}?`
              : `Is ${birthdayCandidate.name} the birthday dancer?`
          }
          body={
            candidateIsBirthday
              ? 'They will be drawn like anyone else, with no jam.'
              : `When ${birthdayCandidate.name} is drawn, the session stops for a birthday jam — whichever spin lands on them. Tonight only: birthdays are never saved to the roster.`
          }
          confirmLabel={candidateIsBirthday ? 'Remove' : 'Yes, it is their birthday'}
          onConfirm={() => toggleBirthday(birthdayCandidate)}
          onCancel={() => setBirthdayCandidate(null)}
        />
      )}


      {/* Pinned, on every step. The button that moves you on is never something
          that has to be scrolled to. */}
      <div className="next next--pinned">
        {nextStep ? (
          <button className="next__button" type="button" onClick={() => setStep(nextStep.id)}>
            <span className="menu__label">Next: {nextStep.label}</span>
            <span className="menu__note">
              {step === 'roster'
                ? unsaved
                  ? 'No roster tonight'
                  : `${roster.name}${remembered.mode ? ', run as last time' : ''}`
                : step === 'running'
                ? divisionsOn
                  ? 'Add who is dancing tonight, with their divisions'
                  : 'Add who is dancing tonight'
                : dancersReady
                  ? `${projection.couples} ${projection.couples === 1 ? 'couple' : 'couples'} so far — check it all over before starting`
                  : 'Check it all over before the night starts'}
            </span>
          </button>
        ) : blocker === null && unpairable.length > 0 ? (
          // Held, not tapped, so the warning above cannot be skipped unread (D-060).
          <HoldButton label="Hold to start anyway" onHold={start} />
        ) : (
          <button
            className="next__button"
            type="button"
            onClick={start}
            disabled={blocker !== null}
          >
            <span className="menu__label">Start the session</span>
            <span className="menu__note">
              {blocker ??
                `${projection.couples} ${projection.couples === 1 ? 'couple' : 'couples'} will dance`}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

type SummaryRowProps = {
  term: string;
  detail: string;
  ok: boolean;
  onFix: () => void;
};

/** One decided thing, with the way back to change it sitting beside it. */
function SummaryRow({ term, detail, ok, onFix }: SummaryRowProps) {
  return (
    <div className="summary__row" data-ok={ok}>
      <dt className="summary__term">{term}</dt>
      <dd className="summary__detail">{detail}</dd>
      <button className="summary__fix" type="button" onClick={onFix}>
        Change
        <span className="visually-hidden"> {term}</span>
      </button>
    </div>
  );
}
