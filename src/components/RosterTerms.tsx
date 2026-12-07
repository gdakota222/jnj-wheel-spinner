import { useEffect, useRef } from 'react';

/** The words a roster uses, in one place, so the pop-up and the captions never disagree. */
export const ROSTER_TERMS = {
  regulars: {
    name: 'Regulars',
    short: 'Come every time. Checked in each night; untick anyone who is out.',
    long: 'The people who come every time. Each night they start checked in and are in the session. Untick anyone who is out tonight.',
  },
  pool: {
    name: 'Pool',
    short: 'Come now and then. Kept on file, out until you tick them in.',
    long: 'People who come now and then. Kept on file so you never retype them, but not in tonight’s session unless you tick them in.',
  },
  guests: {
    name: 'Tonight only',
    short: 'New tonight. You choose whether to save them at the end.',
    long: 'Someone new, just for tonight. At the end of the night you choose whether to keep them as a regular, in the pool, or not at all.',
  },
  nights: {
    name: 'Past nights',
    short: 'Saved at the end of a session: the date, and who danced with whom.',
    long: 'Each night you save at the end of a session, by date, with every couple in order and who sat out.',
  },
} as const;

type Props = {
  onClose: () => void;
};

/**
 * What Regulars, Pool, Tonight only and Past nights mean (D-075).
 *
 * The owner found the words clear to him but not to someone new, so they are
 * explained once, the first time a roster's lists appear, and can be brought
 * back from "What do these mean?" any time. Closes on Got it, Escape or a tap
 * outside, like every other dialog here: no modal traps.
 */
export function RosterTermsDialog({ onClose }: Props) {
  const okRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="scrim" onClick={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="dialog__title" id="terms-title">
          How a roster works
        </h2>
        <dl className="terms">
          {Object.values(ROSTER_TERMS).map((t) => (
            <div key={t.name} className="terms__item">
              <dt className="terms__name">{t.name}</dt>
              <dd className="terms__what">{t.long}</dd>
            </div>
          ))}
        </dl>
        <div className="dialog__actions">
          <button ref={okRef} className="dialog__confirm" type="button" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
