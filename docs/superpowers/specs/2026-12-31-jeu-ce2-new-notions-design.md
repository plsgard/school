# « L'île des Gribouilles »: new notions for January 2027

Date: 2026-12-31. Status: approved by the parent on 2026-12-31 (new land, passé composé at the slow pace, English voice).

## Why

The CE2 game (`jeu.html`) went live on 13 November 2026 and got English on 23 November. Its 30 skills leave out whole parts of the CE2 programme (fractions, word problems, passé composé, sentence types, « Questionner le monde »), and its French question banks are small enough to be known by heart. The player should find new things to learn and to practise when school starts again in January.

**Goals:** cover what a CE2 class has seen by Christmas 2026 and what it starts in January–February 2027; teach a new notion before asking about it; keep every star, crystal and building.

**Not goals:** following one teacher's exact order (unknown), written answers, posed operations (the subtraction track does that), any change to the other pages.

**Would make it a failure:** a wrong or ambiguous question, a notion that drops on him with no explanation, a lost save, a game that feels like a test.

## Where a CE2 class is at the end of December 2026

The content comes from the official texts (sources at the end). They date only a few points: numbers to 10 000 by period 2, equal fractions at the start of the year, fractions of a length from period 3, adding prices with a comma by period 2 and subtracting them by period 4. The rest of the order is an estimate, helped for French by a published yearly plan.

| | Seen by Christmas (periods 1–2) | January–February (period 3) | Later |
|---|---|---|---|
| Numbers | up to 10 000; equal fractions (5/10 = 1/2) | fractions of a unit on a graduated line; comparing fractions | adding fractions |
| Calculation | tables, +9 / +19 / +29, doubles and halves, sharing | × tens (9 × 40), ÷ as the inverse of × | × 4, × 8, 23 × 7 |
| Problems | one step; « de plus / de moins » | two steps | « fois plus / fois moins », two or three operations |
| Measures | prices with a comma (2,05 € is not 2,50 €), adding prices | dm, dL, cL, tonne; bar charts and tables | subtracting prices |
| Geometry | rectangle, square, right angle | losange, triangle rectangle, acute and obtuse angles | solids, pyramid |
| French | classes of words, sentence types, présent, futur or imparfait | negative and exclamative forms, imparfait, prefixes | passé composé of irregular verbs, adverbs, féminins (lecteur → lectrice) |
| The world | states of water, living things, calendar | the air, periods of history, continents and oceans | electricity, landscapes |

## What changes

### 1. 23 new notions and a new land (30 → 53 skills, 102 → 174 stars)

| Land | New |
|---|---|
| 🌲 Forêt des Nombres | **Fractions** (with a drawing), **La droite graduée** (with a drawing) |
| ⛏️ Mine du Calcul | **Calcul malin** (+ 9, − 19, × 40, × 4), **Partager, diviser**, **Petits problèmes** |
| 🏖️ Plage des Mesures | **Les prix à virgule**, **Tableaux et graphiques** (with a drawing), **Figures, angles, solides** (with a drawing); dm, dL, cL and tonne join the units |
| 🌋 Volcan des Verbes | **Trouver l'infinitif**, **Le passé composé** |
| 🍄 Marais des Mots | **Types et formes de phrases**, **Préfixes et suffixes**, **Sens des mots** (propre / figuré, familier / courant / soutenu); adverbs and proper nouns become level 4 of « La nature des mots » |
| ❄️ Grotte de l'Orthographe | **Le féminin**, **Écrire les mots** (m before m, b, p; s / ss; c / ç; g / gu / ge; invariable words) |
| ⚓ Port de l'Anglais | **Le corps et les habits**, **La météo et les émotions**, **Les mois et les saisons** |
| 🔭 **Observatoire du Monde** (new gate, left edge) | **Le vivant**, **Le corps et la santé**, **La matière et l'électricité**, **La Terre et la France**, **Le temps et l'histoire** |

Levels follow the class: 1 = CE1 revision, 2 = seen by Christmas, 3 = January–February, 4 = end of CE2 (a skill with fewer levels stops earlier). The first question of a skill is already asked at level 2, so the game finds his level by itself.

The small French banks of the existing skills (contraires, synonymes, familles, sujet, nature, accords, temps) roughly double.

### 2. « Parchemins »: learn before being asked

A new notion opens with a short card: two or three lines and an example, in the child's words. He reads it, then the question comes. Cards stay available: touch a notion's name at the gate to read it again. An expedition brings at most 3 notions he has never met.

### 3. Technical update

There is nothing outdated to replace: the game is seven weeks old and uses no library. What the new content needs:

- **Drawings beside the question** (fraction shapes, number line, bar chart, figures), next to the existing clock.
- **An English voice.** The game is silent today: he learns English words he never hears. A 🔈 button reads the English, and the right answer is spoken when he hits it. It uses the device's voice through `assets/core/speech.js`, as Agent L does; without a voice the button is hidden.
- **Better-timed reviews.** The two review questions of an expedition become the notions he has not seen for the longest time, instead of random ones.
- **Rewards up to the new top.** The last object unlocks at 55 stars today. New buildings and heroes go up to about 150.
- **`questions.js` split by subject** (maths, French, English, world), so that a question stays easy to find and fix.

## Constraints kept

- The answer is the action; no timer, no lives; a miss ends on the model answer and comes back.
- Choices of 16 characters or fewer, exactly one right, emoji from 2019 or earlier.
- The Volcan des Verbes keeps its pace (4 right answers per star, no placement jump). Its present questions do not change; the passé composé starts with « avoir » and -er verbs, and « être » verbs come last.
- No skill or land id is renamed. The save goes to version 3; a building standing where the new gate goes is refunded, as for the English port.

## Approaches

1. **Fill the gaps inside the seven lands.** Smallest change, but no science, history or geography, and nothing visibly new on the island.
2. **Fill the gaps, add the Observatoire and the parchemins (recommended).** New subjects, a gate to discover, and each notion is taught before it is asked. More content to check.
3. **Drive the game by the school calendar** (each notion opens on a date). Closest to « period 3 », but the dates would be guesses, and a notion he knows would stay closed. The levels already adapt to him.

## Checks before it goes live

- Tests: every question of every level (answer present and unique, length, typography, one prompt → one answer), recomputed answers for all generated maths, a card for each new notion, a version 2 save keeps its stars, crystals and buildings.
- An independent review of the French, the facts and the maths.
- A played expedition in each land in a real browser, at iPad size, with a look at every kind of drawing.

## Sources

- [Programme de mathématiques du cycle 2, BO of 31 October 2024](https://www.education.gouv.fr/sites/default/files/ensel135_annexe4.pdf)
- [Programme de français du cycle 2, BO of 31 October 2024](https://education.gouv.fr/sites/default/files/ensel135_annexe3.pdf)
- [Programme du cycle 2, BO of 30 July 2020](https://cache.media.education.gouv.fr/file/31/88/5/ensel714_annexe1_1312885.pdf): « Questionner le monde » and languages, [still in force for CE2 in 2026-2027](https://eduscol.education.gouv.fr/4347/enseigner-au-cycle-2)
- [A CE2 French plan by period (La Salle des maîtres)](https://www.lasalledesmaitres.com/progression-francais-ce2/)
