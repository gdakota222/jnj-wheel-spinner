import { useState } from 'react';
import { HoldButton } from '../components/HoldButton';
import { checkRosterName, type SavedRoster } from '../domain/rosters';

type Props = {
  rosters: SavedRoster[];
  /** The group with a check-in already under way, if any. */
  inProgressId: string | null;
  onPick: (id: string) => void;
  onCreate: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
};

/**
 * Which group is dancing tonight (D-071).
 *
 * Shown even with a single group, so the screen always says whose night it is.
 * Managing a group — renaming it, or deleting it — lives behind Edit on its row;
 * the dancers themselves are managed at check-in, where the operator meets them.
 */
export function GroupsScreen({
  rosters,
  inProgressId,
  onPick,
  onCreate,
  onRename,
  onDelete,
  onBack,
}: Props) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);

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

  function saveRename(id: string) {
    const result = checkRosterName(renameDraft, rosters, id);
    if (!result.ok) {
      setRenameError(result.reason);
      return;
    }
    onRename(id, result.name);
    setEditingId(null);
  }

  return (
    <div className="shell shell--setup">
      <header className="setup-head">
        <button className="back" type="button" onClick={onBack}>
          ← Title screen
        </button>
        <h1 className="screen-title">Which group?</h1>
      </header>

      <div className="panel panel__scroll">
        {rosters.length === 0 ? (
          <p className="list__empty groups__empty">
            A group is one night&rsquo;s crowd — &ldquo;Wednesday social&rdquo;, &ldquo;West Philly
            practice&rdquo;. Each keeps its own regulars, its own pool, and how it likes to run.
            Name your first one below.
          </p>
        ) : (
          <ul className="list__items groups">
            {rosters.map((r) =>
              editingId === r.id ? (
                <li key={r.id} className="dancer dancer--editing">
                  <div className="edit-row__form">
                    <label className="add__label" htmlFor={`group-rename-${r.id}`}>
                      Name for {r.name}
                    </label>
                    <input
                      id={`group-rename-${r.id}`}
                      className="add__input"
                      value={renameDraft}
                      autoFocus
                      autoComplete="off"
                      onChange={(e) => {
                        setRenameDraft(e.target.value);
                        if (renameError) setRenameError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveRename(r.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                    />
                    {renameError && (
                      <p className="add__error" role="alert">
                        {renameError}
                      </p>
                    )}
                    <div className="edit-row__buttons">
                      <button
                        className="dialog__cancel"
                        type="button"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                      <button
                        className="dialog__confirm"
                        type="button"
                        onClick={() => saveRename(r.id)}
                      >
                        Save name
                      </button>
                    </div>
                    {/* Held, not tapped: the one action here that cannot be undone. */}
                    <p className="groups__delete-note">
                      Deleting removes {r.name} and everyone on it from this device.
                    </p>
                    <HoldButton label={`Hold to delete ${r.name}`} onHold={() => onDelete(r.id)} />
                  </div>
                </li>
              ) : (
                <li key={r.id} className="groups__row">
                  <button className="menu__item groups__pick" type="button" onClick={() => onPick(r.id)}>
                    <span className="menu__label">{r.name}</span>
                    <span className="menu__note">
                      {r.regulars.length} {r.regulars.length === 1 ? 'regular' : 'regulars'} ·{' '}
                      {r.pool.length} in the pool
                      {inProgressId === r.id ? ' · tonight’s guests are here' : ''}
                    </span>
                  </button>
                  <button
                    className="dancer__remove groups__edit"
                    type="button"
                    onClick={() => {
                      setEditingId(r.id);
                      setRenameDraft(r.name);
                      setRenameError(null);
                    }}
                  >
                    Edit<span className="visually-hidden"> {r.name}</span>
                  </button>
                </li>
              ),
            )}
          </ul>
        )}
      </div>

      <form className="add add--compact next--pinned" onSubmit={create} noValidate>
        <label className="add__label" htmlFor="group-name">
          New group
        </label>
        <div className="groups__new">
          <input
            id="group-name"
            className="add__input"
            type="text"
            value={draft}
            placeholder="Wednesday social"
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
    </div>
  );
}
