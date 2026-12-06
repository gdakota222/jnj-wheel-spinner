# JnJ Wheel Spinner — Product Requirements

**Status:** **v1.0 is done** — declared 1.0.0 on 2026-10-24 (D-067), after a real event and a passed
handoff rehearsal. Parts of v1.2 and a practice mode shipped early. **v1.1 is next, saved rosters
first** (D-068). **Saved rosters built as 1.1.0 on 2026-12-06** (D-071), awaiting review; sharing
next. Later versions outlined.
**Last updated:** 2026-12-06
**Progress:** see [build-tracker.md](build-tracker.md) · **Live:** https://gdakota222.github.io/jnj-wheel-spinner/
**Companion doc:** [intent.md](intent.md) — why this exists, design principles, permanent non-goals.

This document is **what gets built, and in what order**. Detail is deliberately front-loaded
into v1.0; later versions carry their decisions but not their final polish, and are expected
to change once a real event has been run.

---

## Problem

Running a social Jack & Jill puts the organizer in charge of pairing admin — tracking who
has already danced, who is still waiting, and who ends up with whom — during the exact
stretch of the night when the room has nothing to look at. That costs the organizer
attention they would rather spend hosting, and it leaves a recurring gap where the
event's energy drains instead of building. The opportunity is that the pairing moment
already has everyone's attention: done right, the admin stops being overhead and becomes
the part of the night people watch.

### What this statement assumes
Two things are inferred from design decisions rather than stated outright, and are worth
confirming once v1.0 has been run at a real event:

- **That dead air, not time or fairness, is the primary pain.** The app consistently
  trades efficiency for spectacle, which only makes sense if the gap in the night matters
  more than the minutes it costs. If the real pain is cognitive load on an organizer who
  is also DJing, priorities change.
- **That the room is already gathered and watching.** Spotlight format depends on an
  attentive audience. Whether that attention exists at a social, or has to be created, is
  a different problem with a different solution.

---

## Devices

**Primary device: a Samsung Android tablet.** That is what the owner runs events on, so it is the
device that must work on the night and the one every rehearsal (0.8.0) is done against.

**Apple must work too.** iPhone and iPad are fully supported targets — other organisers will not
all be on Android, and a web app that only works on one platform has thrown away its main
advantage. Neither platform is allowed a broken experience.

**Where the platforms genuinely differ**, and what it means:

| | Android (Chrome) | Apple (Safari) |
|---|---|---|
| **Install to home screen** | Full install; the manifest is honoured | Add to Home Screen; more limited |
| **Portrait lock** | Respected on phones; **ignored on tablets**, which rotate freely | Ignored — the layout must hold up if rotated anyway |
| **Second screen (v1.3)** | Presentation API supported — the private-ballot path genuinely works | Not supported; falls back to the "pause mirroring" warning |
| **Screen wake lock** | Supported | Supported from iOS 16.4 |

**Consequence worth noting early:** the audience-vote privacy feature in v1.3 was written assuming
it would usually degrade to a warning. On the primary device it will actually work, because Android
Chrome supports driving a second screen with different content. The fallback still has to exist for
Apple, but the good path is the likely one here.

---

## Users

More people use this app than "the organizer." Several design constraints come from the
ones that are easy to overlook.

| User | What they do | Why they matter |
|---|---|---|
| **The operator** | Holds the device, drives every spin. MC, DJ and organizer are often one person. | **May also be dancing** — see below. |
| **The voters** | In an audience vote, 10–20 people each take the device for one ballot. | By headcount, the **largest group of humans who touch the app**, and the least prepared: no training, one interaction each, loud room, queue waiting. |
| **The room** | Reads the app without ever touching it. | Most visual requirements — portrait on a TV, contrast, color-blind palettes, "must not be distracting" — exist for these people. |
| **The dancing couple** | Reads the prompt from the floor, at a glance, then performs it. | The prompt stays on screen mainly for *them*, not for the operator's memory. |
| **The deck author** | Same person as the operator, but at home, unhurried, two hands free. | Three of five title-screen destinations belong to this context. |
| **The second organizer** | Receives a shared deck, or picks up the tablet mid-event. | Arrives with no context and no onboarding. |
| **The practice organizer** | Runs a JnJ practice group, not a social — the first is an All-Star running a bi-monthly competition-practice night. Uses the Quick list and, often, divisions. | Sets the app up **without the owner there**, so setup, the Quick list and divisions have to explain themselves. Cares about fast pairings and fair levels, not spectacle. |

There are no accounts and no logins. **The app never knows or cares who is holding it.**

### Three contexts, not one
1. **At home — calm.** Writing decks, saving rosters, receiving a shared deck. Two hands, no time pressure, no audience.
2. **At the venue — live.** Running the session. One hand, a room waiting, a person who is also hosting.
3. **In the crowd — passed around.** Voting. Untrained hands, impatient queue, one shot.

Most requirements in this document assume context 2. Contexts 1 and 3 are where the app is
most likely to be under-designed.

### The operator may be dancing
The operator can dance in the event, or not — both are normal. When their name comes up they
**put the tablet down or hand it to whoever is nearest**, and that must be a non-event.

**The rule: the app is never tied to a person.** Anyone who picks up the device continues
from exactly where it was left. This is the same requirement as crash recovery, and the same
mechanism satisfies both — a locked tablet, a swiped-away app, a dead battery, and a tablet
handed to a friend are indistinguishable from the app's point of view.

The interface consequences are captured as standing law in
[intent.md § Design principles](intent.md) and apply to **every version**, starting with v1.0.

### Audience: built for one, legible to others
v1 is built for the owner to run their own events, with the explicit hope that other
organizers use it later.

- **Build now** — because the mid-event handoff already demands it: self-evident live
  screens, plain labels, no hidden state. A friend must be able to **continue** the app.
- **Defer** — genuinely not needed yet: first-run tutorials, help text, onboarding, anything
  that teaches the format from scratch. A stranger does not yet need to **learn** the app
  unaided.

**One asymmetry to stay conscious of:** deck sharing (v1.4) is inherently a two-organizer
feature, so the mechanism for other organizers ships before the design for them does.

> **Revisit this section** when v1.4 ships, and again if anyone outside the owner's own
> events starts using the app. The user model is written for today, not for that world.

---

## How we'll know it worked

Success is stated in [intent.md](intent.md) as: the event runs smoothly, the organizer has
less hassle, and it's fun for everyone. Those are not directly measurable, so these are the
**observable signals** to watch for at the first real events:

**Good signs**
- A full session runs start to finish without the operator opening the roster editor to fix something.
- The room's attention turns to the screen during a draw, unprompted.
- The tablet changes hands and the new person just carries on.
- People talk about the prompts afterward.

**Warning signs**
- Anyone asks "who's next?" or "whose turn is it?" — the screen is not self-describing enough.
- The operator narrates what the app is doing — the same failure, louder.
- Re-spin gets used often — worth knowing *why* each time.
- The pass-around vote stalls, or people decline to vote.
- The night sags between the last dance and whatever ends it.

**v2 signals** — specifically watch for these; they decide the parked features in v2.0:
- The operator starts a fresh session with the same roster more than once in a night.
- Dancers ask to go again, or there's time left after the pass completes.
- Someone asks for a dance style other than West Coast Swing.

