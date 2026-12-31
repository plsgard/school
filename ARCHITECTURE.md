# Architecture

## Overview

`school` is a static, zero-build web app for the owner's kids: timed math quizzes, an English track and a 3D game on his lessons (Agent L) for the older child, a column-subtraction track for the middle one (CE2), and a spaced-repetition **learning track** for the youngest (Grande Section de maternelle: sounds, letters, syllables, tracing in capitals and cursive, numbers to 10), with one daily session plus unlimited themed practice rounds. It is hosted on **GitHub Pages directly off `main`** — pushing to `main` is the deploy. There is no build pipeline, no package manager, no CI and no backend. All persistence is browser-local via `localStorage`. Pure modules are covered by `node --test` (Node's built-in runner, no dependencies); DOM code is hand-tested.

The site is a small set of plain HTML pages sharing ES modules served as static files.

```
/
├── index.html                 # landing page: "Qui joue ?" profile picker + "Autres jeux" (math quizzes)
├── jeu.html                   # CE2 game « L’île des Gribouilles » (canvas; assets/jeu/)
├── agent.html                 # 6e game « Agent L » (three.js; assets/agent/)
├── multiplication.html        # multiplication-table quiz
├── addition.html              # complement-of-addition quiz
├── gs.html                    # Grande Section learning track (one page, four screens)
├── ce2.html                   # CE2 column subtraction track
├── en.html                    # 6e English track
├── assets/
│   ├── quiz.css, quiz.js      # math quiz styles + engine (Settings → Quiz → Result → History)
│   ├── storage.js             # versioned, namespaced localStorage layer (the only localStorage user)
│   ├── celebration.js         # confetti + congrats overlay
│   ├── profiles.js            # profile picker, profile ↔ track resolution, first-name sync
│   ├── hold.js                # long-press parental gate
│   ├── core/                  # track-agnostic learning engine (pure except speech.js)
│   │   ├── scheduler.js       # Leitner boxes
│   │   ├── session.js         # daily session composer + practice round composer
│   │   ├── progress.js        # one answered card → next SRS state (daily and practice rules)
│   │   └── speech.js          # audio sources: clips / device voice / silent
│   ├── gs/                    # Grande Section track
│   │   ├── app.js             # page controller (home → daily session or practice round → done, parent corner)
│   │   ├── parent.js          # parent corner
│   │   ├── themes.js          # practice themes (Sons, Lettres, Écrire, Nombres): skill → theme
│   │   ├── generators.js      # card → exercise (pure)
│   │   ├── renderers.js       # exercise → DOM, resolves with the result
│   │   ├── trace.js           # tracing canvas (Pointer Events, Pencil, numbered start dots)
│   │   ├── trace-score.js     # pure N-stroke corridor scorer + pointer filter
│   │   ├── trace-geom.js      # pure tracing geometry: lignage, curves, arrows, start dots (canvas + trace-sheet)
│   │   ├── rules.js           # pure page rules (local day, daily cap, practice size, parent mode, labels)
│   │   ├── cues.js            # fixed cues spoken by app.js / parent.js
│   │   ├── say.js             # text sent to a TTS engine (stretched sounds)
│   │   ├── name-cards.js      # drops the old first name's card progress
│   │   ├── gs.css
│   │   └── decks/             # index.js (DECK_FILES, expandCards) + letters.json, numbers.json,
│   │                          #   mots-p1.json (période 1), mots-gs.json (generic GS words)
│   ├── ce2/                   # CE2 subtraction track: method.js (compensation solver), generators.js (levels +
│   │                          #   generator), rules.js (ladder, session), app.js, parent.js, ce2.css
│   ├── lessons/               # other subjects' lessons: index.js (SUBJECTS, LESSON_LADDER, validateLesson), qa.js,
│   │                          #   <subject>/<id>.json (svt, histoire, physique; e.g. svt/cellules.json)
│   ├── agent/                 # Agent L: missions.js, rules.js, levels.js, world.js (pure); scene.js, input.js,
│   │                          #   locks.js, ui.js, sound.js, app.js, agent.css
│   ├── vendor/three/          # three.js 0.187.0 ES module build (MIT), README with checksums
│   └── audio/gs/              # pre-recorded mp3 clips + manifest.json + sources.json
├── tools/                     # gen-audio.mjs (clip recorder), cues.mjs (cue enumeration),
│                              #   trace-sheet.mjs (trace model renderer), README.md
├── tests/                     # *.test.mjs (node:test) + helpers/fake-storage.mjs
├── ARCHITECTURE.md            # this file
├── README.md
└── CLAUDE.md
```

## Math quizzes

### Module responsibilities

| Module | Responsibility |
|---|---|
| `assets/quiz.js` | Wires the page DOM to the quiz lifecycle. Calls the page-supplied `generateQuestion` `totalQuestions` times, manages the countdown timer, scores, renders feedback, persists results, triggers the celebration on a perfect score. History goes to the profile chosen by `historyProfileId` (see the storage schema). |
| `assets/storage.js` | The only module that touches `localStorage`. Versioned namespace `school.v1.*`, profile-aware, runs a one-shot migration of legacy keys. |
| `assets/celebration.js` | Confetti shower + congrats overlay. Returns a Promise. Also used by the GS done screen. |
| `assets/quiz.css` | Shared visual styles for the timer, celebration overlay, and confetti pieces (also loaded by `gs.html`). |
| `<topic>.html` | Standardised markup contract + a small `<script type="module">` that calls `startQuiz({ quizId, generateQuestion, validateSettings? })`. |

### DOM contract for a quiz page

Every quiz page must expose these IDs/sections — `assets/quiz.js` queries them by ID:

