// assets/jeu/bank/nombres.js
// Forêt des Nombres: whole numbers to 9 999, the number line, fractions. All generated.
import { pick, int, shuffle, fmt, make, around, numeric } from './tools.js';

// ---------------------------------------------------------------- Nombres

// Numbers in words, 1 to 9 999, in the rectified spelling taught at school (hyphens between all the words:
// « deux-mille-trois-cent-cinq »; « cents » and « quatre-vingts » take an s only at the end of the number).
const UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
const TENS = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
function below100(n) {
    if (n < 17) return UNITS[n];
    if (n < 20) return `dix-${UNITS[n - 10]}`;
    const t = Math.floor(n / 10), u = n % 10;
    if (t === 7) return `soixante-${u === 1 ? 'et-' : ''}${below100(10 + u)}`;
    if (t === 8) return u ? `quatre-vingt-${UNITS[u]}` : 'quatre-vingts';
    if (t === 9) return `quatre-vingt-${below100(10 + u)}`;
    return u === 0 ? TENS[t] : u === 1 ? `${TENS[t]}-et-un` : `${TENS[t]}-${UNITS[u]}`;
}
function below1000(n) {
    const c = Math.floor(n / 100), r = n % 100;
    const hundreds = c === 0 ? '' : c === 1 ? 'cent' : `${UNITS[c]}-cent${r === 0 ? 's' : ''}`;
    return [hundreds, r ? below100(r) : ''].filter(Boolean).join('-');
}
export function inWords(n) {
    const m = Math.floor(n / 1000), r = n % 1000;
    const thousands = m === 0 ? '' : m === 1 ? 'mille' : `${UNITS[m]}-mille`;
    return [thousands, r || !m ? below1000(r) : ''].filter(Boolean).join('-');
}
// A 4-digit number read wrong: digits swapped, a zero forgotten or added.
const misread = (n) => {
    const [m, c, d, u] = String(n).split('').map(Number);
    return [[m, d, c, u], [m, c, u, d], [m, u, d, c], [c || m, m, d, u]].map(ds => Number(ds.join('')))
        .concat([Number([m, c, d, u].filter(Boolean).join('')), n + 1000, n - 1000, n + 100]);
};

function numCompare(level, rng) {
    if (level === 4) {
        const lo = int(rng, 1, 8) * 1000 + int(rng, 0, 9) * 100 + int(rng, 0, 9) * 10;
        const hi = lo + pick(rng, [20, 50, 100]);
        const n = int(rng, lo + 1, hi - 1);
        return numeric(rng, `Quel nombre est entre ${fmt(lo)} et ${fmt(hi)} ?`, n,
            shuffle(rng, [lo - int(rng, 1, 9), hi + int(rng, 1, 9), lo - 100 + int(rng, 1, 9) * 10, hi + 100 - int(rng, 1, 9) * 10]));
    }
    let nums;
    if (level === 1) nums = new Set(Array.from({ length: 6 }, () => int(rng, 100, 999)));
    else if (level === 2) {
        const t = int(rng, 1, 9) * 1000;
        nums = new Set(Array.from({ length: 8 }, () => t + int(rng, 0, 999)));
    } else {
        const digits = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        nums = new Set(Array.from({ length: 12 }, () => Number(shuffle(rng, digits).join(''))));
    }
    const list = [...nums].slice(0, level === 1 ? 3 : 4);
    const big = rng() < 0.5;
    const answer = big ? Math.max(...list) : Math.min(...list);
    return make(rng, big ? 'Attrape le plus grand nombre.' : 'Attrape le plus petit nombre.', fmt(answer), list.map(fmt));
}

