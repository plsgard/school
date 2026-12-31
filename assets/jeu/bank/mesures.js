// assets/jeu/bank/mesures.js
// Plage des Mesures: time, money, units, charts, shapes.
import { NBSP, pick, int, shuffle, pad2, fmt, make, around, numeric, bank } from './tools.js';

// No-break spaces: a time or a price never wraps between the number and its unit.
export const fmtTime = (h, m) => (m === 0 ? `${h}${NBSP}h` : `${h}${NBSP}h${NBSP}${pad2(m)}`);
const fmtMin = (d) => `${d}${NBSP}min`;
function mesHeure(level, rng) {
    if (level === 4) return duration(rng);
    const h = int(rng, 1, 12);
    const m = level === 1 ? pick(rng, [0, 30]) : level === 2 ? pick(rng, [15, 45]) : pick(rng, [5, 10, 20, 25, 35, 40, 50, 55]);
    const wrap = (x) => ((x - 1 + 12) % 12) + 1;
    const wrong = [
        m ? fmtTime(m / 5, (h % 12) * 5) : fmtTime(wrap(h + 6), 0), // hands swapped
        fmtTime(wrap(h + 1), m), fmtTime(wrap(h - 1), m), fmtTime(h, (m + 30) % 60), fmtTime(h, (m + 15) % 60),
    ];
    return make(rng, 'Quelle heure est-il ?', fmtTime(h, m), shuffle(rng, wrong), { picture: { kind: 'clock', h, m } });
}

// Durations: when something ends, or how long a trip lasts (the minutes cross the hour).
function duration(rng) {
    const t = (x) => fmtTime(Math.floor(x / 60), x % 60);
    if (rng() < 0.5) {
        const m = int(rng, 1, 11) * 5;
        const [what, it, lengths, hours] = pick(rng, [['Le dessin animé', 'il', [25, 30, 35, 40, 45], [8, 9, 16, 17]], ['La récréation', 'elle', [15, 20], [10, 15]],
            ['Le match', 'il', [40, 45, 50], [10, 14, 15, 16]], ['La cuisson du gâteau', 'elle', [25, 30, 35, 40, 45], [10, 11, 14, 15, 16]], ['La séance de piscine', 'elle', [30, 35, 40, 45], [9, 10, 14, 15]]]);
        const h = pick(rng, hours);
        const d = pick(rng, lengths);
        const end = h * 60 + m + d;
        return make(rng, `${what} commence à ${fmtTime(h, m)} et dure ${d} min. À quelle heure finit-${it} ?`,
            t(end), shuffle(rng, [t(end + 10), t(end - 10), t(end + 60), fmtTime(h, end % 60)]));
    }
    const h = int(rng, 8, 17), m = int(rng, 6, 11) * 5;
    const d = int(rng, Math.ceil((65 - m) / 5), 11) * 5; // m + d > 60: the trip crosses the hour
    const end = h * 60 + m + d;
    // 10 h 15 − 9 h 40 done like 1015 − 940 gives d + 40: the classic mistake
    return make(rng, `Je pars à ${fmtTime(h, m)} et j'arrive à ${t(end)}. Le trajet dure…`, fmtMin(d),
        shuffle(rng, [d + 40, d + 10, d - 10, d + 60].filter(x => x > 0)).map(fmtMin));
}