- `#settings`, `#quiz`, `#result`, `#history` — the four flow sections (visibility toggled with Bootstrap's `visually-hidden`)
- `#numQuestions`, `#timerDuration` — generic settings inputs
- `#startQuiz` — start button
- `#questions`, `#timer`, `#submit` — quiz section
- `#historyList` — `<ul>` for the latest 5 results
- `#celebration`, `#confetti` — overlay + confetti container (used by `celebration.js`)

Quiz-specific settings (e.g. `#complementNumber` in the addition quiz) are read directly inside the page's `generateQuestion` / `validateSettings` closures — the engine doesn't need to know about them.

### Quiz lifecycle

```mermaid
stateDiagram-v2
    [*] --> Settings
    Settings --> Settings: invalid input (alert)
    Settings --> Quiz: Start clicked, settings valid
    Quiz --> Result: Submit clicked
    Quiz --> Result: timer reaches 0 (auto-submit)
    Result --> Celebration: score == totalQuestions
    Result --> History: any submission
    Celebration --> [*]: 5s elapsed (overlay hides)
    History --> Settings: page reload (no in-page reset today)
```

The Settings card hides when the quiz starts, the Quiz card hides when results render. The History card is always visible — it loads on page open and refreshes after each submission.

### Timer / auto-submit sequence

```mermaid
sequenceDiagram
    participant User
    participant Engine as quiz.js
    participant DOM
    participant Storage as storage.js

    User->>Engine: click #startQuiz
    Engine->>Engine: validate settings
    Engine->>Engine: generateQuestion × N
    Engine->>DOM: render questions, show #quiz
    Engine->>Engine: setInterval 1s — countdown
    loop each tick
        Engine->>DOM: update #timer text
    end
    alt user submits in time
        User->>Engine: click #submit
        Engine->>Engine: clearInterval, score answers
    else timer hits 0
        Engine->>Engine: clearInterval, score answers (auto)
    end
    Engine->>DOM: render #result, hide #quiz
    Engine->>Storage: saveResult(quizId, entry, historyProfileId(…))
    Engine->>DOM: refresh #historyList
    opt perfect score
        Engine->>DOM: celebrate() — overlay + confetti
    end
    opt auto-submitted
        Engine->>User: alert "Time is up!"
    end
```

### Adding a new quiz

1. Copy `multiplication.html` to `<topic>.html`.
2. Update `<title>` and `<h1>`.
3. Inside the `<script type="module">`, change the `quizId` and replace `generateQuestion` with the new math.
4. If the quiz needs extra settings inputs (like addition's complement number), add them to the `#settings` card and read them inside the `generateQuestion` / `validateSettings` closures.
5. Add a `<li><a>` to the "Autres jeux" list in `index.html`.

Pick a unique `quizId` — it becomes part of the localStorage key (`school.v1.history.<profileId>.<quizId>`).

## Storage schema

All keys live under the `school.v1.*` namespace and are read/written only through `assets/storage.js`.

| Key pattern | Type | Notes |
|---|---|---|
| `school.v1.profiles` | `[{ id, name, avatar, track: 'gs' \| 'ce2' \| 'en', placeholder? }]` | Seeded on first visit by `profiles.js` with the children's real names: `kid-gs` "Apolline" (🦄, `gs`), `kid-ce2` "Augustin" (🐱, `ce2`) and `default` "Louis" (🦁, `en`), no `placeholder` flag. A stored list with no profile on a track of `ADDED_TRACKS` (`ce2`) gets that track's default profile inserted at its DEFAULTS rank (before the 6e card). `ensureProfiles()` upgrades a profile stored by an earlier version that still has `placeholder: true` **and** its legacy seeded name ("Enfant 1" / "Enfant 2") to the real name and drops the flag; a profile a parent renamed is left alone. On first open, `gs.html` prefills the GS `firstName` from the profile name (`prefillFirstName`). The 6ème child keeps the id `default` so the math history already under `history.default.*` stays his. |
| `school.v1.activeProfileId` | string | Defaults to `"default"` if absent. Written by the picker, and by `gs.html` when it has to fall back to a GS profile. |
| `school.v1.history.<profileId>.<quizId>` | `[{ score, totalQuestions, timerDuration, timeLeft, submittedAutomatically, date }]` | Math quizzes. Capped at 5 entries, newest first. Profile = `historyProfileId(profiles, activeId)`: the active profile only when its track is `'en'` (or no profiles exist yet), otherwise `'default'` — a math page opened after picking 🦄 keeps writing the older child's history. |
| `school.v1.settings.<profileId>` | `{ sessionItems, practiceItems, parentMode, firstName, audio, voice, extraSessionOn?, enItems?, precision?, tries?, mic?, enVoice? }` | Defaults `{ sessionItems: 6, practiceItems: 6, parentMode: null, firstName: '', audio: 'clips', voice: '' }`, merged on read. `practiceItems`: games per practice round, read through `practiceItems(settings)` (`gs/rules.js`), which rounds and clamps it to 6–10. `parentMode: null` = never set by a parent (automatic, see Child UX rules); `true`/`false` = explicit. `audio`: `'clips' \| 'device' \| 'silent'`. `voice`: preferred device voice name. `extraSessionOn`: local day (`YYYY-MM-DD`) on which a parent allowed one more session. `firstName` feeds the greeting and the name-spell card. English track keys (defaults in `assets/en/rules.js` `EN_DEFAULTS`): `enItems` 12 (6–20), `precision` `'indulgent' \| 'normal' \| 'exigeant'`, `tries` 3 (1–5), `mic` `'auto' \| 'self'`, `enVoice` (device voice name), `enMicLog` (the last 5 in-session listens, one line each, shown in the parent corner). CE2 keys (read by `ce2Settings`, `assets/ce2/rules.js`): `ce2Items` 8 (6–10), `ce2Mode` `'guided' \| 'solo'`, `ce2Proof` (default true), `ce2Unlocked` (subset of `[7, 8]`). |
| `school.v1.srs.<profileId>.<trackId>` | `{ cards: { [cardId]: { box, due, seen, lapses } }, introduced: { [day]: [itemKey] } }` | Leitner state. `cardId = <deckId>/<itemId>#<skill>` (e.g. `letters/a#trace-cap`, `letters/a#trace`, `mots-gs/robot#sound-final`, `numbers/7#trace`, `name/lea#name-spell`); `itemKey = <deckId>/<itemId>`. `due` and the `introduced` keys are local days. One state for both the daily session and practice rounds; `introduced` is the shared daily new-item budget. CE2 (`srs.<id>.ce2`): cards are mastered levels `L<n>`, plus `ladder: { level, streak, misses }`. |
| `school.v1.learn.<profileId>.<trackId>` | `{ cards: { [cardId]: { lvl, miss, alt, passed, fmt, last, topDays } }, formats: { [format]: { n, ok } } }` | Lesson tracks: written-ladder state of lesson items (`assets/en/ladder.js`): `en` (written by `en.html` and Agent L) and one per other subject (`svt`…, written by Agent L, the `qa` kind). `lvl` 1–4, `miss`/`alt` the pending first miss, `passed` the highest level passed first try, `fmt` the last format played, `last` the last wrong answer typed, `topDays` the local days with a first-try success at the top level (2 = mastered). `formats` counts, per exercise format, how often it was followed by a right answer. Kept apart from `srs` so the shared scheduler never sees it. |
| `school.v1.sessions.<profileId>.<trackId>` | `[{ date, items: [{ cardId, type, correctFirstTry, attempts, ms }], durationMs }]` | Daily sessions; on the English track also lesson sessions (`lesson: <id>`, items with `result`, `typed`, `recorded`), which count for the 🔥 streak. Last 14 completed sessions, newest first. `date` is an ISO timestamp; the pattern filler game stores `cardId: null`. Drives the daily cap and the parent corner's daily week line. |
| `school.v1.practice.<profileId>.<trackId>` | `[{ date, theme, items: [{ cardId, type, correctFirstTry, attempts, ms, preview? }], durationMs }]` | Completed practice rounds, newest first, capped at 30 (`appendPractice`). `theme` is a `THEMES` id; `preview: true` marks an item played for exposure and never recorded in the SRS. A round left with 🏠 is not appended (its answered cards are already in the SRS). Feeds the parent corner's practice line. **Separate on purpose:** `sessions` holds 14 entries and drives `dailyCapReached`; unlimited practice rounds stored there would evict today's daily session and give ▶ Jouer back. With two keys, practice can never touch the daily cap. |
| `school.v1.game.<profileId>.<gameId>` | `{ v, crystals, hero, heroes, skills: { [skillId]: { lvl, streak, misses, top, best, n, ok, slips, day? } }, cards: [skillId], village: { 'x,y': itemId }, day, runsToday, runs, lastPlayed: { [biomeId]: day }, bonusDay, bonusBiome, settings: { maxRuns, sound }, seenIntro }` | The CE2 game (`gameId = 'ile'`, `jeu.html`), played as the CE2 profile. Read through `normalize` (`assets/jeu/rules.js`), which drops unknown skill, item and hero ids, refunds buildings on reserved tiles and brings a v1 or v2 save to v3 (stars unchanged). |
| `school.v1.game.<profileId>.agent` | `{ v, credits, xp, owned: [itemId], equipped: { outfit, gadget }, chips: [chipId], day, missionsToday, priority: { day, ids, done }, missions: { [lessonId]: { runs, bestStars, lastType, last } }, days: { [day]: { missions, locks, firstTry } }, settings: { maxMissions, sound }, seenIntro }` | Agent L (`agent.html`), played as the profile on the `en` track. Read through `normalize` (`assets/agent/rules.js`): unknown lesson, item and chip ids dropped, `maxMissions` clamped to 1–12, the last 30 `days` kept. The learning itself is in `learn` / `srs` (per track id), never here. |
| `school.v1.level.<profileId>.<quizId>` | number | Future — math difficulty progression. |
| `school.v1.achievements.<profileId>` | `[{ id, unlockedAt }]` | Future — badges. |
| `school.v1.theme` | string | Future — themes. |

`trackId` is `'gs'`, `'ce2'`, `'en'`, or a subject of `assets/lessons/` (`'svt'`…, `learn` and `srs` only, written by Agent L). CE2 sessions store `{ date, mode, items: [{ level, top, bottom, outcome: 'clean' \| 'fixed' \| 'missed', review }], durationMs }`. `migrateLegacyHistory()` runs once on quiz-engine init and copies any pre-namespaced `multiplicationHistory` / `additionHistory` arrays into `school.v1.history.default.<quizId>`, then removes the old keys. Idempotent.

## Learning tracks

A track = a set of decks, generators and renderers on top of a shared, track-agnostic engine. Three tracks ship: Grande Section (`gs.html`, `'gs'`), CE2 subtraction (`ce2.html`, `'ce2'`, see [CE2 track](#ce2-track-column-subtraction)) and 6e English (`en.html`, `'en'`, see [English track](#english-track-6e)).

### Modules

| Layer | Module | Responsibility |
|---|---|---|
| core | `assets/core/scheduler.js` | Pure Leitner: `record`, `dueCards`, `boxCounts`, `addDays`; `GS_PROFILE` intervals. |
| core | `assets/core/session.js` | Pure daily `compose({ srs, cards, today, rng, constraints, exclude? })` → `{ slots, introduced }` with `GS_CONSTRAINTS` (`exclude`: card ids never placed, used by the English track); pure `composePractice({ srs, cards, today, include, rng, constraints, recent })` → `{ slots, preview }` with `GS_PRACTICE` (see Practice rounds). Both share `pickNew` (staging, prerequisites, budget). |
| core | `assets/core/progress.js` | Pure `recordResult(srs, cardId, correctFirstTry, today)`: `record` + daily-introduction bookkeeping. Pure `recordPractice(…)` (same arguments): the practice Leitner rule. |
| core | `assets/core/speech.js` | `createSpeech` (one `speak(cue) → Promise` over ordered sources), `createClipSource`, `createDeviceSource`, `SILENT_SOURCE`, `rankVoice`. |
| shared | `assets/storage.js` | All persistence (see schema), including `loadPractice` / `appendPractice`. |
| shared | `assets/profiles.js` | `ensureProfiles` (seeds Apolline / Augustin / Louis, upgrades legacy placeholders, adds the profile of a track added later), `selectProfile` (track → page: `gs` → `gs.html`, `ce2` → `ce2.html`, `en` → `en.html`), `trackProfileId`, `renameProfile` / `setFirstName` (one name per child), `prefillFirstName`, `mountProfiles`. |
| shared | `assets/hold.js` | `holdToActivate(el, action, ms = 1500)`: long-press gate; a plain tap only shows a "Maintiens appuyé" hint under the element. |
| shared | `assets/celebration.js` | Confetti on the done screen. |
| gs | `assets/gs/app.js` | Page controller: profile resolution, audio wiring, home (▶ Jouer + the four theme buttons built from `THEMES`) / exercise / done screens, daily cap, quit button, gates. `runSession` (daily) and `runPractice(themeId)` both play through `play(exercises, onAnswered, { badge })`; `start(run)` is the one entry for ▶ Jouer, a theme button and 🔁 Encore (a second tap while a round starts is ignored, audio is unlocked in the tap, a crash goes back home); `showDone(items, { again })` is the daily or practice done screen. `lastRound` (in memory) feeds `recent`. |
| gs | `assets/gs/parent.js` | Parent corner ("Coin des parents"): first name, items per session (5–8), games per practice round (6–10), parent mode, audio source + voice + "🔊 Tester", today's cap and extra session, Leitner boxes, decks, week summary (daily line + practice line) and "À surveiller" (≥ 2 lapses). |
| gs | `assets/gs/themes.js` | Pure `THEMES` (`{ id, emoji, label, skills }` × 4), `themeOf(card)`, `inTheme(id)` → predicate. Themes are a GS concept: core only receives `inTheme(id)` as `include`. |
| gs | `assets/gs/decks/index.js` | `DECK_FILES` (`letters`, `numbers`, `mots-p1`, `mots-gs`), `loadDecks`, `expandCards(decks, { firstName })` (item × skill → cards), `nameItemId`. |
| gs | `assets/gs/generators.js` | Pure `generate(card, { cards, rng })` → exercise `{ type, layout, prompt, stage, choices, success, reveal?, trace?, … }`; `generatePattern(rng)`; `phoneme`; `heard` (what an oral syllable sounds like, so no two tiles sound alike); `OBJECTS` (counted objects with gender); `PATTERN_NAMES`. Distractor traps (close phonemes, confusable letters, 6/9 and 1/7, initial vs final sound, the word's own other syllable). |
| gs | `assets/gs/renderers.js` | `renderExercise(root, ex, { speak, parentMode, waitForTap, onSettle })` → `{ correctFirstTry, attempts, ms }`; layouts `tap`, `multitap`, `select`, `dots`, `slots`, `trace`; stages include dice (CSS pips) and two added groups; `UI_CUES` (incl. `traceHint.*` and `traceNext[1–3]`). |
| gs | `assets/gs/trace.js` | `mountTrace(container, model, { onResult, onNext })`: model + ink canvases, Pointer Events, Pencil pressure, lift grace, numbered start dots redrawn after every lift, partial clear after a miss. |
| gs | `assets/gs/trace-score.js` | Pure N-stroke corridor `score`, `keepStrokes`, `createPointerFilter`, `TRACE_HINTS`, `NEXT_HINTS`. |
| gs | `assets/gs/trace-geom.js` | Pure geometry shared by `trace.js` and `tools/trace-sheet.mjs`: `LIGNAGE`, `lignageFor('cursive' \| 'cap')`, `strokesOf(model)`, `MAX_STROKES` (4), `DOT_COLORS`, `startDots(strokes, cur)`, `curveSegments`, `arrowSpots`. |
| gs | `assets/gs/rules.js` | Pure: `localDay`, `dailyCapReached`, `extraSessionState`, `effectiveParentMode`, `practiceItems`, `cardLabel`, `adultHint`. |
| gs | `assets/gs/cues.js`, `say.js`, `name-cards.js` | Page cues (`PAGE_CUES`, incl. `practice.<theme>` and `practiceDone`); `sayInput` (TTS input for stretched sounds); `pruneNameCards`. |
| page | `gs.html`, `index.html` | Thin shells: markup + one module (`assets/gs/app.js`, inline `mountProfiles`). `gs.html` holds `#themes` (the theme buttons) and `#again` (🔁 Encore) on the done screen. |
| tools | `tools/cues.mjs`, `tools/gen-audio.mjs` | Enumerate every cue from the generators and cue tables; record one clip per key (see `tools/README.md`). |
| tools | `tools/trace-sheet.mjs` | Dev aid: renders trace models to SVG through `trace-geom.js` (exactly what the canvas draws) for the render-and-look check (see `tools/README.md`). |

**Dependency rule:** `assets/core/*` imports only other core modules — never `storage.js`, a track, or the DOM (except `speech.js`, which uses `Audio`/`speechSynthesis`). Tracks import core; core receives everything track-specific as arguments. What remains coupled:

- GS defaults live in core as named exports used as default arguments: `GS_PROFILE` (`scheduler.js`, `progress.js`), `GS_CONSTRAINTS` and `GS_PRACTICE` (`session.js`), the French voice preference list and `lang = 'fr'` (`speech.js`). Skill names reach core only as **data** in those constraints (`specialSlotSkills`, `prereqs`); core never tests a skill name in code. The 6ème track must pass its own.
- Practice themes stay in the track: the page passes `inTheme(id)` to `composePractice` as `include(card) → boolean`.
- `storage.js` `DEFAULT_SETTINGS` (6 items, `audio: 'clips'`) is GS-flavoured but per profile.
- `profiles.js` knows the track → page map (`TARGET`) and the track labels.

```mermaid
flowchart LR
  subgraph pages [Pages]
    IDX[index.html]
    GSH[gs.html]
    MQ[multiplication.html / addition.html]
  end
  subgraph shared [assets/ shared]
    STO[storage.js]
    PROF[profiles.js]
    HOLD[hold.js]
    CEL[celebration.js]
    QZ[quiz.js]
  end
  subgraph core [assets/core]
    SCH[scheduler.js Leitner]
    SES[session.js composer]
    PRG[progress.js recordResult]
    SPK[speech.js clips / device / silent]
  end
  subgraph gs [assets/gs]
    APP[app.js]
    PAR[parent.js]
    DK[decks/index.js]
    DJ[(decks/*.json)]
    GEN[generators.js]
    RND[renderers.js]
    TR[trace.js]
    TS[trace-score.js]
    TG[trace-geom.js]
    TH[themes.js]
    RUL[rules.js]
    CUE[cues.js]
    SAY[say.js]
    NC[name-cards.js]
  end
  CLIPS[(assets/audio/gs: mp3 + manifest.json)]
  subgraph tools [tools]
    GA[gen-audio.mjs] --> TC[cues.mjs]
    TSH[trace-sheet.mjs]
  end

  IDX --> PROF
  MQ --> QZ --> STO
  QZ --> CEL
  GSH --> APP
  PROF --> STO
  PROF --> HOLD
  APP --> STO & PROF & HOLD & CEL
  APP --> SES & PRG & SPK
  APP --> DK & GEN & RND & PAR & RUL & CUE & SAY & NC & TH
  SES --> SCH
  PRG --> SCH
  DK --> DJ
  RND --> TR --> TS --> TG
  TR --> TG
  RND --> RUL
  PAR --> STO & PROF & SCH & RUL & CUE & NC & TH
  NC --> STO & DK
  SPK -. fetch .-> CLIPS
  TC --> GEN & RND & CUE & SAY
  GA --> DK
  GA -. writes .-> CLIPS
  TSH --> TG
  TSH -. reads .-> DJ
```

### Session flow

```mermaid
sequenceDiagram
  participant Kid
  participant App as gs/app.js
  participant Store as storage.js
  participant Comp as core/session.js
  participant Gen as gs/generators.js
  participant Speech as core/speech.js
  participant Rnd as gs/renderers.js
  participant Prog as core/progress.js

  Kid->>App: tap ▶ Jouer
  App->>Speech: clips.unlock() (inside the tap)
  App->>App: empty speechSynthesis utterance (inside the tap)
  App->>Store: loadSrs(profileId, 'gs')
  App->>Comp: compose({ srs, cards, today, constraints: GS_CONSTRAINTS with items = sessionItems })
  Comp->>Comp: dueCards + pickNew + padding, arrange
  Comp-->>App: { slots }
  App->>Gen: generate(card, { cards }) per slot
  App->>Gen: generatePattern() until sessionItems (top-up)
  App->>Speech: clips.preload(all cues of the session)
  App->>Speech: await speak(ui.lets-go)
  loop each exercise
    App->>Speech: speak(prompt) after 350 ms (not in silent mode)
    App->>Rnd: renderExercise(ex, { speak, parentMode, waitForTap })
    Kid->>Rnd: taps / traces
    Rnd->>Speech: await speak(hint, success, or "Regarde." + answer)
    Rnd-->>App: { correctFirstTry, attempts, ms }
    opt card exercise (not the pattern filler)
      App->>Prog: recordResult(srs, cardId, correctFirstTry, day)
      App->>Store: saveSrs(profileId, 'gs', srs)
    end
  end
  App->>Store: appendSession(profileId, 'gs', { date, items, durationMs })
  App->>Kid: done screen: stars, confetti, speak(ui.done)
```

The profile id is captured at session start; every write is best-effort (`persist`: a full or blocked storage logs and the game goes on). An item counts as introduced only when one of its cards is answered, so an abandoned session does not burn the daily budget.

### Card lifecycle (Leitner, `GS_PROFILE`)

Intervals by box: B1 = 1 day, B2 = 2, B3 = 4, B4 = 7, B5 = 7. A card has no state until its first answer, which is recorded from box 1. "Right" means right on the first try; any miss in the exercise counts as wrong (the child still finishes the item).

```mermaid
stateDiagram-v2
  [*] --> New: expandCards
  New --> B2: first answer right
  New --> B1: first answer wrong
  B1 --> B2: right
  B2 --> B3: right
  B3 --> B4: right
  B4 --> B5: right
  B5 --> B5: right (stays weekly)
  B1 --> B1: wrong
  B2 --> B1: wrong
  B3 --> B1: wrong
  B4 --> B2: wrong
  B5 --> B3: wrong
```

### Composer rules (`compose` + `GS_CONSTRAINTS`)

- **Candidates, in priority order:** due cards (`due <= today`, lowest box first, then oldest due) → new cards → due cards left over → padding.
- **New cards** (`pickNew`, shared with practice rounds): item budget per day and kind (`newPerDay`: letters 2, words 3, numbers 1, name 1) minus the items already in `introduced[today]` (daily session and practice rounds share it); decks are introduced in deck order. A brand-new item enters with its **first skill only** (staged siblings); its other skills become new cards once that first card reached box ≥ 2, and never charge the budget again.
- **Prerequisites** (`prereqs`, GS: `[{ skill: 'trace', after: 'trace-cap', box: 3 }]`): a card of `skill` stays locked while its item has a sibling of skill `after` below `box` (unseen counts as box 0). **Capitals first:** a letter's cursive `trace` is not introduced before its `trace-cap` reached box 3. An item with no such sibling is never locked (digits have no `trace-cap`, so their `trace` is not gated). Gates apply to unseen cards only: a `trace` card already in the SRS stays scheduled.
- **Special skills** (`specialSlotSkills`, GS: `['trace-cap', 'trace']`; a legacy `specialSlotSkill` string is still accepted): while no special card is known, the first fresh item that has an unlocked special card also brings it (trace co-introduction: for a fresh letter that is its `trace-cap`, never the cursive `trace`). Fresh items and unlocked skills are interleaved.
- **Reserved new slots:** up to 2 slots are kept for new cards whenever some exist; due reviews beyond that (the highest boxes) slip to a later day, still ahead of padding.
- **Arrangement** (fills left to right, stops at the first slot it cannot fill — never compacts across a gap):
  - at most **one** special card per session (a `trace-cap` or a `trace`, letter or digit), only at slot index 2 or 3 (one picked at random; index 3 is a fallback only when 2 was the pick and nothing fit);
  - at most 2 `numbers` cards (`limitedKind`); a digit `trace` card is `kind: 'numbers'`, so it counts here too and competes with letter traces for the one special slot;
  - never the same skill in two adjacent slots;
  - soft: at most 2 cards of one skill while another candidate fits (a new card in a reserved slot wins over variety);
  - soft: one easy card (box ≥ 3) in slot 0 or 1 when one exists.
- **Padding:** review cards not yet due, highest box first (shuffled within a box) — box ≥ 4 first, lower boxes only when those run out; never new cards.
- **Pattern top-up:** `app.js` appends `generatePattern()` exercises until the session has `sessionItems` items; they are not cards and are not recorded in the SRS.

**Card expansion** (`expandCards`, deck skill order = staging order; new skills are appended so every card id shipped before stays the same — pinned by `tests/helpers/card-ids-2026-10-17.json`):

| Kind | Skills |
|---|---|
| letters | `letter-3scripts` (first), `sound-letter` (needs `sound`), `trace-cap` (needs `capTrace`), `trace` (needs `trace`), `blend` (a continuant with a `sound`) |
| words | first skill rotating by deck index (`syll-count`, `sound-pick`, then `syll-match` / `rhyme` when the word has them), the others, then `sound-final` (when `final` is not `null`) and `syll-initial` (≥ 2 oral syllables). `syll-match` / `rhyme` exist only when another word of the **same deck** shares the first oral syllable / the rhyme. |
| numbers | `count`, `compare` (n ≥ 1), `decompose` (n ≥ 2), `number-line`, `dice`, `before-after` (n ≥ 1), `add` (2–5), `trace` (digits 0–9; 10 has none). 0 has only `trace` and is last in `numbers.json`, so it is introduced after 10. |
| name | one `name-spell` card for the first name |

### Practice rounds (`composePractice` + `GS_PRACTICE`, `recordPractice`)

Under ▶ Jouer, home shows four theme buttons (`THEMES`): 👂 Sons, 🔤 Lettres, ✏️ Écrire, 🔢 Nombres. Each starts a **practice round** of `practiceItems(settings)` games (6–10, default 6) of that theme only. Rounds are unlimited and never count toward the daily cap. A card belongs to exactly one theme, by its skill (`themeOf`); a digit `trace` is Écrire, never Nombres.

| Theme | Skills |
|---|---|
| `sons` 👂 | `syll-count`, `syll-match`, `syll-initial`, `rhyme`, `sound-pick`, `sound-final`, `blend` |
| `lettres` 🔤 | `letter-3scripts`, `sound-letter`, `name-spell` |
| `ecrire` ✏️ | `trace-cap`, `trace` |
| `nombres` 🔢 | `count`, `compare`, `decompose`, `number-line`, `dice`, `before-after`, `add` |

Sons uses 👂, not 🔊: 🔊 is the exercise's replay button.

**Composer** (`GS_PRACTICE = { items: 6, maxNew: 1, maxRepeat: 2, weakBox: 2, weakLapses: 2, newPerDay, specialSlotSkills, prereqs }`, the last three taken from `GS_CONSTRAINTS`). `include(card)` is the only theme knowledge. `cards` is **all** cards, not the theme's: new-card eligibility (staging, prerequisites, the per-kind budget, `introduced[today]`) must see the full set, otherwise a letter whose `letter-3scripts` is known would look fresh in an Écrire round and charge the budget again.

1. Known = theme cards with an SRS state. **Due** (box ascending, then due ascending) → **weak** not-due cards (box ≤ 2 or lapses ≥ 2; sorted box ascending, lapses descending, due ascending; the first 2 × N shuffled) → **rest** (shuffled). Ids in `recent` (the previous round of this theme, kept in memory by `app.js`) go to the end, so 🔁 Encore plays something else first.
2. **New:** `pickNew` on all cards, filtered by `include`, at most 1, inside the shared daily budget. An unlocked sibling counts as the round's new card.
3. **Pick** the first N − new known cards, plus the new card placed second (early, never first).
4. **Repeats** while short: known cards again, each at most twice per round.
5. **Previews** while still short: theme cards with no SRS state, never a locked card (no cursive `trace` before its capital), items she already knows first, then deck order, one per item. They are played and starred but **never recorded** (no Leitner state, no budget charge) and returned in `preview`.
6. **Order:** slot 0 = the first card with box ≥ 3, else the first known card, else the first card; then each slot takes the first card whose id **and** skill differ from the previous one, else the first whose id differs; it stops rather than show the same card twice in a row. The daily arrangement rules (special slot, ≤ 2 numbers, ≤ 2 per skill, reserved slots, pattern top-up) do not apply.
7. Empty theme → `{ slots: [], preview: [] }` and the page hides that button.

```mermaid
flowchart TD
  A[composePractice srs, ALL cards, include, N, recent] --> B[themed = cards.filter include]
  B --> C{themed empty?}
  C -- yes --> Z[slots = empty: page hides the button]
  C -- no --> D[known = themed with SRS state]
  D --> E[due: box asc, due asc]
  D --> F[weak not due: box <= 2 or lapses >= 2 → top 2N shuffled]
  D --> G[rest not due: shuffled]
  E & F & G --> H[known order, recent ids moved last]
  A --> I[pickNew on ALL cards: staging, prereqs, budget, introduced today]
  I --> J[new = first card passing include, max 1]
  H & J --> K[pick = first N-1 known + new card second]
  K --> L{length < N?}
  L -- yes --> M[repeat known, each at most twice]
  M --> N2{length < N?}
  N2 -- yes --> O[preview: unknown, unlocked theme cards, known items first, then deck order, 1 per item, NOT recorded]
  L -- no --> P
  N2 -- no --> P
  O --> P[order: easy first, never the same card adjacent, avoid the same skill adjacent]
  P --> Q[slots + preview ids]
```

**Leitner in practice** (`recordPractice`): a new or due card records exactly as in the daily session (`recordResult`, which also charges `introduced[today]` for a brand-new item); a card that is not due yet keeps its state when answered right (a star, no promotion: the schedule decides when it comes back) and is demoted when wrong. Repeats inside a round go through the same rule with the live `srs`. A due card answered in practice leaves that day's daily queue; the daily composer pads as usual.

```mermaid
stateDiagram-v2
  state "answer in a practice round" as A
  [*] --> A
  A --> Daily: card new (no state) or due today
  Daily --> [*]: recordResult (promote / demote, introduced[today])
  A --> Kept: not due, right first try
  Kept --> [*]: srs unchanged (star only)
  A --> Demoted: not due, wrong
  Demoted --> [*]: record(false) - B2,B3→B1, B4→B2, B5→B3, due = today + interval
  A --> Preview: preview card
  Preview --> [*]: nothing recorded
```

**Round flow.** A theme tap goes through `start(run)` like ▶ Jouer (audio unlocked inside the tap, a second tap ignored). The exercise screen is the daily one (autoplay, 🔊, 🏠, parent and silent modes, two-miss rule) with the theme emoji in the counter ("🔢 3 / 8") and no pattern filler. The done screen says "Bravo Apolline !", shows one ⭐ per game, hides "À demain" and shows **🔁 Encore** (`#again`, same theme, yellow so a non-reader tells it from the green 🏠). 🏠 mid-round keeps what was answered in the SRS and does not append the round.

```mermaid
sequenceDiagram
  participant Kid
  participant App as gs/app.js
  participant Store as storage.js
  participant Th as gs/themes.js
  participant Comp as core/session.js
  participant Gen as gs/generators.js
  participant Rnd as gs/renderers.js
  participant Prog as core/progress.js

  Kid->>App: tap 🔢 (home, daily session played or not)
  App->>App: start(): unlockAudio() inside the tap
  App->>Store: loadSrs(profileId, 'gs'), settings → practiceItems (6–10)
  App->>Th: inTheme('nombres')
  App->>Comp: composePractice({ srs, cards: ALL, include, constraints: { ...GS_PRACTICE, items }, recent: lastRound })
  Comp-->>App: { slots, preview }
  App->>Gen: generate(card, { cards }) per slot
  App->>App: preload clips, await speak(ui.practice.nombres)
  loop each exercise (play)
    App->>Rnd: renderExercise(ex)
    Kid->>Rnd: taps / traces
    Rnd-->>App: { correctFirstTry, attempts, ms }
    alt card not in preview
      App->>Prog: recordPractice(srs, cardId, correctFirstTry, day)
      App->>Store: saveSrs
    else preview
      App->>App: item gets preview: true
    end
  end
  App->>Store: appendPractice(profileId, 'gs', { date, theme, items, durationMs })
  App->>Kid: done: ⭐ × N, 🔁 Encore, speak(ui.practice-done)
  Kid->>App: 🔁 Encore → new round, recent = previous ids
```

**Parent corner:** "Nombre de jeux par entraînement (👂 🔤 ✏️ 🔢)" (6–10) and, under the daily week line, the practice line from the practice log, e.g. "Entraînements : 8 parties (👂 1 · 🔤 1 · ✏️ 1 · 🔢 5) · 29 % du premier coup" (themes in `THEMES` order, a theme with no round omitted, preview items excluded from the %), or "Aucun entraînement cette semaine.".

### Tracing

**Model data.** All coordinates live in a 100 × 100 box.

| Deck field | Meaning | Scored |
|---|---|---|
| `letters[].trace`, `numbers[].trace` | cursive letter / maternelle digit, one polyline of `[x, y]` waypoints | yes |
| `trace2` (x, 4, 5) | second stroke | yes |
| `letters[].capTrace` | capital (capitale d'imprimerie): always an **array of strokes**, 1–4 (61 strokes for the 26 letters) | yes |
| `bar` (t, 7), `dot` (i, j) | finishing bar, dot | no (drawn only) |
| `dirOrder: 'top-first'` (8) | the 8's direction is judged by order of reach (its lobes cancel in a signed area) | — |

The generator builds one runtime shape for every trace exercise: `ex.trace = { strokes, dot?, bar?, dirOrder?, lignage: 'cursive' | 'cap', label, say, kind: 'letter' | 'digit' | 'cap' }` (`strokes = [trace, trace2]` for cursive letters and digits, `capTrace` for capitals). `strokesOf(model)` (`trace-geom.js`) normalises it, and also accepts the legacy `{ pts, pts2 }` shape the tests use. `MAX_STROKES = 4` (E, M, W).

**Lignage** (`lignageFor`): cursive letters and digits get a tinted x-height band 42–72, faint lines at 16 (ascender) and 92 (descender), a light x-height line and a strong baseline at 72; the hampe line 30 (tops of t, d and digits) is a guide for the models, never drawn. Capitals span 16 → 72 with **no band**: a cap line at 16, a faint bar guide at 44 and the baseline at 72.

**Model conventions** (tested where possible in `tests/trace-models.test.mjs`):

- Cursive letters (French school cursive): x ~18–88; an entry ligature from the baseline on the left, except the round family a c d g o q, which starts on the round (right side, just under the x-height) going counter-clockwise; an exit ligature, high at x-height level for b o v w; upward loops opening left for b f h k l (top on 16); descender loops for f g j y z, straight stems to 92 for p q.
- Digits: maternelle formation, no ligatures, body x 34–66, top 30, baseline 72.
- Capitals: one straight line or one curve per stroke ("lift at every corner"); vertical and oblique lines top → bottom, horizontal lines left → right, round letters (C G O Q S) start at the top and turn counter-clockwise; order: highest start first, then leftmost, bars after the lines they join; top on 16, bottom on 72 (Q's tail to 78); ≥ 4 waypoints per stroke, ≤ 12 apart, straight strokes evenly spaced.
- An open stroke ends ≥ 15 from its start, so a reversed stroke fails its start check. A **closed** stroke (first and last waypoints < 12.6 apart: 0, 8, O, Q's ring) is judged by turning direction instead.

**Start dots** (`startDots(strokes, cur)`, `DOT_COLORS` green, blue, orange, violet by stroke index): done strokes lose their dot, the next stroke (`cur`) has a filled dot, later ones a ring; digits 1–4 are drawn inside the dots only on models with ≥ 2 strokes (one-stroke models keep a plain green dot); a later dot within 7 of a dot already shown is hidden until its turn (A, B, D, E, F, M, N, P, R, W, where two strokes leave the same point). `trace.js` redraws the dots after every lift.

**Scoring** (`score(ink, model)` → `{ ok, coverage, outside, startOk, hint, hintKey, next, waiting, keep }`): taps (path length < 3) are dropped; with fewer than 8 real ink points there is no hint and no miss. Real ink strokes are assigned greedily in drawing order: each goes to the expected stroke k until k is done, then to k + 1 (an unfinished stroke keeps receiving ink, so a mid-stroke lift continues it); ink after the last stroke only counts toward `outside`. Each stroke is judged on its own ink: start within 12.6 of its dot (and no nearer a later dot), coverage ≥ 0.85 of its waypoints within 9, on multi-stroke models its last waypoint reached within 6, and for a closed stroke the sign of the ink's signed area (the 8: order of reach, `topFirst`). **Corners (Q12):** where stroke k ends on stroke k + 1's start (B, K, L, R, Y, Z), one pen stroke may run on into k + 1; it is split at the corner once k is done.

```mermaid
flowchart TD
    I[ink strokes, drawing order] --> T[drop taps: path length < 3]
    T --> P{real ink points ≥ 8?}
    P -- no --> Q0[no hint · not a miss]
    P -- yes --> S["segment greedily: ink → stroke k; once k is done, next ink → k+1 (a corner may be split inside one pen stroke); ink after the last stroke → extra"]
    S --> K["per stroke k, own ink only: start (12.6) · coverage (9) · end (last waypoint 6, N ≥ 2) · direction (closed: signed area / top-first)"]
    K --> C["cur = first stroke not done"]
    C --> A{all done?}
    A -- yes --> O{outside < 0.25?}
    O -- yes --> OK[ok]
    O -- no --> IN["inside · miss: 'Presque ! Reste dans le chemin.' · keep 0"]
    A -- no --> E{segment cur empty?}
    E -- yes --> O2{outside < 0.25?}
    O2 -- yes --> W["next, waiting · NOT a miss · onNext(cur): 'Maintenant, pars du point bleu / orange / violet !'"]
    O2 -- no --> IN
    E -- no --> ST{start ok?}
    ST -- no --> Z{cur = 0?}
    Z -- yes --> HS["start · miss: 'Pars du point vert.'"]
    Z -- no --> HN["next, not waiting · miss: the next-dot cue again"]
    ST -- yes --> CV{coverage ≥ 0.85 and end reached?}
    CV -- no --> HF["follow · miss: 'Suis le chemin gris.'"]
    CV -- yes --> HA["arrows · miss: 'Suis les flèches.'"]
    HS & HN & HF & HA --> KEEP["after 1.2 s the canvas keeps ink[0..keep) (done strokes), dots redrawn at cur"]
```

**Canvas** (`mountTrace(container, model, { onResult, onNext })`): a lift waits `LIFT_GRACE_MS` (900 ms), or `MULTI_STROKE_GRACE_MS` (2500 ms) on models with ≥ 2 strokes, before it is scored, so the next stroke or a mid-letter lift continues the same attempt. `onNext(k)` fires once per stroke k per attempt when the result first waits at dot k, and once more after `NEXT_IDLE_MS` (8 s) without ink; the renderer says `UI_CUES.traceNext[k]` (`ui.trace-blue`, `ui.trace-orange`, `ui.trace-violet`). After a miss the ink clears after 1.2 s but keeps the strokes already done (`keep`), so the child goes on from the next dot; an `inside` miss clears everything; ↺ always clears everything. A waiting result is not a miss.

**Known limits.** The order of two strokes that leave the same dot is not enforced as such: drawn the other way round, both inks count toward the first stroke and the child is sent to the next dot again rather than told the order was wrong. A V, W, M or N drawn in one go completes stroke 1, then waits at the next dot (the run-on part goes up, against the stroke's direction): lifting is never required, but each stroke must start at its dot and go its way. The `bar` of t and 7 and the `dot` of i and j are not scored.

**Letter lifecycle** (capitals first, with the daily composer's staging and prerequisites):

```mermaid
stateDiagram-v2
    [*] --> Fresh: deck order, letters budget 2/day
    Fresh --> ThreeScripts: letter-3scripts introduced
    ThreeScripts --> SiblingsOpen: letter-3scripts box ≥ 2
    state SiblingsOpen {
        [*] --> CapNew: trace-cap unlocked (with sound-letter, blend)
        CapNew --> CapLearning: first answer
        CapLearning --> CapSolid: trace-cap box ≥ 3
        CapSolid --> CursiveNew: cursive trace unlocked
    }
    note right of SiblingsOpen: trace-cap and trace share the one daily special slot
```

While no special card is known, the first fresh letter brings its `trace-cap` along (co-introduction), so the very first sessions already have a trace.

### Audio

Every spoken text is a **cue** `{ key, text, display? }`. **One key → one text** (`tools/cues.mjs` throws on a second text for a known key; tests enforce it), because a clip is recorded once per key. `display` is what the page shows when it differs from what is said (letters said by name, shown written; occlusives said "beu", shown « b »).

- **Sources and fallback** (`createSpeech`, order `clips → device → silent`): the parent's choice (`settings.audio`) is the starting point and later sources are fallbacks. `clips` plays when the cue's key is in the manifest, else the device voice when a French voice exists, else silent. `device` falls back to silent. `silent` never speaks. Cues with no clip (accented letters of the first name, the first-name success line) fall through to the device voice.
- **Clip path:** `assets/audio/gs/<key with '.' replaced by '/'>.mp3` (`ui.blend.fa` → `assets/audio/gs/ui/blend/fa.mp3`); keys are ASCII. `manifest.json` (sorted key list) is fetched at page load; no manifest → device voice.
- **Preload:** at the start of a daily session or a practice round, its exercise clips (prompts, successes, reveals, choice and trace cues) are fetched once to warm the HTTP cache.
- **Timeout:** `speak()` always resolves — on end, error, or a deadline of `max(1500 ms, 110 ms × text length)`, plus 2.5 s for clips until their metadata arrives; once the clip duration is known the deadline is re-armed to the remaining duration + 1 s. On timeout the source is stopped first, so a late clip never plays over the next cue. A new `speak()` stops the current one: never two at once. `stop()` lets go of the cue before it silences the source, because Safari ends the utterance inside `cancel()`.
- **Device voice:** Web Speech, `fr*` voices only (never the default English voice), ranked by a preference list (premium/enhanced slightly favoured, other regions after fr-FR, novelty voices last) or the parent's choice; rate 0.85. Its text goes through `sayInput` (`assets/gs/say.js`) — the same transform `gen-audio.mjs` uses — so "fff" is a stretched sound, not three letter names.
- **iOS unlock:** inside the ▶ Jouer tap, `clips.unlock()` plays a silent WAV on the single shared `Audio` element and an empty utterance primes `speechSynthesis`; the first real cue ("C'est parti !") is spoken in the same flow. A theme button and 🔁 Encore unlock the same way (their first cue is `ui.practice.<theme>`), and so does the 🌙 tap.
- **Key families** (all produced by generators, `UI_CUES` or `PAGE_CUES`, so `tools/cues.mjs` collects them with no hand list):
  - words and syllables: `word.<id>`, `syl.<cv>` (blend syllables), `syl.<wordId>.<i>` (oral syllable i of a word, 1-based, per word so no two texts share a key);
  - sounds: `ui.sound-pick.<initial>`, `ui.sound-final.<ph>` (`é` → `eacute`), `ui.sound-letter.<l>` or `ui.sound-letter.<l>.<word>`, `ui.blend.<cv>`, each with its `-ok` line (`ui.sound-final-ok.<wordId>`, …); `ui.syll-initial.<id>` / `-ok`;
  - numbers: `ui.count.<obj>`, `ui.compare.<obj>`, `ui.dice.one` / `ui.dice.two` / `ui.dice-ok.<n>`, `ui.after.<k>` / `ui.before.<k>` (+ `-ok`), `ui.add.<obj>.<a>.<b>` / `ui.add-ok.<obj>.<a>.<b>`;
  - tracing: `ui.trace.<l>`, `ui.trace-cap.<l>`, `ui.trace-digit.<n>` (+ `-ok`), `ui.trace-hint.{start,follow,inside,arrows}`, `ui.trace-blue` / `ui.trace-orange` / `ui.trace-violet` (next dot);
  - page: `ui.lets-go`, `ui.done`, `ui.practice.<theme>`, `ui.practice-done`, …
- **Clips:** 1359 clips (~58 min of speech, ~14 MB at 32 kbps), voice Thomas. The ones built from adapted TTS input (stretched sounds), the "le son beu" prompts and a few syllables spelled for the voice still need a human listening check: see [README](README.md#clips-to-check-by-ear).

### Child UX rules

- **The child cannot read.** Each prompt is spoken automatically 350 ms after the screen appears (🔊 pulses) and 🔊 replays it; any touch in the exercise cancels a pending autoplay. Long-press on a choice speaks it (tap, multitap and slots games); in blend (select) a tap speaks the syllable.
- **Nothing advances while audio plays.** The renderer awaits the success (or reveal) cue, then 400 ms, then the next exercise.
- **Two-miss rule:** the second miss reveals the answer — "Regarde." then the answer is said; never praised, recorded as wrong. In tap games a wrong choice shakes, then hides for 3 s.
- **Trace:** each stroke starts at a numbered, coloured dot (1 green, 2 blue, 3 orange, 4 violet; a one-stroke model has a plain green dot) and follows the grey path and its arrows. Taps are ignored. Success = every stroke done in order (start at its dot, coverage ≥ 0.85, end reached on multi-stroke models, direction on closed shapes) and < 25 % of the ink outside the corridor. Waiting at the next dot is not a miss: "Maintenant, pars du point bleu !" (orange, violet) is said once, and again after 8 s idle. Otherwise one hint per miss ("Pars du point vert.", "Suis le chemin gris.", "Suis les flèches.", "Presque ! Reste dans le chemin.", or the next-dot cue for ink from the wrong dot). The failed ink clears 1.2 s later, keeping the strokes already done. After two misses the letter (or digit) is said and a "Suivant ▶" button appears (no praise, canvas stays live). Pointer filter: once a Pencil is seen, finger/palm touches are ignored until 30 s without Pencil input; palm ink drawn before the Pencil landed is dropped. See [Tracing](#tracing).
- **Home:** ▶ Jouer (the daily session, or 🌙 once played) and, under it, the four theme buttons (👂 🔤 ✏️ 🔢, emoji for the child, a small caption for the adult; 2 × 2 on a phone, one row on the iPad), visible whether or not the daily session was played. A practice round never consumes the daily cap; its done screen offers 🔁 Encore.
- **Parent mode** (`effectiveParentMode`): explicit `true`/`false`, or automatic when `parentMode` is `null` — on when the device cannot speak French (no French voice, and not "clips selected with clips available"). Effects: a written adult line on blend and trace exercises (never spoken; for a trace it names the green dot, then adds "Puis le deuxième trait, au point bleu." on two-stroke models or "Puis chaque trait, dans l'ordre des numéros." on longer ones), no automatic reveal, and a "Suivant ▶" tap before each next exercise.
- **Silent mode** (`audio: 'silent'`): 🔊 hidden, the consigne is labelled for the adult (`👩‍🏫 À lire`), no autoplay, "Suivant ▶" tap between exercises.
- **Daily cap:** one completed daily session per local day (practice rounds never count). Afterwards home shows 🌙 and "À demain" instead of ▶ Jouer (tapping 🌙 says to come back tomorrow). The parent corner can allow exactly one more session today (`extraSessionOn`).
- **Parental gates:** ⚙️ (parent corner) and 🦄 (back to the profile picker) on `gs.html` (⚙️ and 🦁 on `en.html`), and ✏️ (rename profiles) on `index.html`, act only on a 1.5 s long-press that fills the button; a tap shows a short "Maintiens appuyé" hint (for the adult) and does nothing else. 🏠 (quit a session) needs a 0.8 s hold or two taps within 2 s.
- **Typography:** non-breaking space before `! ? : ;` in every French string; data texts always go through `textContent`.

## English track (6e)

`en.html` + `assets/en/`. UI copy French, audio English only (device voice, en-GB first; no clips yet).

| Module | Responsibility |
|---|---|
| `assets/en/app.js` | Page controller: profile (`trackProfileId(…, 'en')`), home (lesson cards, decks, 🔥 streak), daily session, lesson session, done screen (score, words to rework), 🏠 quit, gates. |
| `assets/en/parent.js` | Parent corner: per-lesson progress and "Copier le bilan", precision, tries, mic mode, cards per session, voice, mic test, Leitner boxes, words to watch. |
| `assets/en/decks/index.js` | `DECK_FILES` (teaching order), `loadDecks`, `skillsFor(deck, item)`, `expandCards`. `vocab`: `listen-pick`, `say-it`; `grammar`: `gap-pick`, `say-it` (items with `fr`); `text`: `line-repeat` (not for a repeated line), `line-next`. |
| `assets/en/generators.js` | Pure `generate(card, { cards, rng })` → `listen-pick` (4 choices, emoji + French, distractors from the same deck), `say-it` (expected = every accepted answer), `gap-pick` (3 options), `line-repeat` (line shown, model played first), `line-next` (previous line shown, or the title for the first). |
| `assets/en/pronounce.js` | Pure scorer: `normalise` (case, punctuation, contractions, digits ≤ 20, US → UK spelling), `phoneticKey` (sound spelling, vowel runs kept; lenient merges th/t/d/s/z and drops h), `scoreSpeech(expected[], heard[], level)`. |
| `assets/en/listen.js` | One-shot `webkitSpeechRecognition` (en-GB, 5 alternatives, 8 s cap); always resolves `{ alternatives, error? }`; `FATAL_ERRORS` switch the session to self-judging. |
| `assets/en/rules.js` | `EN_PROFILE` (1/2/4/7/21 days), `EN_CONSTRAINTS`, `nextCard`, `enSettings`, `localDay`, `streak`. |

**One card at a time.** `nextCard` runs after every answer: due reviews and new cards alternate (a review first; new = `compose` with every known or played card excluded), then not-due reviews pad. New items follow deck order (a poem line by line); daily budget per kind: `text` 3, `grammar` 3, `vocab` 4. A listen-pick answered right reaches box 2, which unlocks the item's `say-it` card (staged skills) in the same session: day 1 already has speaking. 6 new items a day; when nothing is due or new, padding reviews fill the session; a day-1 session with many misses ends early.

**Pronunciation scoring.** The recogniser returns dictionary words, so tolerance applies to its transcript. Each (accepted answer × recogniser alternative) pair is aligned word by word (LCS; extra words like "um" are free; a leading article is optional); the best pair wins.

| Level | A word matches when | A sentence passes at |
|---|---|---|
| Indulgente | as Normale, or one sound off (two on words of 6+ sounds) once the French swaps are merged | 60 % of its words |
| Normale | exact, recogniser plural slip, or same sound spelling (sea/see, right/write; vowels kept, so pen ≠ pan) | 80 % |
| Exigeante | exact (after normalisation) or recogniser plural slip | 100 % |

**Mic start inside the tap.** `listen()` is called synchronously in the 🎤 click handler, never in a promise continuation after it: on iPad Safari a recogniser started outside the tap's user gesture runs but hears nothing (seen on an iPad Air 5: the parent corner's test worked, the exercises did not).

**Never blocked.** Silence or a network error is not a try (three in a row switch the card to self-judging); the model button is disabled while the mic listens. After `tries` misses the model is spoken and "On continue ▶" moves on (recorded wrong: the card comes back sooner). No recognition (Home Screen app, other browsers), a refused mic, or `mic: 'self'`: say it aloud → 👂 Vérifier → model → 👍 / 👎.

```mermaid
flowchart LR
  T[🎤 tap] --> L[listen.js]
  L -->|alternatives| S[scoreSpeech]
  L -->|silence / network| T
  L -->|not-allowed, unsupported| SJ[self-judge 👍/👎]
  S -->|ok| OK[✅ + model spoken] --> N[next card]
  S -->|miss, tries left| R[heard words green/grey, 🔊 model unlocked] --> T
  S -->|miss, last try| M[model spoken, On continue ▶] --> N
```

### Lessons from photos (written ladder)

A lesson is one file made by a Claude session from photos of the notebook (README "Photos → lesson"). It holds several **groups**; `flattenLesson` turns each into a deck `<lessonId>-<groupId>` carrying `lesson: { id, label, exam, source }`. Groups may be of the existing kinds or of two written kinds with **one card per item** (skill `write`): `spell` (a word or short form) and `write` (a phrase). Design: `docs/superpowers/specs/2026-11-11-lessons-from-photos-design.md`.

| Module | Responsibility |
|---|---|
| `assets/en/decks/index.js` | `LESSON_FILES`, `flattenLesson`; `loadDecks` returns lesson decks first, then `DECK_FILES`. A group's `strict` is its items' default. |
| `assets/en/answer.js` | Pure `checkAnswer(accepted, typed, strict, confusables)` → `right` / `almost` (+ reasons `case`, `punct`, `spelling`) / `wrong`. Another item's answer is never a near miss; `strict.spelling` disables near misses. |
| `assets/en/ladder.js` | Pure ladder: levels, `FORMATS`, `FAST_MS`, `pickFormat`, `applyAnswer`, `isKnown`, `isMastered`. Every function takes an optional ladder **table** `{ formats, fastMs, support, top }` (default `EN_LADDER`, today's constants; the kinds are the keys of `formats`), so other subjects run on the same engine: `assets/lessons/index.js` `LESSON_LADDER` adds `qa` (1 `pick`, 2 `cloze`, 3 `sentence`). `en.html` passes no table. |
| `assets/en/lesson-generators.js` | Pure `generateLesson(card, { format })` → `pick`, `pick2`, `fill`, `tiles`, `type`, `cover`, `hear` exercises. |
| `assets/en/lesson-session.js` | Pure composer `nextStep` (one exercise at a time), `afterAnswer`, `applyStep` (ladder + Leitner), `available`, `examSoon`; `nextStep`, `applyStep` and `inLearning` take the same optional `table`. The phrase slot and `available()` concern the English `write` / `spell` kinds only. |
| `assets/en/lesson-play.js` | DOM renderers of the written exercises; resolves `{ result: 'right' \| 'retry' \| 'miss', ms, typed }`. |
| `assets/en/clock.js` | The clock face of a `"clock": true` group: pure geometry (`parseClock`, `handAngles`, `clockModel`) and `clockFace(doc, "4:10")`, an SVG built with `createElementNS`. |
| `assets/en/lesson-report.js` | Pure `lessonReport` / `reportText` for the parent corner and "Copier le bilan". |
| `assets/en/today.js` | Today's date in the lesson's written and spoken forms (the `dynamic: "today"` item). |

**Levels.** 1 recognise (`pick`, 4 look-alikes) → 2 complete (`fill` missing letters, `tiles`) → 3 write (`type`, `cover` = look–cover–write) → 4 transfer (`hear`, dictation). `spell` runs 1→3, `write` 2→4 (3 without an English device voice). A phrase waits until each of its words that is a `spell` item of the lesson has been met.

```mermaid
stateDiagram-v2
  [*] --> Learning: new item (level 1 spell / 2 write)
  Learning --> Learning: right first try → +1 level (fast → +2)
  Learning --> Learning: "presque" then right → same level
  Learning --> Learning: 1st miss → same level, other format\n2nd miss in a row → −1 level
  Learning --> Known: right first try at the top level\n(creates the Leitner state)
  Known --> Mastered: right at the top level on a 2nd day
  Known --> Learning: miss → top − 1, box demoted
  Mastered --> Learning: miss → top − 1, box demoted
```

**Which format first.** At a level with two formats the table's order applies until both have 8 answers in `learn.formats`; then the one more often followed by a right answer goes first. A pending first miss (`alt`) flips to the other one (`pick2`, two choices, at level 1). `cover` shows the answer first (`SUPPORT_FORMATS`): it only comes after a miss, is never preferred, and a success there neither climbs nor counts as known; the pending miss stands, so a second miss on `type` goes down a level.

**Lesson session** ("▶ Réviser cette leçon", as many a day as he wants, length = `enItems` exercises). Slots 0, 1 and the last replay a past success at the level passed, **unrecorded**. In between: every third slot (from the sixth) a phrase when one can be played; then items owed from this session (an answered item still learning comes back 4 exercises later, at most 3 recorded plays per session); learning items, lowest level first; new items in file order (capped at half the session, no cap while the test is within 7 days); due reviews (in the last week: also what he can write but has not confirmed on a second day). The slot before the last confirms, in the week before the test, an item written from memory on another day. The **daily session** keeps its composer (`nextCard`); it only receives a lesson's cards once they have a Leitner state (met in a lesson session), written items in their top-level format and only while they are not back on the ladder. A lesson session records its `grammar` cards with `record` (not `recordResult`), so it never spends the daily new-item budget.

```mermaid
flowchart LR
  P[Photos in a Claude session] --> R[Claude lists content + notebook mistakes]
  R --> F[assets/en/decks/&lt;lesson&gt;.json + LESSON_FILES]
  F --> T[node --test] --> M[push main = deploy]
  M --> H[Home: lesson card, test countdown]
  H --> S[Lesson session: ladder]
  S --> B[Parent corner: Copier le bilan]
  B -->|pasted into a session| R
```

**Checking a typed answer.** Exact → right. Only capitals and/or punctuation differ on a strict item → "presque" naming the reason, one more try. One or two letters off (one for answers of 5 characters or fewer) → "presque"; a wrong or missing ordinal suffix (`3nd`, `3`) is always wrong, and a comma typed without its space is right. Right on that second try = `retry`: the item stays at its level. Inputs disable autocorrect, autocapitalise, autocomplete and spell-check (iOS would write the answer).

## CE2 track (column subtraction)

`ce2.html` + `assets/ce2/`. A computation drill, not a deck: problems are generated, so the Leitner card model only fits the levels. The ladder decides what is practised; mastered levels become Leitner cards for spaced review. `core/session.js` is not used (it composes decks with new-card budgets); the session plan is one pure function in `ce2/rules.js`.

| Module | Responsibility |
|---|---|
| `assets/ce2/method.js` | Pure compensation solver: `solve(top, bottom)` → columns units first `{ top, bottom (null = empty place), carryIn, sub, borrow, digit }`; `borrowMask`; `columnHint(col, i, { reveal })`, the French explanation in the method's words (`reveal: false` ends with « = … »). |
| `assets/ce2/generators.js` | Pure `LEVELS` (id, label, example, digit counts, borrow `mask` units first, or `zeroTop` / `minBorrows`), `LOCKABLE` `[7, 8]`, `accepts(level, top, bottom)`, `generate(levelId, { rng, previous, zeros })` (rejection sampling: top > bottom, result keeps the top's digit count, exact mask, never the previous problem; the bottom's digit count is drawn once per problem). The zero pitfall (a top 0 that needs the +10) only appears at level 7, and at level 8 when `zeros` (level 7 unlocked). |
| `assets/ce2/rules.js` | Pure `ce2Settings`, `ladderOf` (a locked current level falls back below; a corrupt one restarts at 1), `levelStatus` (rank among open levels for child-facing numbers), `recordProblem` (ladder or review), `setLevel`, `composeSession` (null = current level, number = review), `shouldStop` (items or 10 min), `stars`, `localDay`, `CE2_PROFILE`. |
| `assets/ce2/app.js` | Page controller: home (level, streak dots, mode), the grid (one cell per digit, mark slots), keypad, Guidé / Tout seul flows, worked solution, addition proof, done screen, 🏠 quit, gates. |
| `assets/ce2/parent.js` | Parent corner: level, unlocks, mode, problems per session, proof, per-level results, reset. |

**Ladder.** Outcome per problem: `clean` (no wrong digit) → streak + 1; streak = `MASTERY` (4) → `record(L<n>, true)` and move to the next unlocked level. `fixed` (right after one wrong check) → streak 0, misses 0. `missed` (second wrong check, solution shown) → streak 0, misses + 1; misses = `PULLBACK` (2) → previous unlocked level. A `clean` or a `fixed` resets misses: only missed problems in a row pull back. Reviews (`L<n>` due, below the current level, at most 2, never the first problem) only move their card.

**Marks.** A +10 slot before each top digit except the leading one (it never borrows: the result keeps its digit count) and a +1 slot under each bottom digit except the units (no column feeds them), also where the bottom number has no digit. Guidé refuses a digit while a needed mark is missing (no error counted), erases unneeded ones, and locks the marks of a validated column. Tout seul only grades digits; a wrong or missing mark gets one remark.

```mermaid
flowchart TD
  K[digit key, column i] --> B{column needs a borrow?}
  B -->|yes, marks missing| H1[hint: add 10 en haut et 1 en bas, slots pulse] --> K
  B -->|no, marks present| H2[hint: pas besoin, marks erased] --> K
  B -->|marks right| D{digit right?}
  D -->|yes| N{last column?}
  N -->|no| K2[column i+1] --> K
  N -->|yes| OK[clean / fixed → proof offer → next]
  D -->|no, first error| H3[columnHint without the answer] --> K
  D -->|no, second error| S[worked solution, column by column] --> M[missed → next]
```

## CE2 game « L’île des Gribouilles » (`jeu.html`)

A canvas game for the CE2 child, next to the tracks (nothing is shared with `ce2.html` but the profile). The learning is the game's action: a question is shown, each creature ("gribouille") carries one answer, the child throws a star at the right one. It covers the CE2 programme (French, maths, « Questionner le monde ») and first-year English in 53 skills, all multiple choice (design: `docs/superpowers/specs/2026-12-31-jeu-ce2-new-notions-design.md`).

| File | Role |
|---|---|
| `assets/jeu/questions.js` | Pure. The catalogue: `SKILLS` (id, name, 2–4 levels, generator) from the bank files, and `generate(skillId, level, rng, avoid)` → `{ skill, level, key, prompt, answer, choices, picture?, hear?, say? }`. `key` is the prompt plus the drawing: the same prompt with another drawing is another question. `hear` is English written in the prompt, `say` English that gives the answer away. |
| `assets/jeu/bank/*.js` | Pure. One file per land (`nombres`, `calcul`, `mesures`, `verbes`, `mots`, `orthographe`, `anglais`, `monde`), each exporting `skills`. Maths are generated, with the classic mistakes as wrong answers; French and the world come from hand-written rows `[level, prompt, answer, ...wrong]`; English from word lists with one word per meaning, so wrong answers drawn from the same list are never also right. `tools.js` holds the shared helpers (`make`, `numeric`, `bank`, `worded`, `typo()` for French typography on every prompt and choice). |
| `assets/jeu/pictures.js` | Pure. `drawing(spec)` → `{ label, w, h, nodes }`, SVG elements as data: clock, fraction (bar or disc), graduated line, bar chart, table, figure (flat shapes, angles, solids). The label for screen readers never gives the answer. |
| `assets/jeu/cards.js` | Pure. `CARDS[skillId] = { level?, lines, picture? }`: the lesson card that opens a notion (from level `level` on), four lines at most. |
| `assets/jeu/rules.js` | Pure. `BIOMES` (8, each owns skills; `steady` marks the Volcan des Verbes), the per-skill ladder (`askLevel`, `recordAnswer`, `climbNeed`), the cards (`cardDue`, `cardRead`), `drawable` and `composeExpedition`, crystals, the daily limit, the bonus gate, the village (`PORTALS`, `gateFront`, `CATALOG`, `HEROES`, `place`, `remove`, `buyHero`, `friends`, `reachable`), `normalize` (save version `VERSION`). |
| `assets/jeu/world.js` | Pure geometry: `moveInArena` (walls + round rocks), `moveOnGrid` (village tiles), `discTiles`, `spawnPoints`, `hits`. |
| `assets/jeu/app.js` | Input (keys, tap, floating joystick), the loop, canvas drawing, DOM overlays (HUD, question and its drawing, tray, dialogs, cards), stacked fractions (`rich` in the DOM, `drawLabel` on a creature), a small synth for sounds, the English voice (`assets/core/speech.js`, device source only). `jeu.html?debug` exposes `window.jeu` (`arena`, `state`, `throwAt`, `tick(dt)`) for hand-testing. |

```mermaid
flowchart LR
    V[Village<br/>walk, build, friends] -- walk into a gate --> G{Gate dialog<br/>stars per skill}
    G -- 📜 --> C[Card of a notion]
    G -- "▶ Partir (daily limit not reached)" --> A[Arena: 8 questions<br/>+ replay of each miss]
    A -- first question of a new notion --> C2[Card: the game waits<br/>cardRead] --> A
    A -- right on first throw --> L[recordAnswer: streak +1<br/>3 crystals + combo]
    A -- wrong first --> M[recordAnswer: miss<br/>model answer shown, right creature glows<br/>question replayed at the end]
    L --> A
    M --> A
    A -- all answered --> S[Summary: crystals, new stars,<br/>freed friend, misses with answers]
    S --> V
    V -- crystals --> B[Build 🔨 / heroes 🎭]
```

**Ladder** (per skill, `state.skills[id]`): first-throw answers in a row win a star and move up a level; at the last level the skill is `top`. How many (`climbNeed`): `FAST` (2) at a level he has never missed at, `MASTERY` (4) once he has (`slips` lists those levels) and always in a `steady` land (the Volcan des Verbes, the one land the child found hard enough). **Placement** (`askLevel`): the first question ever of a skill, outside a steady land, is asked at `PROBE` (2); right on the first throw, the skill starts at that level with the levels below counted as passed; wrong, it only counts in `n` (no miss, no slip). `PULLBACK` (2) first-throw misses in a row move down one step: the questions get easier, but `best` (the stars shown, 174 in all) never goes down, so a star, a friend or a building is never lost and a star is won once. Only the first throw counts; the replay of a missed question is never recorded. A strong child now reaches the top of a new 4-level skill in 6 right answers instead of 16. Level 4 (most maths and spelling skills) is end-of-CE2 content; creatures never move faster than at level 3.

**Saves from an earlier version** (`skillState`, `normalize`): a skill saved without `slips` gets `[lvl]` if a miss was pending, `[]` otherwise; a skill saved `top` below its new last level moves on to the next level with the same stars (a level was added above it); `best` is kept, so the stars of a save never change. `normalize` refunds any building on a tile that is no longer buildable (a gate or the tile in front of it), and for a save older than a gate (`PORTALS[].since` > `state.v`) whose gate the hero cannot reach from the spawn (`reachable`), refunds the blocking buildings on the straight way from the spawn to the tile in front of the gate. Skill and biome ids are never renamed. Stars unlock catalog items; a biome with `FRIEND_STARS` (3) stars frees its friend, who then walks in the village.

**Expedition** (`composeExpedition`): 8 questions drawn from `drawable` (the skills of the biome he has met, plus the first `NEW_PER_RUN` (3) new ones in the biome's order, one in a steady land, and at least 3 skills in all), weakest skills more often, never the same skill twice in a row; questions 4 and 7 are reviews of skills of other biomes that already have a star, the ones answered longest ago first (`skills[id].day`; a skill saved before the dates counts as the oldest), announced in the counter ("🔁 Révision") so a sum in a French land does not look like a bug. The level of a question is read when it is asked, so a level won mid-run applies at once. `bonusBiome` is the biome with the fewest stars (then the one played longest ago); it is fixed once a day (`withDailyBonus`) and its first finished run of that day pays double, to pull the child toward what he avoids. An expedition counts for the daily limit when it starts (`beginRun`), so going home early gives no free run; `finishRun` only pays.

**Cards** (`cardDue`): the card opens over the arena before the first question of the notion at a level that needs it, and `state.cards` remembers it was read. The new last level of `gram.nature` and the new units of `mes.unites` have one too, so a child who already knows those skills still gets the lesson.

**English voice**: 🔈 speaks `hear` at any time and `say` after a miss. On a hit `say` is spoken at once and the next question waits for its end (4 s at most). It is muted with the sound, except for a tap on 🔈. No English voice on the device: no button, no wait. iOS needs a first utterance inside a tap: « ▶ Partir » does it.

**Rules for the child**: no lives, no timer, no score (stars and crystals); a miss always ends on the model answer and never blocks; a revealed answer is not praised; removing a building refunds it; `settings.maxRuns` (parent corner, long-press ⚙️, default 6) caps expeditions per day while building stays open.

**Screens and zoom**: the arena uses `scale` (the short side of the screen is 560 units), the village its own `vscale` so the whole island fits a tablet or laptop screen (it scrolls on a phone). Emoji are drawn with `fillText`; every emoji used predates 2019 so an older Android tablet shows them (ground tiles are colours, shown as swatches in the tray). A blocking item is refused on any tile the hero or a friend overlaps (`discTiles`), so nobody gets walled in.

## 6e game « Agent L » (`agent.html`)

A 3D spy game on the older child's lessons (spec: `docs/superpowers/specs/2026-11-20-agent-l-3d-game-design.md`). Every lock he opens is one retrieval of a lesson item. It is a **second front end on the English lesson engine**: a mission is exactly a lesson session of 10 exercises (`nextStep` / `applyStep` with `LESSON_LADDER`), each exercise rendered as a lock, reading and writing the same `learn` / `srs` as `en.html` for English (and `learn.<id>.<subject>`, `srs.<id>.<subject>` for the others: `svt`, `histoire`, `physique`). The game never overrides the composer and decides `hasVoice` as `en.html` does (an English device voice; the 🔊 toggle mutes the effects only), so the same answers leave the same state whichever page he plays on (`tests/agent-missions.test.mjs` pins it for the written items against a session built the way `en.html` builds it). It does not write `sessions.<id>.en` (that would evict `en.html`'s sessions and flatten its streak); its day log is in its own state.

| Module | Role |
|---|---|
| `assets/lessons/index.js` | Pure. `SUBJECTS`, `LESSON_LADDER`, `loadLessons`, `flattenSubjectLesson` (keeps a sort group's `cats`), `expandLessonCards` (`<lesson>-<group>/<item>#answer` / `#sort`), `validateLesson`. |
| `assets/lessons/qa.js` | Pure. `fold` (accents, case, punctuation), `checkSentence(keys, typed)` (every key idea present as whole words; 6+ letters tolerate one letter), `clozeOf`, `checkCloze`, `generateQa` (`pick`, `pick2`, `cloze`, `sentence`; never throws on a thin item). |
| `assets/agent/missions.js` | Pure. `buildCatalog` (English lesson groups grouped by lesson, stand-alone decks as lessons, other subjects; only the skills playable without a microphone: `write`, `gap-pick`, `listen-pick`, `answer`, `sort`), `missionTypes`, `pickType`, `needCount`, `canRecord`, `createMission`, `openLock`, `exerciseFor`, `answerLock`, `stars`, `missed`, `progressOf`. |
| `assets/agent/rules.js` | Pure. Pay table, ranks, the shop `CATALOG`, `normalize`, `rollDay`, `canStart`, `beginMission`, `quitMission`, `payLock`, `finishMission`, `pickPriority`, `buy`, `equip`, `collectChip`, `streak`, `persist`. |
| `assets/agent/levels.js` | Pure. `TILE` (2 m), the six mission `LAYOUTS` (grid strings), `parseLayout`, `validateLayout` (locks reachable in order, exit only behind lock 9, zones reachable), the `ISLAND` (boxes, districts with beacon slots, roads, hideout, chips), `beaconsFor` (a lesson goes to its subject's district; when it is full, to the first free slot elsewhere, so a new lesson is never left without a beacon until the island is full). |
| `assets/agent/world.js` | Pure. `stepPlayer` (slide along boxes, 35 cm step, jump 1.4 m, gravity), `solidsOf`, `sees` (range 9 m, cone 70°, crates and closed doors block sight), `stepRobot` (patrol → alert → chase → patrol), `caught`. |
| `assets/agent/scene.js` | three.js drawing only: island (instanced boxes, canvas-texture signs), rooms, agent, robots and vision cones, beacons, doors, zones, crates. |
| `assets/agent/input.js` | Floating joystick (left half), camera drag (right half / mouse), DOM buttons, keyboard. |
| `assets/agent/locks.js` | The lock panels: `playLesson` (`assets/en/lesson-play.js`) unchanged for the English written formats, its own panels for `gap-pick`, `listen-pick`, `cloze`, `sentence`; the hint drone. |
| `assets/agent/ui.js`, `sound.js`, `app.js` | DOM overlays (HUD, briefing, debrief, hideout, parent corner, intro); synth + en-GB voice; the state machine and the fixed-step loop. |

```mermaid
sequenceDiagram
  participant Kid
  participant App as agent/app.js
  participant Mis as agent/missions.js
  participant Eng as en/lesson-session.js
  participant Lock as agent/locks.js
  participant Rul as agent/rules.js
  participant Sto as storage.js
  Kid->>App: walks into a beacon
  App->>Rul: rollDay, canStart
  App->>Mis: pickType, canRecord (training run when nothing would be recorded)
  App->>Kid: briefing (English spoken for English lessons)
  App->>Rul: beginMission (counts for the daily cap)
  loop each lock (door or crate), world paused while a panel is open
    Kid->>App: reaches the next door / the dispenser
    App->>Mis: openLock → nextStep(LESSON_LADDER)
    Mis->>Eng: nextStep
    App->>Mis: exerciseFor
    App->>Lock: playLock (sort: dropped in a zone instead)
    Lock-->>App: right / retry / miss (a miss ends on the model, copied once)
    App->>Mis: answerLock → applyStep + afterAnswer
    App->>Rul: payLock
    App->>Sto: saveLearn, saveSrs, saveGame (best-effort)
  end
  Kid->>App: exit tile
  App->>Rul: finishMission (stars, stealth bonus, priority pays twice once, never on a training run)
  App->>Kid: debrief: stars, credits, rank, items to rework
```

**Rules that keep it a learning game.** No timer on an answer; a miss always ends on the model answer and never blocks (typed formats have him copy it once); slots 0, 1 and the last are the composer's unrecorded replays (a token credit, no stars, no experience: tokens are credits only, so the rank rises only with recorded answers, stars and the stealth bonus; the chips pay credits only too); stars come only from recorded first-try answers; being caught sends him back to the last opened door and never undoes an answer; the hint drone caps the result at `retry`; an item not due and already mastered is never recorded again, so grinding pays tokens. **Priority missions** (`pickPriority`): chosen once a day, only among lessons whose mission today would be recorded (`canRecord`, the beacon's mission-or-training test): every test within 7 days (soonest first), then the largest `need` up to 3 in all, maybe none; the beacon shows "×2" only while that still holds, and a training run never takes the priority's double pay. Without an English voice (or with the sound off) no `hear` or `listen-pick` lock is offered. A sort run's wrong drop lights the right zone; the drop there is recorded as a miss once. The HUD names every zone with its colour and the group's `consigne` (`hud.zones`): with 3 or 4 categories some zones are behind the camera, and the zones change when the crate comes from another sort group.

**Rendering.** three.js 0.187.0, vendored (`assets/vendor/three/`, no build, no CDN); everything from primitives, instanced (about 30 to 80 draw calls on the island, depending on the view); the pixel ratio starts at min(2, device) and drops by 0.25 (to 1) when frames average more than 22 ms over 2 s; the loop stops while the page is hidden; WebGL missing or lost shows a message (a lost context is rebuilt on restore).

## Local development

There is no build. Serve the directory (ES modules and `fetch` of the decks need a real origin):

```
python3 -m http.server 8000
# http://localhost:8000/
```

Tests: `node --test` from the repo root (no argument — Node 22.7 treats `node --test tests/` as a module path and fails). Discovery finds `tests/**/*.test.mjs`.

## Conventions

- Bootstrap 5.3 from CDN with SRI hashes pinned. Don't drop the integrity hashes when changing the version.
- Use Bootstrap utility classes for layout. Custom CSS only for things Bootstrap doesn't provide (animations, the timer typography, the GS screens in `assets/gs/gs.css`).
- Don't introduce a build step, framework, or package manager without a concrete reason (there is deliberately no `package.json`; the `MODULE_TYPELESS_PACKAGE_JSON` warning in test output is cosmetic).
- localStorage writes go through `assets/storage.js`. Pages must not call `localStorage.getItem/setItem` directly.
- Keep core modules pure and track-agnostic; put track decisions in `assets/<track>/` and pass them in.
