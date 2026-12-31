// assets/jeu/bank/verbes.js
// Volcan des Verbes: conjugation (generated) and tenses. The child finds this land hard enough: it is `steady` in rules.js.
import { pick, int, shuffle, make } from './tools.js';

const ER = ['chanter', 'jouer', 'parler', 'danser', 'sauter', 'regarder', 'marcher', 'dessiner', 'aimer', 'trouver',
    'donner', 'porter', 'écouter', 'laver', 'tomber', 'rêver', 'fermer', 'gagner', 'cacher', 'chercher'];
const IRREGULAR = {
    'être': { p: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], f: 'ser', i: 'ét' },
    avoir: { p: ['ai', 'as', 'a', 'avons', 'avez', 'ont'], f: 'aur', i: 'av' },
    aller: { p: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'], f: 'ir', i: 'all' },
    faire: { p: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'], f: 'fer', i: 'fais' },
    dire: { p: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'], f: 'dir', i: 'dis' },
    venir: { p: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'], f: 'viendr', i: 'ven' },
    pouvoir: { p: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'], f: 'pourr', i: 'pouv' },
    voir: { p: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'], f: 'verr', i: 'voy' },
    vouloir: { p: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'], f: 'voudr', i: 'voul' },
    prendre: { p: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'], f: 'prendr', i: 'pren' },
};
const VERBS_BY_LEVEL = { 1: ER, 2: ['être', 'avoir', 'aller'], 3: ['faire', 'dire', 'venir', 'pouvoir', 'voir', 'vouloir', 'prendre'] };
const ENDINGS = { p: ['e', 'es', 'e', 'ons', 'ez', 'ent'], f: ['ai', 'as', 'a', 'ons', 'ez', 'ont'], i: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'] };
const PRONOUNS = [['Je'], ['Tu'], ['Il', 'Elle', 'On'], ['Nous'], ['Vous'], ['Ils', 'Elles']];
const VOWEL = /^[aeiouyéèêàâîôû]/i;

// The six forms of a verb in a tense: 'p' présent, 'f' futur, 'i' imparfait.
export function conjugate(verb, tense) {
    const irr = IRREGULAR[verb];
    if (tense === 'p') return irr ? irr.p : ENDINGS.p.map(e => verb.slice(0, -2) + e);
    if (tense === 'f') return ENDINGS.f.map(e => (irr ? irr.f : verb) + e);
    return ENDINGS.i.map(e => (irr ? irr.i : verb.slice(0, -2)) + e);
}

const conj = (tense, label) => (level, rng) => {
    const verb = pick(rng, VERBS_BY_LEVEL[level]);
    const person = int(rng, 0, 5);
    const forms = conjugate(verb, tense);
    const answer = forms[person];
    const others = shuffle(rng, [...new Set(forms)].filter(f => f !== answer));
    const otherTense = conjugate(verb, tense === 'p' ? 'i' : 'p')[person];
    const subject = person === 0 && VOWEL.test(answer) ? 'J’' : `${pick(rng, PRONOUNS[person])} `;
    return make(rng, `${label} : ${subject}___ (${verb})`, answer, [others[0], others[1], otherTense]);
};

const TEMPS = [
    [1, 'Hier, nous jouions au parc.', 'passé'], [1, 'Demain, tu iras à la piscine.', 'futur'], [1, 'En ce moment, il pleut.', 'présent'],
    [1, "L'an dernier, j'étais en CE1.", 'passé'], [1, 'Plus tard, je serai pompier.', 'futur'], [1, "Aujourd'hui, nous mangeons à la cantine.", 'présent'],
    [1, 'La semaine prochaine, vous partirez.', 'futur'], [1, 'Autrefois, les rois vivaient dans des châteaux.', 'passé'], [1, 'Maintenant, vous écoutez.', 'présent'],
    [2, 'Le chat dormait sur le canapé.', 'passé'], [2, 'Nous prendrons le train.', 'futur'], [2, 'Elle dessine un dragon.', 'présent'],
    [2, 'Tu as fini ton dessin.', 'passé'], [2, 'Ils viendront ce soir.', 'futur'], [2, "J'ai perdu une dent.", 'passé'],
    [1, 'Ce matin, il a neigé.', 'passé'], [1, 'Dans un an, je saurai nager.', 'futur'], [1, 'En ce moment, tu lis une question.', 'présent'],
    [1, 'La semaine dernière, nous avons visité un musée.', 'passé'], [1, 'Bientôt, les vacances commenceront.', 'futur'],
    [2, 'Elle est partie en train.', 'passé'], [2, 'Vous serez en avance.', 'futur'], [2, 'Les feuilles tombent.', 'présent'],
    [2, 'Mon grand-père avait un âne.', 'passé'], [2, 'Tu vois la mer.', 'présent'], [2, 'Les chats dormiront dehors.', 'futur'],
    [2, 'Vous chantiez très fort.', 'passé'], [2, 'Je range ma chambre.', 'présent'], [2, 'Tu auras neuf ans.', 'futur'],
];
function conjTemps(level, rng) {
    const [, sentence, answer] = pick(rng, TEMPS.filter(i => i[0] === level));
    return make(rng, `« ${sentence} » Cette phrase est au…`, answer, ['passé', 'présent', 'futur']);
}

// ---- L'infinitif ----

const subjectOf = (rng, person, form) => (person === 0 && VOWEL.test(form) ? "j'" : `${pick(rng, PRONOUNS[person]).toLowerCase()} `);
function conjInfinitif(level, rng) {
    const person = int(rng, 0, 5);
    if (level === 1) { // chanter, chantez and chanté sound the same: only one is the infinitive
        const verb = pick(rng, ER), root = verb.slice(0, -2);
        const form = conjugate(verb, pick(rng, ['p', 'f', 'i']))[person];
        return make(rng, `« ${subjectOf(rng, person, form)}${form} » Quel est l'infinitif du verbe ?`, verb, [`${root}ez`, `${root}é`, `${root}ait`]);
    }
    const verbs = Object.keys(IRREGULAR);
    const verb = pick(rng, verbs);
    const form = conjugate(verb, pick(rng, ['p', 'p', 'f', 'i']))[person];
    return make(rng, `« ${subjectOf(rng, person, form)}${form} » Quel est l'infinitif du verbe ?`, verb, shuffle(rng, verbs.filter(v => v !== verb)));
}

// ---- Le passé composé: avoir + -er verbs, then irregular participles, then être and its agreement ----

const AVOIR = IRREGULAR.avoir.p, ETRE = IRREGULAR['être'].p;
const WITH_ETRE = ['tomber']; // in ER, but conjugated with être: never in level 1
// verb → [participle, wrong participle]
const PARTICIPLES = {
    'être': ['été', 'était'], avoir: ['eu', 'avu'], faire: ['fait', 'faisé'], dire: ['dit', 'disé'], pouvoir: ['pu', 'pouvu'],
    voir: ['vu', 'voyé'], vouloir: ['voulu', 'veulu'], prendre: ['pris', 'prendu'],
};
const MOVES = { aller: 'allé', venir: 'venu', arriver: 'arrivé', tomber: 'tombé', entrer: 'entré', rester: 'resté' };
// [subject, person, agreement]
const WHO = [['Il', 2, ''], ['Elle', 2, 'e'], ['Ils', 5, 's'], ['Elles', 5, 'es'], ['Mon frère', 2, ''], ['Ma sœur', 2, 'e'], ['Mes amis', 5, 's'], ['Mes sœurs', 5, 'es']];
export function passeCompose(verb, person, agreement = '') {
    if (MOVES[verb]) return `${ETRE[person]} ${MOVES[verb]}${agreement}`;
    return `${AVOIR[person]} ${PARTICIPLES[verb]?.[0] ?? `${verb.slice(0, -2)}é`}`;
}
function conjPasse(level, rng) {
    if (level === 3) {
        const verb = pick(rng, Object.keys(MOVES));
        const [who, person, agreement] = pick(rng, WHO);
        const wrong = shuffle(rng, ['', 'e', 's', 'es'].filter(a => a !== agreement)).map(a => `${ETRE[person]} ${MOVES[verb]}${a}`);
        return make(rng, `Au passé composé : ${who} ___ (${verb})`, passeCompose(verb, person, agreement), [`${AVOIR[person]} ${MOVES[verb]}`, ...wrong]);
    }
    const verb = pick(rng, level === 1 ? ER.filter(v => !WITH_ETRE.includes(v)) : Object.keys(PARTICIPLES));
    const person = int(rng, 0, 5);
    const answer = passeCompose(verb, person);
    const participle = answer.split(' ')[1];
    const other = AVOIR[(person + int(rng, 1, 5)) % 6];
    // never « il est pris »: right in another sentence, so a poor wrong answer
    const wrong = [`${AVOIR[person]} ${level === 1 ? `${verb.slice(0, -2)}ez` : PARTICIPLES[verb][1]}`, `${other} ${participle}`, `${AVOIR[person]} ${verb}`];
    return make(rng, `Au passé composé : ${person === 0 ? "J'" : `${pick(rng, PRONOUNS[person])} `}___ (${verb})`, answer, wrong);
}

export const skills = [
    { id: 'conj.present', name: 'Le présent', levels: 3, gen: conj('p', 'Au présent') },
    { id: 'conj.futur', name: 'Le futur', levels: 3, gen: conj('f', 'Au futur') },
    { id: 'conj.imparfait', name: "L'imparfait", levels: 3, gen: conj('i', "À l'imparfait") },
    { id: 'conj.temps', name: 'Passé, présent, futur', levels: 2, gen: conjTemps },
    { id: 'conj.infinitif', name: "Trouver l'infinitif", levels: 2, gen: conjInfinitif },
    { id: 'conj.passe', name: 'Le passé composé', levels: 3, gen: conjPasse },
];