export const fmtMoney = (c) => (c < 100 ? `${c}${NBSP}c` : c % 100 === 0 ? `${c / 100}${NBSP}€` : `${Math.floor(c / 100)}${NBSP}€${NBSP}${pad2(c % 100)}`);
function mesMonnaie(level, rng) {
    if (level === 1) {
        let coins;
        do coins = [0, 1, 2].map(() => pick(rng, [50, 20, 10, 5])); while (coins.reduce((s, c) => s + c, 0) >= 100);
        const sum = coins.reduce((s, c) => s + c, 0);
        return make(rng, `${coins.map(c => `${c} c`).join(' + ')} = …`, fmtMoney(sum), around(rng, sum, [10, 5, 20]).filter(c => c > 0 && c < 100).map(fmtMoney));
    }
    if (level === 2) {
        const e = int(rng, 1, 4);
        const coins = shuffle(rng, [50, 20, 10, 5]).slice(0, 2);
        const sum = e * 100 + coins[0] + coins[1];
        return make(rng, `${e} € + ${coins[0]} c + ${coins[1]} c = …`, fmtMoney(sum), [sum + 10, sum - 10, sum + 100, sum + 5].map(fmtMoney));
    }
    if (level === 4) { // two steps: add the prices, then the change
        const [x, y] = shuffle(rng, [['Un livre', 'un livre', 50, 95], ['Un stylo', 'un stylo', 11, 35], ['Une gomme', 'une gomme', 5, 19], ['Un cahier', 'un cahier', 12, 45], ['Une glace', 'une glace', 15, 45], ['Un ballon', 'un ballon', 50, 95], ['Une BD', 'une BD', 80, 99]]).slice(0, 2);
        const a = int(rng, x[2], x[3]) * 10, b = int(rng, y[2], y[3]) * 10;
        const bill = a + b < 1000 ? 1000 : 2000;
        const back = bill - a - b;
        return make(rng, `${x[0]} coûte ${fmtMoney(a)} et ${y[1]} ${fmtMoney(b)}. Je paie avec un billet de ${fmtMoney(bill)}. On me rend…`, fmtMoney(back),
            shuffle(rng, [bill - a, bill - b, back + 100, back - 100, back + 10, a + b].filter(c => c > 0 && c !== back)).map(fmtMoney));
    }
    const bill = pick(rng, [500, 1000]);
    const price = bill === 500 ? int(rng, 11, 48) * 10 : int(rng, 52, 95) * 10;
    const back = bill - price;
    return make(rng, `Je paie ${fmtMoney(price)} avec un billet de ${fmtMoney(bill)}. On me rend…`, fmtMoney(back),
        shuffle(rng, [back + 100, back - 100, back + 10, back - 10, price].filter(c => c > 0)).map(fmtMoney));
}

const UNIT_FACTS = [
    [1, '1 m = … cm', '100', '10', '1 000'], [1, '1 km = … m', '1 000', '100', '10'], [1, '1 kg = … g', '1 000', '100', '10'],
    [1, '1 h = … min', '60', '100', '30'], [1, '1 € = … c', '100', '10', '1 000'], [1, '1 cm = … mm', '10', '100', '1 000'],
    [2, 'Une demi-heure = … min', '30', '50', '15'], [2, "Un quart d'heure = … min", '15', '25', '30'], [2, '2 h = … min', '120', '200', '60'],
    [3, 'Une fourmi mesure environ 5 …', 'mm', 'cm', 'm'], [3, 'La classe mesure environ 8 … de long.', 'm', 'cm', 'km'],
    [3, 'Entre Paris et Lyon, il y a environ 460 …', 'km', 'm', 'cm'], [3, 'Un crayon mesure environ 15 …', 'cm', 'mm', 'm'],
    [3, 'Une pomme pèse environ 150 …', 'g', 'kg', 'cm'], [3, 'Un chien pèse environ 20 …', 'kg', 'g', 'km'],
    [3, "Une bouteille d'eau contient environ 1 …", 'L', 'cm', 'm'], [3, 'Une porte mesure environ 2 … de haut.', 'm', 'cm', 'km'],
    [2, '1 L = … cL', '100', '10', '1 000'], [2, '1 L = … dL', '10', '100', '1 000'],
    [3, '1 m = … dm', '10', '100', '1 000'], [3, '1 dm = … cm', '10', '100', '1 000'], [3, '1 t = … kg', '1 000', '100', '10'],
    [3, 'Une voiture pèse environ 1 …', 't', 'kg', 'g'], [3, 'Un verre contient environ 20 …', 'cL', 'L', 'kg'],
    [3, 'Une baignoire contient environ 150 …', 'L', 'cL', 'g'], [3, 'Une feuille de papier pèse environ 5 …', 'g', 'kg', 'cm'],
];
const GEO_TOOLS = [
    [4, 'Pour tracer un cercle, on utilise…', 'un compas', 'une équerre', 'une règle'],
    [4, 'Pour vérifier un angle droit, on utilise…', 'une équerre', 'un compas', 'un crayon'],
    [4, 'Un carré a … axes de symétrie.', '4', '2', '1', '0'],
];
function geoFormes(level, rng) {
    if (level !== 4 || rng() < 0.3) return bank(level === 4 ? GEO_TOOLS : GEO)(level, rng);
    const cm = (n) => `${n}${NBSP}cm`;
    if (rng() < 0.5) {
        const c = int(rng, 3, 12);
        return make(rng, `Un carré a des côtés de ${c} cm. Son périmètre est…`, cm(4 * c), [2 * c, 3 * c, c * c, 4 * c + 4].filter(x => x !== 4 * c).map(cm));
    }
    const L = int(rng, 5, 12), l = int(rng, 2, L - 1);
    const p = 2 * (L + l);
    return make(rng, `Un rectangle mesure ${L} cm de long et ${l} cm de large. Son périmètre est…`, cm(p), [L + l, L * l, 2 * L + l, p + 2].filter(x => x !== p).map(cm));
}

