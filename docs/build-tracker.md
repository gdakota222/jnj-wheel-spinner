# Build Tracker — v1.0

**Current version:** **1.1.1 live** (sharing a roster), pushed 2026-12-06
**Current phase:** v1.1. Saved rosters built; sharing by QR next, once the owner answers D-073's questions. Polish on hold until more people use it
**Last updated:** 2026-12-06
**Companion docs:** [intent.md](intent.md) · [prd.md](prd.md) · [stack.md](stack.md) · [prompts.md](prompts.md)

---

## How this document works

This is the **living record of the build**. Three things live here, and each gets updated as
work happens:

1. **The version ladder** — the internal releases between nothing and v1.0 live, so progress is
   visible rather than a single long stretch of "in progress."
2. **The build log** — dated entries, newest first, recording what actually got done.
3. **The decision log** — every build decision **with its reasoning**, numbered so later entries
   can reference and supersede earlier ones.

**Update rule:** any time something ships, changes, or is decided, it gets an entry here in the
same sitting. A decision reversed later is not deleted — it is marked superseded, with the reason,
so the history of *why* stays intact.

---

## Status at a glance

| | |
|---|---|
| **Scope** | v1.0 — one complete session ([PRD § v1.0](prd.md)) |
| **Versions shipped** | 0.1.0 → 1.0.0 — the whole ladder below |
| **Blocked on** | Nothing |
| **Next up** | Owner review of 1.1.0 (saved rosters, D-071) before it is pushed; then 1.1.1 share by QR and 1.1.2 in-app camera (D-072) |
| **Second organizer** | Has 1.0.0 from 2026-10-24 to explore; first real use expected December 2026 |
| **Live URL** | https://gdakota222.github.io/jnj-wheel-spinner/ |
| **Repository** | https://github.com/gdakota222/jnj-wheel-spinner |
| **First real event** | Ran 2026-08-26 — it worked; its findings were closed across 0.9.x–0.13.0 |
| **Handoff rehearsal** | Passed — Round 4, mid-September 2026 ([rehearsal.md](rehearsal.md)) |
| **In real use** | The owner's events, and a West Philly practice group on the Quick list since 0.15.0 |

---

## The version ladder

Originally nine internal releases between nothing and a real event (0.1.0–0.8.0, then 1.0.0). The
rows from 0.9.x down were added as real use asked for them. Each is a **usable checkpoint**, not a
code drop — something that can be opened on the tablet and looked at.

| Version | Name | Contains | Status |
|---|---|---|---|
| **0.1.0** | Scaffold | Vite + React + TS project, PWA manifest and service worker, portrait layout, theme CSS variables, deployed to GitHub Pages, installs to home screen | ✅ Shipped 2026-08-25 |
| **0.2.0** | Roster | Add/remove dancers, Leader/Follower/Switch, unique-name validation, event-size guidance, roster saved to device | ✅ Shipped 2026-08-25 |
| **0.3.0** | The wheel | SVG wheel, spin animation, lands on a name, pool label (*Now spinning: Followers*), re-spin | ✅ Shipped 2026-08-25 |
| **0.4.0** | The loop | Two spins → couple reveal → dance hold → `Next Couple`, pools draining, short-pool recycling, session log, session complete | ✅ Shipped 2026-08-25 |
| **0.5.0** | Prompts | Built-in deck (read-only), prompt spin, name + description reveal, no-repeat within session, exhaustion message, prompts on/off toggle | ✅ Shipped 2026-08-25 |
| **0.6.0** | Persistence | Reducer serialization on every dispatch, resume after close/crash, tablet handoff verified | ✅ Shipped 2026-08-26 |
| **0.7.0** | Principles pass | Self-describing audit of every screen, label review, contrast and touch targets, no-color-alone check | ✅ Shipped 2026-08-26 |
| **0.8.0** | Device rehearsal | Real tablet install, full dry run with a fake roster, cast-to-TV check | ✅ Shipped 2026-08-26 |
| **0.9.x** | Event response | Everything the first real event asked for: undo, add mid-session, guarded re-spin, one no-scroll session screen, rewritten prompts, staged setup, About page | ✅ Shipped 2026-08-30 → 08-31 |
| **0.10.0** | An ending | Crown a winner: pick the couple, the curtain, hold to reveal, celebration. v1.2's headline, shipped early — see D-048 | ✅ Shipped 2026-08-31 |
| **0.11.0** | One last dance | The all-skate finale: three ways to land on one challenge, revealed identically | ✅ Shipped 2026-09-16 |
| **0.12.0** | The ending, tidied | Two ending cards on a finished session, leaving behind one sheet, the AllSkate named as dancers name it | ✅ Shipped 2026-09-16 |
| **0.13.0** | Handoff fixes | Lock owns the back gesture, back steps back to Undo, rename in setup, visible edges, the night's record, no-scroll end screen | ✅ Shipped 2026-09-23 |
| **0.14.0** | Explains itself | How it works, one-time tips that can be reset, a one-screen title, and a reveal that celebrates | ✅ Shipped 2026-09-23 |
| **0.15.0** | Practice mode | Quick list, divisions (Quick list only), Strict/Merge, the unmatched warning held to confirm, How it works › Practice, a first-time tip | ✅ Shipped 2026-10-24 |
| **0.16.0** | Divisions on the wheel | The second spin shows only partners in the same division, labelled as such; re-spin aims at the right pool | ✅ Shipped 2026-10-24 |
| **0.16.1–0.16.4** | Support and setup polish | Ko-fi, Venmo and QR codes on About; the owner's avatar; setup asks How it runs first and scrolls itself to the next question | ✅ Shipped 2026-10-24 |
| **1.0.0** | **Live** | Both event blockers closed and the app run by someone other than its author | ✅ **Declared 2026-10-24** — bar met in rehearsal Round 4; same code as 0.16.4 (D-067) |
| **1.1.0** | Saved rosters | Groups with Regulars and a Pool, the 1.0 list carried over as *My roster*, the nightly check-in, remembered How it runs, the end-of-night question; revised for the owner's notes: Rosters tile, Group tab, nights saved by date (D-074) | ✅ Shipped 2026-12-06 after the owner tried it and asked for D-074 to D-077 |
| **1.1.1** | Share a roster | QR code and a code to text; receive by in-app camera or paste; same-name choices; similar-name check; roster Tools. Took in 1.1.2's camera (D-079) | ✅ Shipped 2026-12-06 — camera still to be tried on the owner's Android, then an iPhone |
| **1.1.2** | Receive by camera | Camera preview inside the app; Chrome's built-in reader, a small bundled decoder for iPhone | Planned (D-072) — needs a real phone and an iPhone |

**Why 0.9.x exists and was not planned.** The ladder above was written before the app had ever
been in a room. The first real event produced a backlog large enough that shipping 1.0.0 on top of
it would have meant calling the app finished while the findings were still open. 0.9.x is that
backlog, worked through in order of what actually broke the night.

### Why this order
- **Deployment first (0.1.0), before any feature.** Getting a PWA built, served over HTTPS,
  installed to a home screen, and running offline is the **riskiest unknown in the whole project**
  and everything else depends on it. Discovering a service-worker or install problem after five
  features are built is far worse than discovering it against a blank page.
- **Roster before wheel (0.2.0 → 0.3.0)** because the wheel needs real names to render, and
  name-length edge cases (long names, "Sarah M 2") shape the wheel's text layout.
- **Loop before prompts (0.4.0 → 0.5.0)** because the pairing loop is the product; prompts reuse
  the wheel component the loop already proved.
- **Persistence after the loop (0.6.0)**, even though the reducer is designed for it from 0.4.0.
  Wiring storage before the state shape settles means migrating a schema that never had users.
- **Principles pass as its own version (0.7.0)** — not because the principles get ignored until
  then (they don't; they're honored as each screen is built), but because "a stranger can run this"
  needs one deliberate end-to-end review that no individual screen's construction can provide.
- **Rehearsal before live (0.8.0).** The first time this runs on the actual tablet must not be in
  front of a room.

---

## Build log

### 2026-12-06 — 1.1.1 shipped

Pushed on the owner's say-so (`c9b5d3c..e55441d`); the Pages deploy passed and the live site shows
Version 1.1.1 after one reload (the offline cache serves the old version first, as designed). Next:
the owner tries the camera on his Android against the live site, then an iPhone later in the week.

### 2026-12-06 — 1.1.1: sharing a roster

Built on D-078's answers and the owner's go-ahead (D-079). 1.1.2's in-app camera is folded in.

- **Share.** A roster's *Tools › Share this roster* shows a QR code and *Copy code* (and *Send…*
  where the phone offers it). The code is the roster as compact JSON, deflated and base64url'd,
  tagged `JNJR1.`; the QR is the same text. It carries the people (name, role, WSDC levels, Regular
  or Pool) and How it runs; never past nights or birthdays. The screen says it is a one-time copy.
- **Receive.** *Rosters › Receive a roster*: *Scan the QR code* opens the camera in the app, or paste
  the code. Chrome on Android reads codes with its own detector; elsewhere `jsqr` is loaded the first
  time the camera opens (never on a phone that does not need it). A blocked or missing camera says so
  and points to pasting. A code from a newer version says "update the app"; a damaged one says so.
- **Same name.** Four choices, each described on screen: *Keep both* (saved as "Name (2)"), *Rename
  it*, *Merge, keep mine*, *Merge, take theirs*.
