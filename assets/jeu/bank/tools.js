// assets/jeu/bank/tools.js
// Shared helpers of the question banks. `rng` is a () => [0, 1) function; a generator returns
// { prompt, answer, choices, picture?, hear?, say? } (see questions.js).

export const NBSP = '\u00a0';

export const typo = (s) => String(s)
    .replace(/'/g, '’')
    .replace(/« /g, `«${NBSP}`).replace(/ »/g, `${NBSP}»`)
    .replace(/ ([?!:;])/g, `${NBSP}$1`);

export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
export function shuffle(rng, arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
export const pad2 = (n) => String(n).padStart(2, '0');
// 4 582 with a no-break space, as written in class.
export const fmt = (n) => (n >= 1000 ? `${Math.floor(n / 1000)}${NBSP}${String(n % 1000).padStart(3, '0')}` : String(n));

export function make(rng, prompt, answer, distractors, extra = {}) {
    const a = typo(answer);
    const ds = [...new Set(distractors.map(typo))].filter(d => d !== a).slice(0, 3);
    return { prompt: typo(prompt), answer: a, choices: shuffle(rng, [a, ...ds]), ...extra };
}
export const around = (rng, n, deltas) => shuffle(rng, deltas.flatMap(d => [n + d, n - d])).filter(x => x >= 0 && x !== n);
export const numeric = (rng, prompt, n, wrong, extra) => make(rng, prompt, fmt(n), wrong.filter(x => x >= 0).map(fmt), extra);

// A bank of rows [level, prompt, answer, ...wrong answers].
export const bank = (items) => (level, rng) => {
    const [, prompt, answer, ...wrong] = pick(rng, items.filter(i => i[0] === level));
    return make(rng, prompt, answer, shuffle(rng, wrong));
};
// Rows [level, word, answer, ...wrong answers], the prompt built from the word.
export const worded = (items, ask) => (level, rng) => {
    const [, word, answer, ...wrong] = pick(rng, items.filter(i => i[0] === level));
    return make(rng, ask(word), answer, wrong);
};
// Three other entries of the same list, as wrong answers.
export const others = (rng, list, item) => shuffle(rng, list.filter(x => x !== item)).slice(0, 3);