function mesUnites(level, rng) {
    if (level === 4) {
        const [big, small, f] = pick(rng, [['m', 'cm', 100], ['km', 'm', 1000], ['kg', 'g', 1000], ['h', 'min', 60], ['L', 'cL', 100], ['t', 'kg', 1000]]);
        const k = int(rng, 1, 5);
        const r = f === 60 ? int(rng, 1, 11) * 5 : f === 100 ? int(rng, 5, 95) : int(rng, 1, 9) * pick(rng, [10, 50, 100]);
        const n = k * f + r;
        const glued = Number(`${k}${r}`);
        return numeric(rng, `${k} ${big} ${r} ${small} = … ${small}`, n, [glued, k * f * 10 + r, n + f, k + r, k * 100 + r].filter(x => x !== n));
    }
    if (level === 2 && rng() < 0.7) {
        const k = int(rng, 2, 9);
        const [from, to, f] = pick(rng, [['m', 'cm', 100], ['km', 'm', 1000], ['kg', 'g', 1000], ['cm', 'mm', 10], ['L', 'cL', 100], ['L', 'dL', 10]]);
        return numeric(rng, `${k} ${from} = … ${to}`, k * f, [k * f * 10, (k * f) / 10, k * f + f]);
    }
    const [, prompt, answer, ...wrong] = pick(rng, UNIT_FACTS.filter(i => i[0] === level));
    return make(rng, prompt, answer.replace(' ', NBSP), wrong.map(w => w.replace(' ', NBSP)));
}

const GEO = [
    [1, 'Un triangle a … côtés.', '3', '4', '5'], [1, 'Un carré a … côtés.', '4', '3', '6'], [1, 'Un rectangle a … angles droits.', '4', '2', '3'],
    [1, 'Un triangle a … sommets.', '3', '4', '6'], [1, 'Un carré a … angles droits.', '4', '2', '0'],
    [2, 'Un pentagone a … côtés.', '5', '6', '4'], [2, 'Un hexagone a … côtés.', '6', '5', '8'], [2, 'Un cube a … faces.', '6', '4', '8'],
    [2, 'Quelle figure a 4 côtés égaux et 4 angles droits ?', 'le carré', 'le rectangle', 'le triangle', 'le cercle'],
    [2, 'Quelle figure a 3 côtés ?', 'le triangle', 'le carré', 'le cercle'],
    [3, 'Un cube a … sommets.', '8', '6', '12'], [3, 'Un cube a … arêtes.', '12', '8', '6'], [3, 'Un pavé a … faces.', '6', '8', '4'],
    [3, 'Un polygone à 4 côtés est un…', 'quadrilatère', 'triangle', 'pentagone'],
    [3, "Le trait qui va du centre au bord d'un cercle est le…", 'rayon', 'diamètre', 'côté'],
];

