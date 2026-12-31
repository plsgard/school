# « L'île des Gribouilles »: new notions — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 23 new skills, an 8th land, a lesson card before each new notion, drawings, an English voice, better-timed reviews.

**Architecture:** the question bank stays pure (`generate(skillId, level, rng, avoid)`), split by land under `assets/jeu/bank/`. Drawings are pure data (`pictures.js` returns a tree of SVG nodes) that `app.js` turns into DOM. Rules stay in `rules.js`.

**Tech Stack:** ES modules, canvas, `node:test`. No library, no build.

**Spec:** [docs/superpowers/specs/2026-12-31-jeu-ce2-new-notions-design.md](../specs/2026-12-31-jeu-ce2-new-notions-design.md)

## Global Constraints

- Choices ≤ 16 characters, exactly one right, 2 to 4 of them; emoji from 2019 or earlier, with U+FE0F when the default is text.
- No skill or land id renamed; stars, crystals and buildings of a version 2 save are kept.
- Volcan des Verbes: `steady` stays; its present questions do not change.
- Text goes through `textContent`, never `innerHTML`; French typography through `typo()`.
- Only `assets/jeu/*`, `jeu.html`, `tests/jeu-*` and the game's own doc sections change.

## Review Focus

1. A second true answer among the choices (a square is a rectangle, 2/4 = 1/2, a cube is a pavé): never offered.
2. The same prompt with another drawing counts as another question (`avoid`, the « À retenir » list).
3. No English voice on the device: no button, nothing waits.
4. A village built on the left edge: the new gate is reachable, buildings refunded.
5. A brand-new player: 8 questions, never the same skill twice in a row, in spite of the limit on new notions.

---

### Task 1: Split the bank, drawings as data

**Files:** create `assets/jeu/bank/{tools,nombres,calcul,mesures,verbes,mots,orthographe,anglais}.js` (one file per land; Task 4 adds `monde.js`), `assets/jeu/pictures.js`, `tests/jeu-pictures.test.mjs`; modify `assets/jeu/questions.js`, `assets/jeu/app.js`, `jeu.html`, `assets/jeu/jeu.css`, `tests/jeu-questions.test.mjs`.

**Produces:** question = `{ skill, level, key, prompt, answer, choices, picture?, hear?, say? }`; `key` = prompt + drawing, used by `avoid`. `drawing(spec) → { label, w, h, nodes: [tag, attrs, text?][] }` for `spec.kind` in `clock | fraction | line | bars | table | figure`. `q.clock` becomes `q.picture = { kind: 'clock', h, m }`.

- [ ] Move the code without changing it; run the existing tests: PASS.
- [ ] Tests: every drawing has finite numbers and a label that does not hold the answer; `generate_SamePromptOtherDrawing_IsAnotherQuestion`.
- [ ] Implement, run, commit.

### Task 2: Maths skills

`num.fractions` 4, `num.droite` 3, `calc.malin` 4, `calc.partage` 3, `calc.problemes` 4, `mes.virgule` 3, `mes.donnees` 3, `geo.figures` 3; dm, dL, cL, t in `mes.unites`.

- [ ] Tests recompute every answer from the prompt or the drawing; fractions: no wrong choice has the value of the answer; figures: carré never with rectangle or losange, cube never with pavé, triangle rectangle never with triangle.
- [ ] Implement, run, commit.

### Task 3: French skills and larger banks

`conj.infinitif` 2, `conj.passe` 3 (avoir + -er; irregular participles; être with agreement), `gram.phrase` 3, `lex.prefixes` 3, `lex.sens` 3, `orth.feminin` 3, `orth.mots` 3, `gram.nature` level 4 (adverbe, nom propre). More rows in contraires, synonymes, familles, sujet, nature, accords, temps.

- [ ] Tests: known passé composé forms; every bank row has distinct choices; at least 3 choices everywhere but in the two-way homophones.
- [ ] Implement, run, commit.

### Task 4: The world and English

`mon.vivant`, `mon.corps`, `mon.matiere`, `mon.espace`, `mon.temps` (3 each); `en.corps`, `en.meteo`, `en.mois` (3 each); `hear` (English shown in the prompt) and `say` (English spoken once answered) on every `en.*` question.

- [ ] Tests: every `en.*` question has `hear` or `say`; `hear` is part of the prompt; `say` has no blank left.
- [ ] Implement, run, commit.

### Task 5: Rules

`BIOMES` gets `monde` (🔭, gate `{ x: 0, y: 6, since: 3 }`), `VERSION = 3`, `state.cards: string[]`, `NEW_PER_RUN = 3` (1 in a steady land, but always at least 3 skills in the draw), reviews = the starred skills of other lands answered longest ago (`skills[id].day`, set by `recordAnswer(state, id, clean, level, day)`), `cardDue(state, id, level)`, `cardRead(state, id)`, catalogue and heroes up to about 150 stars.

- [ ] Tests for each rule, plus a version 2 save: same stars, left gate refunded and reachable.
- [ ] Implement, run, commit.

### Task 6: Cards, voice, screen

`assets/jeu/cards.js`: `CARDS[skillId] = { level?, lines: string[], picture? }`. `app.js`: card before the first question of a notion, 📜 at the gate, stacked fractions (question and creature labels), 🔈, drawing in « À retenir ».

- [ ] Tests: a card for each of the 23 new skills, `gram.nature` (level 4) and `mes.unites` (level 2); at most 4 lines.
- [ ] Implement; play an expedition in each land in a browser at iPad size.
- [ ] README, ARCHITECTURE, CLAUDE.md sections; commit.
