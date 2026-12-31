// assets/jeu/bank/calcul.js
// Mine du Calcul: mental calculation, sharing, word problems. All generated.
import { pick, int, shuffle, fmt, make, around, numeric } from './tools.js';

function calcAdd(level, rng) {
    let a, b;
    if (level === 4) {
        if (rng() < 0.5) { a = int(rng, 101, 899); b = int(rng, 12, 89); return numeric(rng, `${fmt(a)} + ${b} = …`, a + b, around(rng, a + b, [10, 1, 100])); }
        a = int(rng, 12, 69); b = int(rng, 12, 29);
        return numeric(rng, `… + ${b} = ${a + b}`, a, around(rng, a, [10, 1, 2]).concat([a + 2 * b]));
    }
    if (level === 1) { a = int(rng, 12, 88); b = int(rng, 3, 9); }
    else if (level === 2) { a = int(rng, 11, 79); b = pick(rng, [9, 10, 11, 19, 20, 21]); }
    else if (rng() < 0.5) { a = int(rng, 22, 178) * 5; b = int(rng, 2, 9) * 10; }
    else { a = int(rng, 15, 79); b = int(rng, 15, 79); }
    return numeric(rng, `${fmt(a)} + ${b} = …`, a + b, around(rng, a + b, [1, 10, 2]));
}

function calcSub(level, rng) {
    let a, b;
    if (level === 4) {
        const form = int(rng, 0, 2);
        if (form === 0) { a = int(rng, 52, 99); b = int(rng, 12, a - 21); return numeric(rng, `${a} − … = ${a - b}`, b, around(rng, b, [10, 1, 2]).concat([2 * a - b])); }
        if (form === 1) { a = int(rng, 120, 950); b = int(rng, 12, 89); return numeric(rng, `${fmt(a)} − ${b} = …`, a - b, around(rng, a - b, [10, 1, 100])); }
        a = 1000; b = int(rng, 11, 95) * 10;
        return numeric(rng, `${fmt(a)} − ${b} = …`, a - b, around(rng, a - b, [100, 10, 50]));
    }
    if (level === 1) {
        if (rng() < 0.5) { a = int(rng, 11, 20); b = int(rng, 2, 9); } else { a = int(rng, 21, 99); b = int(rng, 2, 9); }
    } else if (level === 2) {
        if (rng() < 0.5) { a = 100; b = int(rng, 1, 19) * 5; } else { a = int(rng, 31, 99); b = int(rng, 1, 3) * 10; }
    } else if (rng() < 0.5) { a = int(rng, 30, 99); b = pick(rng, [9, 11, 19]); }
    else { a = int(rng, 20, 90) * 10; b = int(rng, 2, 9) * 10; }
    return numeric(rng, `${fmt(a)} − ${b} = …`, a - b, around(rng, a - b, [1, 10, 2]));
}

const TABLES = { 1: [2, 5, 10], 2: [3, 4], 3: [6, 7, 8, 9] };
function calcTables(level, rng) {
    if (level === 4) { // missing factor and « combien de fois »: the start of division
        const t = int(rng, 3, 9), o = int(rng, 3, 9);
        const wrong = around(rng, o, [1, 2]).concat([t]).filter(x => x > 0);
        if (rng() < 0.5) return numeric(rng, `Dans ${t * o}, combien de fois ${t} ?`, o, wrong);
        return numeric(rng, rng() < 0.5 ? `… × ${t} = ${t * o}` : `${t} × … = ${t * o}`, o, wrong);
    }
    const t = pick(rng, TABLES[level]);
    const o = int(rng, 2, 9);
    const [x, y] = rng() < 0.5 ? [t, o] : [o, t];
    return numeric(rng, `${x} × ${y} = …`, t * o, shuffle(rng, [t * (o + 1), t * (o - 1), (t + 1) * o, (t - 1) * o, t * o + 1, t * o - 2]));
}