- **Merge check.** Before merging, names that look alike ("Ana B" and "Ana Brown", "Ana B" and "Anna
  B"; not "Ana B" and "Ana K") are asked about one by one, *Different people* by default; then the
  result is counted: added, updated, already matching. Nobody is removed or doubled.
- **Roster tools** (a *Tools* button beside *+ Add someone* and *Help*): Share this roster, Check for
  similar names, Merge two people, Merge another roster in, Copy this roster, Rename or delete (moved
  here from the action row).
- Libraries added, pinned: `uqr@0.1.3` (MIT, draws the QR) and `jsqr@1.4.0` (Apache-2.0, reads it
  where the browser cannot). 0 production vulnerabilities.
- Verified in the browser at 375×812: the QR renders and `jsqr` decodes it back to the same code;
  pasting a code; the same-name choices; the merge check with a look-alike and its counts (backed out,
  nothing saved); the Tools panel; the blocked-camera message. **Not verified: the camera on a real
  phone.** Camera access needs HTTPS, so the first real test is on the live site, on the owner's
  Android, then an iPhone later in the week (D-078). 206 tests pass (14 new).

### 2026-12-06 — 1.1.0 shipped

The owner said "push it live" after trying every revision in the browser. Pushed `main`
(`80a52cd..94b4e36`); the Pages deploy passed and the live site shows Version 1.1.0 with the
Rosters tile. Still not tested end to end: a live wheel night with a crowned couple and an all-skate
through to the save. The deploy warns that `actions/deploy-pages@v4` runs on a deprecated Node 20.

### 2026-12-06 — 1.1.0: Add folded away, and wheel nights saved whole

The owner's next notes (D-077), aimed at less scrolling:

- **Rosters page:** *+ Add someone* sits beside *Rename or delete* and *Help* (was *What do these
  mean?*); the Add form opens only when tapped, with *Done adding* to fold it again. An empty roster
  opens with it showing.
- **Who's here:** on a roster that already has people, *+ Add a dancer* is a button and the form
  opens only when tapped. A night with no roster, or an empty roster, still opens with the form,
  since adding is the only thing to do.
- **Wheel nights saved whole.** Each couple's challenge and the crowned couple were already kept;
  the all-skate now is too. A saved night shows *Winners* and *All-skate* at the top, and Past nights
  lists show the winners.
- Verified at 375×812: both folds open and close; a sample wheel night (added for the check, then
  removed) shows winners, all-skate and challenges. No page scroll. 192 tests pass (1 new). Not
  verified end to end: crowning and an all-skate on a live wheel night through to the save.

### 2026-12-06 — 1.1.0: WSDC levels on the Rosters page (built, not pushed)

The owner asked to set each dancer's WSDC level on the Rosters page, so it is not typed in every
night (D-076).

- Every dancer on a roster has a level picker under their name: *Lead* for a leader, *Follow* for a
  follower, both for a switch (WSDC levels are per role). *Not set* still counts as Novice (D-061).
- The *Add someone* form has the same picker(s), following the chosen role.
- Levels live on the roster, so every night starts with them, and a fix made during a night still
  goes back to the roster (D-071). They matter only when *Match by division* is on.
- The Add form moved from pinned at the bottom into the top of the scrolling list: pinned, with the
  level row, it left room for about two dancers on a phone.
- Verified at 375×812: a level set on Rosters is saved to the roster; no page scroll. 191 tests pass.

### 2026-12-06 — 1.1.0 revised again: one word, Roster, and the words explained (built, not pushed)

The owner's second round of notes (D-075):

- **"Roster" everywhere, never "group".** The setup tab is *Roster*; *No roster, just tonight*;
  *Save tonight as a roster*; error messages, How it works and the title tiles all match. Saved data
  keeps its old field names (`groupId`, `groupName`), so nothing already stored changes.
- **The Roster tab can make a roster.** *+ New roster* at the bottom of the list: name it, and setup
  moves on to How it runs for it. Renaming, deleting and past nights stay in Rosters.
- **Edit beside each roster** on the Roster tab jumps straight to Who's here for that roster, to set
  who is sitting in and who is out tonight.
- **A pop-up explains the words.** *How a roster works* (Regulars, Pool, Tonight only, Past nights)
  shows once, the first time Rosters or Who's here opens; *What do these mean?* brings it back. It is
  one of the one-time tips, so *reset tips* brings it back too. Each list also has a one-line caption
  under its heading, always shown, not only when empty.
- **Language check across the app.** Besides group to roster: the Quick list screen said *Practice
  list* and *End the practice*; it now says *Quick list* and *End the night*, matching setup and the
  End of the night screen. The Prompt Bank's back button from setup says *Setup*.
- Verified at 375×812: the four tabs, Edit to Who's here, a duplicate roster name refused,
  + New roster (a test roster made and then deleted), the pop-up on first visit, captions, no page
  scroll. 191 tests pass.

### 2026-12-06 — 1.1.0 revised: the owner's first notes (built, not pushed)

The owner tried 1.1.0 in the browser and asked for four things (D-074):

- **Rosters on the title screen**, a bank like the Prompt Bank. Two tabs: *Groups* (create, open,
  rename, hold to delete; inside a group, add someone to Regulars or the Pool, change a role, rename,
  move or take off) and *Past nights*. The title tiles are now two by two on a phone.
- **No "Which group?" screen when there are no groups.** Start a Session goes straight to setup for a
  night with no group; everyone added is tonight's. The separate screen is gone either way.
- **Group is the first setup tab** once a group exists: *Group / How it runs / Who's here / Start*.
  It opens on the group used last; a *No group, just tonight* choice is always there.
- **The end of the night saves the night.** *Save tonight's pairings* (on by default) with a date
  (today by default, editable) keeps the couples, who danced and which regulars sat out, under Past
  nights. A night with no group offers *Save tonight as a group*: a name, and each person to
  Regulars (sits in), Pool (comes now and then) or Don't save.
- Verified at 375×812: no-group night on the Quick list, saved as *Wednesday practice* with one
  dancer in the pool; Past nights shows the date and couples; the group view; a second night on the
  saved group with a regular out and a pool dancer in, saved with that regular as sat out. No page
  scroll. 191 tests pass (6 new for past nights and no-group nights).
- `GroupsScreen.tsx` was renamed to `RostersScreen.tsx` (git mv), since its job changed.

### 2026-12-06 — 1.1.0: saved rosters (built, not pushed)

- **Groups.** *Start a Session* now asks *Which group?* first, every time, so the screen always says
  whose night it is. Each group is a saved roster with **Regulars** and a **Pool**. New groups are
  named on that screen; Edit on a group renames it or deletes it with a press-and-hold.
- **The 1.0 list carries over** the first time 1.1.0 opens: it becomes *My roster*, everyone a
  regular, with the device's division settings as its remembered ones. Birthdays saved on 1.0 are
  dropped (they were always per night). The old storage key is read and left in place, untouched,
  so an older build still finds its list. A 1.0 session running at the moment of the update carries
  on exactly as it was.
- **Who's here replaces the Dancers step.** Regulars start ticked, the pool unticked; tap to change.
  New names are added as *Tonight only*, *Regulars* or *Pool* (an empty group defaults to Regulars,
  so building a list the first time is not a pile of guests). Edit on a dancer renames, moves between
  Regulars and the Pool, or takes them off the roster (confirmed). A new name matching someone in the
  pool offers *Bring them in tonight* instead of only an error.
- **The group remembers How it runs.** Its first night asks as before; after that the answers are
  pre-filled and setup opens on Who's here. Supersedes part of D-015 and D-056 (see D-071).
- **The end-of-night question.** However the night ends, everyone who is not a regular is asked
  about: pool dancers who came (*Back to the pool* / *Make a regular*) and every guest, added at
  check-in or during the night (*Don't save* / *Pool* / *Regulars*). Safe answers are preselected.
  It survives a closed app and comes back first thing. Name and division fixes made during the night
  go back to the roster; a role change does not.
- **Birthdays say they are tonight only**, in the confirm dialog and in How it works.
- **How it works** gains Groups, Who's here and End of the night.
- Verified in the browser at 375×812: carry-over from a seeded 1.0 list, check-in, add/move/bring-in,
  a session started with exactly tonight's dancers, crash resume, the review surviving a reload and
  applying its answers, a second empty group, divisions on. No page scroll anywhere.
- 185 tests pass (22 new: the roster model, the end-of-night logic, the carry-over).

Newest first. Every entry dated.

### 2026-10-24 — 1.0.0: declared

- **1.0.0 is declared.** The code is 0.16.4's; only the version number changed. See D-067.
- **The organizer share guide is regenerated** for 1.0.0, Word and text both, from a script now kept in
  the repo: `npm run share` (`scripts/generate-share-guide.mjs`, `docx` as a dev dependency only).
  The script that made the first version lived in a chat's scratch folder and was lost, which is how
  the guide went stale. It now covers the new setup order, the Quick list and divisions, and stamps
  the version it describes on the first page, so an old copy on Drive says it is old.
- **Handed to a second organizer** to explore now; she expects to run it for real in December.
- **Next is v1.1, saved rosters first, and polish waits for more hands.** See D-068.
- 163 tests pass; the build carries `1.0.0`.

### 2026-10-24 — Documentation audit

A full pass over every doc, the memory notes and the recent chats, checking each against the app as
it stands at 0.16.4. What was stale, and is now fixed:
- **This tracker's status table** still read "7 of 9 shipped, next up 0.8.0". The ladder showed
  0.16.0 as awaiting review; the owner approved and pushed it the same evening.
- **Reversed decisions had no forward pointer.** D-011, D-020, D-036, D-045 and D-046 were each
  superseded later, but only the *later* entry said so — someone reading the original would take it
  as standing. Each now carries a note pointing forward. Nothing was deleted.
- **The PRD** still described the app as pre-first-event, listed the winner, the AllSkate and adding
  a dancer mid-session as "not in v1.0" (all shipped), and said the donate link was pending.
- **The landing copy** said the crown does not exist yet, and undersold what ships today.
- **costs-and-monetization.md** treated donations as hypothetical. They are live.
- **stack.md** did not mention the QR script or the `qrcode` dev dependency.
- **The README** was still Vite's template text — the first thing anyone opening the public repo saw.
- **The organizer share guide** (written 2026-10-05) gave the old setup order and did not know about
  the Quick list. The text version is updated; the .docx is flagged below.

### 2026-10-24 — 0.16.4: How it runs scrolls to the next question

- **Each answer on How it runs brings the next question up.** See D-066.
- Checked in the browser at 375px through both paths, wheel and Quick list, with divisions on:
  each next question landed 8px from the top, and the step bar never moved.

### 2026-10-24 — 0.16.3: setup asks how it runs first

- **The setup steps are now How it runs, Dancers, Start.** Asked for by the owner in a UI
  tweaking pass. See D-065.
- **The *Match by division* toggle moved to How it runs**, so the Dancers step opens straight on
  the add form. The How it works screen now says where to find it.
- **The pinned button's notes were rewritten for the new order** — "Next: Dancers" says
  "Add who is dancing tonight" (and "with their divisions" when that is on).
- Checked in the browser at 375px: both steps, the toggle, and division pickers appearing on the
  Dancers step once it is on. (These notes rode along in the 0.16.2 commit by accident; the code ships here.)

### 2026-10-24 — 0.16.2: the current avatar

- The About page avatar is now v4 (dance shoes and shoe bag). 0.16.1 shipped v3 (sneakers on a
  power line) because v4 had not been saved to the Art folder yet. Same 240px treatment, 46 KB.

### 2026-10-24 — 0.16.1: the right Ko-fi page, the owner on the About page, centered QR codes

- **Fixed: the Ko-fi link went to Ko-fi's homepage.** The handle is `slowjamslabs` (Slow **Jams**
  Labs), not `slowjamlabs`; Ko-fi sends an unknown handle to its homepage instead of an error, so
  it looked like a link that half worked. Found by the owner tapping it on their phone. Supersedes
  the handle in the entry below. QR codes regenerated with `npm run qr`.
- **The owner's avatar replaces the wheel mark on the About page.** The page is about who made
  the app, so it shows them. Shrunk from the 1000px art to 240px (47 KB, sharp at 120px on
  high-density screens) and bundled, so it is precached and appears offline. The title screen
  keeps the wheel.
- **QR codes centered** in their card: stacked one above the other on a phone, side by side on a
  tablet. Checked in the browser at both widths.

### 2026-10-24 — Support goes live: Ko-fi, Venmo, and QR codes (Slow Jam Labs)

- **`KOFI_HANDLE` is set to `slowjamlabs`** in `src/support.ts` *(a typo — corrected to `slowjamslabs` in 0.16.1)*, so the About page's support card
  now renders. The account exists (ko-fi.com/slowjamlabs) and pays out through Stripe, which was
  D-045's condition for filling it in. The note now says card, Apple Pay, or Google Pay (no PayPal
  is connected).
- **`VENMO_HANDLE` is set to `dakota-gibbs`**, as the owner's deliberate choice that D-045 asked
  for: most dancers already have Venmo and it costs nothing. Ko-fi stays listed first because it
  needs no account and shows no real name. A Venmo business profile is the upgrade path if tips
  become regular.
- **QR codes for both links** on the About page, for the room: the operator's tablet shows them
  and a dancer scans with their own phone. Generated at build time by `npm run qr`
  (`scripts/generate-support-qr.mjs`, `qrcode` as a devDependency only) into `src/supportQr.ts`,
  so they render offline and no QR library ships to the browser. Always black on white with a
  quiet zone. `src/support.test.ts` fails if a handle changes without re-running the script.
- **"Coffee" became "boba"** in the labels and About copy, to match the Ko-fi page. Slow Jam Labs
  is the owner's umbrella brand for this and future apps.
- Placement unchanged: the About page only, never the wheel or the projector view (D-045).

### 2026-10-24 — 0.16.0: divisions on the wheel
**Built:** with divisions on, the first spin draws from everyone still owed a couple; the second
wheel shows only partners in the drawn dancer's division group, and the screen says so — *Now
spinning: Followers — Advanced*. Within a group the short side recycles exactly as the whole floor
does without divisions. In Strict, a dancer with no partner in their division stays off the wheel,
and the start-step warning says so in wheel terms (there is no pair-by-hand on the wheel). The
couple count is the sum of each group's larger side. Setup offers Strict or Merge for the wheel;
division order stays Quick list only (D-062).

**Kept safe:** with divisions off, the draw goes down exactly the old path, and all 153 earlier
tests pass unchanged. A session saved by 0.15.0 loads as a plain night rather than being
discarded — the save format was deliberately not bumped.

**Proved:** 80 complete simulated nights (40 seeds, each order), asserting at every landing that the
name resolved is the name the wheel was aimed at, and that every couple is within one division.

**Found while reading, unrelated to divisions — fixed:** re-spinning the *first* name of a pair
picked its index against the pool waiting next, not the pool being re-spun. The winner was always
honest (the reducer clamps), but with uneven pools the wheel could animate to a different segment
than the name announced. The re-spin now sizes against its own list (`respinEntries`).

**Found by looking:** the "last one left" wink said *Only Ann A left* on a division-limited wheel,
which reads as if everyone else had danced. It now says *Ann A is the only Advanced follower here.*

### 2026-10-24 — 0.15.0: practice mode
The owner's new West Philly practice group, and an All-Star's bi-monthly JnJ practice, both wanted
fast pairings without the show. Discussed in full before building; every answer is logged as
D-056 to D-063.

**Built:** the Quick list (every pairing at once, tap to tick off, reshuffle, late arrivals, change
by hand, undo for all of it, survives a crash like a session does); optional divisions on the
roster, one per role; Strict and Merge; division order; a warning on the start step naming anyone
Strict leaves unmatched, with the start turned into a hold; a note naming anyone matched as Novice
by default; a Practice tab in How it works; a first-time tip on the list.

**Found by looking, not by the suite:**
- The first list gave one follower two dances back to back. Allowed by the cycling rule, wrong for a
  practice floor. The top-up now passes over whoever just danced when anyone else is as due; a test
  checks it across 50 seeds.
- Change could silently drop a dancer off the list entirely. It still can — the organizer outranks
  the app — but the sheet now names who would drop off before saving.
- The roster count said 6 couples where divisions made it 5 plus one unmatched. Counted within
  divisions now.
- The setup screen promised the second wheel would filter by division. It does not yet; the screen
  now says the wheel ignores divisions, and the count and warnings only apply to a Quick list.

**Deliberately not done:** divisions on the wheel. Its draw resolves by position in each pool, and
recycling and the end of the night both assume two plain pools; filtering the second wheel touches
all of it. That is the code that runs live nights, so it gets its own slice (0.16.0) rather than
being rushed in here.

**Interpretation to confirm:** with no All-Stars on the roster, Merge folds a lone Champions dancer
into Advanced — "one down" skips empty divisions. *Confirmed by the owner in D-064.*

### 2026-09-23 — 0.14.0: the app explains itself, and the reveal celebrates
- **How it works**, from the title screen: every feature in one line each, in four tabs. Fits a
  standard phone with no scrolling on every tab — the longest overflowed by 11px until its items
  were tightened. The easter eggs are deliberately absent; the birthday jam is listed at the
  owner's choice.
- **One-time tips at the moment they matter.** "Tap the wheel to spin it" before the first spin,
  and "tap to hurry it — double-tap to skip" *during* it. The old tip said "tap again to hurry"
  and disappeared after six seconds, likely before anyone spun, and never mentioned double-tap.
- **Tips can be brought back** — and this is the finding that matters most. Tips are remembered
  per device, and the rehearsal's newcomer used the owner's tablet, which had seen every tip weeks
  earlier. They were very likely shown none, which is why the double-tap stayed a secret. *Show
  the tips again* resets them before a handoff, and touches nothing else. See D-054.
- **The title screen fits one screen.** It overflowed a phone by 203px. Now: one big button, three
  tiles in a row, one line for what is coming, and a wheel mark that takes whatever height is
  left. Checked on a 375×812 phone, a small 360×640 phone and a tablet — no scroll on any.
- **The winner reveal celebrates.** Three staggered bursts, confetti raining across the screen,
  a gold glow, the names popping in one after the other. All behind the names, all finite, all
  off under reduced motion. See D-055.
- Audited clean on the title, every How it works tab, and the open reveal. 130 tests.

#### A bug caught before it shipped: the winner showing through the curtain
To keep confetti behind the names, the names were lifted to `z-index: 1`. The closed curtain had
no layer of its own — so the names would have painted **above** it, and the room would have read
the winner before the reveal. Spotted by reading the change before running it, then confirmed in
the browser both ways: with the fix, the curtain is on top at every point over the names; with it
removed, the names are on top. The curtain now has its own layer above the names, always.


### 2026-09-23 — 0.13.0: the handoff rehearsal's fixes
The handoff rehearsal passed — a friend ran a whole session without being steered, and found both
endings on her own. Everything below is what it and a cold read turned up. See rehearsal Round 4.

- **The lock now owns the back gesture.** It got past the lock in the rehearsal: the back guard
  lived app-wide and had no idea the screen was locked, so it did what it does everywhere — warn,
  then close. Lock state moved up to where the guard lives; while locked, every back press is
  swallowed and the lock screen says why. Verified with three presses in a row, and that back
  behaves normally again after unlocking.
- **Mid-session, back steps back through the app and never out of it** — closing whatever is
  open, then opening Undo, then acting like the ← button. It *opens* the Undo prompt and never
  undoes by itself. Asked for by the owner after the rehearsal. See D-051.
- **Names can be corrected during setup.** The first thing the cold read hit. Same control and
  same checks as renaming mid-session, minus the confirmation. Verified: a duplicate is caught
  case-insensitively, the fix persists, Escape changes nothing.
- **Every box edge now clears 3:1**, up from about 1.5:1. Both testers said boxes were hard to see,
  and the numbers agreed. The border colour keeps its hue and saturation and is only lighter. See
  D-052.
- **The audit checks edges now.** It never did, which is how a failing edge passed every screen
  for weeks. On its first run it caught a regression the new border itself caused — see below.
- **The finished night is a record**: the winners' row is gold and says so, and the AllSkate is
  the night's last line. The cards stay as actions and lead with the result once there is one.
- **The end screen no longer scrolls** — only the list does, inside its own space. Doing that
  exposed a real problem: on a big night the winners' row and the AllSkate could be scrolled out
  of sight on the one screen meant to remember them. So the pinned cards carry the result too.
  See D-053.
- The "optional, both of them" line only shows while it is still an invitation.
- Audited on every session, setup and end-of-night screen with all four checks. 130 tests.

#### Three things caught on the way, all by looking
- **The step circles were filled with the border colour.** Harmless while the border was too dark
  to see; the moment it was raised to be visible, the digits "2" and "3" dropped to 4.21:1. The new
  edge check found it on its first run. A token named for edges now only draws edges.
- **I raised the log rows' fill as part of the contrast fix, and it wasn't the fix.** The end
  screen's rows already had a fill from a more specific rule, so the change only altered the
  in-session log, under a comment that was not true. Reverted; the edge was the real problem.
- **Moving the winner badge into a new line under each couple nearly broke the in-session log**,
  which puts the same challenge line straight into its rows. Caught before applying; the original
  rule keeps its layout and is only overridden inside the new line.


### 2026-09-16 — 0.12.0: the end of the night, tidied
- **The completed session is split by kind**: the two endings are cards that stay on screen, and
  leaving goes behind one quiet *Session options* sheet. Four buttons and two paragraphs became two
  cards and one link. See D-050.
- **Crown a Winner is gold, AllSkate is cyan.** Two colours and two words, so they never read as
  the same control twice, and nothing depends on colour alone.
- **The AllSkate is called what dancers call it.** The button says *AllSkate* and no more; the
  options screen explains what one is, for anyone who needs telling. Owner's note: the room already
  owns the word, so explaining it on the button was explaining their own language back to them.
- **The crowned banner is gone**, absorbed into the card, which now reads *"Winning couple — … —
  show it again"*. That removed a section and two buttons while keeping every path: the card
  replays the curtain, and the curtain's existing way back lands on the picker.