function numDecompose(level, rng) {
    if (level === 1) {
        const [c, d, u] = [int(rng, 1, 9), int(rng, 1, 9), int(rng, 1, 9)];
        const n = c * 100 + d * 10 + u;
        return numeric(rng, `${c * 100} + ${d * 10} + ${u} = …`, n,
            [c * 100 + u * 10 + d, u * 100 + d * 10 + c, d * 100 + c * 10 + u, n + 10, n + 100, n - 10]);
    }
    if (level === 2) {
        const m = int(rng, 1, 9);
        const rest = shuffle(rng, [int(rng, 1, 9), int(rng, 1, 9), 0]); // one zero: 3 000 + 200 + 5
        const [c, d, u] = rest;
        const n = m * 1000 + c * 100 + d * 10 + u;
        const parts = [m * 1000, c * 100, d * 10, u].filter(Boolean).map(fmt).join(' + ');
        const perms = [[c, u, d], [d, c, u], [u, d, c], [d, u, c]].map(([x, y, z]) => m * 1000 + x * 100 + y * 10 + z);
        const squeezed = Number([m, c, d, u].filter(Boolean).join(''));
        return numeric(rng, `${parts} = …`, n, [...perms, squeezed, n + 1000]);
    }
    if (level === 4) {
        const n = int(rng, 1000, 9999);
        if (rng() < 0.5) return numeric(rng, `Écris en chiffres : ${inWords(n)}`, n, shuffle(rng, misread(n)));
        const [ask, count, digit, other] = rng() < 0.5
            ? ['centaines', Math.floor(n / 100), Math.floor(n / 100) % 10, Math.floor(n / 10)]
            : ['dizaines', Math.floor(n / 10), Math.floor(n / 10) % 10, Math.floor(n / 100)];
        return numeric(rng, `Dans ${fmt(n)}, combien y a-t-il de ${ask} en tout ?`, count, [digit, other, Math.floor(n / 1000), n]);
    }
    const digits = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
    const names = ['milliers', 'centaines', 'dizaines', 'unités'];
    const at = int(rng, 0, 3);
    return make(rng, `Dans ${fmt(Number(digits.join('')))}, quel est le chiffre des ${names[at]} ?`,
        String(digits[at]), digits.filter((_, i) => i !== at).map(String));
}

function numSuite(level, rng) {
    const after = rng() < 0.5;
    if (level === 1) {
        if (after) { const n = int(rng, 10, 98) * 10 + 9; return numeric(rng, `Quel nombre vient juste après ${n} ?`, n + 1, [n - 9, n + 11, n + 2]); }
        const n = int(rng, 11, 99) * 10;
        return numeric(rng, `Quel nombre vient juste avant ${n} ?`, n - 1, [n - 10, n + 1, n - 11]);
    }
    if (level === 2) {
        if (after) {
            const n = (rng() < 0.5 ? int(rng, 2, 9) * 1000 : int(rng, 11, 98) * 100 + 100) - 1;
            return numeric(rng, `Quel nombre vient juste après ${fmt(n)} ?`, n + 1, [n - 9, n + 1001, n + 11]);
        }
        const n = rng() < 0.5 ? int(rng, 2, 9) * 1000 : int(rng, 11, 99) * 100;
        return numeric(rng, `Quel nombre vient juste avant ${fmt(n)} ?`, n - 1, [n - 10, n - 901, n - 100]);
    }
    if (level === 4) {
        const st = pick(rng, [25, 50, 250, 500, -50, -250]);
        const abs = Math.abs(st);
        const first = st > 0 ? int(rng, 1, 7) * 1000 + abs * int(rng, 0, Math.floor(1000 / abs) - 1) : int(rng, 3, 9) * 1000 + abs * int(rng, 0, Math.floor(1000 / abs) - 1);
        const next = first + 3 * st;
        return numeric(rng, `Continue la suite : ${[0, 1, 2].map(i => fmt(first + i * st)).join(', ')}, …`, next, around(rng, next, [abs, 10, 100]));
    }
    const step = pick(rng, [10, 100, 1000, -10, -100]);
    const base = int(rng, 1, 8) * 1000;
    const start = { 10: base + int(rng, 1, 9) * 100 + 70, 100: base + 700, 1000: int(rng, 1, 5) * 1000 + int(rng, 1, 9) * 100, '-10': base + int(rng, 1, 9) * 100 + 20, '-100': base + 200 }[step];
    const terms = [0, 1, 2].map(i => start + i * step);
    const next = start + 3 * step;
    const abs = Math.abs(step);
    return numeric(rng, `Continue la suite : ${terms.map(fmt).join(', ')}, …`, next, around(rng, next, [abs, abs === 10 ? 100 : 10]));
}