---

## Version roadmap

| Version | Theme | Why here |
|---|---|---|
| **v1.0** | **One complete session** | The smallest thing that solves the stated problem at a real event. |
| **v1.1** | Self-sufficiency | Run events without editing source. Cheap, and immediately wanted after event one. |
| **v1.2** | An ending | Closes the largest experiential hole for modest cost. |
| **v1.3** | The audience decides | The most complex feature in the product. Built with real-event knowledge. |
| **v1.4** | Sharing decks | Only matters once decks are worth sharing, which requires v1.1 plus content. |
| **v1.5** | Delight | Pure polish. Deliberately last; nothing depends on it. |
| **Practice** | Quick list and divisions | Shipped out of sequence in 0.15.0–0.16.0 for a real practice group — see D-056 to D-064. |
| **v1.6** | Event history | Save past events with dates, names and the songs danced. Overturns a permanent non-goal — see D-043. |
| **v2.0** | Parked | Genuinely undecided. Answered by use, not by planning. |

**Ordering rationale.** v1.1 before v1.2 because a tool you can't edit without a code editor
isn't finished, and authoring is far cheaper than the winner flow. v1.2 before v1.3 because
Mode A (the operator picks) closes the "night has no ending" hole for a fraction of the cost
of ranked voting. v1.4 after v1.1 because there is nothing worth sharing until decks can be
written. v1.5 last because sloth mode and audio are the only things in the product that
nothing else depends on — and the only things whose absence no one will notice.

---

## v1.0 — MVP: one complete session

**Goal:** run one real Jack & Jill, start to finish, on a tablet, with no internet.

### Core loop
1. Title screen → **Start a Session**.
2. Build the roster: names with roles.
3. Session starts: switches assigned, spin order fixed.
4. **Spin 1** draws from the first pool. **Spin 2** draws from the second pool.
5. The couple is revealed.
6. If prompts are on, **Spin 3** draws a prompt for that couple.
7. The couple dances in the spotlight. Screen holds on the prompt.
8. **Next Couple** → back to the wheel.
9. Repeat until the larger pool empties. Session complete.

Draws and dances **alternate**. Pairings are never drawn up front — the draw is part of the
show, not preparation for it.

### Roster

**What a roster is.** A **roster** is a saved list of dancers that the app remembers
permanently, across sessions and restarts. When a roster is loaded into a spin session, its
dancers become **the dancers in that session** — and only for that session. The session is a
working copy; the saved roster is the durable thing.

- The app **always remembers saved rosters**. Ending a session never discards one.
- Changes made to dancers during a session belong to that session. Whether they are written
  back to the saved roster is the operator's explicit choice, never automatic — a one-night
  guest should not silently join the regulars.
- ~~**v1.0 as built collapses the two.**~~ Separated in 1.1.0: the session works on tonight's list,
  and the saved roster changes only through check-in edits and the end-of-night question (D-071).

- Add and remove dancers; each marked **Leader**, **Follower**, or **Switch**.
- **Rename a dancer.** Typos happen, and a wrong name on the wheel is visible to the whole room.
  Renaming is confirmed before it applies.
- **Names must be unique, and must include a last name or at least a last initial.**
  "Sarah" is rejected; "Sarah M" is accepted. Validated at entry, with the reason shown.
- If two dancers still collide (same first name and last initial), the operator may **use a
  number in place of the last name** — "Sarah M 1", "Sarah M 2". Inelegant on purpose: it
  always works and takes a second.
- ~~**One roster, persisted on the device.**~~ Multiple saved rosters shipped in 1.1.0.
- **Removing a dancer mid-session requires confirmation.** If removal unbalances the pools,
  the confirmation says so plainly — that the short pool will be recycled — *before* the
  removal happens. The operator is never surprised by recycling.
- A removed dancer who already danced **stays in the session log**. Their dance happened.

### Roles and switches
- Switches are **auto-balanced**: assigned to whichever pool is short, evening the two pools.
- **Assignment happens once, at session start, and is locked for the session.** A switch does
  not float between pools and never appears on both wheels. A dancer needs to know which role
  they are dancing tonight.
- **An all-switch roster is fine** — the app randomly splits it into two pools, randomizing
  both roles and the resulting couples.

### Spin order
- Set **once at session start**: leaders first, followers first, or let the app randomize and
  announce the result.
- **Locked for the whole session.** The room learns the rhythm of the draw; a changing order
  would read as a bug.
- **The wheel must always display which pool it is spinning** — *Now spinning: Followers*.
  That fact otherwise lives only in the head of whoever set it up.

### The wheel
- One wheel, reloaded with the appropriate pool between spins.
- Names rendered legibly on the wheel. **No adaptive rendering needed** — at most ~20 dancers,
  names always fit.
- Playful, colorful, bouncy. Landing is the moment; give it weight.

#### The last dancer in a pool
When a pool is down to one name the outcome is already known, and the room knows it too.
**The wheel still spins — and the app acknowledges the joke rather than pretending.**

- The spin happens, so the session's rhythm never breaks. The room has learned this rhythm over
  the whole night; skipping the spin at the end would land as a bug.
- **The app winks at it.** Different copy, and a spin that plays on the inevitability — slower,
  sillier, or comically brief. Exact copy and timing are a build-time detail to try on the device.
- The tone is *shared joke*, not *system message*. Everyone present already knows who it is; the
  app being in on it is funnier than the app being solemn about it.

### Pools, recycling, and why repeats are impossible
- A drawn dancer leaves their pool and stays out until everyone has danced.
- When one pool empties while the other still has dancers, the app **auto-recycles the short
  pool** — silently, no operator action — so nobody sits out.
- **No repeat-avoidance logic is needed, and none should be built.** The larger pool drains
  exactly once, so each of its dancers is drawn at most once; the smaller pool recycles, but
  each time is matched against a fresh, not-yet-drawn partner. A repeat needs *both* dancers
  to come around again, and the larger pool never does. Recycling cannot manufacture a repeat.
- Consequence: the app **tracks no pairing history**. The session log exists to be read, not
  to constrain draws.

### Re-spinning
The wheel is fine; the world around it isn't — a dancer stepped outside, is injured, declines,
or the operator double-tapped. One correction tool: **re-spin the current draw.**

- Discards the name just drawn and spins that pool again. The discarded dancer **returns to
  the pool immediately** and stays eligible.
- Applies only to a draw **in progress**. Once a couple is complete it stands. There is no
  undo of a finished pairing — this keeps the log honest.
- A dancer who genuinely cannot dance is handled by **removing them from the roster**, not by
  re-spinning around them each time.

### Prompts
- A prompt has **two parts**: a **short catchy name** (the headline, punchy enough to read off
  a spinning wheel) and a **brief description** of how the challenge works.
  > **A Whole New Level** — Dancers must add as many level changes to their dance as they can.
  > The more drastic the level change, the better.
- **On the wheel: the name only.** Descriptions don't fit on a wheel segment; the short name is
  doing real work, not just being fun.
- **On the reveal: both**, name large and bold, description beneath, sized for the room.
- **The Westie Starter Pack** ships built in: 20 West Coast Swing prompts, each a constraint on
  *how* to dance rather than a demand for a specific move, so mixed levels can all take part.
  Rewritten after the first event to invite rather than demand — see [prompts.md](prompts.md) for
  every deck, the writing rules, and what changed.