// ---- Prices with a comma (2,05 € is not 2,50 €) ----

const comma = (c) => `${Math.floor(c / 100)},${pad2(c % 100)}${NBSP}€`;
const euros = (c) => `${Math.floor(c / 100)}${NBSP}€ et ${c % 100}${NBSP}c`;
function mesVirgule(level, rng) {
    if (level === 1) {
        const c = int(rng, 1, 15) * 100 + int(rng, 1, 9) * 10, e = Math.floor(c / 100), r = c % 100;
        if (rng() < 0.5) return make(rng, `${comma(c)}, c'est…`, euros(c), [euros(e * 100 + r / 10), euros((r % 100) * 100 + e), euros(c + 100)]);
        return make(rng, `${euros(c)} s'écrit…`, comma(c), [comma(e * 100 + r / 10), comma(e * 1000 + r), comma(r * 100 + e)]);
    }
    if (level === 2) {
        const e = int(rng, 1, 9), u = int(rng, 1, 9);
        const c = e * 100 + u;
        if (rng() < 0.5) return make(rng, `${euros(c)} s'écrit…`, comma(c), [comma(e * 100 + u * 10), comma(e * 1000 + u), comma(u * 100 + e)]);
        const list = shuffle(rng, [...new Set([c, e * 100 + u * 10, e * 100 + 95, (e + 1) * 100 + (u % 5), e * 100 + 11])]).slice(0, 4);
        const big = rng() < 0.5;
        const answer = big ? Math.max(...list) : Math.min(...list);
        return make(rng, big ? 'Attrape le prix le plus élevé.' : 'Attrape le prix le plus bas.', comma(answer), list.filter(x => x !== answer).map(comma));
    }
    if (rng() < 0.6) {
        const [a, b] = [int(rng, 12, 69) * 10, int(rng, 11, 49) * 10];
        const noCarry = Math.floor(a / 100) * 100 + Math.floor(b / 100) * 100 + ((a % 100) + (b % 100)) % 100;
        return make(rng, `${comma(a)} + ${comma(b)} = …`, comma(a + b), [noCarry, a + b + 100, a + b + 10, a + b - 10].filter(x => x !== a + b).map(comma));
    }
    const bill = pick(rng, [500, 1000]), c = int(rng, bill === 500 ? 21 : 51, bill / 10 - 3) * 10;
    return make(rng, `Je paie ${comma(c)} avec un billet de ${fmtMoney(bill)}. On me rend…`, comma(bill - c), [bill - c + 100, bill - c + 10, bill - c - 10, c].filter(x => x > 0).map(comma));
}

// ---- Tables and bar charts ----