// ---- Fractions (at most 1, denominator at most 12, as in the CE2 programme) ----

const FRACTION_NAMES = { 2: 'demi', 3: 'tiers', 4: 'quart', 5: 'cinquième', 6: 'sixième', 8: 'huitième', 10: 'dixième' };
const fractionInWords = (n, d) => `${UNITS[n]} ${FRACTION_NAMES[d]}${n > 1 && d !== 3 ? 's' : ''}`;
// `wrong` holds [n, d] pairs; one worth as much as the answer is dropped (2/4 is not a wrong answer for 1/2).
function fractions(rng, prompt, [n, d], wrong, extra) {
    const spare = [[n + 1, d], [n - 1, d], [n, d + 1], [n + 2, d]];
    const ok = [...wrong, ...spare].filter(([a, b]) => a > 0 && b > 1 && a * d !== n * b);
    return make(rng, prompt, `${n}/${d}`, ok.map(([a, b]) => `${a}/${b}`), extra);
}
const drawn = (rng, n, d) => ({ picture: { kind: 'fraction', n, d, shape: rng() < 0.5 ? 'bar' : 'disc' } });

function numFractions(level, rng) {
    if (level === 1) {
        const d = pick(rng, [2, 3, 4, 5, 6, 8]), n = int(rng, 1, d - 1);
        const wrong = [[d - n, d], [n, d - n], [n, d + 1]];
        if (rng() < 0.3) return fractions(rng, `« ${fractionInWords(n, d)} » s'écrit…`, [n, d], [[d, n], ...wrong]);
        return fractions(rng, 'Quelle fraction est coloriée ?', [n, d], wrong, drawn(rng, n, d));
    }
    if (level === 2) { // equal fractions: 5/10 = 1/2
        const [n, d] = pick(rng, [[1, 2], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5]]);
        const m = int(rng, 2, Math.min(5, Math.floor(12 / d)));
        if (rng() < 0.4) return numeric(rng, `${n}/${d} = …/${d * m}`, n * m, shuffle(rng, [n, n + (d * m - d), n * m + 1, n * m - 1, d * m].filter(x => x > 0)));
        return fractions(rng, `Quelle fraction est égale à ${n}/${d} ?`, [n * m, d * m], [[n, d * m], [n + m, d + m], [n * m + 1, d * m]], drawn(rng, n, d));
    }
    if (level === 3) {
        if (rng() < 0.45) {
            const d = pick(rng, [4, 5, 6, 8, 10]), at = int(rng, 1, d - 1);
            return fractions(rng, 'Quelle fraction montre la flèche ?', [at, d], [[at + 1, d + 1], [d - at, d], [at + 1, d]],
                { picture: { kind: 'line', ticks: d, labels: [[0, '0'], [d, '1']], at } });
        }
        const big = rng() < 0.5;
        const same = rng() < 0.5; // same denominator, or same numerator (the more parts, the smaller each one)
        const d = pick(rng, [5, 6, 8, 10, 12]), n = int(rng, 1, 3);
        const list = same ? shuffle(rng, Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, 3).map(x => [x, d])
            : shuffle(rng, [4, 5, 6, 8, 10, 12]).slice(0, 3).map(x => [n, x]);
        const [answer, ...wrong] = [...list].sort(([a, b], [c, e]) => (big ? c / e - a / b : a / b - c / e));
        return make(rng, big ? 'Attrape la plus grande fraction.' : 'Attrape la plus petite fraction.', answer.join('/'), wrong.map(f => f.join('/')));
    }
    if (rng() < 0.4) { // one denominator is a multiple of the other
        const [a, b, op, c, e, n, d] = pick(rng, [[1, 2, '+', 1, 4, 3, 4], [1, 4, '+', 1, 8, 3, 8], [1, 2, '+', 3, 8, 7, 8], [1, 5, '+', 3, 10, 5, 10], [2, 5, '+', 3, 10, 7, 10],
            [1, 3, '+', 1, 6, 3, 6], [1, 2, '+', 1, 10, 6, 10], [3, 4, '−', 1, 2, 1, 4], [1, 2, '−', 1, 8, 3, 8], [5, 6, '−', 1, 3, 3, 6], [1, 2, '−', 1, 4, 1, 4]]);
        return fractions(rng, `${a}/${b} ${op} ${c}/${e} = …`, [n, d], [[op === '+' ? a + c : Math.abs(a - c) || 1, b + e], [op === '+' ? a + c : a, Math.max(b, e)], [n, b + e]]);
    }
    const d = pick(rng, [4, 5, 6, 8, 10, 12]);
    const a = int(rng, 1, d - 2), b = int(rng, 1, d - 1 - a);
    const form = int(rng, 0, 2);
    if (form === 0) return fractions(rng, `${a}/${d} + ${b}/${d} = …`, [a + b, d], [[a + b, 2 * d], [a + b + 1, d], [Math.abs(a - b), d]]);
    if (form === 1) return fractions(rng, `${a + b}/${d} − ${b}/${d} = …`, [a, d], [[a + 2 * b, d], [a + 1, d], [a, 2 * d]]);
    const [cake, eaten] = pick(rng, [['de la tarte', 'mangé'], ['du gâteau', 'mangé'], ['de la pizza', 'mangé'], ['du livre', 'lu'], ['du chemin', 'parcouru']]);
    return fractions(rng, `J'ai ${eaten} ${a}/${d} ${cake}. Il en reste…`, [d - a, d], [[a, d], [d - a, a], [d - a - 1, d]], drawn(rng, a, d));
}