- **The original wording is archived, not deleted**, as a second selectable bundle. A bundle can be
  chosen in the Prompt Bank and the next session draws from it, so the two can be run on different
  nights and the dancers asked which they prefer.
- **Which bundle is in use is stated where it matters**: on the roster screen beside the challenges
  question, with the count in play and a way straight into the Prompt Bank; and at the top of the
  Prompt Bank itself, with an **In use** badge on the bundle.
- **Every bundle at once** can be selected from *View all Prompts*, with a caution that mixing the
  rewritten and archived wording makes the comparison unreadable while it is still being run.

### About, and asking for support
Asked for after the first real event: make it clear a person made this, and let early adopters
buy that person a boba if they want to.

- **Shown once, on the first launch after installing**, as a full screen rather than a dialog. On
  a phone a dialog would be a cramped box over a screen the operator has not seen yet.
- **Permanently available** from **About** on the title screen, with the same content. The promise
  made on first launch has to be the promise still there a month later.
- **Never over a restored session.** An operator whose tablet died mid-event needs their couples
  back, not an introduction to an app they are already running.
- **States plainly that nothing leaves the device** — no account, no server, no ads. This is the
  one screen where that claim is worth making explicitly, and it is true.
- **Donations are opt-in, and only shown once they exist.** Every outward link lives in one file
  (`src/support.ts`); an unset handle renders nothing rather than a button that leads nowhere.
  **Live since 2026-10-24:** Ko-fi first (a giver needs no account of their own and sees no real
  name), then Venmo by the owner's choice, each with a QR code so a dancer can scan the operator's
  screen with their own phone. Shown on the About page only — never on the wheel or the TV.
- **Redrawing a challenge spins the wheel again, with the replaced one taken off it.** The couple
  sees a genuinely different set rather than a wheel that passes over a segment it cannot land on.
  The replaced challenge returns to circulation once the couple is committed — it was never danced.
- **The Prompt Bank** (title screen) lists every prompt with its description, grouped by bundle,
  and lets the operator **set prompts aside** so they stay off the wheel until put back. Set-asides
  persist on the device and apply to every future session.
- **Writing prompts and building custom bundles is v1.1**, alongside deck authoring — see below.
- **One prompt per couple**, drawn immediately after the couple forms.
- **Prompts do not repeat within a session.** A drawn prompt is out for the night.
- If the pool runs dry, the app **says so plainly** ("You've used all 24 prompts") and only then
  starts recycling. Exhaustion is surfaced, never silent.
- **Prompts are toggleable** — the app runs as a pure pairing tool with the wheel switched off.
- **The choice is made explicitly during setup**, on the roster screen, before the session starts.
  There is no default to discover: the operator sees a clear on/off control and picks.
- **Why asked rather than defaulted:** a default set the wrong way is only discovered mid-session,
  when changing it is disruptive. Asking costs one tap and makes the feature visible to a second
  organizer who has never seen the app — which a buried toggle would not.

### The session screen never scrolls
Once a session is running, **everything needed is on one screen**. At the first real event the
Lock control sat below the fold and had to be hunted for mid-event; anything that needs scrolling
during a session is effectively hidden.

- **The wheel is front and centre**, sized to whatever space is left rather than a fixed size.
  Nothing sits beside it that would knock it off centre.
- **Always visible:** the pool label, the wheel, the result, the primary action, **Undo** and
  **Lock screen**.
- **Behind the Tools sheet:** view log, re-spin, edit dancers. Useful, rarely urgent, and each one
  is a tap away.

### The finished night is a record, and it does not scroll
- **The winners and the AllSkate are part of the record**, in the list, where they happened: the
  winning couple's row takes the crown's gold and says **Winners**; the AllSkate closes the night
  as its last line, in cyan.
- **Only the list scrolls.** Heading, endings and the way out stay put, as they do in setup and
  during the session. A big night makes a long list, so the list scrolls inside its own space.
- **The cards lead with the result once there is one** — *Winners: Tom K & Marco R*,
  *AllSkate: Hands Off* — because on a big night the marked rows can be scrolled out of sight,
  and the cards never are.

### The completed session is split by kind
A finished night holds two different sorts of thing, and rendering them as four identical buttons
with a paragraph under each is what made the screen feel cluttered.

- **Ways to end the night stay on screen**, as two cards that look like events rather than menu
  items: **Crown a Winner** in the app's gold, **AllSkate** in a cyan from the wheel palette. Two
  colours and two words, so neither depends on colour alone and they never read as the same control
  pressed twice.
- **Ways to leave live behind one quiet control**, in the same slide-up sheet the session uses for
  Tools — *Start a fresh session* and *Back to the roster*. That sheet is where the warning belongs
  too: starting fresh wipes the log, so it is a step removed and carries its own caution rather
  than shouting it from the screen behind.
- **A card carries its own result.** Once crowned, the card reads *"Winning couple — Sarah M &
  Priya N — show it again"*, which removed a separate banner and its two buttons. Changing the
  winner is still reachable: the card replays the curtain, and the curtain's own way back lands on
  the picker.

### The app explains itself — a reference page and tips, not a tutorial
Asked for after the handoff rehearsal: a newcomer liked the app but wished it said more about how
it worked, and wished they could skip a spin — which a double-tap already does, and nothing had
told them.

- **How it works**, from the title screen: every feature in one line, grouped the way a night
  runs. Always there to come back to. Terse on purpose; a reference page is scanned, not read.
- **One-time tips at the moment they matter.** "Tap the wheel to spin it" before the first spin;
  "tap to hurry it — double-tap to skip" *during* the first spin, the only moment that tip means
  anything. Each shows once.
- **Tips can be brought back.** They are remembered per device, and the device is exactly what
  gets handed over: in the rehearsal, a newcomer on the owner's tablet was shown no tips at all,
  because that tablet had seen them all weeks before. *How it works → The app → Show the tips
  again* resets them before handing it over.
- **What it does not do:** a guided tutorial with arrows pointing at each control. Considered and
  set aside — expensive to build, broken by every screen change, and skipped by most people.
- **Easter eggs stay secret.** Sloth mode, and any egg added later, is never listed. The birthday
  jam *is* listed, because an operator cannot use it without knowing the press-and-hold exists.

### The title screen fits one screen
Same rule as everywhere a session happens. *Start a Session* stays the one big button; *Prompt
Bank, How it works* and *About* share a row; what is coming later is one line of text instead of
three buttons that cannot be pressed. The wheel mark takes whatever height is left — large on a
tablet, smaller on a small phone — so it is never the thing that pushes the menu off the screen.

### Names can be corrected while setting up
The first thing a stranger hit in the handoff rehearsal. Renaming works exactly as it does
mid-session — **Rename** beside the name, a field, *Cancel* or *Save name*, the same duplicate
check — minus the confirmation, because nothing is live yet. One way to rename, learned once.

### Setting up is staged, and the way on is never below the fold
The same rule, applied one screen earlier. A colleague meeting the app cold at the first real
event scrolled past the roster, the counts, the spin order and the challenges question hunting for
the button that starts the night.