const SURVEYS = [
    { title: 'Notre fruit préféré', names: [['pomme', 'la pomme'], ['fraise', 'la fraise'], ['banane', 'la banane'], ['kiwi', 'le kiwi']] },
    { title: 'Notre sport préféré', names: [['foot', 'le foot'], ['danse', 'la danse'], ['judo', 'le judo'], ['tennis', 'le tennis']] },
    { title: 'Notre animal préféré', names: [['chat', 'le chat'], ['chien', 'le chien'], ['lapin', 'le lapin'], ['cheval', 'le cheval']] },
    { title: 'Notre saison préférée', names: [['hiver', "l'hiver"], ['printemps', 'le printemps'], ['été', "l'été"], ['automne', "l'automne"]] },
];
const TRAVEL = ['à pied', 'à vélo', 'en bus', 'en voiture'];
function chart(rng, step) {
    const { title, names } = pick(rng, SURVEYS);
    const values = shuffle(rng, step === 1 ? [2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8].map(k => (k * step) / 2)).slice(0, 4);
    return { names, values, picture: { kind: 'bars', title, labels: names.map(x => x[0]), values, step } };
}
function mesDonnees(level, rng) {
    const i = int(rng, 0, 3), j = (i + int(rng, 1, 3)) % 4;
    if (level === 1) {
        const { names, values, picture } = chart(rng, 1);
        const form = int(rng, 0, 3);
        if (form < 2) return numeric(rng, `Combien d'enfants ont choisi ${names[i][1]} ?`, values[i], values.filter((_, k) => k !== i), { picture });
        const best = form === 2 ? Math.max(...values) : Math.min(...values);
        return make(rng, form === 2 ? 'Que préfèrent les enfants ?' : "Qu'est-ce que les enfants ont le moins choisi ?", names[values.indexOf(best)][1], names.map(x => x[1]), { picture });
    }
    if (level === 2 && rng() < 0.5) { // some bars stop halfway between two lines
        const { names, values, picture } = chart(rng, 10);
        return numeric(rng, `Combien d'enfants ont choisi ${names[i][1]} ?`, values[i], [values[i] + 5, values[i] - 5, values[i] / 5, values[i] + 10].filter(x => x > 0 && Number.isInteger(x)), { picture });
    }
    if (level === 3 && rng() < 0.5) {
        const { names, values, picture } = chart(rng, pick(rng, [2, 10]));
        const [hi, lo] = values[i] > values[j] ? [i, j] : [j, i];
        const [a, b] = [values[hi], values[lo]];
        if (rng() < 0.5) return numeric(rng, `Combien d'enfants de plus ont choisi ${names[hi][1]} que ${names[lo][1]} ?`, a - b, shuffle(rng, [a + b, a, b, a - b + 1]).filter(x => x > 0), { picture });
        const total = values.reduce((s, v) => s + v, 0);
        return numeric(rng, "Combien d'enfants ont répondu en tout ?", total, shuffle(rng, [total - b, total + 5, a + b, total - 1]), { picture });
    }
    const rows = shuffle(rng, TRAVEL).slice(0, 3).map(l => [l, int(rng, 3, 19), int(rng, 21, 38)]);
    const cols = rng() < 0.5 ? ['Filles', 'Garçons'] : ['Garçons', 'Filles'];
    const picture = { kind: 'table', cols, rows };
    const r = pick(rng, rows), c = int(rng, 1, 2);
    if (level === 2) return numeric(rng, `Combien de ${cols[c - 1].toLowerCase()} viennent à l'école ${r[0]} ?`, r[c], shuffle(rng, rows.flatMap(x => x.slice(1)).filter(v => v !== r[c])), { picture });
    if (rng() < 0.5) return numeric(rng, `En tout, combien d'élèves viennent à l'école ${r[0]} ?`, r[1] + r[2], [r[1], r[2], r[2] - r[1], r[1] + r[2] + 10], { picture });
    const sum = rows.reduce((s, x) => s + x[c], 0);
    return numeric(rng, `Combien y a-t-il de ${cols[c - 1].toLowerCase()} en tout ?`, sum, [rows.reduce((s, x) => s + x[3 - c], 0), sum - r[c], sum + 10, sum + 1], { picture });
}

// ---- Figures, angles, solids ----
// [figure, wrong names]: a wrong name is never also true (a square is a rectangle and a losange; a cube is a pavé).
const SHAPES = [
    ['carré', 'triangle', 'pentagone', 'cercle'], ['rectangle', 'carré', 'losange', 'triangle'], ['losange', 'carré', 'rectangle', 'triangle'],
    ['triangle', 'carré', 'losange', 'pentagone'], ['cercle', 'carré', 'hexagone', 'triangle'],
    ['pentagone', 'hexagone', 'losange', 'triangle'], ['hexagone', 'pentagone', 'losange', 'cercle'],
];
const SOLIDS = [['cube', 'pyramide', 'cylindre', 'boule'], ['pavé', 'cube', 'pyramide', 'cylindre'], ['pyramide', 'cube', 'pavé', 'cône'],
    ['cylindre', 'cône', 'boule', 'pavé'], ['cône', 'pyramide', 'cylindre', 'boule'], ['boule', 'cylindre', 'cône', 'cube']];