- **Both layouts were built and compared before choosing.** Putting the endings behind the sheet as
  well makes a tidier screen and teaches a first-time operator nothing — a log and one button do
  not say the night has an ending worth reaching for. The rejected one was deleted, not left behind
  a flag.
- **Dead CSS removed** with it: the crowned banner and finale note blocks, orphaned the moment the
  cards took over.
- Contrast measured on the new cyan card, which is a background the palette had not used for text
  before: worst case 7.09:1 against a 4.5 requirement. 130 tests.


### 2026-09-16 — 0.11.0: one last dance
- **The all-skate finale.** One challenge, everybody on the floor, nobody judged. Three ways to
  land on it — **Full Random** across the whole bundle, **Surprise Me** across what is left, and
  **Choose**, which is the only place in the app where a prompt is picked rather than drawn.
- **The reveal is identical however it was landed on**, which is the whole point of offering
  *Choose*. Verified by comparing the rendered markup of a hand-picked finale against a spun one
  with the text stripped out: structurally byte-identical.
- **Offered independently of the crown**, which answers the open question about whether the finale
  comes before or after the reveal — neither is imposed. See D-049.
- **A finale can be redrawn.** *Choose* commits on a single tap, and a mis-tap would otherwise lock
  in the wrong ending with no way back. The curtain already had this escape for the same reason.
- **Exhaustion is handled and says so.** With every challenge danced, *Surprise Me* is disabled and
  the note names the mode that still works rather than leaving a grey button with no explanation.
  Reached in the browser by setting nineteen challenges aside, not just reasoned about.
- **The copy was wrong at the boundaries** — a one-challenge bundle read "Spins across all 1".
  Fixed for both the deck and the unused pool.
- **The spin lives in the component, not the reducer.** A finale is not a phase of the night: the
  session is already complete, and threading a new phase through would change what "complete" means
  for the wake lock, for restoring a session, and for every screen that asks. Only the result is
  session state.
- Session schema 7. 130 tests. Audited clean on all three finale screens.

#### A test that was passing without testing anything
`runSession`, the helper that runs a session to completion, never drew a challenge. With prompts
**off** that is correct and every existing test using it was fine. With prompts **on**,
`nextCouple` is refused at the 'pair' phase, so the loop spun out against its guard and quietly
handed back a session that had never finished — and a new test asserting "the finale is kept apart
from the log" passed while doing nothing at all.

The helper now draws a challenge when the session uses them, and **asserts it reached 'complete'**
before returning. A helper that silently hands back the wrong thing is worse than one that throws;
this is the same lesson as [verifying in the browser](rehearsal.md), arriving from the other
direction — the suite was green and one of its tests was empty.


### 2026-08-31 — 0.10.0: the night gets an ending
- **A winner can be crowned**, and the night finally finishes rather than just stopping. The
  operator picks a couple from the session's own list, brings down a curtain, and reveals when the
  room is ready. This is v1.2's headline feature arriving before 1.0.0 is declared — see D-048.
- **The curtain comes after the choice, not before it**, which answers both of v1.2's open
  questions at once. See D-047.
- **Crowning is offered, never owed.** It is one option on a finished session, and a night that
  ends with no winner is a complete night, not an incomplete one.
- **Only a couple that actually danced can win.** The crown is stored as a position in the session
  log, so it cannot disagree with the record. Crowning before everyone has danced is refused by the
  reducer, not just hidden by the screen.
- **Reversible everywhere.** The crown can be moved or taken back, Undo reaches it, and backing out
  of the curtain commits nothing. Replaying a reveal for the couple already crowned dispatches
  nothing, so Undo never offers a step that would appear to do nothing.
- **Curtain contrast measured by hand** and recorded in the audit script. The sweep walks straight
  past a gradient panel and lands on the page background, so it would have passed the curtain
  without ever looking at it: gold on the lightest fold is 3.61:1 (large text, needs 3:1), and the
  escape link was 4.63:1 — over the line but not by enough to survive the highlight stripes, so it
  is backed and now measures about 9:1.
- Session schema 6. 124 tests. Audited clean on the crowned session, the picker and the curtain.


### 2026-08-31 — Documentation sweep, and the dates were wrong
- **Corrected five build-log dates.** Everything from the first real event onward was dated around
  2026-09-08; git says those commits landed 2026-08-30 and 08-31. The log had drifted about nine
  days into the future. Git is the authoritative record of when a version shipped and the log now
  matches it.
- **The date of the event itself was wrong too, and was asked rather than guessed.** Three docs
  said it ran 2026-09-02, which was impossible: its findings were committed on 2026-08-30. The
  owner confirms **2026-08-26** — the same evening 0.8.x shipped, which is very likely how the
  drift started. Corrected everywhere. A fabricated date in the record would have been worse than
  a known gap in it.
- **Version ladder brought up to date.** 0.8.0 marked shipped, the unplanned 0.9.x series recorded
  with why it exists, and 1.0.0 marked as waiting on the handoff rehearsal rather than not started.
- **Both first-event blockers are closed** — B1 (no undo) by 0.9.0's undo stack, B2 (no way to add
  a late arrival) by mid-session add. Recorded here because the ladder previously implied 1.0.0 was
  blocked on them.
- **Second cold read, same colleague** (see rehearsal Round 3): the staged setup and the
  no-scrolling session screen both landed. One new finding — the About page reads as wordy — logged
  as a watch item rather than acted on, at the owner's direction.
- **The handoff rehearsal is scoped**: a dancer, on the owner's tablet, with a roster already
  loaded. That choice takes **roster transfer (F3) off the path to 1.0.0** — it stays a real
  finding from the event, but it is workflow convenience, not a blocker.


### 2026-08-31 — 0.9.5: an About page, and setup in three steps
- **An About page**, shown once on the first launch after installing and permanently under
  **About** on the title screen. Says who made the app, that nothing about an event leaves the
  device, and where to chip in. See D-045.
- **Donation links are unset and live in one file** (`src/support.ts`). Ko-fi is the intended
  destination; until the account exists the page says there is nothing to take yet rather than
  offering a dead button.
- **Setting up is three steps** — Dancers, How it runs, Start — with a pinned step bar and a
  pinned primary button, and a summary before anything is committed. This answers the cold-read
  finding from the first real event. See D-046.
- **Pinning the add form as well was tried and undone.** On a 375px phone the form and the counts
  come to 614px against the 577px the panel has, which left the list of names six pixels tall.
  Caught in the browser, not by the tests.
- **`.shell` is now `position: relative`.** `.visually-hidden` is absolutely positioned, so
  without an anchor its containing block is the page itself: the screen-reader labels buried down
  a long dancer list escaped the shell's `overflow: hidden` and stretched the document by 635px,
  which let the "pinned" header be scrolled away. The session screen carried the same latent bug
  and simply never overflowed far enough to show it.
- Audited clean — touch targets, accessible names and contrast — on title, About and all three
  setup steps, at phone and tablet size. 117 tests still passing.


### 2026-08-30 — 0.9.4: redraw actually spins, and bundles say where they are
- **Redrawing a challenge spins the wheel again** — it did not before. The wheel is unmounted while
  a couple dances, so a spin started from that screen remounted it *already at* the target angle and
  animated nothing. The wheel now animates from where it was, carried in state, however it got
  there. See D-044.
- **The replaced challenge comes off the wheel**, so a redraw visibly offers something else instead
  of passing over a segment it cannot land on. It returns to circulation when the couple is
  committed — it was never danced.
- **Prompt draws are now by id rather than by list position** (D-044). Aiming at one list and
  resolving against another is precisely what hung the wheel in 0.5.0, and filtering the redraw pool
  would have set that trap again.
- **The roster screen says which bundle is in play**, how many challenges are in it, and offers
  **Edit bundles** straight into the Prompt Bank — returning to the roster rather than the title.
- **The Prompt Bank leads with what is in use**: a banner, an **In use** badge on the bundle, and a
  clearer confirmation on the selected one.
- **"All prompts" is now "View all Prompts"** and can also be selected, drawing from every bundle at
  once — with a caution that it mixes the rewritten wording with the archived original and would
  make the comparison unreadable. Using **Use all** there now says plainly that all 40 are in play.


### 2026-08-30 — 0.9.3: the prompts rewritten, the originals archived
- **All 20 prompts rewritten** to invite rather than demand: *as many as you can* and *as little as
  you can* in place of *every* and *must*. The event proved the originals too strict —
  **Anchor Detective** demanded every anchor differ and was softened out loud mid-dance; it is now
  **Anchor Hunt**.
- **Guards only where a prompt is exploitable**, which was the owner's own rule. Three needed one:
  *Small World* (standing still is very small), *One Hand* (never connecting is not one-handed), and
  *Slow Motion* (stopping is not slow). Everything else left open.
- **Names shortened**, and this fixed a second complaint for free: a full 20-prompt wheel now shows
  **zero truncated names**, which is what the cold read disliked. The vertical reel is no longer
  urgent.
- **The original deck is archived, not deleted** — selectable in the Prompt Bank as *Westie Pack
  (original)*. Choosing a bundle sets what the next session draws from, so the rewrite can be tested
  against the original on real nights rather than taken on faith.
- **[prompts.md](prompts.md) created**: every deck in full, the three writing rules, a
  prompt-by-prompt account of what changed and why, and a deck history. Nothing is ever deleted
  from it.


### 2026-08-30 — 0.9.0 / 0.9.1 / 0.9.2: everything the first event asked for
Three versions in one sitting, all driven by [rehearsal.md § Round 2](rehearsal.md).

**0.9.0 — recovery.** Undo through anything, restoring session and roster together (D-037). Add a
dancer mid-session. Re-spin moved clear of the primary button and confirmed. A screen lock for
pocketing the device.

**0.9.1 — one screen.** The session no longer scrolls: only Undo and Lock keep a place beside the
wheel, everything else moved to a Tools sheet. The wheel is front and centre — the "tap to spin"
hint had been sitting beside it, knocking it off centre, and is now a one-time toast. The dance
hold drops the wheel entirely and gives the screen to the couple and the challenge. Tapping a
spinning wheel races it to its result rather than cutting there; double-tap still skips. Undo,
re-spin and redraw all confirm; Edit dancers gained a Role button.

**0.9.2 — the dance hold protects itself.** The lock overlay looked so much like the dance hold
that the two were indistinguishable, which is worse than useless on a cast screen. Advancing is now
a **press and hold**, so nothing there can be triggered by accident, and the lock is not offered on
that screen at all. See D-041.


### 2026-08-30 — First real event: it worked, and it produced a backlog
The app ran a real Jack & Jill on 2026-08-26. **The core loop did its job**, the cast to the TV drew
good reactions, and the birthday jamboree landed. Full findings in
[rehearsal.md § Round 2](rehearsal.md).

**Two things broke the night:**
- **A pocket press re-spun a follower mid-prompt**, wrecking the draw order. Repairing it via
  *Edit dancers* removed that follower from the session entirely, with **no way to undo and no way
  to put them back**. The night ended with an improvised second session.
- **Two dancers arrived who were not on the roster**, and could not be added mid-session.

**Two things the app got wrong about its own users:**
- **Almost everyone tapped the wheel rather than the Spin button** — dancers as well as the
  operator. The operator deliberately handed the device around so the *drawn follower* spun for
  their leader and the leader spun for the prompt, which is a better ritual than the one designed
  for, and makes the wheel the obvious control.
- **A non-dancer expected the spinning wheel to stop when tapped.**

**The prompts were too strict.** *Anchor Detective* was softened out loud mid-event. Wanted
throughout: creative-expression framing — *as many as you can*, *with as little as you can* — with
hard limits only where a prompt is exploitable.

**Also raised:** too much scrolling and a wish for tabs and staged setup; names cut off on the
challenge wheel and a suggestion of a vertical Price-is-Right reel; no way to move a roster between
phone and tablet; a wish to cast from the tablet but drive from the phone; an About page with a
donate option; and — unprompted — that the app has obvious uses beyond dance.

**Section 7, the handoff test, is still outstanding.** The operator ran the whole night alone.

Triage and scope decisions to follow. No code changed on this entry.

### 2026-08-26 — 0.8.3: one jam for every birthday
- **Several birthday dancers are now jammed together.** The jam fires at whichever of them the
  wheel reaches first, names them all — *"Happy Birthday Dakota G and Zoe K!"* — and drawing the
  others later does not stop the night again. Owner's idea, and better than the per-dancer jam that
  shipped in 0.8.2: one interruption instead of several, and everybody celebrated at once.
- Name lists read the way they would be said aloud: *"A"*, *"A and B"*, *"A, B and C"*.
- Session schema bumped to **v3**.
- **113 tests.** Verified in the browser with two birthday dancers, one in each pool: the jam fired
  on the first draw naming both, resumed correctly, and stayed silent when the second was drawn.

### 2026-08-26 — 0.8.2: the birthday jamboree, and a real fix to the back guard
- **The back guard was broken after the first use.** Closing the app consumed its history guard, and
  Android brought the same page back rather than reloading it — so no mount effect ran, no guard was
  pushed, and the next back closed the app instantly with no warning. Caught on a real device, which
  is the only place it could have been caught. Fixed by re-arming on visibility, not just on mount.
  See D-036.
- **The birthday jamboree added** (D-035) for the owner's birthday event. Long-press a name in the
  roster to mark the birthday dancer; when they are drawn — whichever spin, whichever role — the
  session stops for a party popper and a birthday jam, then picks up exactly where it left off.
- Session schema bumped to **v2**, so a session saved by an older build is discarded rather than
  restored without the new fields.
- **111 tests**, ten of them covering the jamboree across both spins, both roles, both spin orders,
  prompts on and off, recycling, and interruption.

### 2026-08-26 — Documentation sweep
Checked every document against what the app actually is at 0.8.1, rather than what it was planned
to be. Four were stale:

- **[app-store-description.md](app-store-description.md) promised features that do not exist.** It
  was written before the v1.0 scope was cut and described the winner, the audience vote and the
  theatre curtain — all v1.2/v1.3. Its own notes claimed "every claim is one the product actually
  makes", which had quietly stopped being true. Now split into **v1.0 copy that is true today** and
  **finished-product copy held until v1.3**, with a list of claims to keep out until the version
  that delivers them ships.
- **[prd.md](prd.md)** still said "scoped and ready to build". v1.0 is built and deployed.
- **[stack.md](stack.md)** still said "recommended, pending setup", with setup steps written as
  to-dos. All three are done; marked as such.
- Dates corrected across intent, prd, stack and costs.

**The lesson, recorded because it will recur:** the store copy went stale because it was written
against the product's *vision* while the build shipped against its *scope*. Marketing copy now
carries a version number, not just a date.

### 2026-08-26 — 0.8.1: rehearsal round 1 findings
**Sections 1–6 and 8 of the rehearsal passed on both a Samsung phone and a Samsung tablet.**
Installed cleanly as a real app, ran with the network off, survived being swiped away mid-session,
held the screen awake through a dance, and cast acceptably.

Two findings, both acted on:
- **A stray back gesture closed the app.** Fixed — see D-033. The session always survived it, so
  nothing was ever lost, but relaunching while a room waits is precisely the interruption this app
  exists to prevent.
- **The tablet rotates into landscape and the phone does not.** Not a fault, and the owner prefers
  it that way. This **corrects a documented constraint that was wrong** — see D-034.

Still outstanding: **section 7 (the handoff test)** and **section 9 (a realistic full run)**, plus a
real event. That event will produce more evidence in one night than every check so far combined.

### 2026-08-26 — 0.8.0 started: device rehearsal
- Confirmed the deployed app meets Android Chrome's install criteria before handing it over:
  HTTPS, valid manifest (standalone, portrait, 192 + 512 + maskable icons), service worker
  serving, every asset returning 200.