function calcDouble(level, rng) {
    if (level === 4) {
        const form = int(rng, 0, 3);
        if (form === 0) { const n = int(rng, 11, 99); return numeric(rng, `${n} × 10 = …`, n * 10, [n * 100, n + 10, n * 10 + 10]); }
        if (form === 1) { const n = int(rng, 11, 99); return numeric(rng, `${n} × 100 = …`, n * 100, [n * 10, n * 1000, n + 100]); }
        if (form === 2) { const n = int(rng, 3, 25) * 4; return numeric(rng, `Le quart de ${n}, c'est…`, n / 4, [n / 2, n / 4 + 1, n / 4 - 1, n * 4]); }
        const n = int(rng, 6, 40); return numeric(rng, `Le triple de ${n}, c'est…`, n * 3, [n * 2, n + 3, n * 3 + 10, n * 3 - 1]);
    }
    if (level === 1) { const n = int(rng, 6, 50); return numeric(rng, `Le double de ${n}, c'est…`, n * 2, shuffle(rng, [n * 2 + 2, n * 2 - 2, n + 2, n * 2 + 10])); }
    if (level === 2) { const n = int(rng, 6, 50) * 2; return numeric(rng, `La moitié de ${n}, c'est…`, n / 2, shuffle(rng, [n / 2 + 1, n / 2 - 1, n / 2 + 10, n * 2])); }
    if (rng() < 0.5) { const n = int(rng, 11, 100) * 5; return numeric(rng, `Le double de ${fmt(n)}, c'est…`, n * 2, around(rng, n * 2, [10, 100, 20])); }
    const n = int(rng, 3, 100) * 10;
    return numeric(rng, `La moitié de ${fmt(n)}, c'est…`, n / 2, around(rng, n / 2, [5, 10, 50]));
}

// ---- Calcul malin: the procedures taught in CE2 (+ 19 = + 20 − 1, 9 × 40 = 9 × 4 tens, × 4 = double twice) ----

function calcMalin(level, rng) {
    if (level <= 2) {
        const b = pick(rng, level === 1 ? [8, 9, 18, 19, 28, 29, 38, 39] : [9, 19, 29, 39]);
        const round = Math.ceil(b / 10) * 10, gap = round - b;
        if (rng() < 0.3) {
            const [first, then] = level === 1 ? ['ajouter', `j'ajoute ${round}, puis j'enlève…`] : ['enlever', `j'enlève ${round}, puis j'ajoute…`];
            return numeric(rng, `Pour ${first} ${b}, ${then}`, gap, [gap + 1, 10, b % 10, round]);
        }
        if (level === 1) { const a = int(rng, 13, 160); return numeric(rng, `${a} + ${b} = …`, a + b, [a + round, a + round + gap, a + b - 10, a + b + 10]); }
        const a = int(rng, b + 12, 180);
        return numeric(rng, `${a} − ${b} = …`, a - b, [a - round, a - round - gap, a - b + 10, a - b - 10]);
    }
    if (level === 3) {
        const x = int(rng, 2, 9), t = int(rng, 2, 9);
        const prompt = rng() < 0.5 ? `${x} × ${t * 10} = …` : `${t * 10} × ${x} = …`;
        return numeric(rng, prompt, x * t * 10, shuffle(rng, [x * t, (x + 1) * t * 10, x * (t + 1) * 10, (x + t) * 10, x * t * 10 + 10]));
    }
    const form = int(rng, 0, 3);
    if (form === 0) {
        const [k, times] = pick(rng, [[4, 2], [8, 3]]);
        return numeric(rng, `Multiplier par ${k}, c'est doubler … fois de suite.`, times, [1, 2, 3, 4]);
    }
    if (form === 1) { const n = int(rng, 12, 45); return numeric(rng, `4 × ${n} = …`, 4 * n, shuffle(rng, [2 * n, 3 * n, 4 * n + 10, 4 * n - 4, 8 * n])); }
    if (form === 2) { const n = int(rng, 11, 25); return numeric(rng, `8 × ${n} = …`, 8 * n, shuffle(rng, [4 * n, 6 * n, 8 * n + 10, 8 * n - 8])); }
    const [t, u, k] = [int(rng, 1, 4), int(rng, 2, 9), int(rng, 3, 9)];
    const n = t * 10 + u;
    if (rng() < 0.5) return numeric(rng, `${n} × ${k}, c'est ${fmt(t * 10 * k)} + …`, u * k, shuffle(rng, [u, k, u + k, (u + 1) * k, u * k + 10]));
    return numeric(rng, `${n} × ${k} = …`, n * k, shuffle(rng, [t * 10 * k + u, n * k + k, n * k - 10, n * k + 10, t * 10 + u * k]));
}