const GEO_FACTS = [
    [2, 'Un losange a 4 côtés…', 'égaux', 'différents', 'courbes'], [2, 'Dans un triangle rectangle, il y a … angle droit.', '1', '2', '3'],
    [2, "Un angle plus petit que l'angle droit est…", 'aigu', 'obtus', 'plat'], [2, "Un angle plus grand que l'angle droit est…", 'obtus', 'aigu', 'droit'],
    [2, 'Un quadrilatère a … diagonales.', '2', '1', '4'], [2, "Pour vérifier qu'un angle est droit, je prends…", "l'équerre", 'le compas', 'la gomme'],
    [2, 'Le diamètre du cercle, c\'est … fois le rayon.', '2', '3', '4'],
    [3, 'Une boîte de conserve a la forme d\'un…', 'cylindre', 'cône', 'cube'], [3, "Un dé à jouer a la forme d'un…", 'cube', 'cylindre', 'cône'],
    [3, "Une boîte à chaussures a la forme d'un…", 'pavé', 'cylindre', 'cône'], [3, 'Une pyramide à base carrée a … faces.', '5', '4', '6'],
    [3, 'Une pyramide à base carrée a … sommets.', '5', '4', '8'], [3, 'Une pyramide à base carrée a … arêtes.', '8', '5', '12'],
    [3, "Toutes les faces d'un cube sont des…", 'carrés', 'triangles', 'cercles'], [3, 'Quel solide peut rouler dans tous les sens ?', 'la boule', 'le cube', 'le pavé'],
    [3, "Les faces sur le côté d'une pyramide sont des…", 'triangles', 'carrés', 'cercles'],
];
function geoFigures(level, rng) {
    if (level > 1 && rng() < 0.4) return bank(GEO_FACTS)(level, rng);
    if (level === 2) {
        if (rng() < 0.2) return make(rng, "Ce triangle a un angle droit. C'est un triangle…", 'rectangle', ['droit', 'carré', 'losange'], { picture: { kind: 'figure', name: 'triangle rectangle', turn: int(rng, 0, 7) * 45 } });
        const [answer, deg] = pick(rng, [['droit', 90], ['aigu', int(rng, 25, 60)], ['obtus', int(rng, 120, 155)]]);
        return make(rng, 'Cet angle est…', answer, ['droit', 'aigu', 'obtus'], { picture: { kind: 'figure', name: 'angle', deg, turn: int(rng, 0, 23) * 15 } });
    }
    const [name, ...wrong] = pick(rng, level === 1 ? SHAPES : SOLIDS);
    const turn = level === 1 && name !== 'cercle' ? int(rng, -2, 2) * 8 : 0;
    return make(rng, level === 1 ? 'Quelle est cette figure ?' : 'Quel est ce solide ?', name, wrong, { picture: { kind: 'figure', name, turn } });
}

export const skills = [
    { id: 'mes.heure', name: "L'heure et les durées", levels: 4, gen: mesHeure },
    { id: 'mes.monnaie', name: 'La monnaie', levels: 4, gen: mesMonnaie },
    { id: 'mes.virgule', name: 'Les prix à virgule', levels: 3, gen: mesVirgule },
    { id: 'mes.unites', name: 'Les unités de mesure', levels: 4, gen: mesUnites },
    { id: 'geo.formes', name: 'Figures, solides, périmètres', levels: 4, gen: geoFormes },
    { id: 'geo.figures', name: 'Reconnaître les figures', levels: 3, gen: geoFigures },
    { id: 'mes.donnees', name: 'Tableaux et graphiques', levels: 3, gen: mesDonnees },
];
