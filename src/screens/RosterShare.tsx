import { useCallback, useEffect, useMemo, useState } from 'react';
import { QrCode } from '../components/QrCode';
import { QrScanner } from '../components/QrScanner';
import { nameKey } from '../domain/roster';
import { checkRosterName, type SavedRoster } from '../domain/rosters';
import {
  DECODE_MESSAGES,
  decodeRoster,
  encodeRoster,
  freeRosterName,
  lookAlikesBetween,
  mergeRosters,
  rosterFromIncoming,
  type IncomingRoster,
  type Priority,
} from '../domain/share';

const people = (r: { regulars: unknown[]; pool: unknown[] }) => {
  const n = r.regulars.length + r.pool.length;
  return `${r.regulars.length} ${r.regulars.length === 1 ? 'regular' : 'regulars'} · ${r.pool.length} in the pool · ${n} ${n === 1 ? 'person' : 'people'}`;
};

// ------------------------------------------------------------------ share

type ShareProps = { roster: SavedRoster; onBack: () => void };

/**
 * Share a roster: a QR code to scan, and the same thing as a code to text
 * (D-072, D-079). A one-time copy, and said so.
 */
export function ShareView({ roster, onBack }: ShareProps) {
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    void encodeRoster(roster).then((c) => live && setCode(c));
    return () => {
      live = false;
    };
  }, [roster]);

  async function copy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const canSend = typeof navigator.share === 'function';

  return (
    <div className="shell shell--setup">
      <header className="setup-head">
        <button className="back" type="button" onClick={onBack}>
          ← {roster.name}
        </button>
        <h1 className="screen-title">Share</h1>
      </header>
      <div className="panel panel__scroll share">
        <p className="list__caption">
          {roster.name} · {people(roster)}
        </p>
        {code ? (
          <QrCode text={code} label={`QR code for ${roster.name}`} />
        ) : (
          <p className="list__caption">Making the code…</p>
        )}
        <p className="list__caption">
          On the other phone: Rosters, then <strong>Receive a roster</strong>, then scan this. Or
          send the code and paste it there.
        </p>
        <div className="edit-row__more share__buttons">
          <button className="dancer__remove" type="button" onClick={copy} disabled={!code}>
            {copied ? 'Copied' : 'Copy code'}
          </button>
          {canSend && (
            <button
              className="dancer__remove"
              type="button"
              disabled={!code}
              onClick={() =>
                code && navigator.share({ title: roster.name, text: code }).catch(() => undefined)
              }
            >
              Send…
            </button>
          )}
        </div>
        <p className="list__caption">
          Shares the people, their roles and WSDC levels, and how it runs. Not past nights or
          birthdays. It&rsquo;s a one-time copy: later changes on either phone don&rsquo;t follow.
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- receive

type ReceiveProps = {
  rosters: SavedRoster[];
  onAdd: (roster: SavedRoster) => void;
  onMerge: (roster: SavedRoster) => void;
  onBack: () => void;
};

type Clash = 'both' | 'rename' | 'mine' | 'theirs';

/**
 * Receive a roster, by camera or by pasting the code (D-078).
 *
 * A new name is simply saved. A name already on this phone gets four plainly
 * described choices: keep both, rename, or merge with either side winning.
 */
export function ReceiveView({ rosters, onAdd, onMerge, onBack }: ReceiveProps) {
  const [scanning, setScanning] = useState(false);
  const [paste, setPaste] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [incoming, setIncoming] = useState<IncomingRoster | null>(null);

  const open = useCallback(async (text: string) => {
    setScanning(false);
    const result = await decodeRoster(text);
    if (!result.ok) {
      setError(DECODE_MESSAGES[result.reason]);
      return;
    }
    setError(null);
    setIncoming(result.roster);
  }, []);

  if (incoming) {
    return (
      <IncomingView
        incoming={incoming}
        rosters={rosters}
        onAdd={onAdd}
        onMerge={onMerge}
        onBack={() => setIncoming(null)}
      />
    );
  }

  return (
    <div className="shell shell--setup">
      <header className="setup-head">
        <button className="back" type="button" onClick={onBack}>
          ← Rosters
        </button>
        <h1 className="screen-title">Receive a roster</h1>
      </header>
      <div className="panel panel__scroll">
        {scanning ? (
          <>
            <QrScanner onCode={(t) => void open(t)} />
            <button className="link-button" type="button" onClick={() => setScanning(false)}>
              Stop the camera
            </button>
          </>
        ) : (
          <button className="menu__item groups__pick" type="button" onClick={() => setScanning(true)}>
            <span className="menu__label">Scan the QR code</span>
            <span className="menu__note">Opens the camera, right here in the app</span>
          </button>
        )}

        <form
          className="add add--compact receive__paste"
          onSubmit={(e) => {
            e.preventDefault();
            void open(paste);
          }}
          noValidate
        >
          <label className="add__label" htmlFor="roster-code">
            Or paste the code
          </label>
          <textarea
            id="roster-code"
            className="add__input receive__code"
            value={paste}
            rows={3}
            placeholder="JNJR1.…"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => {
              setPaste(e.target.value);
              if (error) setError(null);
            }}
          />
          <button className="add__submit" type="submit" disabled={!paste.trim()}>
            Open
          </button>
        </form>
        {error && (
          <p className="add__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

type IncomingProps = {
  incoming: IncomingRoster;
  rosters: SavedRoster[];
  onAdd: (roster: SavedRoster) => void;
  onMerge: (roster: SavedRoster) => void;
  onBack: () => void;
};

const CLASH_CHOICES: { id: Clash; label: string; what: string }[] = [
  { id: 'both', label: 'Keep both', what: 'The new one is saved alongside yours, numbered. Rename or delete either later.' },
  { id: 'rename', label: 'Rename it', what: 'Save the new one under a different name now.' },
  { id: 'mine', label: 'Merge, keep mine', what: 'One roster. New people are added; where you both have someone, your details win.' },
  { id: 'theirs', label: 'Merge, take theirs', what: 'One roster. New people are added; where you both have someone, the incoming details win.' },
];

function IncomingView({ incoming, rosters, onAdd, onMerge, onBack }: IncomingProps) {
  const clash = rosters.find((r) => nameKey(r.name) === nameKey(incoming.name)) ?? null;
  const [choice, setChoice] = useState<Clash>('both');
  const [name, setName] = useState(clash ? '' : incoming.name);
  const [error, setError] = useState<string | null>(null);
  const [merging, setMerging] = useState<Priority | null>(null);

  if (clash && merging) {
    return (
      <MergeView
        target={clash}
        incoming={incoming}
        priority={merging}
        onDone={onMerge}
        onBack={() => setMerging(null)}
      />
    );
  }

  function save() {
    if (clash && (choice === 'mine' || choice === 'theirs')) {
      setMerging(choice);
      return;
    }
    if (clash && choice === 'both') {
      onAdd(rosterFromIncoming(incoming, freeRosterName(incoming.name, rosters)));
      return;
    }
    const result = checkRosterName(name, rosters);
    if (!result.ok) {
      setError(result.reason);
      return;
    }
    onAdd(rosterFromIncoming(incoming, result.name));
  }

  const asking = !clash || choice === 'rename';

  return (
    <div className="shell shell--setup">
      <header className="setup-head">
        <button className="back" type="button" onClick={onBack}>
          ← Receive
        </button>
        <h1 className="screen-title">{incoming.name}</h1>
      </header>
      <div className="panel panel__scroll">
        <p className="list__caption">{people(incoming)}</p>
        {clash && (
          <>
            <p className="review__intro">
              You already have a roster called {clash.name}. What should happen?
            </p>
            <ul className="list__items">
              {CLASH_CHOICES.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className="menu__item groups__pick"
                    aria-pressed={choice === c.id}
                    onClick={() => {
                      setChoice(c.id);
                      setError(null);
                    }}
                  >
                    <span className="menu__label">{c.label}</span>
                    <span className="menu__note">{c.what}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {asking && (
          <div className="add add--compact">
            <label className="add__label" htmlFor="incoming-name">
              Save as
            </label>
            <input
              id="incoming-name"
              className="add__input"
              value={name}
              placeholder={clash ? `${clash.name} (Thursday)` : 'Roster name'}
              autoComplete="off"
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
            />
          </div>
        )}
        {error && (
          <p className="add__error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="next next--pinned">
        <button className="next__button" type="button" onClick={save}>
          <span className="menu__label">
            {clash && (choice === 'mine' || choice === 'theirs') ? 'Next: check the merge' : 'Save roster'}
          </span>
          <span className="menu__note">
            {clash && choice === 'both'
              ? `Saved as ${freeRosterName(incoming.name, rosters)}`
              : 'Nothing is saved until you press this'}
          </span>
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ merge

type MergeProps = {
  target: SavedRoster;
  incoming: IncomingRoster;
  priority: Priority;
  onDone: (roster: SavedRoster) => void;
  onBack: () => void;
  backLabel?: string;
};

/**
 * Check a merge before it happens (D-079): names that look alike are asked
 * about one by one, then the result is counted out. Nobody is removed.
 */
export function MergeView({ target, incoming, priority, onDone, onBack, backLabel = 'Back' }: MergeProps) {
  const pairs = useMemo(() => lookAlikesBetween(target, incoming), [target, incoming]);
  /** Incoming name key → this phone's dancer id, for pairs confirmed as one person. */
  const [same, setSame] = useState<Record<string, string>>({});
  const result = useMemo(
    () => mergeRosters(target, incoming, priority, same),
    [target, incoming, priority, same],
  );

  return (
    <div className="shell shell--setup">
      <header className="setup-head">
        <button className="back" type="button" onClick={onBack}>
          ← {backLabel}
        </button>
        <h1 className="screen-title">Merge into {target.name}</h1>
      </header>
      <div className="panel panel__scroll">
        <p className="list__caption">
          {priority === 'mine'
            ? `Where both have someone, ${target.name}’s details win.`
            : 'Where both have someone, the incoming details win.'}{' '}
          Blanks are filled from the other side. Nobody is removed.
        </p>
        {pairs.length > 0 && (
          <section className="list" aria-labelledby="similar-title">
            <h2 className="list__title" id="similar-title">
              Similar names <span className="list__count">{pairs.length}</span>
            </h2>
            <p className="list__caption">Same person, or two different people?</p>
            <ul className="list__items">
              {pairs.map(({ a, b }) => {
                const key = nameKey(b.name);
                const isSame = same[key] === a.id;
                return (
                  <li key={key} className="dancer review__row">
                    <span className="review__who">
                      <span className="dancer__name">
                        {a.name} and {b.name}
                      </span>
                      <span className="review__from">
                        {a.name} is on {target.name}; {b.name} is incoming
                      </span>
                    </span>
                    <fieldset className="roles review__choices">
                      <legend className="visually-hidden">
                        Are {a.name} and {b.name} the same person?
                      </legend>
                      <button
                        type="button"
                        className="roles__option"
                        aria-pressed={!isSame}
                        onClick={() =>
                          setSame((cur) => {
                            const next = { ...cur };
                            delete next[key];
                            return next;
                          })
                        }
                      >
                        Different people
                      </button>
                      <button
                        type="button"
                        className="roles__option"
                        aria-pressed={isSame}
                        onClick={() => setSame((cur) => ({ ...cur, [key]: a.id }))}
                      >
                        Same person
                      </button>
                    </fieldset>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        <dl className="summary">
          <div className="summary__row" data-ok="true">
            <dt className="summary__term">New</dt>
            <dd className="summary__detail">{result.added} added</dd>
          </div>
          <div className="summary__row" data-ok="true">
            <dt className="summary__term">Updated</dt>
            <dd className="summary__detail">{result.updated} with details changed</dd>
          </div>
          <div className="summary__row" data-ok="true">
            <dt className="summary__term">Same</dt>
            <dd className="summary__detail">{result.unchanged} already matching</dd>
          </div>
        </dl>
      </div>
      <div className="next next--pinned">
        <button className="next__button" type="button" onClick={() => onDone(result.roster)}>
          <span className="menu__label">Merge</span>
          <span className="menu__note">
            {target.name} will have {result.roster.regulars.length + result.roster.pool.length} people
          </span>
        </button>
      </div>
    </div>
  );
}
