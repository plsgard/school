// assets/jeu/questions.js
// The question bank of the CE2 game « L’île des Gribouilles »: the catalogue of skills and `generate`. The questions
// themselves live in bank/, one file per land. Every question is multiple choice, its choices carried by the
// creatures in the arena:
//   { skill, level, key, prompt, answer, choices, picture?, hear?, say? }
//   key      what makes it the same question twice: the prompt and the drawing
//   picture  a drawing shown beside the prompt (a spec for pictures.js)
//   hear     English written in the prompt, playable at any time; say: English that would give the answer away,
//            spoken once the question is answered
// Levels follow the class: 1 = CE1 revision, 2 = seen by Christmas, 3 = January–February, 4 = end of CE2 (a skill may
// have fewer). The ladder itself lives in rules.js. `rng` is a () => [0, 1) function.
import { skills as nombres } from './bank/nombres.js';
import { skills as calcul } from './bank/calcul.js';
import { skills as mesures } from './bank/mesures.js';
import { skills as verbes } from './bank/verbes.js';
import { skills as mots } from './bank/mots.js';
import { skills as orthographe } from './bank/orthographe.js';
import { skills as anglais } from './bank/anglais.js';
import { skills as monde } from './bank/monde.js';
import { typo } from './bank/tools.js';

export { shuffle, typo, fmt } from './bank/tools.js';
export { inWords } from './bank/nombres.js';
export { fmtTime, fmtMoney } from './bank/mesures.js';
export { conjugate, passeCompose } from './bank/verbes.js';

export const SKILLS = [nombres, calcul, mesures, verbes, mots, orthographe, anglais, monde].flat().map(s => ({ ...s, name: typo(s.name) }));
export const skillById = (id) => SKILLS.find(s => s.id === id);

const keyOf = (q) => (q.picture ? `${q.prompt} ${JSON.stringify(q.picture)}` : q.prompt);

// A question of that skill at that level (clamped to the skill's levels). `avoid` holds the keys already asked in the
// expedition: a few tries to find another one, then a repeat is accepted (small banks).
export function generate(skillId, level, rng, avoid = new Set()) {
    const skill = skillById(skillId);
    const lvl = Math.min(skill.levels, Math.max(1, level));
    let q;
    for (let i = 0; i < 12; i++) {
        q = skill.gen(lvl, rng);
        if (q.choices.length >= 2 && !avoid.has(keyOf(q))) break;
    }
    return { skill: skillId, level: lvl, key: keyOf(q), ...q };
}