- **[rehearsal.md](rehearsal.md) written** — install steps for Samsung Android plus a nine-part
  checklist covering touch, readability, wake lock, offline, interruption, casting, and a full
  realistic run.
- **The handoff test is the one that matters**: give the tablet to somebody who has never seen the
  app, say nothing, and find out whether the screen explains itself. Everything in the design
  principles builds to that, and it is the only part no amount of desktop verification could reach.
- Chrome is specified over Samsung Internet: Chrome installs a real WebAPK, which is what makes the
  portrait lock and fullscreen launch behave.
- Now with the owner. Findings return here as decision entries.

### 2026-08-26 — 0.7.0 shipped: principles pass
Audited **eleven screens and panels** — title, prompt bank, roster, session ready / drawn / pair /
dance hold / complete, options panel, confirm dialog, session log — against the design principles.
`scripts/audit-screens.js` keeps the sweep repeatable for the screens v1.1 adds.

**Measured, not eyeballed.** Three findings, all fixed:
- **`--text-faint` failed contrast** wherever secondary text sits on a raised surface — 3.86:1
  against a 4.5 requirement. Raised to `#a89ec6` (7.1 / 6.4 / 5.6 across the three surfaces). Fixed
  at the token, so every screen benefited at once rather than being patched one at a time.
- **The log button read "Danced: 1"** — a bare count that never said it opened anything. Now
  "View log · 1".
- **The wheel called itself a wheel of "names"** even while showing challenges.

**One risk the audit implied rather than found** — see D-032. The spin ended only on
`transitionend`, an event that does not always arrive.

**After fixes: zero failures** across every screen and panel — no touch target under 44px, no
unlabelled control, no text below its contrast requirement. Wheel labels were checked separately
(SVG fills rather than colours): worst case 4.62:1 on indigo, so every name clears AA.

**What the audit could not check:** whether a screen explains itself to someone who just picked up
the tablet. That was read, not measured, and it is the principle that matters most.

### 2026-08-26 — 0.6.0 shipped: persistence
- **The session survives.** Saved on every state change, restored on launch, cleared only when the
  session ends. Crash recovery and tablet handoff are the same mechanism, as D-005 promised.
- **Verified in the browser**, not just in tests: a reload mid-session came back on Couple 2 of 4
  with the drawn leader still under the pointer and the logged couple's challenge intact.
- **An interrupted spin is rolled back, not resolved.** See D-030 — this was the case worth building
  the version around.
- Stored under a **schema version**. A session written by an older build is discarded rather than
  restored into a crash on launch.
- **A restored session says so on screen** and can be dismissed. Whoever is holding the tablet may
  not be the person who put it down.
- **Storage failure is now surfaced** — closing the silent-failure issue logged in 0.2.0. Verified
  by simulating a quota error: a persistent banner appears rather than the app implying the night
  is safe.
- **101 tests.**

### 2026-08-25 — 0.5.1: the Prompt Bank
- **Prompt Bank** on the title screen: every challenge with its full description, grouped by bundle.
  The built-in 20 are now the **Westie Starter Pack**.
- **Set prompts aside.** Anything set aside stays off the wheel until put back, persists on the
  device, and applies to every future session. Verified end to end: setting three aside showed
  "17 of 20" on the title screen and the roster, and produced a 17-segment prompt wheel.
- Set-aside state is carried three ways — a dashed edge, a struck-through name, and the button's
  own words — so it survives a colour-blind palette and a dim room.
- With everything set aside, the roster screen **disables the prompts-on option and says why**,
  rather than starting a session that cannot draw anything.
- **Custom bundles deferred to v1.1.** See D-029.

### 2026-08-25 — 0.5.0 shipped: prompts
- **A 20-prompt West Coast Swing starter deck**, read-only in v1.0. Every prompt is a constraint on
  *how* to dance rather than a demand for a specific move, so a dancer is never stuck because they
  have not learned a pattern — it works at a social with mixed levels.
- **Prompts on/off is asked during setup and the session will not start until it is answered**
  (D-015). The button says why it is disabled rather than just being grey.
- A couple is drawn, then their challenge. The dance hold shows the couple, then the challenge name
  in accent, then the description — sized for the **dancers reading it from the floor**, which is
  who it is actually for.
- Prompts do not repeat within a session. Exhaustion is announced **before** the deck starts over.
- "Draw a different challenge" is guaranteed to give a different one.

Two bugs found and fixed, both the same class — see D-028:
- **The spin was aimed at the wrong pool**, and could hang the wheel forever. Shipped in 0.4.0.
- **The drawn prompt vanished from the wheel** the instant it landed, and the wheel reverted to a
  dancer pool mid-dance.

**96 tests.**

### 2026-08-25 — 0.4.0 shipped: the loop
This is the version where it stops being a wheel and becomes the product.

- **The session is a reducer** (D-005). The whole session is one serialisable value, which is what
  makes crash recovery and tablet handoff in 0.6.0 the same mechanism rather than three features.
- Two spins make a couple; the **dance hold** holds until `Next couple`, with no timer.
- **Recycling works and announces itself** — verified live with 4 leaders and 2 followers: all four
  leaders danced exactly once, both followers danced twice, and no couple repeated.
- **Spin order** is chosen on the roster screen, including "let the app decide", and locked for the
  session (resolving the deviation logged in 0.2.0).
- **Session log** is a slide-up panel, per D-016.
- **Screen wake lock** holds the display awake through the dance hold. See D-026.
- D-017's wink is in: a pool down to one name still spins, and the copy is in on the joke.
- **85 tests**, including the no-repeat guarantee asserted across randomised sessions in seven pool
  shapes and both spin orders.

Two bugs found by looking at the screen, not by reasoning about it (see D-027):
- The landed name **vanished from the wheel the instant it landed**.
- The pool label claimed one pool while the wheel showed the other.

### 2026-08-25 — 0.3.1: pointer direction, Options panel, roster model
- **The pointer now points down at the name it has landed on**, rather than away from it. Fixed in
  all three places it is drawn — the wheel, the title-screen mark, and the favicon. The generated
  PNG icons already pointed down, so the set is finally consistent.