- **Three steps: How it runs, Dancers, Start.** Numbered and ordered, because someone who has
  never run this needs telling what setting up involves. How it runs comes first because it
  shapes the roster: the *Match by division* toggle lives there, and turning it on puts division
  pickers on the Dancers step (D-065).
- **Every step is reachable at any time**, by tapping it. Nothing in the step bar is disabled — an
  organiser on their fifth event should not have to walk a wizard to change one answer.
- **A step marks itself done with a tick**, not with colour alone.
- **The step bar and the primary button are pinned.** Only the content between them scrolls, so
  the thing to press next is always on screen.
- **The last step is a summary** of everything decided — dancers, spin order, challenges and
  bundle — each with **Change** beside it. The last chance to catch an answer set two steps ago,
  before anything is committed.

### The back gesture goes back, not out
Mid-session, the Android back gesture steps back through what is on screen, most recent first,
and never leaves the app:

1. A question is open → it is answered *no*.
2. A sheet is open (Tools, the log, dancers, session options) → it closes.
3. Something can be undone → **the Undo prompt opens**, saying exactly what it would reverse.
   The gesture never undoes anything by itself; a brushed screen edge silently rewinding the
   night would be a far worse bug than the one this replaces.
4. A wheel is spinning → nothing. Leaving mid-spin is the worst outcome available.
5. Nothing to undo → the same as the **←** button: back to setup, asking first if anyone has
   danced.

On the finished session, back opens *Session options* rather than taking one of them, since
*Back to the roster* clears the night. During the curtain it does nothing at all — a swipe must not
break a reveal in front of a room.

**While the screen is locked, back does nothing at all**, however often it is pressed, and says
so. What no web app can do is stop the Android **home** or **recents** gestures; the lock stops a
back swipe, and cannot stop someone going home.

Everywhere outside a session, back still warns once before closing the app, as before.

### Undo
**Any action can be stepped back** — a draw, a prompt draw, a dancer added, renamed, removed or
re-roled. The session and the roster are restored **together**, because a dancer edit changes both.

- **A spin and its landing are one step**, so undo removes a whole draw rather than leaving a wheel
  mid-turn.
- **Undo asks first**, naming exactly what it will undo. Pressing Undo a second time confirms.
- **Undoing a re-spin says where re-spin lives**, so the operator does not think undo is the only
  way back to it.
- History is **in memory for the run of the app**. A crash restores the session but not its undo
  steps — see D-037.

### The wheel is the control
- **Tap the wheel to spin.** At the event almost everyone did this before reaching for the button;
  the operator hands the device to the drawn follower so she spins for her own leader.
- **Tap while spinning to hurry it** — the wheel races to the result it was already going to reach.
  The showmanship stays; the waiting does not.
- **Double-tap to skip entirely**, for when the night needs to move.
- The winner is chosen **before** the animation, so neither shortcut can change what was drawn.
- The "tap the wheel" hint is a **one-time reminder**, not permanent furniture beside the wheel.

### While the couple dances
The longest-lived state in the app: two or three minutes, up to ten times a night, on a screen
a room may be watching. It must **hold, not perform**.

- **The wheel disappears.** It has done its job, nobody is looking at it, and the room needs the
  names and the challenge — this is also the screen being cast to a TV.
- Shows the **couple** and **the prompt** (name and description) and nothing competing with them.
- Background uses the current theme's colors — it should still look like the app.
- **Must not be distracting.** No looping animation, no attention-seeking motion. The dancers
  are the show; the screen is a reference card. This is the deliberate exception to the app's
  "fun to watch" bias.
- **Advancing is a press and hold**, not a tap — `Hold for next couple`, or `Hold to see results`
  on the last one. The hold fills as it progresses, so the gesture shows its own state.
- **There is no lock on this screen, and it does not need one.** The only action is a hold, and a
  pocket can press but cannot hold. An overlay was built and removed: it looked so much like the
  dance hold itself that the two were impossible to tell apart, which is worse than useless on a
  screen being cast to a TV. See D-041.
- **No timer, no auto-advance** — only the operator knows when a dance is over, and anything on a
  clock punishes a handoff.
- `Next Couple` must be the **most obvious control on the screen**. It is the one thing a
  stranger has to find instantly.

### The birthday jamboree
A dancer can be marked as **the birthday dancer**, and the session stops to celebrate them.

- **Marked by long-pressing their name in the roster**, before the session starts. Undiscoverable
  on purpose — nobody stumbles into it — and always confirmed, so a stray hold costs one tap.
- Marked dancers carry a **subtle marker in the roster list only**. Nothing gives it away during
  the session; the surprise is the point.
- **When that dancer is drawn — whichever spin, whichever role — everything stops.** A party
  popper fires and the screen shows:
  > **Jamboree**
  > Happy Birthday [Name]! All contestants and/or viewers must birthday jam [Name], but they get
  > to choose the song!
- A **Jam Over** button returns the session to exactly where it was. Drawn on the first spin, it
  goes back to waiting for the second; drawn on the second, it carries on to the challenge or the
  dance. The interruption leaves no trace in the flow.
- **Once per dancer per session.** A recycled pool can draw the same person twice; the jam does not
  repeat. See D-035.
- **More than one birthday dancer is jammed together, in one interruption.** The jam fires at
  whichever of them the wheel reaches first and names them all — *"Happy Birthday Dakota G and
  Zoe K!"* Drawing the others later does not stop the night again. Quicker than pausing once per
  person, and better as a moment: everyone is celebrated at once rather than in instalments.

### Lock screen
A lock that freezes all input, for pocketing the device between couples. At the first real event a
pocket press re-spun a follower and cost her place in the night.

- **Unlocked by press and hold**, never a tap — a tap is exactly what a pocket produces.
- **Not offered while a couple is dancing.** That screen advances on a hold instead, so there is
  nothing there for a pocket to trigger, and the cast screen stays clean. See D-041.

### Session log
- A running on-screen list of the session's pairings, so the operator can see who has danced.
- **Display-only and session-only.** Not exported, does not survive a new session, drives no logic.
- **Lives as a slide-up panel on the wheel screen** — tap to open over the wheel, tap to dismiss.
  It is never a destination the app navigates to.
- **Why a panel, not a screen:** a separate screen is one more place the tablet can be put down.
  Whoever picks it up would find a log instead of the wheel, with no idea what they were looking
  at — a direct violation of the self-describing principle at the exact moment it matters most.
- **Alternative held in reserve:** if the panel proves to crowd the portrait layout in real use,
  moving the log to its own screen is the fallback. Revisit after the first event; if it moves,
  the handoff problem above has to be solved rather than accepted.

### Ending a session
- **A session is one pass through the roster.** It ends when the **larger pool empties**.
- Starting a fresh session is a **clean slate**: pools refill, log clears, no memory of who
  danced with whom. Nothing carries over.

### Persistence and crash recovery
**The session is saved to the device continuously and the app always resumes exactly where it
left off.** A locked tablet, a dropped tab, a swiped-away app, a dead battery, or a handoff to
another person must not cost the night.

- Persist on **every state change** — each draw, each `Next Couple` — not on a timer. The event
  is slow, the writes are tiny.
- The saved session is cleared **only when the session ends** or the operator deliberately
  starts a fresh one.
- **Stored on the device in v1.0:** the roster, the built-in decks' used/unused state, and the
  in-flight session.