// ---- Partager, diviser ----

function calcPartage(level, rng) {
    if (level === 1) {
        const d = pick(rng, [2, 3, 4, 5, 10]), q = int(rng, 2, 9), n = d * q;
        const wrong = shuffle(rng, [q + 1, q - 1, n - d, d, n]);
        if (rng() < 0.5) {
            const [things, who] = pick(rng, [['billes', 'enfants'], ['images', 'amis'], ['fraises', 'assiettes'], ['cartes', 'joueurs'], ['bonbons', 'cousins']]);
            return numeric(rng, `On partage ${n} ${things} entre ${d} ${who}, à parts égales. Combien pour ${who === 'assiettes' ? 'une assiette' : 'chacun'} ?`, q, wrong);
        }
        const [things, box] = pick(rng, [['œufs', 'boîtes'], ['livres', 'piles'], ['fleurs', 'bouquets'], ['crayons', 'paquets'], ['élèves', 'équipes']]);
        return numeric(rng, `Avec ${n} ${things}, combien ${box === 'équipes' ? "d'" : 'de '}${box} de ${d} peut-on faire ?`, q, wrong);
    }
    if (level === 2) {
        const a = int(rng, 3, 9), b = int(rng, 3, 9);
        const wrong = shuffle(rng, [b + 1, b - 1, b + 2, a * b - a]);
        if (rng() < 0.4) return numeric(rng, `${a} × ${b} = ${a * b}, donc ${a * b} ÷ ${a} = …`, b, wrong);
        return numeric(rng, `${a * b} ÷ ${a} = …`, b, wrong);
    }
    const form = int(rng, 0, 3);
    if (form === 0) { // the words of the operations
        const [word, a, b, r] = pick(rng, [
            () => { const [x, y] = [int(rng, 12, 60), int(rng, 5, 30)]; return ['La somme', x, y, x + y]; },
            () => { const [x, y] = [int(rng, 3, 9), int(rng, 3, 9)]; return ['Le produit', x, y, x * y]; },
        ])();
        return numeric(rng, `${word} de ${a} et de ${b} est…`, r, shuffle(rng, [word === 'La somme' ? Math.abs(a - b) : a + b, r + 1, r + 10, Math.max(1, r - 10)]));
    }
    if (form === 1) {
        const [a, b] = [int(rng, 31, 99), int(rng, 5, 29)];
        return numeric(rng, `La différence entre ${a} et ${b} est…`, a - b, [a + b, a - b + 10, a - b - 1]);
    }
    if (form === 2) {
        const k = pick(rng, [2, 3, 4, 5, 10]), n = k * int(rng, 3, 9);
        const wrong = shuffle(rng, Array.from({ length: 2 * k + 12 }, (_, i) => n - k - 6 + i).filter(x => x > k && x % k !== 0));
        return numeric(rng, k === 2 ? 'Quel nombre est pair ?' : `Quel nombre est un multiple de ${k} ?`, n, wrong);
    }
    const a = int(rng, 3, 9), b = int(rng, 11, 19);
    return numeric(rng, `${a} × ${b} = ${a * b}, donc ${a * b} ÷ ${b} = …`, a, [b, a + 1, a - 1, a + 10]);
}