- **Options — edit dancers**, reachable under the spin label. Rename or remove any dancer without
  leaving the wheel.
  - **Every change is confirmed**, and the confirmation says what will happen: a rename spells out
    the before and after; a removal states what it does to the pools ("that leaves 4 leaders and
    3 followers, so the shorter pool will be recycled").
  - Renames are validated like any name — a duplicate is rejected, checked against everyone
    *except* the dancer being renamed, so re-saving an unchanged name is not a clash with itself.
  - Editing clears any landed result, because the pools have changed underneath it.
  - The panel and its dialogs can always be escaped — Cancel, Escape, or tapping outside. "No modal
    traps" matters most here, since Options is reachable mid-session when the tablet may change hands.
- **The roster model is now defined** in the PRD. See D-023.
- Follow-up tweak: the button reads simply **Edit dancers**, sits directly beneath the pool toggle
  and spans the same width, reading as one control group. Slimmed to 44px so it stays visually
  secondary to the spin. That is below the app's own 56px target but at the accepted floor, and it
  is not a control anyone reaches for mid-spin — noted as a deliberate exception, not an oversight.
- Verified in the browser: cancel leaves the roster untouched, confirm applies, a duplicate rename
  is rejected, and the pool warning is arithmetically correct.

### 2026-08-25 — 0.3.0 shipped: the wheel
- **The wheel is honest.** `pickIndex` chooses the winner at random *first*; `planSpin` then aims
  the animation at it. Nothing is steered or filtered — intent.md § Enduring constraints.
- Verified in the browser across three consecutive spins that the name shown always matches the
  segment physically under the pointer. Tests assert the same for every pool size 1–20, at both
  extremes of the landing jitter, from any starting rotation.
- Always turns forward by at least five full revolutions, so a spin looks like a spin even when
  the winner is where the wheel already sat.
- **Pool label is always on screen** — *Now spinning: Leaders*. It is the one fact a second
  operator picking up the tablet cannot infer from anything else.
- Re-spin present, worded as the mechanic actually behaves: "puts {name} back in the pool and
  draws again."
- `buildPools` extracted as the **single source of switch assignment**, resolving the drift risk
  logged in 0.2.0. The roster's projection and the session's real assignment are now the same code,
  with a test asserting they agree.
- Two rendering bugs found and fixed by looking at it (see D-022):
  - Labels on the left half rendered **upside down**.
  - A single long name shrank **every** label on the wheel.
- 0.3.0 is a wheel harness, not the session: it spins one pool at a time and has no couples,
  prompts or draw state. That arrives in 0.4.0.
- **57 tests.** The suite earned itself during this version — a refactor silently deleted
  `adviseOnSize` and six failing tests caught it immediately.

### 2026-08-25 — 0.2.0 shipped: the roster
- Title screen now leads somewhere: **Start a Session** opens the roster and reports how many
  dancers are already saved.
- **Name rules enforced at entry, with the reason shown.** A single first name is rejected
  ("Sarah" cannot be told apart on a wheel); duplicates are caught case- and whitespace-insensitively;
  numbered disambiguation ("Sarah M 2") is offered in the error text rather than left for the
  operator to invent.
- **Switch balancing is projected live** while the roster is built, so the operator sees the shape
  of the event before it starts — 3 leaders + 3 followers + 2 switches reads as "4 couples", with a
  note that it dances as 4 and 4.
- **Event-size guidance is stated, not enforced.** Below three couples, past five, past ten — each
  band gets a plain-language reason rather than a blocked button. The app teaches the format.
- Roster persists to `localStorage` under the versioned key `jnj:v1:roster`, saved on every change.
- **24 unit tests** cover the switch balancing and the validation rules (D-007) — including that
  no dancer is ever lost or invented while balancing, and that balancing is deterministic.
- Fixed during review: a duplicate-name error echoed the operator's typing ("sarah m") instead of
  the name already on the roster ("Sarah M"). Regression test added.
- Two decisions taken while building: D-020 (name length cap) and D-021 (no service worker in dev).

### 2026-08-25 — 0.1.0 shipped: scaffold, PWA shell, deploy pipeline
**Live: https://gdakota222.github.io/jnj-wheel-spinner/**

- Vite 8 + React 19 + TypeScript 6, `vite-plugin-pwa` 1.3 (Workbox).
- **The riskiest unknown is now proven** (D-012): the app builds, deploys to Pages over HTTPS,
  registers a service worker, precaches 12 files, and reports "Ready to run offline."
- Base path `/jnj-wheel-spinner/` verified against the real deploy, not just locally — assets,
  manifest, and service-worker scope all resolve. This is the failure mode that produces a blank
  white page on Pages, so it was checked live before moving on.
- Theme tokens live in `src/styles/theme.css` as CSS custom properties. A static SVG wheel
  (`WheelMark.tsx`) colours its segments from those variables, proving the mechanism D-004 depends
  on before the real wheel is built in 0.3.0.
- Icons are **generated from code**, not committed as binaries. See D-019.
- GitHub Actions deploys on every push to `main`; the `pages` concurrency group cancels superseded
  runs, which is why the first of two rapid pushes shows as cancelled.
- Accessibility baseline honoured from the first screen, per principle 4: 56px minimum touch
  targets, `prefers-reduced-motion` respected, focus rings, and unavailable menu items that say
  *why* in words rather than relying on being greyed out.
- Known non-blocker: GitHub warns that several official actions still target Node 20. Warning only.
- **Reviewed in the browser pane and approved by the owner — palette included.** The segment
  colours now in `theme.css` are therefore the reference the colour-blind palettes (v1.1) have to
  stay recognisable against: those alternates adjust hues for distinguishability, they do not
  redesign the look. The approved default is the thing being preserved.

### 2026-08-25 — Repository live
- Created **[gdakota222/jnj-wheel-spinner](https://github.com/gdakota222/jnj-wheel-spinner)** —
  public, per D-008. Docs committed and pushed as the first commit.
- Deploy target now fixed: **https://gdakota222.github.io/jnj-wheel-spinner/**, which sets the
  Vite `base` to `/jnj-wheel-spinner/`. Getting that wrong is the classic cause of a Pages deploy
  that serves a blank page with 404s on every asset, so it is set at scaffold time, not after.
- Commit identity uses GitHub's `noreply` address rather than a personal one. See D-018.
- `.claude/settings.local.json` untracked and gitignored — machine-local, and it embeds local
  user paths that don't belong in a public repo.

### 2026-08-25 — Toolchain ready
- **Node.js v24.19.0** installed (npm 11.17.0, npx 11.17.0). Node 24 is the current LTS line;
  Vite and React 19 are supported on it.
- Friction, since resolved: the session had inherited its environment before the install, so
  `node` did not resolve on its PATH. **Claude Code restarted; `node` and `npm` now resolve
  natively.** Worth remembering for any future tool install — a restart is required for the
  session to see it.
- **Nothing is blocking 0.1.0.**

### 2026-08-25 — v1.0 fully specified
- Resolved the last three open questions for v1.0. See D-015, D-016, D-017.
- **v1.0 has no unanswered questions.** Ready to build.

### 2026-08-25 — Cost posture and asset licensing
- Confirmed the whole stack is free; documented current and future costs in
  **[costs-and-monetization.md](costs-and-monetization.md)** (new).
- Recorded monetization as a possible future with no model chosen. See D-013.
- Set the **CC0-only asset rule** for the sloth theme. See D-014.
- Added a commercial-intent section to [intent.md](intent.md) and flagged the one permanent
  non-goal that monetization would put under pressure.
- **Original OneDrive folder still present** — locked by another process (likely OneDrive sync).
  Safe to delete manually at any time; the live project is `C:\dev\jnj-wheel-spinner`.

### 2026-08-25 — Project setup
- Confirmed git present (2.55.0). **Node.js not installed** — owner installing.
- **Moved the project out of OneDrive** to `C:\dev\jnj-wheel-spinner` (see D-009).
  - The in-place move failed — the shell's own working directory held the folder open. Copied,
    switched the session's directory, then removed the original.
- Created this tracker.
- Documentation set now complete for v1.0: intent, PRD, stack, tracker.

### 2026-08-24 — Documentation restructure
- Split the single 650-line intent doc into **[intent.md](intent.md)** (why — stable) and
  **[prd.md](prd.md)** (what gets built — versioned). See D-001.
- Defined the **v1.0–v2.0 roadmap** and MVP scope. See D-002, D-010, D-011.
- Chose the **stack**. See D-003 through D-008.

### Earlier — Product definition
- Product interview conducted across several sessions; every v1.0 decision captured in the PRD.
- Marketing/store copy drafted at [app-store-description.md](app-store-description.md).

---

## Decision log

Numbered, permanent, and superseded rather than deleted.

### D-001 — Split intent from requirements
**Decision:** `intent.md` holds the enduring *why*; `prd.md` holds versioned *what*.
**Reasoning:** the original doc had become a spec wearing a vision doc's clothes, which made it
impossible to tell which parts were negotiable. Principles and non-goals should push back on a new
feature; feature specs shouldn't. The split lets the PRD churn freely while intent stays stable.

### D-002 — Version ordering: self-sufficiency before spectacle
**Decision:** v1.1 (deck authoring, saved rosters, Options) ships before v1.2 (the winner/ending).
**Reasoning:** a tool that needs a code editor to add a prompt isn't finished, and authoring costs
a fraction of the winner flow. Also splits the winner across v1.2 (Mode A — operator picks) and
v1.3 (audience ranked vote), because Mode A closes the "night has no ending" hole for roughly a
tenth of the cost of Borda counting, tie resolution, ballot handoff and the mirroring problem.

### D-003 — Vite + React + TypeScript
**Decision:** mainstream over clever.
**Reasoning:** the working model is Claude writes, owner reviews. When the owner searches for an
answer without Claude present, the answer needs to exist — React has the most documentation by a
wide margin. TypeScript catches state-machine mistakes that would otherwise surface mid-event.

### D-004 — SVG wheel, not canvas
**Decision:** render the wheel as inline SVG with a CSS transform for the spin.
**Reasoning:** at ≤20 names, names can be real `<text>` elements — legible to assistive tech and
styleable by CSS custom property, which makes both the sloth theme and the color-blind palettes a
variable swap rather than a redraw. That satisfies the accessibility principle for free. Canvas
only wins at hundreds of segments, which the 10-couple ceiling rules out permanently.

### D-005 — One reducer for session state
**Decision:** model the session as a state machine in a single `useReducer`. No state library.
**Reasoning:** persistence falls out for free — serialize after every dispatch and crash recovery,
tablet handoff, and resume-where-you-left-off become the same three lines instead of three
features. Redux or Zustand would add ceremony without adding capability at this size.

### D-006 — localStorage, not IndexedDB
**Decision:** localStorage with a versioned key.
**Reasoning:** the data is tiny and synchronous writes make "persist on every state change"
trivial. IndexedDB earns its complexity only with blobs, which v1 has none of.
**Revisit if:** sloth-mode artwork or audio (v1.5) ends up stored rather than bundled.

### D-007 — Tests only on the pairing logic
**Decision:** Vitest for pool draining, recycling, switch balancing, and the no-repeat invariant.
Nothing else in v1.
**Reasoning:** most of the app is visual and best verified by looking at it. The pairing logic is
the opposite — its invariants stay invisible until they fail in front of a room.

### D-008 — Static-hosted PWA, public repo
**Decision:** GitHub Pages from a public repository; install via Add to Home Screen.
**Reasoning:** free, git-native, and no backend. Pages requires a paid plan for *private* repos;
the app contains nothing sensitive, so public keeps it free. Cloudflare Pages or Netlify are the
fallbacks if the repo ever needs to be private.
**Note:** "no server" means no backend — it does not mean no hosting. HTTPS is required once to
install, and again for each update. Never during an event.

### D-009 — Move the project out of OneDrive
**Decision:** relocated to `C:\dev\jnj-wheel-spinner`; git and GitHub provide backup.
**Reasoning:** `npm install` creates tens of thousands of files in `node_modules` and OneDrive
tries to sync every one — slow installs, file-lock errors mid-build, occasionally a corrupted
dependency tree. OneDrive offers no reliable way to exclude a nested folder. Git versions the
project better than OneDrive does anyway.

### D-010 — Prompts stay in the MVP
**Decision:** v1.0 includes the prompt wheel with built-in, read-only decks.
**Reasoning:** the wheel component is built regardless, so feeding it prompt names instead of
dancer names is nearly free. The expensive parts are *authoring* and *sharing*, which are deferred.
This buys half the product's personality for very little work — and since the owner is also the
developer, deck contents can be edited in source before an event.

### D-011 — The winner feature is cut from the MVP
**Decision:** no winner, vote, tie resolution, sudden death, or curtain in v1.0.
**Reasoning:** by a wide margin the most complex thing in the product, and the spec itself marks it
optional and off by default. Building it after a real event means building it with real knowledge.
**Accepted cost:** the night loses its ending in v1.0, closed by the operator announcing a winner
out loud — which is what happens today anyway. This is the largest experiential hole in the MVP and
is accepted knowingly.

> **Superseded by D-048** (2026-08-31): the ending shipped early as 0.10.0, before 1.0.0 was
> declared. The reasoning above held for the MVP that went to the first event.

### D-012 — Prove the deployment pipeline before building features
**Decision:** 0.1.0 is a deployed, installable, offline-capable blank app.
**Reasoning:** service workers, HTTPS install, and offline caching are the riskiest unknowns in the
project and everything depends on them. Finding a problem there against a blank page costs an
afternoon; finding it after five features costs a rebuild.

### D-013 — Free now, monetization possible later, nothing built for it
**Decision:** the project stays free end to end (public repo, GitHub Pages, open-source tooling).
Monetization is recorded as a possible future with **no model chosen and nothing built toward it.**
**Reasoning:** building for a business that may never exist is how a working tool becomes a worse
one. The two facts worth knowing early are recorded instead: hosting stays free at any realistic
scale, and **charging money is an architecture decision rather than a pricing one** — donations and
a one-time app-store purchase preserve the current no-server design, while anything
subscription-shaped requires accounts and a backend, reopening a stated non-goal.
**See:** [costs-and-monetization.md](costs-and-monetization.md).

### D-014 — CC0-only assets for the sloth theme
**Decision:** v1.5 artwork and sound use free assets under **CC0 or equivalently permissive
licenses only**. Non-commercial (CC-BY-NC) assets are forbidden outright. Paid/commissioned art
remains an open door.
**Reasoning:** the risk is licensing, not cost. NC-licensed assets are free today and illegal the
moment the app earns anything — which would mean re-illustrating the entire theme. CC0 costs
nothing extra now and closes that trap permanently. A credits/licensing file is kept in the repo
from the first asset onward, because reconstructing provenance afterward is miserable.
**Roadblock noted:** commissioned artwork needs an explicit written commercial-use license agreed
**before** payment, or it lands the project in the same position as an NC asset.

### D-015 — Prompts on/off is asked during setup, not defaulted

> **Partly superseded by D-071** (2026-12-06): asked on a group's first night, then remembered for
> that group and pre-filled. The Start summary keeps the answer visible.

**Decision:** an explicit on/off control on the roster screen before the session starts.
**Reasoning:** a default set the wrong way is only discovered mid-session, when changing it is
disruptive. Asking costs one tap, and makes the prompt feature **visible to a second organizer who
has never seen the app** — which a buried toggle would not.

### D-016 — Session log is a slide-up panel, not a screen
**Decision:** tap to open over the wheel, tap to dismiss. Never a navigation destination.
**Reasoning:** a separate screen is one more place the tablet can be put down. Whoever picks it up
would find a log instead of the wheel with no idea what they were looking at — a direct violation
of the self-describing principle at the moment it matters most.
**Held in reserve:** if the panel crowds the portrait layout in real use, moving the log to its own
screen is the fallback. If it moves, the handoff problem must be *solved*, not accepted.

### D-017 — The last dancer still gets a spin, with a wink
**Decision:** when a pool is down to one name, the wheel spins anyway, with distinct copy and a
spin that plays on the inevitability.
**Reasoning:** the room has learned the session's rhythm over the whole night; skipping the final
spin would land as a bug rather than as efficiency. Everyone already knows who it is, so the app
being **in on the joke** is funnier than the app being solemn about it — or pretending there was
suspense.

---


### D-018 — Commit as a GitHub noreply address, not a personal email
**Decision:** git identity for this repo is `gdakota222` /
`320862839+gdakota222@users.noreply.github.com`, set per-repo rather than globally.
**Reasoning:** the repo is public, and every commit permanently embeds the author's email in
history where it is trivially scraped. GitHub's noreply address still links commits to the
account without exposing a real inbox. Set locally rather than globally so it does not silently
apply to unrelated projects on this machine.
### D-019 — Generate PWA icons from code, not committed binaries
**Decision:** `scripts/generate-icons.mjs` renders the icon set (192, 512, maskable 512, Apple
touch) with a hand-rolled PNG encoder over Node's built-in `zlib`. No image library, no design
tool, no binary blobs in review.
**Reasoning:** three benefits at essentially no cost. Icons stay in sync with the theme palette
because they read the same colours; regenerating for a new size or a sloth-themed variant (v1.5)
is a one-line change rather than a round trip through an image editor; and a reviewer can read the
artwork as source instead of trusting an opaque PNG. Adding `sharp` or similar would have pulled a
large native dependency into a project whose only image need is one simple geometric mark.

### D-020 — Cap dancer names at 28 characters
**Decision:** names longer than 28 characters are rejected at entry, with the reason given as
fitting on the wheel.
**Reasoning:** the wheel has to render every name legibly at up to 20 segments, and an
unbounded name silently breaks that. Rejecting at entry keeps the failure in setup, where it
costs a retype, rather than on the wheel in front of a room. The number is a judgement call, not
a measured limit — revisit once the real wheel exists in 0.3.0 and the actual text budget is known.

> **Revised by D-022:** the 28-character cap stands for storage and the reveal; the wheel now sizes
> each label itself.

### D-021 — No service worker in development
**Decision:** `devOptions.enabled: false` in the PWA plugin config.
**Reasoning:** a service worker in dev fights hot reload and produced spurious page reloads that
interrupted testing. Offline behaviour only matters on the deployed app, and it is verified
there against the real Pages deploy. Consequence: the offline status line is rendered only in
production builds, since in dev it would sit on "caching…" forever — a screen stating something
untrue, which principle 1 forbids.

### D-022 — Wheel labels: flip for rotation, size per name, floor for legibility
**Decision:** three related rules for how names render on the wheel.
1. **Flip left-hand labels.** Text runs outward along its segment, so anything pointing into the
   left half reads upside down. The flip is computed from the wheel's *resting* rotation, not
   fixed per segment — a spin sets the final rotation immediately and lets CSS animate toward it,
   so labels orient for where they will stop. They are unreadable mid-spin either way.
2. **Size each label for its own name.** Sizing the whole wheel to its longest name meant one
   "Alex Wintergreen" shrank "Sam O" to match. Per-label sizing keeps short names large.
3. **Floor the font at 4.2 units and truncate below it.** Past that a name is present but
   unreadable at arm's length, let alone across a room. Truncation is the lesser loss because the
   reveal card always shows the full name, in the largest type on the screen.

**Reasoning:** the wheel is the spectacle and the reveal is the information. Given that split, a
truncated label costs little, while an illegible or upside-down one costs the thing the wheel is
for. All three were found by looking at the rendered wheel, not by reasoning about it.

**This revises D-020.** The 28-character name cap stands for storage and the reveal, but it was
never the right constraint for the wheel — the real limit is what stays legible at the current
pool size, which the code now derives rather than guesses. At a full 10-dancer pool, roughly 12
characters render at the floor. D-020's open question is closed.

### D-023 — A roster is a saved list; a session gets a copy of it
**Decision:** a **roster** is a durable, named list of dancers the app remembers permanently.
Loading one into a spin session makes those people **the dancers in that session**, for that
session only. The app always remembers saved rosters; ending a session never discards one.
Write-back from a session to the saved roster is an explicit choice, never automatic.

**v1.0 as built collapses the two** — one stored list, edited in place — as a deliberate
simplification while the session loop is built. The separation becomes real with multiple saved
rosters in v1.1.

**Reasoning:** without this, "edit the roster mid-session" is ambiguous in a way that only shows
up as a bug later: a one-night guest silently joining the regulars, or a mid-event removal quietly
deleting someone from a list reused every week. Naming the durable thing and the working copy
separately makes the v1.1 behaviour obvious instead of a redesign.

### D-024 — Android is the primary device; Apple is a supported target
**Decision:** the app is developed and rehearsed against a **Samsung Android tablet**, with iPhone
and iPad as fully supported secondary targets. Neither platform is allowed a broken experience.
**Reasoning:** Android is what the owner will actually hold on the night, so it decides what
"working" means for v1.0. Apple still has to work, because other organisers (v1.4 onward) will not
all be on Android, and a web app that only runs on one platform has discarded its main advantage.
**Consequence:** the v1.3 audience-vote privacy feature was written expecting to degrade to a
"pause mirroring" warning. Android Chrome supports the Presentation API, so on the primary device
the genuinely-private path will work. The Apple fallback still has to exist, but the good path is
now the likely one. Recorded in [prd.md § Devices](prd.md).

### D-025 — 56px touch targets become an accessibility option, not the floor
**Decision:** the app keeps its 56px default for primary controls, allows deliberate exceptions
down to the 44px accepted floor for secondary ones, and adds a **Large touch targets** option in
v1.1 that raises *everything* to 56px when switched on.
**Reasoning:** the slimmer treatment is what makes a secondary control read as secondary — the
`Edit dancers` button is the first case. But visual hierarchy is worth less than being able to hit
the thing, so anyone who needs the larger target gets it on request rather than having to argue
with the design. This resolves the exception logged in 0.3.1 rather than leaving it as a standing
inconsistency with principle 3.

### D-026 — Hold the screen awake during a session
**Decision:** request a screen wake lock for the whole session, re-acquiring it whenever the tab
becomes visible again. Unsupported or refused is not an error.
**Reasoning:** the dance hold sits untouched for two or three minutes at a time. Without this the
tablet dims and locks mid-dance and the operator has to unlock it before drawing the next couple —
the app holding up the night, which is precisely what success is defined against. Supported on
Android Chrome (the primary device, D-024) and Safari from iOS 16.4.

### D-027 — A drawn dancer leaves the wheel when the couple is committed, not when the name lands
**Decision:** drawing no longer removes a dancer from the pool. Both dancers leave when
`Next couple` commits the pairing. The wheel also keeps showing the pool it last spun until the
next spin starts, rather than switching pools the moment a name lands.
**Reasoning:** removing on landing made the winning name **disappear from under the pointer** —
the wheel re-rendered without them and visually jumped, at the exact moment the room was looking
at it. It also made the wheel swap to the other pool instantly, so the operator never saw what
they had just drawn. Committing on `Next couple` matches how the app already talks about a couple
being "finished", and makes re-spin simpler: the discarded dancer never left, so nothing has to be
restored.

**Consequence:** the pool label had to become phase-aware. With the wheel showing leaders while the
next draw is followers, a fixed "Now spinning: Followers" was a visible contradiction — it reads as
broken to exactly the second operator the self-describing principle exists for.

### D-028 — Showing and drawing are separate questions, everywhere
**Decision:** the session exposes `wheelEntries` (what the wheel is *showing*) and `drawEntries`
(what the next spin will *draw from*) as distinct functions, and anything choosing a winning index
must size it against the latter. `settled` also clamps an out-of-range index instead of ignoring it.

**Reasoning:** conflating the two caused the worst bug in the build so far, and it shipped in 0.4.0
unnoticed. The wheel deliberately lags — after a name lands it keeps showing the pool it landed in
— so with four leaders displayed and two followers to draw, the screen could pick index 3 of a
two-person pool. The reducer found nobody at that index, returned unchanged, and **the wheel span
forever in front of the room**. It only reproduced with uneven pools, which is why a full 4-and-2
session had passed earlier: the bug was introduced by the wheel-lag change *after* that run.

The clamp is deliberate belt-and-braces. An index outside the pool is a caller bug, but the failure
mode it produces is the single worst thing this app can do, so the reducer now lands on the last
name rather than stalling. Tests assert both the separation and the clamp.

**The same class of bug appeared twice more** and was fixed the same way: a drawn dancer, and then
a drawn prompt, each vanishing from the wheel the moment it landed. The rule is now consistent —
**nothing leaves the wheel until the couple is committed.**

### D-029 — Prompt Bank ships as view-and-exclude; building bundles waits for v1.1
**Decision:** v1.0 gets a read-only Prompt Bank with per-prompt set-aside. Creating custom bundles
moves to v1.1, alongside prompt authoring.

**Reasoning:** excluding a prompt is a *filter* over a fixed deck — small, self-contained, and it
makes the bank useful immediately. Creating bundles is *authoring*, and v1.1 already specifies the
session prompt pool: adding a deck mid-session merges into what is there, used prompts stay out,
duplicates match on name. Bundles have to answer all of that — what a bundle is versus a deck, what
happens when a bundle references a prompt later deleted, how adding a bundle mid-session behaves.
Building them in v1.0, separately from deck authoring, means designing those rules twice and very
likely building the feature twice.

**Set-asides are stored as prompt ids**, not copies, so a prompt that is later edited or renamed
stays set aside, and an id that no longer exists is simply ignored.

### D-030 — An interrupted spin is rolled back, never resolved
**Decision:** a session restored from storage in a mid-spin phase returns to the state *before* the
spin. The decided winner is discarded and the operator spins again.

**Reasoning:** two reasons, and either alone would be enough.

The practical one: the wheel animates by transitioning to a target rotation, and the settle happens
on `transitionend`. A restored session is already *at* that rotation, so no transition runs and the
event never fires — the app would come back showing a wheel that spins forever. That is the single
worst failure this app has, and it would happen precisely when something has already gone wrong.

The honest one: **nobody in the room saw it land.** A draw the audience did not witness has no
claim to having happened, and re-spinning is what the operator would do anyway. Resolving it
silently would put a name on screen that appeared without a spin.

Rolling back to the right phase matters too: an interrupted *second* draw returns to `drawn` with
the first dancer still standing, not to `ready`, so a landing the room *did* see is not thrown away
with one it did not.

### D-031 — Storage failure is stated, not swallowed
**Decision:** `saveSession` reports failure, a startup probe checks writability, and either raises a
persistent banner across every screen.
**Reasoning:** the app's whole recovery story rests on storage working. Private browsing and a full
device both fail *silently* on write, which would let the app promise a saved night it has not
saved — the operator would find out only when it was already lost. Closes the issue logged in 0.2.0.

### D-032 — A spin ends on a timer as well as on the transition
**Decision:** the wheel settles on `transitionend` *or* a timer set to the spin duration plus a
small margin, whichever fires first.

**Reasoning:** relying on `transitionend` alone assumes the animation always runs. It does not. A
backgrounded tab does not animate, an OS under memory pressure may drop the transition, and a
viewer with reduced motion has it collapsed to a hundredth of a second by the app's own global
rule. Any of those leaves the wheel turning forever — the same failure D-028 already fixed once
from a different cause, and still the worst thing this app can do in front of a room.

Two independent paths to the same outcome is the right shape here: the transition gives the spin
its timing when everything works, and the timer guarantees the app never hangs when it does not.
Verified by suppressing the transition entirely so the event could not fire — the spin still
settled and the button came back live.

### D-033 — The back gesture warns once before closing the app
**Decision:** the first back press is absorbed and answered with "Press back again to close the
app"; a second press within three seconds goes through. Uniform on every screen.

**Reasoning:** on an installed Android app the back gesture leaves immediately, and the edge of a
tablet is easy to brush mid-event. Persistence means nothing is lost — the session comes straight
back — but the operator still has to find the icon and relaunch with a room watching, which is the
kind of interruption success is defined against.

**Uniform on purpose.** Back could instead have walked the app's own screens — session to roster to
title — but that risks a stray gesture abandoning a running session, the exact problem being solved.
"Back always warns once" is a rule that can be learned in a single go; "back sometimes navigates and
sometimes exits" is one that has to be thought about, mid-event, by someone who may not have started
the session.

### D-034 — Portrait is the design target, not a guarantee — and landscape is wanted
**Decision:** the "portrait only, the app does not rotate" constraint is **corrected**. Phones honour
the manifest's portrait lock; **Android tablets ignore it and rotate freely**, confirmed on a Samsung
tablet. The layout must stay usable in landscape, and a landscape layout designed for a TV is added
to v1.2.

**Reasoning:** the original constraint was written from what the manifest *asks for* rather than what
devices *do*, and it was only ever true of phones. Worth correcting rather than quietly tolerating,
because a future reader would otherwise treat tablet landscape as a bug to suppress.

It also turns out to be an opportunity rather than a defect: the owner prefers landscape on a tablet
— it has room for everything and fits a widescreen TV far better than a portrait layout letterboxed
into one. v1.2 is the right home because it is the first version whose entire purpose is what the
**room** sees.

### D-035 — The birthday jamboree
**Decision:** a dancer marked in the roster stops the session when drawn. Long-press to mark,
always confirmed; a subtle marker in the roster list only; a party popper and a named prompt when
they are drawn; a `Jam Over` button that resumes exactly where the session was.

**Reasoning and the shape of it:**
- **The interruption is parked, not special-cased.** The draw resolves normally and computes the
  phase it was heading for; the jamboree stores that phase and `jamOver` restores it. That is what
  makes it work identically for the first spin or the second, either role, either spin order, and
  with challenges on or off — one mechanism rather than six branches.
- **Once per dancer per session.** A recycled pool can draw the same person twice, and a second jam
  would deflate the first — a birthday jam is a ceremony, not a recurring event. *Proposed as my
  call rather than a stated requirement; the owner confirmed it in 0.8.3.*
- **Several birthday dancers are jammed together (0.8.3).** The jam fires at whichever of them the
  wheel reaches first and names them all; drawing the others later does not interrupt again. The
  owner asked for this and it is plainly better than what shipped in 0.8.2 — one interruption
  instead of several, and the room celebrates everybody at once rather than in instalments. Session
  schema bumped to v3 for the shape change.
- **Marking is hidden and confirming is not.** A long-press keeps it out of the way of anyone who
  does not know about it; the confirmation means an accidental hold costs a single tap.
- **Nothing hints at it during the session.** The marker lives in the roster list alone, because the
  surprise is the entire point.
- Multiple dancers can be marked, each getting their own jam — future birthdays cost nothing.

### D-036 — The exit guard re-arms on resume, not just on mount
**Decision:** the back guard checks for and restores its history entry whenever the page becomes
visible, and forgets any half-armed state at the same time.

**Reasoning:** leaving deliberately **consumes** the guard entry. Android then keeps the app's web
contents alive, so reopening resumes the same page instead of reloading it — mount effects never
run again, no guard is pushed, and the next back press finds nothing to pop and closes the app
instantly. The warning worked exactly once per full relaunch.

**Worth noting how this was found.** It passed every check I could run: the hook was verified in a
browser, the logic was sound, and the failure needs a real installed Android app that has been
closed and reopened. It is the clearest case yet for the rehearsal existing at all — no amount of
desktop verification would have reached it.

> **Partly superseded by D-051:** mid-session, back now steps back through the app to Undo instead
> of warning. The re-arm-on-resume mechanism stands.

### D-037 — Undo steps back through anything, session and roster together
**Decision:** any action can be reversed — draws, prompt draws, dancers added, renamed, re-roled or
removed. Each step restores the session **and** the roster, since a dancer edit changes both. A spin
and its landing count as one step. Confirmed before it acts, naming what it will reverse.

**Reasoning:** at the first real event a pocket press re-spun a follower; repairing it removed her
from the session entirely, and there was no way back. **This overturns the PRD rule that a finished
pairing stands forever**, which existed to keep the log honest. A real night showed the cost of
having no way back is higher than the cost of an editable log.

**Held in memory, not storage.** A crash restores the session but not its undo steps. Persisting 25
snapshots would mean writing a few hundred KB on every action, risking stutter on a tablet
mid-event — a bad trade for a rare case. Revisit if it ever bites.

### D-038 — The wheel is the control
**Decision:** tapping the wheel spins it; tapping a spinning wheel races it to its result;
double-tapping skips outright.
**Reasoning:** at the event almost everybody tapped the wheel before reaching for the button —
dancers included, because the operator hands the device over so the drawn follower spins for her
own leader. A first attempt cut straight to the result, which threw the showmanship away; racing
keeps the moment and removes only the waiting. The winner is chosen before the animation, so
neither shortcut can influence what was drawn.

### D-039 — The session screen never scrolls
**Decision:** only Undo and Lock sit beside the wheel; view log, re-spin, edit dancers and redraw
live in a Tools sheet. The wheel sizes itself to whatever space is left.
**Reasoning:** the Lock control sat below the fold at the event and had to be hunted for mid-event.
Anything requiring a scroll during a session is effectively hidden while the operator is holding the
device in front of a room. The wheel being dead centre is what the room looks at — and the "tap to
spin" hint had been rendering beside it, pushing it off centre, so it became a one-time toast.

### D-040 — The dance hold drops the wheel
**Decision:** while a couple dances, the wheel disappears and the screen belongs to their names and
their challenge.
**Reasoning:** the wheel has done its job, nobody is looking at it, and this is the screen being
cast to a TV. It also removes the worst scrolling case in one move.

### D-041 — No lock while dancing; hold to advance instead
**Decision:** the dance hold advances on a **press and hold**, and Lock is not offered on that
screen.
**Reasoning:** a lock overlay was built for this screen and removed after one look. Because the
dance hold is already just names and a challenge, the locked view was nearly identical to the
unlocked one — impossible to tell apart, and actively confusing on a TV. Making the screen's only
action deliberate achieves the same protection with nothing added: a pocket can press, but it
cannot hold. Fewer states, less to look at, same safety.

### D-042 — Prompts invite rather than demand, and old wording is archived
**Decision:** every prompt rewritten toward creative expression — *as many as you can*, *as little
as you can* — with a hard limit **only** where a lazy reading would satisfy the prompt with no
effort. Names shortened for the wheel. The original deck kept as a selectable bundle.

**Reasoning:** at the first event the prompts read as tests to pass rather than directions to
explore, and the operator softened one out loud mid-dance. A social has mixed levels; a prompt that
only strong dancers can attempt excludes the people it is meant to include.

The exception matters as much as the rule. The owner's example: a prompt about covering distance is
trivially won by tandem-walking the whole song, so it needs a cap on consecutive walks. **Write the
guard against the specific cheat, not as a general rule** — three prompts needed one, seventeen did
not.

**Archiving rather than replacing** turns a wording change into something testable. Both bundles are
in the app, either can be selected for a session, and the dancers can be asked which they preferred
— which is worth more than either the old wording or my judgement about the new one.

**A second problem solved by accident:** shorter names mean a full 20-prompt wheel truncates
nothing at all. The cold read disliked names being cut off and suggested a vertical reel; that is
still a better long-term answer, but it is no longer urgent.

### D-043 — Saved event history reverses a permanent non-goal
**Decision:** v1.6 will save past events — date, name, the pairing log, the songs danced, and later
voting and sudden-death results.
**Reasoning:** [intent.md](intent.md) said the app would never be "a system of record" and that
pairing history would never persist across sessions. The owner wants to look back at past events,
which is a deliberate reversal rather than an oversight, and it is recorded as one. What has *not*
changed is the architecture: still on-device, still no server, still no account. The
*product* claim moved; the *architectural* non-goal did not.

### D-044 — The wheel animates from where it was, and prompts are drawn by id
**Decision:** the session carries `previousRotation`, and the wheel starts each spin there before
animating to the target. Prompt draws carry a prompt **id** rather than an index into a list.

**Reasoning, part one:** the wheel is unmounted while a couple dances, so redrawing a challenge
remounted it *already at* the target angle — the transition had nothing to travel and the wheel sat
still until the safety timer settled it. Carrying the starting angle in state makes a spin animate
whether the component is new or not.

**Reasoning, part two:** taking the replaced challenge off the wheel means the screen aims at one
list while the reducer resolves against another. An index silently stops meaning the same thing the
moment either list changes, and that exact mistake hung the wheel in 0.5.0 (D-028). Naming the
prompt removes the class of bug rather than avoiding one instance of it.

### D-045 — An About page, and a donate link that is allowed to not exist yet
**Decision:** ship an About page on first launch and from the title screen. Keep every outward
link in `src/support.ts`, and render nothing where a handle is unset.

**Reasoning:** the ask from the first event was for it to be clear a person made this, and to let
early adopters donate. Two things follow. First, the same content has to be in both places — a
welcome that promises more than the About button later delivers is a bait. Second, a donate button
that 404s reads as either a broken app or a scam, which costs more trust than having no button at
all. So the page is built now and the link is filled in when the account exists, as a one-line
change.

**Ko-fi over the alternatives.** A giver needs no account of their own, and one-off tips are not
cut. Venmo was raised and is supported in the same file but left unset: a Venmo profile is public
and carries the holder's real name, and the giver needs the app. That is a decision for the owner
to make deliberately rather than a default to inherit.

**A full screen, not a dialog.** On a phone a first-run modal is a cramped box over a screen the
operator has not seen yet.

> **Filled in 2026-10-24:** Ko-fi (`slowjamslabs`, paying out through Stripe) and, by the owner's
> deliberate choice, Venmo — see the *Support goes live* and 0.16.1 build-log entries. The
> render-nothing-while-unset rule stands.

### D-046 — Setting up is staged, and .shell is positioned
**Decision:** split session setup into Dancers / How it runs / Start, with a pinned step bar and
primary button. Give `.shell` `position: relative`.

**Reasoning, part one:** the session screen already lives by "nothing needed may sit below the
fold" (D-039). Setup did not, and at the first real event a newcomer scrolled past the entire
roster hunting for the button that starts the night. Steps are numbered because a first-timer needs
telling what setting up involves, and directly tappable because a fifth-time operator should not
have to walk a wizard to change one answer. Nothing in the step bar is disabled: a step that cannot
be pressed teaches nothing about why.

**Reasoning, part two:** pinning the add form on top of that was the obvious next move and was
wrong — on a 375px phone it does not fit, and the dancer list collapsed to six pixels. The panel
scrolls as one instead. The reported problem was the button below the fold; the step bar and the
pinned primary button solve it without pinning anything else.

**Reasoning, part three:** `.visually-hidden` is `position: absolute`. With no positioned
ancestor its containing block is the initial containing block, so it is not clipped by
`overflow: hidden` on the shell. Down a long dancer list those screen-reader labels stretched the
document by 635px and made the whole "pinned" layout scrollable — the header could be pushed off
the top. `position: relative` on `.shell` fixes it everywhere at no cost, since every overlay in
the app is `position: fixed` and unaffected. The session screen had the same latent bug and had
only ever been saved by not overflowing far enough.

> **Step order superseded by D-065** (2026-10-24): How it runs / Dancers / Start. Staging, the pinned
> step bar and button, and `.shell` being positioned all stand.

### D-047 — In Mode A the curtain is a drumroll, not a screen
**Decision:** the operator chooses the winner first; *then* the curtain comes down, says
**"And the winner is…"**, and parts on a press-and-hold. No timer.

**Reasoning:** the PRD carried two open questions here — what the curtain should say in Mode A, and
whether it is worth anything when nothing is being cast — and they turned out to be the same
question. The curtain was specified to drop *first*, with the winner decided behind it. That works
for the audience vote in v1.3, where there is genuinely something to hide. In Mode A there is not:
the operator picks, the picking panel renders on top of the curtain, and the tablet is mirrored to
a TV, so the room watches the choice being made through the thing meant to conceal it.
[intent.md](intent.md) admits this limitation openly. A curtain that conceals nothing while
claiming "VOTING IN SESSION" is worse than no curtain.

Moving it after the choice makes the copy honest and turns the curtain into what it was actually
for: a held moment. And because it has no timer — it parts when the operator holds the button — it
is never dead time. That is the second question answered. Someone alone with a phone holds it
immediately and loses nothing; someone in front of a room holds it until the room is quiet.

**The cost, named rather than discovered:** v1.3's Mode B will sequence the other way, curtain
first, because a vote must genuinely be hidden. Mode A and Mode B will not match. That is a real
inconsistency and it is the right one — the sequence follows what is actually being concealed.

### D-048 — v1.2's ending ships before 1.0.0 is declared
**Decision:** build the winner flow now, as 0.10.0, while 1.0.0 waits.

**Reasoning:** 1.0.0 is gated on the **handoff rehearsal** — a test, not a line of code — and that
is a week out. Holding the roadmap in the meantime would spend the week on nothing. The roadmap's
ordering was always an argument about *cost and dependency*, not a queue: v1.2 sits after v1.1
because authoring is cheaper than the winner flow, not because the winner flow needs authoring.

**Why this feature and not another.** Two things ruled: the PRD names the missing ending as the
largest experiential hole in v1.0, and everything built between now and the handoff is more surface
for a stranger to navigate. The ending sits at the *end* of a session, so a first-time operator
meets it after the app has already worked, not on their way in. Roster transfer was the alternative
and was declined for the opposite reason: its unknowns are platform unknowns — camera permission
inside an installed PWA, QR capacity — that could have eaten the week, and the handoff test was
scoped to the owner's tablet, which takes it off the critical path entirely.

**What is deliberately not in it:** the all-skate finale and the landscape TV layout, both of which
v1.2 also specifies. Landscape especially — it is a rewrite of every screen's layout, and doing it
before the winner screens existed would have meant doing it twice.

### D-049 — The finale is offered beside the crown, not after it
**Decision:** the all-skate is a second, independent option on a finished session. It does not
require a winner, does not follow one, and either can happen without the other.

**Reasoning:** the PRD specified the finale as coming "after the reveal", and carried an open
question about whether that was right. Making it *follow* the crown would mean a night that ends
on everybody dancing has to crown someone first to get there — which contradicts the rule, one
paragraph earlier, that crowning is optional. Two optional endings that each depend on the other
is not a sequence, it is a knot.

So both sit on the completed session and the operator picks the order, or picks one, or picks
neither. That is the same principle the crown already follows: the app offers an ending and never
insists on one. The question resolves by not answering it — neither order is imposed, because
neither is the app's to decide.

**On *Choose* being in the product at all.** It is the one place where a prompt is selected rather
than drawn, which everywhere else in this app would be steering the wheel and is forbidden. It is
safe here for a specific reason: nothing is at stake. No couple is being matched, no winner is
being decided, nobody is being judged. The operator can put a thumb on the scale to end the night
on the right note, and because the reveal is byte-identical to a spun one, the room cannot tell —
which is what makes it useful rather than merely permitted.

### D-050 — The completed session is split by kind, not swept into one place
**Decision:** the two endings stay on screen as coloured cards; only leaving goes behind the sheet.

**Reasoning:** the screen was cluttered because it rendered two different kinds of thing
identically. *Crown a Winner* and *AllSkate* end the night; *Start a fresh session* and *Back to
the roster* leave it. Four look-alike buttons and two explanatory paragraphs, all competing.

The owner's instinct was to sweep all four into one endgame container, and that was built and
looked at before being turned down. It does make the tidier screen. It also leaves a first-time
operator with a log and a single button, and nothing on screen saying the night has an ending worth
reaching for — which matters precisely because the handoff rehearsal is a stranger meeting this
screen for the first time.

**The sheet earns its contents by risk, not by tidiness.** *Start a fresh session* wipes the log.
Being one step removed is a safety property, and putting the warning inside the sheet places it
under the button it is warning about rather than on the screen behind it.

**A card carrying its own result** is what paid for the reduction: once crowned, the card says so,
which deleted the separate banner and its two buttons. "Choose someone else" survives as a path
rather than a control — the card replays the curtain, and the curtain already had a way back to the
picker. One less thing on screen, nothing less reachable.

### D-051 — Mid-session, back goes back through the app instead of warning
**Decision:** on the session screen the back gesture closes what is open, then opens Undo, then
acts like the ← button. It never leaves the app from a session. Everywhere else it still warns
once before closing.

**Reasoning:** asked for by the owner after the handoff rehearsal, as a fast way to Undo. It
**supersedes part of D-036**, which chose "back always warns once" as one uniform rule across every
screen, on the grounds that a rule people can learn in one go beats one that varies. That was
right when back had nothing useful to do inside the app. It now does: during a session there is
almost always a sheet to close or a step to undo, and leaving the app mid-event is the one outcome
nobody ever wants. The rule is still simple to state — *back goes back* — it just goes somewhere
now.

**The gesture opens Undo and never performs it.** Undo can reverse a whole committed couple, and
the edge of a tablet is easy to brush. The prompt names what would be reversed, and a second
deliberate tap does it.

**Where back does nothing:** during the curtain, because a swipe must not break a reveal in front
of a room; mid-spin, because there is nothing sensible to return to; and on a locked screen.

### D-052 — Component edges must meet 3:1, and the audit checks them
**Decision:** `--border` raised from #3d3163 to #7d69b5, clearing 3:1 against the page, a box and
a raised box. The audit script gains a fourth check for edges.

**Reasoning:** two testers independently said boxes were hard to see. Measured, every edge in the
app was about 1.5:1, and a box's fill against the page 1.11:1; WCAG 1.4.11 asks 3:1 for the edges
of components. "Accessible always" is the second design principle, and the audit that was meant to
hold it only looked at text — so it passed this failure on every screen. The new colour has the
same hue and saturation as the old one, only lighter, which answers "make things pop" without
making anything clash.

**On the aesthetic finding (E7).** One tester did not love the look overall. That is recorded and
deliberately not acted on — the owner prefers sleek — and it is kept apart from this one on
purpose. This was a defect with a number attached; that was a taste.

### D-053 — The finished night does not scroll, and its cards carry the result
**Decision:** only the list of couples scrolls on the finished session. Once crowned, the crown card
reads *Winners — Tom K & Marco R*; once danced, the AllSkate card names what was danced.

**Reasoning:** the owner asked for no scrolling where it is not needed, on the title and the end
of the night as everywhere else. Pinning the cards is the setup screen's answer (D-046) applied
again. But pinning them pushed the record into a scrolling box, and on a big night the winners'
row and the AllSkate would sit out of sight on the one screen meant to remember them. The cards
never scroll, so they carry the result as well as the list marking it in place.

**This walks back part of 0.13.0's own first draft**, which had the cards say only "show it
again". The list is still the record; the cards are the part of it that is always visible.

### D-054 — Help is a reference page and one-time tips, and the tips can be reset
**Decision:** a *How it works* page on the title screen, one-time tips for the gestures a screen
cannot say for itself, and a way to bring the tips back. No guided tutorial.

**Reasoning:** the cold read wanted pop-ups explaining how things worked, and wanted to skip a
spin without knowing a double-tap already did. A tutorial *before* use would have told them, and
they would have forgotten by the time a wheel was spinning; a tip *during* the first spin catches
them at the one moment it is useful. The reference page covers everything else and is always
there. A coach-mark tutorial was offered and set aside: expensive to build, broken by every
screen change, and skipped by most people.

**Why tips need a reset.** Tips are remembered per device. The handoff put a newcomer on the
owner's tablet — the one device guaranteed to have seen every tip already. That is almost
certainly why the double-tap was never discovered. A handoff is precisely the moment tips matter,
so the owner can reset them first.

**Easter eggs are never listed**, now or when more are added. The birthday jam is, because using
it requires knowing the press-and-hold exists — the owner's call.

### D-055 — The celebration: behind the names, finite, and deterministic
**Decision:** three bursts, a confetti rain and a pulsing glow, all layered behind the names; it
runs its course and stops; the spread is fixed by the index rather than random; reduced motion
removes it entirely.

**Reasoning:** both rehearsal testers asked for more, independently, and it is the moment the
night builds to. *Behind the names*, because a celebration that hides the winner has failed at
the one thing it is for. *Finite*, because endless confetti gets tiresome and costs battery on a
tablet with the rest of a night to run. *Deterministic*, so every reveal looks equally good and a
re-render cannot reshuffle it mid-animation. Transforms and opacity only, so it stays smooth on a
tablet. Sound is still v1.5.

### D-056 — Quick list: a practice mode that drops the spectacle

> **Partly superseded by D-071** (2026-12-06): wheel or Quick list is now remembered per group, not
> asked every session.

**Decision:** a second way to run a session, chosen at setup beside the wheel: **Quick list**. The
whole night's pairings appear at once as a numbered list. No wheel, no reveal, no challenges, no
birthday jam, no crown or finale. Pairing follows the wheel's rules exactly — switches fill the
short side, the larger side sets the number of couples, the shorter side cycles back through with
no repeats until all of it has danced. The organizer decides how many couples go up at once; the
list only keeps the order.

**Reasoning:** the owner started a practice group and found the theatrics were in the way, and an
All-Star running a bi-monthly JnJ practice asked for exactly this: fast pairings she can read at a
glance. This **deliberately departs from two standing rules** — "the spectacle is the point" and
the PRD's "pairings are never drawn up front." Both were written for a social night with a room
watching. A practice night has no audience to perform for, and its pain is time, not dead air. The
rules stay true for the wheel; intent.md now says practice is in scope and scoring still is not.

**Mode is asked each session, not stored on the roster.** A roster is people. The same saved list
can run as a show one night and a practice the next.

**The 10-couple advice does not apply to Quick list.** It exists because a room watches one couple
at a time; a practice floor does not.

**Challenges are left out.** Practice does not need them. An opt-in is parked, not planned.

### D-057 — A danced couple is locked; everything else on the list can move
**Decision:** tapping a couple marks them danced, and nothing — reshuffle, a late arrival, an edit
— touches a danced couple after that. **Reshuffle** re-pairs only couples still to dance. **A late
arrival** takes the first still-to-dance *repeat* slot on their side (the second dance of someone
who has already been up once); if there is none, they join as a new couple at the end. **Manual
override**: any couple still to dance can be set to any leader and follower the organizer wants,
across divisions or any other rule. The only thing refused is a dancer partnered with themselves.

**Reasoning:** the owner's rule is that the list stays consistent once people have danced. A late
follower in a 3-leader/2-follower night should simply take the repeat slot, which is exactly what
a person with a clipboard would do. The override exists because a practice organizer always knows
something the app does not.

### D-058 — Divisions are optional, per role, on the WSDC ladder
**Decision:** a *Match by division* toggle, off unless turned on. The ladder is WSDC's: Newcomer,
Novice, Intermediate, Advanced, All-Star, Champions. **Each dancer has a lead division and a follow
division** — one field for a leader or follower, both for a switch. It works for the wheel and for
Quick list alike.

**Reasoning:** WSDC itself tracks divisions per role, and it is common to compete higher in one
role than the other. One roster entry with two fields was chosen over two entries ("Sam K" and
"Sam K 2"): two entries would let the app partner a dancer with themselves and count one person as
two. Optional because the app is for organizers having fun first; divisions serve the ones
preparing for competition and are not the headline.

### D-059 — Strict or Merge, and Merge only fills an empty side
**Decision:** with divisions on, the organizer picks **Strict** (a division dances only within
itself) or **Merge**. Merge reaches one division down for a division that has **nobody on one
side**; Newcomers, having nothing below, reach one up. An uneven division that *can* pair cycles
its short side, exactly as the whole night does without divisions. Merge does not borrow to avoid
repeats.

**Reasoning:** the owner's option (a). Predictable beats clever, and repeats are already normal in
this app. The organizer can always override a pairing by hand.

### D-060 — A division that cannot pair is warned about before the start, and held to confirm
**Decision:** in Strict, a division with someone on one side and nobody on the other (a lone
Champions leader) is named on the start step in plain words — who will go without a partner, and
the two ways out: switch to Merge, or pair them by hand. Starting anyway takes a press-and-hold,
not a tap. In the list they sit at the bottom as *No partner in Champions*.

**Reasoning:** the owner asked for the warning *before* the organizer commits, and for a hold so it
cannot be tapped through without being read. Strict is the organizer's choice, so the app does not
silently break it.

### D-061 — A dancer without a division is treated as Novice, and the app says so
**Decision:** with divisions on, a dancer with no division set is matched as **Novice**, and the
roster and start step both say which dancers that applies to.

**Reasoning:** the owner's call — Novice is where most unrated dancers would land anyway, and it is
not worth blocking a session over. Saying so keeps it from being a quiet filter.

### D-062 — Division order: Ascending by default, Descending or Mixed by choice
**Decision:** with divisions on, Quick list runs **Ascending** (Newcomer first) unless the
organizer picks **Descending** or **Mixed**. On the wheel, the first spin draws from everyone and
the second wheel shows only partners who fit, labelled with the division ("Followers —
Intermediate"). The order setting does not lock the wheel to one division at a time.

**Reasoning:** the owner's defaults. On the wheel, locking to one division would mean every spin
from the first goes to Newcomers until they run out, which works against the wheel. Drawing within
a division is still honest randomness — as long as the screen says so, which it does.

### D-063 — Practice nights are labelled for history; history itself is still v1.6
**Decision:** a Quick list session is tagged *Practice*. When saved event history (v1.6, D-043) is
built, practice nights save to it with that label.

**Reasoning:** the owner wants practice nights remembered. History does not exist in code yet, so
there is nothing to save to today; the label is carried now so nothing has to be migrated later.
**Also noted:** only one roster is saved on a device until v1.1's multiple rosters land, so an
All-Star running her own group shares that one list with anyone else on the device.

### D-064 — Owner answers on 0.15.0: skip empty divisions, organizer handles lopsided groups, a way to leave
**Decision:** four answers from the owner after trying 0.15.0 in the browser pane.
1. **Merge skips empty divisions.** With no All-Stars present, a lone Champions dancer folds into
   Advanced. Confirmed as intended; it should almost always be the case.
2. **Back-to-back dances in a lopsided group are the organizer's call.** The app avoids them when
   anyone else is as due and otherwise lets them happen. Tapping couples off out of order is the
   organizer's tool for giving someone a break — it does not disturb "Next up," which the owner
   singled out as working well. No change.
3. **Someone left** — new. Takes a dancer off tonight's list, keeps them on the saved roster, and
   rearranges everything still to dance without them. Danced couples, theirs included, stay.
   Change remains for fixing it by hand.
4. **The 10-couple ceiling applies to spotlight nights only.** The Quick list has no cap. intent.md
   updated in both places it appears.

**Also found:** the owner's phone was "stuck on 0.14.0". Nothing was wrong with it — 0.15.0 had not
been pushed, and the live site only changes on a push to `main`.

### D-065 — How it runs comes before Dancers, and owns the division toggle
**Decision:** the setup steps reorder to How it runs / Dancers / Start, and *Match by division*
moves from the top of Dancers onto How it runs. Supersedes the step order in D-046; the reasoning
for staging setup at all stands.

**Reasoning:** the owner's call. How it runs decides things that change the roster step —
divisions in particular put a picker on every dancer — so making those choices first means the
roster is built once in the shape the night needs, rather than turned on halfway and then
backfilled. It also leaves Dancers as just the form, the counts and the list.

**Gap, named:** dancers can be added before the night's shape is chosen by tapping straight to
Dancers, as before. Nothing breaks — every step stays reachable (D-046) — but a first-timer's
default path now asks the mode question before anyone is on the roster.

### D-066 — How it runs scrolls itself to the next question
**Decision:** every answer on How it runs smoothly scrolls the next question to the top of the
panel: mode → *Match by division* → Divisions (if on) → which role first → challenges, or on the
Quick list, Strict/Merge → which division first. Only downward; scrolling back up is free.

**Reasoning:** the owner's ask. Choosing the wheel opens three more cards, and the operator was
scrolling between every tap. With the next decision always at the top, setting up is a run of taps.

**Choices made without asking, flagged:**
- **It never scrolls up.** If the next question is already above the top, nothing moves, so
  someone reading back is never pulled away. Re-answering an earlier question does scroll down
  again, since its next question is below it.
- **Turning divisions off skips to the next question** (spin order on the wheel; nothing on the
  Quick list, where there is none left on the page).
- **The last questions cannot reach the top**, because nothing is below them to scroll into. They
  end fully in view at the bottom, beside the pinned Next button.
- **Reduced motion jumps instead of gliding.**
- **The panel is scrolled by hand, not with `scrollIntoView`,** which also scrolls overflow-hidden
  ancestors and would push the pinned step bar off the top (the same family of bug as D-046).

### D-067 — 1.0.0 is declared on 0.16.4's code
**Decision:** call the current app 1.0.0. No code changes with it.

**Reasoning:** 1.0.0's bar was "both event blockers closed and the app run by someone other than its
author". Both were met in rehearsal Round 4, in September. Everything shipped since — the help
screen, practice mode, divisions, support links, setup polish — was additive, and nothing was
waiting on a fix. Holding the number back had stopped meaning anything while the 0.x count kept
climbing past the ladder it was written for. It also matters now for a practical reason: the app is
going to a second organizer, and "1.0.0" on her title screen is a clean reference point for anything
she reports.

**Known and accepted at 1.0.0:** divisions on the wheel have not run in a room (see Testing gaps), and
v1.0 is broader than the PRD's original scope — the winner, AllSkate and practice mode shipped early,
each with its own decision.

### D-068 — Next is v1.1, saved rosters first; polish waits for more hands
**Decision:** the next build work is v1.1, beginning with saved rosters. UI polish pauses until
people other than the owner have used 1.0.0.

**Reasoning — v1.1:** the roadmap ranked self-sufficiency first after the first event, and then the
work went elsewhere (v1.2's ending, practice mode) for good reasons. Real use now points straight back
at it: the owner's events and the practice group share one roster on one device (D-063), and a
second organizer is starting. Saved rosters are the piece with the clearest pain; deck authoring
stays in v1.1 behind it.

**Reasoning — polish:** most of the last day's versions were polish asked for by the person who knows
the app best. The next useful signal is what someone *new* trips on, and the second organizer is
about to provide it. Polish built before that is polish chosen without it.

**Process:** the roster design is talked through in chat before the PRD's v1.1 section is rewritten
or any code is written.

### D-069 — Saved rosters: the owner's answers
**Decision:** the owner's answers on saved rosters, 2026-10-24, before the PRD's v1.1 section is
rewritten.
1. **One roster per group** — "Wednesday social", "West Philly practice". Not one list of everyone.
2. **A check-in each night.** Before a session, set someone aside for tonight or add someone in for
   tonight, without changing the saved list.
3. **Guests are never saved automatically.** At the end of a night the app asks, for each person
   added that night, whether to save them to that roster. Yes or no; nothing joins until saved.
4. **Rosters move between devices by QR code.** *Share Roster* shows a code; the other device scans
   it, shows exactly what it is about to add, and adds it only on confirmation.
5. **A roster remembers each dancer's role and division, and the group's last-used settings** —
   wheel or Quick list, divisions, and the rest of How it runs — all still changeable at setup.
6. **Birthdays stay per night**, and the app should say so where the birthday is set: it lasts for
   this session only and is not saved to the roster.

**Reasoning:** the owner's call from running two kinds of group. Regulars vary week to week, so a
check-in is cheaper than editing the list; a one-night guest should not silently become a regular
(the PRD has said this since v1.0); and the phone-to-tablet gap (rehearsal F3) plus a second
organizer make moving a roster part of the first slice rather than a later one.

**Flagged, not yet decided:**
- **Scanning needs a camera inside the app.** A QR that opens a link would land in the browser, and
  on iPhone the browser and the home-screen app keep separate storage — the roster would arrive in
  the wrong place. So the app needs its own scanner: Chrome on Android has one built in; iPhone
  needs a small decoding library. A copy-paste code is the fallback for a device whose camera
  cannot be used.
- **The one roster already on each device must carry over** into the new model as a named roster —
  including the second organizer's, which she starts entering now.
- **Dance pools** — the owner's new idea (occasional dancers kept on file, brought in for a night,
  and asked about at the end) — are being talked through and may reshape point 2.

### D-070 — Pools live inside each roster; scanning happens in the app
**Decision:** the owner's dance pools become a second section of each roster — *Regulars* and
*Pool* — rather than a separate list shared across groups. Rosters are shared by a QR code scanned
with a camera preview inside the app. The full spec is in [PRD § Saved rosters](prd.md).

**Reasoning — pools:** pools, the nightly check-in and the end-of-night question are one feature
seen three ways: who is in by default, who can be pulled in, and where each person ends up. One
mechanism is simpler to build and to explain. Per group was the owner's choice over one shared pool:
sharing a roster then carries everything it needs, at the cost of someone in two groups being two
entries.

**Reasoning — in-app camera:** the owner's ask. A QR read by the phone's own camera opens a link in
the browser, and an iPhone keeps the browser's storage apart from the installed app's, so the
roster would land where the operator cannot see it. A camera preview inside the app needs one
permission prompt and keeps everything on the device. Chrome on Android decodes QR codes natively;
iPhone needs a small decoding library bundled with the app, so it still works offline.

**Flagged:** a QR code has a size ceiling. A typical group fits easily; a very large roster may need
to be compressed or split across codes. The build measures this rather than guessing.

### D-071 — Saved rosters are built on the recommended answers, to be confirmed
**Decision:** the owner asked for 1.1.0 to be planned and built in one sitting rather than answering
the build chat's twelve questions first. The build follows that chat's recommendation on each
question it needed; each is listed here so the owner can overturn any of them.
1. **Settings are remembered per group.** A group's first night asks as today; later nights are
   pre-filled and setup opens on Who's here. The Start summary still shows every answer.
   *Supersedes D-015's "never defaulted" and D-056's "asked each session, never stored."*
2. **Changes during the night are tonight's.** Someone added mid-night is a guest, asked about at the
   end. Removing someone or *Someone left* touches tonight only.
3. **Fixes go back, role changes don't.** A corrected name or division made during the night is saved
   to the roster when the night ends; a role change stays tonight's. At check-in, every edit to a
   person is an edit to the roster, because that is where the list is kept.
4. **A new name that matches the pool** offers to bring that person in.
5. **Which group? always shows**, even with one group. Managing dancers happens at check-in; managing
   groups (new, rename, delete) on Which group?. A separate Rosters screen waits for Share (1.1.1).
6. **Deleting a group is press-and-hold**, the only action here that cannot be undone.
7. **The carried-over list is called *My roster*.** Old birthday marks are dropped; the device's
   division settings become its remembered ones; a running session is untouched.
8. **The end-of-night question is asked however the night ends**, including leaving early. It is the
   only way off that screen, and it returns first thing if the app is closed before it is answered.

**Added in the build, not in the questions:**
- **Adding a dancer asks where they go**: Tonight only, Regulars or Pool. Tonight only is the default
  once a group has regulars; an empty group defaults to Regulars. Without this, typing in a new
  group's list for the first time would make everyone a guest and the end-of-night question 20 long.
- **Moving a regular to the pool keeps them checked in tonight**, since they are usually standing
  there when it happens.

**Reasoning:** the owner's explicit go-ahead to build, and the build chat's recommendations were
already reasoned through against the PRD. Recording each one as a choice rather than a fact keeps
"surface gaps, don't smooth them" intact after the fact.

### D-072 — The v1.1 roster ladder: 1.1.0 with the end-of-night question, then share, then camera
**Decision:** the build chat proposed 1.1.0 (rosters), 1.1.1 (end-of-night), 1.1.2 (QR + paste),
1.1.3 (camera). 1.1.0 and 1.1.1 ship together as **1.1.0**; sharing is renumbered **1.1.1** (QR shown,
paste code) and **1.1.2** (camera inside the app).
**Reasoning:** the build chat itself said 1.1.0 should not go live without the end-of-night question,
because a guest added at check-in would vanish at the end of the night. Shipping them as one version
says the same thing more simply.

### D-073 — Open for the owner before sharing is built
Carried over from the build chat, unanswered:
1. **Largest real group**, regulars and pool together? (QR capacity: compression needed past ~60
   dancers; one compressed code reads easily to ~60–80.)
2. **Two new libraries**: a QR drawer and an iPhone decoder, ~40–60 KB together, the first code
   beyond React to ship to the phone. OK?
3. **Real-device testing for the camera**: the Samsung tablet, and whose iPhone?
4. **Receiving a group whose name is already on the device**: name the copy "Wednesday social (2)",
   and let *Replace* take the incoming settings too?

### D-074 — The owner's notes on 1.1.0
Adopted 2026-12-06 from his first try of 1.1.0. Rosters gets its own title tile and screen (groups
and past nights). Choosing a group is a setup tab, shown only once a group exists; with none, setup
runs a night with no group. The end of the night offers to save the pairings under a date and, for a
night with no group, to save the crowd as a group with each person in or out. Past nights store
names as they were on the night, not ids, so a record still reads right after a rename. Mine, not
his, and open to change: the date defaults to today; a Quick list saves the couples ticked as danced,
or the whole list if none were ticked; deleting a group keeps its past nights.

### D-075 — One word, and the words explained
Adopted 2026-12-06 from the owner's second notes. The app says *roster* for a saved list everywhere;
*group* is gone from the screen. The Roster setup tab can create a roster and has Edit per roster,
which opens Who's here. The roster words get a one-time pop-up and a caption under each list.
Mine, open to change: Edit goes to Who's here (that is where in and out is set), not to a separate
editor; Quick list wording now says *night* instead of *practice*.

### D-076 — WSDC level is set on the roster
Adopted 2026-12-06. The Rosters page sets each dancer's WSDC level (lead and/or follow, by role),
stored on the roster and carried into every night. Shown always on Rosters, even when no roster
matches by division, because it is about the person, not the night.

### D-077 — Add only when asked, and the whole wheel night kept
Adopted 2026-12-06. Add forms on Rosters and Who's here fold behind a button once a roster has
people. A saved wheel night keeps its challenges, winners and all-skate.

### D-078 — D-073 answered: sharing's limits and choices
Answered by the owner 2026-12-06, one at a time:
1. **Size.** Plan for about 40 dancers (regulars and pool together); most rosters will be 10 to 20.
   Bigger events have bigger apps. One QR code covers this without strain.
2. **Libraries.** Approved: a QR drawer and an iPhone QR decoder, about 40 to 60 KB together.
3. **Devices.** Build now. Test on his Android first; an iPhone (a coworker's or a dancer's) later
   in the week. iPhone scanning stays marked unconfirmed until then.
4. **A received roster whose name is already on the device.** The receiver chooses, and the app
   says plainly what each does: **Keep both** (the incoming one becomes "Wednesday practice (2)"),
   **Rename** it straight away, or **Merge** the two, with no duplicate people. How a duplicate is
   resolved in a merge is the receiver's choice too: two merge options, **Merge, keep mine** (the
   roster already on the phone wins every difference) and **Merge, take theirs** (the incoming
   roster wins). Mine, open to change: a detail left blank on the winning side (a WSDC level never
   set) is filled from the other; the winning side also decides whether someone is a Regular or in
   the Pool; nobody appears twice; past nights are never touched.

### D-079 — Sharing as built
Adopted 2026-12-06 with the owner's go-ahead on six recommendations: share people, roles, levels and
How it runs, never past nights or birthdays; say it is a one-time copy; merges never remove anyone;
match people by name with a look-alike check the receiver answers, and a merge tool in each roster
to fix a slip later; a version tag so an older app asks for an update; a night under way is not a
risk, since Rosters cannot be opened while a session runs and a merge only adds or updates. His
addition: similar names are confirmed by the receiver, and *Merge two people* lives in the roster's
Tools. Mine, open to change: *Different people* is the default answer; the camera was folded into
1.1.1 rather than waiting for 1.1.2.

## Known issues and in-flight notes

Discovered during the build, deferred within v1.0, and tracked here so nothing quietly
disappears between checkpoints.

### Open — needs an answer from the owner
- ~~Saved rosters — dance pools~~ — settled in D-070; spec in PRD § Saved rosters. Built in 1.1.0.
- **Review 1.1.0 and confirm D-071's choices** before it is pushed to `main`.
- **D-073's four questions** before sharing (1.1.1) is built.
- **Re-share the guide on Drive.** The regenerated `organizer-guide.docx` is in the repo; any copy
  already on Google Drive is the 2026-10-05 version and has to be replaced by hand.

### Closed
- ~~Declare 1.0.0?~~ — declared 2026-10-24 (D-067).
- ~~The organizer guide .docx is out of date~~ — regenerated for 1.0.0 by `npm run share`.
- ~~Spin-order choice is not on the roster screen~~ — resolved in 0.9.5. Setup is staged now, and
  the choice sits on step 2, *How it runs*, exactly where the PRD's screen table always put it.
- ~~Storage failure is silent~~ — resolved in 0.6.0 by D-031; a failed write raises a banner.
- ~~No way to correct a typo in a dancer's name~~ — resolved in 0.3.1; renaming is available from
  Options and is confirmed before it applies.
- ~~Roster vs session dancers undefined~~ — resolved by D-023 and written into the PRD.
- ~~The 28-character cap is unvalidated~~ — resolved by D-022; the wheel now derives its own limit.
- ~~`projectPools` must be the code the session uses~~ — resolved in 0.3.0 by extracting `buildPools`.

### Open — flagged, resolvable without input
- **Picking another group discards this group's unsaved check-in.** Guests added for tonight on a
  group that never started its night are lost if a different group is picked. Which group? labels a
  group whose check-in has guests or birthdays, but does not ask. Cheap to add a confirmation if it
  ever bites. (found 1.1.0)
- **A guest added *and* removed during the night is not asked about.** The working list no longer
  holds them by the end. Guests added at check-in are always asked about, even if they leave early.
  (found 1.1.0)
- **The 1.0 roster key is never deleted.** Deliberate, so an older build still finds its list; it
  simply stops being updated. (1.1.0)
- **The About page reads as wordy.** Raised by the same colleague who did the original cold read,
  on the second look. Deliberately **not** acted on: one person's reaction to a page they will read
  once is thin evidence for a rewrite, and the owner's call is to wait and see whether it comes back
  from anyone else. If a second reader says it, trim it — the two cards that carry weight are who
  made it and what it does with your data. (found 2026-08-31)

### Testing gaps
- **Divisions on the wheel have not been run in a room.** 0.16.0 was proven by 80 simulated nights
  and played with by the owner, but never at a real event. Expected to wait: the owner rarely uses
  divisions; they came from another organizer's need. The first real test is most likely hers.
  (found 2026-10-24)
- **Real touch interaction is verified on devices, not in the harness.** The rehearsal and a full
  real event both put fingers on real screens, which is the confidence that matters. What remains
  true is that the browser pane's click handling times out often enough that screens are usually
  driven programmatically during a build — same code paths, but not the same proof. Anything that
  depends on hit targets or gestures is worth a pass on the tablet before it ships.
  (found 0.2.0, narrowed 2026-08-31)
- **No component or end-to-end tests.** By design (D-007) — but it means screen-level regressions
  would be caught by eye, not by the suite.
- **The audit only ever checked text.** Box edges measured about 1.5:1 everywhere and passed every
  audit for weeks, until two testers said boxes were hard to see. The script now checks edges too.
  The general lesson: an audit certifies what it measures and nothing else, so a clean run is only
  as good as its list of checks. (found 0.13.0)
- **Test helpers can hand back the wrong thing silently.** `runSession` returned a session that had
  never completed whenever prompts were switched on, which made a new test pass while asserting
  nothing. Fixed, and the helper now asserts it got where it claims. Worth remembering that a green
  suite proves the assertions ran, not that they meant anything. (found 0.11.0)

## Open questions carried into the build

**None.** All three v1.0 questions were resolved on 2026-08-25 — see D-015, D-016, D-017.
v1.0 is fully specified.

Open questions for v1.1 and later remain parked in the [PRD](prd.md), deliberately: they are
better answered by running a real event than by deciding now.