### Event size guidance
- **3 couples minimum for a normal session, 5 is the sweet spot, 10 is a hard maximum.** Past
  ten, the people who danced first are bored before the last pair takes the floor.
- Because the short pool recycles, **couples = the size of the larger pool** — so the cap is on
  the larger pool, not the headcount. Ten couples means roughly **20 dancers at the outside**.
- **The app says this, it doesn't just enforce it.** Surface the guidance while the roster is
  built, and warn as it grows past the sweet spot toward the maximum.
- Rosters below three couples get special modes in later versions (v1.1 and v1.3). In v1.0 the
  app simply warns.

### Screens in v1.0
| Screen | Notes |
|---|---|
| Title | One screen, no scrolling. **Start a Session**, then **Prompt Bank · How it works · About** in a row, and one line saying what arrives later. The permanent home of the app title. |
| How it works | Every feature in one line each, in four tabs — *Setting up, Running, The end, The app* — and a button to bring the one-time tips back. Easter eggs deliberately absent. |
| Session setup | Three steps — How it runs, Dancers, Start — with a pinned step bar and primary button, and a summary before committing. |
| About | Who made the app, that it holds nothing off the device, and where to chip in. Shown once on first launch, and permanently on the title screen. |
| Crown a winner | The session's couples, one chosen, nothing committed yet. *(v1.2, shipped early in 0.10.0.)* |
| Curtain and reveal | The drumroll, the countdown, and the names. *(v1.2, shipped early in 0.10.0.)* |
| AllSkate | Three ways to land on one last challenge, revealed identically. *(v1.2, shipped early in 0.11.0.)* |
| Wheel | Labeled with the pool being spun. Re-spin available. |
| Couple reveal | Both names, big. |
| Prompt reveal | Name and description. |
| Dance hold | Prompt + `Next Couple`. |
| Session log | Reachable during the session. |
| Session complete | End of the pass, with *Crown a Winner* and *AllSkate* offered and neither owed. |
| Prompt Bank | Every prompt with its description, by bundle, with set-aside toggles and a bundle picker. |

### Explicitly not in v1.0
The winner feature in any form, deck authoring, deck sharing, the all-skate, sloth mode, audio,
color-blind palettes, multiple saved rosters, adding a dancer mid-session, the announce-a-re-spin
option, and the one- and two-couple special modes.

> **As of 0.16.4, three of these shipped anyway**, each for a recorded reason: adding a dancer
> mid-session (0.9.0, the first real event asked for it), the winner in Mode A (0.10.0, D-048) and
> the AllSkate (0.11.0). The paragraph below is the reasoning as it stood when v1.0 was scoped, kept
> for the record. Everything else in the list is still out.

**What cutting the winner costs:** the night loses its ending. This is the largest experiential
hole in v1.0, closed by the operator announcing a winner out loud — which is what happens today
anyway. It is cut because it is by a wide margin the most complex thing in the product, and
building it after a real event means building it with real knowledge.

### Open questions — v1.0
**None. All three resolved 2026-08-25** — prompts asked during setup, session log as a slide-up
panel, last-dancer spin with a special treatment. v1.0 is fully specified and ready to build.

---

## v1.1 — Self-sufficiency

> **In progress.** Saved rosters are built as **1.1.0** (D-071, D-072); sharing by QR is 1.1.1 and the
> in-app camera 1.1.2, waiting on the owner's answers in D-073. Deck authoring, Options and the rest
> follow.

**Goal:** run events without touching source code.

- **Prompt Bank grows up** — the read-only bank from v1.0 gains authoring:
  - Write, edit and delete prompts. The editor captures **both** fields and must not save a prompt
    with either blank.
  - **Build custom bundles** from any prompts the app holds. Deliberately deferred from v1.0 (see
    D-029) so bundles and decks are designed together rather than as two overlapping ideas.
- **The session prompt pool.** A session draws from a live pool, not a deck directly.
  - **Adding a deck mid-session merges it into the pool** — it does not replace or reset anything.
  - **Prompts already drawn stay out.** Used-prompt tracking is **session-scoped, not
    deck-scoped**; re-adding a deck can never resurrect a spent prompt.
  - If the same prompt appears in two decks it counts as one — **match on name**, so a duplicate
    cannot sneak back in through a second deck.
- **Three built-in decks ship**, all editable: **West Coast Swing starter**, **Sudden Death**
  (harder, for head-to-head), **All Skate** (silly, low-pressure, whole-floor).
- **Saved rosters** — one per group, each with regulars and a pool, a check-in every night, and
  sharing by QR code. Specified in full under *Saved rosters* below (D-069, D-070).
- **Options screen** — the configurable layer on top of the always-on accessibility baseline:
  - **Color-blind palettes** that shift the bright default scheme into distinguishable ranges.
  - **Large touch targets.** When switched on, *every* control in the app is raised to a minimum
    of **56px**, including ones deliberately slimmed for visual hierarchy (the `Edit dancers`
    button being the first such case — see D-025). Off by default, because the slimmer treatment
    is what makes secondary controls read as secondary; on by request, because hierarchy is worth
    less than being able to hit the thing.
- ~~**Add a dancer mid-session.**~~ *Shipped early in 0.9.0, from Tools — the first real event asked
  for it.* Requires confirmation, like removal. A switch added mid-session
  is assigned to whichever pool is short at that moment, and locked from then on.
- **Announce a re-spin.** Per re-spin, the operator chooses whether the room is told
  ("Re-spinning — Marco is sitting out") or it happens silently. Announcing protects the draw's
  credibility when a name visibly disappears; silence is kinder when the reason is personal.
- **Prompt-only mode (one couple).** With a single pairing there is nothing to draw and nothing
  to judge: the pairing wheel is put away and the app becomes just the prompt wheel. Two people
  practicing together is a real way this app will be used.
- Full title screen: **Start a Session · Create Decks · Saved Rosters / Data · Options**
  (Share/Receive Decks arrives in v1.4).

### Saved rosters
*Specified 2026-10-24 from the owner's answers (D-069, D-070). First slice of v1.1.*

**What a roster is.** A named list for **one group** — "Wednesday social", "West Philly practice".
Not one list of everyone the operator knows. A device holds as many as the operator likes.

**Two sections in every roster.**
- **Regulars** — the people who usually come.
- **Pool** — people the group knows who come now and then. Kept on file so they never have to be
  typed again, but not expected on a given night.
- A dancer is in one section or the other, never both, and remembers their **role** and **division**.
  The same person in two groups is two separate entries — one per roster, by design.

**Check-in, every night.** Starting a session from a roster opens on who is here tonight:
- **Regulars are in by default.** Set one aside for tonight if they are out.
- **The pool is out by default.** Tap someone to bring them in for tonight.
- **A brand-new guest** can be added for tonight too.
- None of this changes the saved roster. It shapes tonight only.