// ---- The number line: how much is one interval worth, then where is the arrow ----

const onLine = (rng, { from, step, ticks, labelled, at }) => numeric(rng, 'Quel nombre montre la flèche ?', from + at * step,
    shuffle(rng, [from + at, from + (at + 1) * step, from + (at - 1) * step, from + at * (step === 1 ? 10 : step / 5), from + at * step * 10].filter(x => Number.isInteger(x) && x !== from + at * step && x <= 10000)),
    { picture: { kind: 'line', ticks, labels: labelled.map(i => [i, fmt(from + i * step)]), at } });
function numDroite(level, rng) {
    const at = pick(rng, [1, 2, 3, 4, 6, 7, 8, 9]);
    if (level === 1) return onLine(rng, { from: int(rng, 1, 9) * 100, step: 10, ticks: 10, labelled: [0, 5, 10], at });
    if (level === 2) {
        if (rng() < 0.5) return onLine(rng, { from: int(rng, 0, 9) * 1000, step: 100, ticks: 10, labelled: [0, 5, 10], at });
        return onLine(rng, { from: int(rng, 11, 98) * 100, step: 10, ticks: 10, labelled: [0, 10], at });
    }
    const [ticks, span] = [pick(rng, [2, 4, 5]), pick(rng, [100, 1000])]; // 25, 20, 50, 250, 200 or 500 per interval
    return onLine(rng, { from: int(rng, 1, 9) * 1000 + (span === 100 ? int(rng, 0, 9) * 100 : 0), step: span / ticks, ticks, labelled: [0, ticks], at: int(rng, 1, ticks - 1) });
}

export const skills = [
    { id: 'num.compare', name: 'Comparer des nombres', levels: 4, gen: numCompare },
    { id: 'num.decompose', name: 'Décomposer, écrire un nombre', levels: 4, gen: numDecompose },
    { id: 'num.suite', name: 'Avant, après, suites', levels: 4, gen: numSuite },
    { id: 'num.droite', name: 'La droite graduée', levels: 3, gen: numDroite },
    { id: 'num.fractions', name: 'Les fractions', levels: 4, gen: numFractions },
];