// ---- Petits problèmes ----
// 1 = one step (+ −), 2 = « de plus / de moins », packs, prices, 3 = two steps, 4 = « fois plus / fois moins » and more.
// One entry: (n) => [text, answer, ...the results of the classic mistakes], n(lo, hi) a random number. Some texts say
// « de plus » or « fois plus » where the other operation is needed: the words never give the operation away.
const PROBLEMS = {
    1: [
        (n) => { const [a, b] = [n(25, 90), n(8, 24)]; return [`Léa a ${a} billes. Elle en gagne ${b}. Combien en a-t-elle maintenant ?`, a + b, a - b]; },
        (n) => { const [a, b] = [n(40, 95), n(11, 35)]; return [`Tom a ${a} images. Il en donne ${b}. Combien lui en reste-t-il ?`, a - b, a + b]; },
        (n) => { const [a, b] = [n(35, 60), n(6, 28)]; return [`Il y a ${a} personnes dans le bus. ${b} descendent. Combien en reste-t-il ?`, a - b, a + b]; },
        (n) => { const [a, b] = [n(60, 120), n(15, 55)]; return [`Mon livre a ${a} pages. J'en ai lu ${b}. Combien m'en reste-t-il à lire ?`, a - b, a + b]; },
        (n) => { const [a, b] = [n(12, 30), n(31, 45)]; return [`Dans la cour, il y a ${a} filles et ${b} garçons. Combien y a-t-il d'enfants en tout ?`, a + b, b - a]; },
        (n) => { const [b, d] = [n(12, 40), n(8, 35)]; return [`Zoé a ${b} timbres. Elle en veut ${b + d}. Combien lui en manque-t-il ?`, d, 2 * b + d]; },
    ],
    2: [
        (n) => { const [a, b] = [n(25, 90), n(8, 24)]; return [`Léo a ${a} billes. Lucie en a ${b} de plus que lui. Combien Lucie en a-t-elle ?`, a + b, a - b]; },
        (n) => { const [a, b] = [n(45, 95), n(8, 35)]; return [`Léo a ${a} billes. Il en a ${b} de plus que Lucie. Combien Lucie en a-t-elle ?`, a - b, a + b]; },
        (n) => { const [a, b] = [n(25, 60), n(5, 19)]; return [`Un pull coûte ${a} €. Un tee-shirt coûte ${b} € de moins. Combien coûte le tee-shirt, en euros ?`, a - b, a + b]; },
        (n) => { const [a, b] = [n(3, 9), n(3, 9)]; return [`Il y a ${a} paquets de ${b} gâteaux. Combien y a-t-il de gâteaux en tout ?`, a * b, a + b]; },
        (n) => { const [a, b] = [n(3, 9), n(4, 10)]; return [`Dans la salle, il y a ${a} rangées de ${b} chaises. Combien y a-t-il de chaises en tout ?`, a * b, a + b]; },
        (n) => { const [a, b] = [n(3, 9), n(3, 9)]; return [`${a} tickets coûtent ${a * b} €. Combien coûte un ticket, en euros ?`, b, a * b - a, a]; },
    ],
    3: [
        (n) => { const [a, b] = [n(12, 60), n(5, 11)]; return [`Léo a ${a} billes. Lucie en a ${b} de plus que lui. Combien en ont-ils à eux deux ?`, 2 * a + b, a + b, 2 * a - b]; },
        (n) => { const [k, p, q] = [n(2, 5), n(4, 9), n(11, 25)]; return [`J'achète ${k} livres à ${p} € et un jeu à ${q} €. Combien vais-je payer, en euros ?`, k * p + q, k + p + q, p + q]; },
        (n) => { const [k, p, r] = [n(2, 5), n(3, 8), n(4, 25)]; const a = k * p + r; return [`Tom a ${a} €. Il achète ${k} BD à ${p} €. Combien lui reste-t-il, en euros ?`, r, a - p, a - k - p]; },
        (n) => { const [k, p, r] = [n(3, 5), n(4, 6), n(2, 9)]; const a = k * p + r; return [`Il y a ${a} élèves. ${k} équipes de ${p} jouent, les autres regardent. Combien d'élèves regardent ?`, r, k * p, a - k - p]; },
        (n) => { const [b, c, r] = [n(8, 20), n(5, 18), n(6, 30)]; const a = b + c + r; return [`Il y a ${a} personnes dans un train. ${b} descendent, puis encore ${c}. Combien en reste-t-il ?`, r, a - b, r + 2 * c]; },
        (n) => { const [a, b, c] = [n(31, 60), n(11, 30), n(5, 18)]; return [`Zoé a ${a} images. Elle en gagne ${b}, puis en perd ${c}. Combien en a-t-elle à la fin ?`, a + b - c, a + b + c, a - b + c]; },
    ],
    4: [
        (n) => { const [k, p] = [n(3, 6), n(12, 32)]; return [`Un casque coûte ${p} €. Une trottinette coûte ${k} fois plus cher. Combien coûte la trottinette, en euros ?`, k * p, k + p, (k - 1) * p]; },
        (n) => { const [k, p] = [n(3, 6), n(4, 12)]; return [`Ana a ${k * p} images. Elle en a ${k} fois plus que Paul. Combien Paul en a-t-il ?`, p, k * p - k, k * p * k]; },
        (n) => { const [k, p] = [n(3, 5), n(3, 9)]; return [`Un chêne mesure ${k * p} m. Un pommier est ${k} fois moins haut. Combien de mètres mesure le pommier ?`, p, k * p - k, k * p * k]; },
        (n) => { const [a, b, c, d] = [n(2, 5), n(5, 8), n(3, 7), n(2, 4)]; return [`Au restaurant, il y a ${a} tables de ${b} personnes et ${c} tables de ${d} personnes. Combien y a-t-il de places en tout ?`, a * b + c * d, a + b + c + d, (a + c) * (b + d)]; },
        (n) => { const [a, b] = [n(2, 4), n(3, 7)]; return [`J'ai ${a} pantalons et ${b} tee-shirts. Une tenue, c'est un pantalon et un tee-shirt. Combien de tenues différentes puis-je faire ?`, a * b, a + b, a * b + a]; },
        (n) => { const [k, b, a] = [n(3, 6), 10 * n(2, 8), n(110, 480)]; return [`Une école a ${a} cahiers. Elle commande ${k} cartons de ${b} cahiers. Combien de cahiers aura-t-elle en tout ?`, a + k * b, a + k + b, a + b]; },
    ],
};
function calcProblemes(level, rng) {
    const [text, answer, ...slips] = pick(rng, PROBLEMS[level])((lo, hi) => int(rng, lo, hi));
    return numeric(rng, text, answer, [...slips.filter(x => x > 0), ...around(rng, answer, [10, 1, 2]).filter(x => x > 0)]);
}

export const skills = [
    { id: 'calc.add', name: 'Additions de tête', levels: 4, gen: calcAdd },
    { id: 'calc.sub', name: 'Soustractions de tête', levels: 4, gen: calcSub },
    { id: 'calc.tables', name: 'Tables, combien de fois', levels: 4, gen: calcTables },
    { id: 'calc.double', name: 'Double, moitié, triple, quart', levels: 4, gen: calcDouble },
    { id: 'calc.malin', name: 'Calcul malin', levels: 4, gen: calcMalin },
    { id: 'calc.partage', name: 'Partager, diviser', levels: 3, gen: calcPartage },
    { id: 'calc.problemes', name: 'Petits problèmes', levels: 4, gen: calcProblemes },
];