**At the end of the night, the app asks — and nothing moves until it is answered.**
- A **pool dancer who came**: keep them as a regular, or back to the pool?
- A **new guest**: save to regulars, save to the pool, or don't save?
- Asked once per person, with a sensible default highlighted (back to the pool; don't save) so a
  tired operator can tap through. Never automatic: a one-night guest does not silently join a group.

**A roster remembers its group's settings.** Whatever How it runs was set to last time for that
roster — wheel or Quick list, match by division, Strict or Merge, division order, who goes first,
challenges on or off — is pre-filled next time, and can be changed at setup as always.

**Birthdays are per night, and the app says so.** Marking a birthday is never saved to a roster.
Where a birthday is set, and in How it works, the app states that it lasts for this session only.

**Sharing a roster to another device — in-app QR.**
- **Share Roster** on a roster shows a QR code holding the whole roster: regulars, pool, roles,
  divisions and remembered settings.
- **Receive a roster** on the other device asks for camera permission and opens a live camera
  preview *inside the app* — never the phone's camera app, because on iPhone the browser and the
  installed app keep separate storage and a link would land the roster in the wrong one.
- Once scanned, the app shows exactly what it is about to add — the roster's name and every dancer
  — and adds it only on confirmation. A roster with a name already on the device asks whether to
  add it as a copy or replace the existing one.
- **Fallback:** if the camera is refused or unavailable, the same roster can be passed as a
  copy-and-paste code.
- Everything stays device to device: no server, no account, works offline.

**Carrying over the roster already on each device.** The single roster every device holds today
becomes a named roster (all regulars) the first time the new version opens. Nothing an operator has
entered is lost — including the second organizer's, which she starts entering at 1.0.0.

**As built in 1.1.0 (D-071).** Where the spec above left a gap, the build chose:
- *Start a Session* asks **Which group?** first, always. Groups are created, renamed and deleted
  (press and hold) there. The Dancers step becomes **Who's here**.
- A new dancer is added as **Tonight only**, **Regulars** or **Pool**; an empty group defaults to
  Regulars. A name matching someone in the pool offers to bring them in.
- Someone added during the night is a guest. Removing someone during the night is tonight only.
- Name and division fixes made during the night are saved back; a role change is not.
- A group's first night asks How it runs; later nights are pre-filled and open on Who's here.
- The end-of-night question is asked however the night ends, and comes back if the app is closed
  before it is answered.

### Open questions — v1.1
- **Before sharing is built (D-073):** largest real group; two new libraries (~40–60 KB); which
  iPhone tests the camera; naming a received copy whose name is already on the device.
- ~~Should a saved roster remember its **last-used deck and prompts on/off**, or is that
  per-session?~~ **Answered (D-069):** it remembers the group's last-used settings.
- When a deck is edited **mid-session**, do the edits affect the live pool immediately?

---

## v1.2 — An ending

> **Mode A, the curtain and the AllSkate shipped early, in 0.10.0–0.12.0 (D-048).** What is left of
> v1.2 is anything below that is not on the finished-night screen today.

**Goal:** give the night a finish, cheaply.

- **Winner — Mode A (operator's choice).** The operator picks. How they decided is entirely
  off-app: their own judgment, a panel, applause. The app records and reveals it.
  - **Offered, never owed.** Crowning is one option on a finished session, not a step in it. A
    night can end with no winner and the app must not imply otherwise.
  - **Only a couple that actually danced** can be crowned. The winner is stored as a position in
    the session log, so it can never disagree with the record of the night.
  - **Reversible**, like everything else: the crown can be taken back or moved, and Undo reaches it.
- **The curtain, and why it comes *after* the choice here.** The original design dropped the
  curtain first and decided the winner behind it. That is right for the audience vote in v1.3,
  where there is genuinely something to hide — but it is theatre with nothing behind it in Mode A.
  The operator picks, the picking panel sits on top of the curtain, and the tablet is mirrored to a
  TV, so the room watches the choice being made through the very thing meant to conceal it.
  "VOTING IN SESSION" would also be a flat lie. So in Mode A:
  1. The operator **chooses the couple** from the session's list.
  2. The **curtain comes down** — full-screen, softly animated. Static is not an option: a frozen
     screen in front of a room reads as a crashed app.
  3. It says **"And the winner is…"**, which is the one thing that is certainly true, and it stays
     down until the operator **presses and holds to reveal**. There is no timer. The drumroll lasts
     exactly as long as they want it to, which is also the answer to whether a curtain is worth
     anything when nothing is being cast: its length is theirs.
  4. **A countdown**, then the curtains part on the winning couple's names, large, with
     celebration: bursts from three points, confetti raining across the whole screen, a gold glow
     behind the names, and the names popping in one after the other. All of it falls *behind* the
     names so they stay readable; it runs its course and stops; and it is switched off entirely
     for anyone whose device asks for reduced motion. Sound stays in v1.5.
  - **The choice is not committed until the curtain parts.** There is a way back out right up to
    the last moment.
  - **v1.3 will sequence Mode B differently** — curtain first, because a vote genuinely must be
    hidden. That inconsistency is deliberate and is recorded rather than discovered later.
- **A landscape layout, built for the TV.** Android tablets rotate whatever the manifest asks, and
  the owner *prefers* landscape on a tablet: it has the room for everything and it fits a TV far
  better than a portrait layout letterboxed into a widescreen. v1.0 tolerates landscape; this is
  where it gets designed for — the couple's names and the challenge using the width properly, the
  wheel and the controls sharing the space instead of stacking. It belongs in this version because
  v1.2 is the first one whose whole purpose is what the *room* sees.

- **The AllSkate (optional).** One last challenge, everybody on the floor together. No pairs, no
  spotlight, no judging, no winner.
  - **Called what dancers call it.** The button says *AllSkate* and nothing else — the room already
    owns the word. What an AllSkate *is* gets explained on the options screen, where someone who
    does not know it is about to need it.
  - **Operator-triggered, never automatic.** Some nights end better on the crown.
  - **Offered independently of the crown**, not after it. A night can end on the finale with
    nobody crowned, on the crown with no finale, or on both in either order — which is the
    operator's read of the room rather than the app's. *(This answers the question the PRD carried
    about whether the finale comes before or after the reveal: neither is imposed.)*
  - **Source:** the session's own prompt bundle, danced or not. The built-in **All Skate** deck the
    PRD also names does not exist yet — it arrives with the three built-in decks in v1.1, and the
    finale will draw from it then.
  - **A finale can be redrawn.** *Choose* commits on a single tap, so the reveal offers a way back
    to the three modes, for the same reason the curtain does.
  - **Three draw modes:** **Full Random** (spins across everything, including prompts already
    danced — a crowd favorite can come back, which is often the better ending); **Surprise Me**
    (only prompts not yet used); **Choose** (no spin — the operator picks any prompt directly
    from a list, used or unused, with used ones marked). Choose is the only place in the app
    where a prompt is selected rather than drawn.
  - However it is landed on, **the reveal looks identical**. Only the operator knows.
  - If Surprise Me is chosen and everything is spent, the app says so and offers Full Random.
  - Works **even with prompts switched off** — the operator opts in deliberately and nobody is
    being judged.

### Open questions — v1.2
**Both original questions are answered**, by the same decision — see D-047.
- ~~What does the curtain say in Mode A?~~ **"And the winner is…"**, which is true because the
  winner has already been chosen by the time it drops.
- ~~Does the curtain make sense when not casting?~~ **Yes**, because it has no timer. It is held
  open by the operator and parts when they hold the button, so it is never dead time imposed on
  them.

Still open:
- **Nothing on a finished night survives a relaunch.** The crown and the finale are written to
  storage but can never be read back: a completed session is discarded on launch, which is what
  the screen has always promised ("Nothing here is saved"). v1.6's event history is where that
  changes, and the fields are already in place for it.

---

## v1.3 — The audience decides

**Goal:** hand the ending to the room. The most complex feature in the product.

- **Mode B — audience ranked vote.** The room votes by passing the device around.
- **Voters rank their top 3 only.** 1st = 3 points, 2nd = 2, 3rd = 1; highest total wins
  (a Borda count). Unranked couples score zero.
- **Rank up to 3, capped by couples in contention** — a two-couple revote asks for a top 2.
- Why three: with up to ten couples, ranking the full field stalls the pass-around, and the
  pass-around is what risks the event's pace.
- Borda because it rewards broad appeal over a passionate minority, and is easy to explain.
- **Tallies are never displayed** — not during, not at the reveal, not after. Only the winner is
  shown. Nobody learns they came last.
- **The ballot resets after every vote**, clearing to a fresh empty ballot so the device hands
  straight along with nothing to tap first and nothing left on screen.
- No voter's screen may reveal how anyone before them voted.
- **A dancer who danced twice appears twice, as two separate couples** — different pairings that
  produced different dances, scored independently.
- **The app warns** that this mode suits roughly **10–20 voters**, at the moment the mode is
  selected, not buried in settings.
- **Closing the vote:** a **vote cap** set up front, or **manual**. Either way, an **`End Voting`
  button is always available** — the escape hatch for a head count off by two, someone wandering
  off mid-circulation, or a cap set too high. Without it, cap mode can strand the operator in
  front of a waiting room.
  - **Deliberately hard to hit but easy to find.** Resistant to a stray thumb is not the same as
    hidden — a second operator may be exactly the person who needs it.
  - **Gated behind a confirmation** that says what is about to happen.

### Keeping the vote off the TV
**Intent: the TV shows only the swaying curtain while the ballot lives on the tablet.**

- **Where it works — a true second screen.** When the app can drive the TV as its own display
  (a cast session or connected external display, via the Presentation API), it sends different
  content to each: curtain to the TV, ballot to the tablet. This is the supported path.
- **Where it cannot work — OS screen mirroring.** AirPlay mirroring and Android "cast screen"
  copy the display wholesale. **No popup, overlay, or layer can be hidden from them.** This is
  an operating-system behavior, not something the app can code around.
- **What the app does:** detect what it has; if there's no true second screen, **warn before
  voting opens** that the ballot will be visible and the operator should pause mirroring for the
  vote and resume for the reveal. **Never claim privacy it cannot deliver.**
- Regardless: keep the voting panel visually compact rather than full-bleed, and never show a
  running tally or any prior voter's choices.
- Platform support varies — notably Safari on iPad has no Presentation API, so an iPad over
  AirPlay is mirroring-only. The app degrades to the warning rather than breaking.

### Ties
The app does **not** decide. It presents the tied couples with three options and lets them choose:

1. **Coin flip** — the app decides at random, with its own suspense.
2. **Share the win** — all tied couples are crowned; the reveal shows every name together.
3. **Sudden death** — the tied couples dance again, **at the same time, battle style**, all
   dancing the same new prompt. The one moment the spotlight is shared.

- **Three or more couples can tie**, and the flow is unchanged — every tied couple goes into
  sudden death together. The field is never narrowed first.
- **Couples may opt out.** Withdrawing removes them from contention. If opt-outs leave one couple
  standing, that couple wins outright.
- **If every tied couple opts out, nobody wins** — and the app leans in rather than erroring: a
  **crying sloth** and **NO WINNER** in big bold text, with a defeated sound. A deliberate joke
  ending, not a failure state. (This sloth appears in **both** themes — it predates the easter
  egg and is not a hint toward it.)

### Sudden death rules
- **Always uses a prompt**, even when prompts are off for the event — the prompt is what makes
  the rematch a fair, comparable head-to-head.
- Therefore the app must **warn the couples before they choose it** that sudden death requires a
  prompt, explicitly noting this holds even with prompts off. A couple that opted out of prompts
  all night should never be ambushed — and this warning is exactly when a couple might opt out instead.
- **Prompt source is the operator's choice:** the session's prompt pool (with everything already
  danced still excluded), or the built-in **Sudden Death** deck. With prompts disabled there is
  no pool, so that option falls back to the last-used deck, then the WCS starter.
- **After the sudden-death dance**, winner selection reopens, scoped to the couples who danced it.
  The operator picks Mode A or Mode B; it need not match what was used earlier. If that also ties,
  the same three options are offered again.
- **Two-couple rosters enter sudden death automatically.** There is no point running a two-couple
  pass and then a vote — that *is* a head-to-head. **The app warns while the roster is being
  built**, not at the start button, so the operator can add dancers if that wasn't the intent.

### Open questions — v1.3
- **How is the ballot ordered?** Draw order, random per voter, or fixed? Ranked ballots have known
  order bias, and this decides whether the app inherits it.
- **Can the operator vote?** They're a dancer too, often.
- **What happens if a voter walks off with the tablet** or abandons a half-filled ballot — does it
  reset on a timeout, and does that violate the no-timers rule?
- Should the app show **how many ballots have been cast** so far, given tallies are secret?

---

## v1.4 — Sharing decks

**Goal:** hand a deck to another device. All methods work with **no server and no internet**.

- **QR code** — one device displays, the other scans. The primary method: nothing to send,
  nothing to install, works with dead venue wifi. **Capacity is tighter than it looks** — each
  prompt carries a name *and* a description, so a realistic deck fits perhaps **15–30 prompts**
  per code rather than the 50–100 a name-only prompt would allow. The app must **measure the
  actual deck**, detect when it won't fit, and steer the user to another method rather than
  producing an unscannable code.
- **File export/import** — save a deck to a file, send it by AirDrop, email, chat, anything. No
  size limit; the fallback for large decks.
- **Share code** — a block of text copied into any messaging app and pasted back in on the other side.
- **Importing is non-destructive** — an incoming deck is **added alongside** existing decks, never
  silently overwriting one with the same name.
- Adds **Share / Receive Decks** to the title screen.

### Open questions — v1.4
- What happens on **import of a deck you already have** — duplicate, merge, or rename?
- Should a shared deck carry **attribution** (who wrote it), given there are no accounts?

---

## v1.5 — Delight

**Goal:** the parts nothing depends on. Deliberately last.

### Sloth theme (hidden easter egg)
A second full theme — still colorful and playful, but **sloth-themed throughout**: sloth artwork,
sloth-flavored copy, sloths in the wheel, the curtain, and the celebration.

- Not just a reskin — **the animations and sound effects get sillier**. The wheel can wobble,
  lurch, or slow absurdly before landing; the reveal can flop in rather than pop; the celebration
  and defeat sounds lean goofier. Where the default theme is fun, sloth mode is ridiculous.
- **Silly and clear, both.** Sloth mode is held to every design principle the default theme is:
  names legible, labels plain, contrast and touch targets honest, screen still self-describing.
  The wheel may lurch absurdly on its way to a name — it must still land on a name anyone can read.
  **Ridiculousness is added on top of clarity, never traded against it.**
- **Deliberately undiscoverable.** Nothing in the normal UI hints it exists — no settings entry,
  no toggle, no menu item. Someone else operating the app should never stumble in or wonder what
  they're missing.
- **Two unlocks:** **seven taps on the app title** (quick, one-handed, works mid-event; the same
  seven taps toggle it back off), or **adding "Dakota Gibbs" / "Dakota G" to the roster**
  (case-insensitive, whitespace-tolerant). The name **stays on the roster as a real dancer** — it
  is not consumed, since that person may genuinely be dancing.
- **Survival is opt-in.** While sloth mode is active the app asks once — at session end, or on the
  way out — whether to keep it. **Yes** → remembered across sessions. **No** → reverts immediately.
  **No answer** (dismissed, ignored, app closed) → **reverts**. Silence always means revert.
  - That rule doubles as the safety net: a web app cannot reliably intercept being closed, so
    best-effort detection is fine — worst case is the intended default. **Session end is the
    reliable hook** and the one that must work.
- **Toggling off fully re-locks it** — it is never "unlocked and available" as a known setting.
- Removing the trigger name from the roster does **not** switch the theme off. Unlocking and
  disabling are separate acts.

### Assets — licensing before aesthetics
Sloth artwork and all sound effects use **free assets, CC0 or equivalently permissive only.**

- **Never use non-commercial (CC-BY-NC) assets**, even though v1.5 is free today. If the app is
  ever monetized, every NC-licensed asset must be found and replaced — a full re-illustration.
  Choosing CC0 now costs nothing; choosing NC now is a trap that springs later.
- **CC-BY is acceptable** but requires visible attribution, so it implies a credits screen.
- **Keep a credits/licensing file in the repo**, updated as each asset is added. Reconstructing
  asset provenance after the fact is miserable.
- Sources: OpenGameArt and Kenney.nl (CC0), freesound.org (filter to CC0), Public Domain Vectors.
- **Paid or commissioned art stays an open door** — roughly $10–50 per stock asset, or $150–800 for
  a commissioned sloth set. The roadblock is legal, not financial: commissioned work needs an
  explicit written license permitting commercial use, agreed **before** payment. Without it the
  project is in the same position as an NC asset.

See [costs-and-monetization.md](costs-and-monetization.md).

### Audio
- **Full sound design, muted by default.** Spin whirr, ticking as the wheel slows, a reveal sting,
  the winner celebration — all exist, but the app starts silent with an obvious mute toggle.
- The venue almost always has music playing. Sound is opt-in for moments the operator judges worth
  it, rather than something to scramble to switch off.

### Open questions — v1.5
- Does sloth mode persist **per device** or should it be attached to a saved roster?
- If the tablet changes hands while sloth mode is on, the new operator inherits a sloth-themed app
  with no explanation and no visible way out. Acceptable, or does it need an escape?

---

## v1.6 — Event history

**Goal:** keep a record of past events, so a night can be looked back on.

- **Saved from the session-complete screen.** Saving asks for a **date** and a **name** for the
  event.
- Stores the full pairing log: who danced with whom, and what challenge they danced.
- **A write-in for the song each couple danced to**, filled in as the operator likes.
- Reachable from a **History** entry on the title screen.
- Later, once they exist: **voting results**, and any **sudden death** and its outcome.

> **This overturns a permanent non-goal.** [intent.md](intent.md) says the app will never be "a
> system of record", and that pairing history never persists across sessions. That was written to
> keep the app light and to avoid it becoming a database. The owner has asked for saved event
> history, which is a deliberate reversal, not an oversight — see D-043. Everything still stays on
> the device with no server, so the *architectural* non-goal is untouched; it is the *product*
> claim that changes.

## Practice mode — Quick list and divisions

**Goal:** let a practice group get fair pairings fast, without the show. Shipped in 0.15.0, ahead of
the numbered roadmap, because a real group asked for it; divisions reached the wheel in 0.16.0.
Decisions: D-056 to D-064.

**Quick list** — chosen at setup beside the wheel, each session.
- Every pairing at once, numbered, in one scrolling list. Same pairing rules as the wheel.
- Tap a couple once they've danced. Danced couples are locked.
- **Reshuffle** re-pairs only couples still to dance.
- **A late arrival** takes the first still-to-dance repeat on their side, or joins at the end.
- **Change** pairs anyone with anyone by hand, and warns if someone would drop off the list.
- No challenges, birthday jam, crown or finale. No 10-couple advice.
- Nobody dances twice in a row when someone else could go.
- Tagged *Practice* for event history (v1.6).

**Divisions** — optional, off unless turned on.
- WSDC ladder: Newcomer, Novice, Intermediate, Advanced, All-Star, Champions.
- One division for leading and one for following; unset is matched as Novice, and the app says who.
- **Strict** or **Merge**. Merge folds a division with nobody on one side into the next division
  down that has anyone in it (Newcomers fold up). It never merges just to avoid repeats.
- In Strict, anyone who cannot be matched is named on the start step, and starting takes a hold.
- Order: lowest first by default, highest first, or mixed.
- **On the wheel (0.16.0):** the first spin draws from everyone still owed a couple; the second
  shows only partners in the same division and says which. Division order applies to the Quick
  list only.

- **Someone left** takes a dancer off tonight's list (not the roster) and rearranges everything
  still to dance without them. Change still works for fixing it by hand instead.
- **No size cap.** The 10-couple ceiling is for spotlight nights only (D-064).

## v2.0 — Parked pending real-world use

### Multiple rounds over one roster
**The question:** should a session run a second or third pass over the same roster, remembering
who already danced with whom?

**Why parked, not rejected.** A single pass is enough for an event that ends when everyone has
danced. Whether operators reach for a second pass is genuinely unknown and better answered by
running v1.0 in a room than by guessing.

**What building it would cost — analysis already done, so it needn't be redone.** In v1 repeats
are impossible *by construction*. **A second round breaks that guarantee** and drags in everything
v1 gets for free:

1. **Pairing history must be tracked and stored** across rounds within a session.
2. **A fallback rule is required for exhaustion.** With N leaders and N followers, everyone can
   dance everyone in exactly N rounds; on round N+1 no non-repeat partner exists. Small rosters
   hit this fast. Options: announce and allow repeats, allow silently, or prefer the longest-ago partner.
3. **The wheel can strand a dancer long before exhaustion.** Avoiding repeats is a *global*
   constraint, but the wheel draws one couple at a time. If Zoe's only valid partner is Marco and
   the wheel pairs Marco elsewhere first, Zoe is stranded even though a valid arrangement existed.
4. **Fixing (3) means steering the draw** — quietly removing candidates that would dead-end. That
   works, but the wheel is then curated rather than random while the room believes it is watching
   chance. v1 chose **honest randomness with no steering**; revisiting that is a values decision,
   not a technical one.

**If built:** decide (2) then (4), in that order, and revisit whether the app should tell the room
that repeats are now possible.

### Additional dance styles
West Coast Swing is the only shipped style. The prompt system is deck-agnostic so others slot in
without rework, but no second style is chosen. Operators who want one can write their own deck.

### Open questions — v2.0
- Which style comes second, and does the app **ship** those decks or just let operators build them?
- Does a second style need anything beyond a deck — different prompt vocabulary, different event
  shape, a different sweet-spot size?
