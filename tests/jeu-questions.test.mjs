// tests/jeu-questions.test.mjs
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS, generate, conjugate, passeCompose, fmt, fmtTime, fmtMoney, typo, inWords } from '../assets/jeu/questions.js';

// Deterministic rng (mulberry32).
const seeded = (seed) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const each = (fn) => {
    for (const skill of SKILLS) {
        for (let level = 1; level <= skill.levels; level++) {
            const rng = seeded(level * 1000 + skill.id.length);
            for (let i = 0; i < 300; i++) fn(generate(skill.id, level, rng), skill, level);
        }
    }
};

describe('generate', () => {
    test('generate_EverySkillAndLevel_AnswerIsOneOfTwoToFourDistinctChoices', () => {
        each((q, skill, level) => {
            const where = `${skill.id} L${level}: ${q.prompt}`;
            assert.ok(q.choices.includes(q.answer), where);
            assert.ok(q.choices.length >= 2 && q.choices.length <= 4, `${where} → ${q.choices}`);
            assert.equal(new Set(q.choices).size, q.choices.length, where);
        });
    });
    test('generate_EverySkillAndLevel_ChoicesFitOnACreature', () => {
        each((q, skill) => { for (const c of q.choices) assert.ok(c.length > 0 && c.length <= 16, `${skill.id}: « ${c} »`); });
    });
    test('generate_EverySkillAndLevel_FrenchTypography', () => {
        each((q, skill) => {
            for (const text of [q.prompt, ...q.choices]) {
                assert.doesNotMatch(text, / [?!:;»]|« |'/, `${skill.id}: ${text}`);
                assert.doesNotMatch(text, /undefined|NaN|-\d/, `${skill.id}: ${text}`);
            }
        });
    });
    test('generate_SamePromptAnywhere_AlwaysTheSameAnswer', () => {
        const seen = new Map();
        each((q, skill) => {
            if (q.picture) return; // the drawing is part of the question
            const key = `${skill.id}|${q.prompt}|${[...q.choices].sort()}`;
            const before = seen.get(key) ?? q.answer;
            assert.equal(q.answer, before, key);
            seen.set(key, q.answer);
        });
    });
    test('generate_LevelOutOfRange_ClampedToSkillLevels', () => {
        assert.equal(generate('conj.temps', 9, seeded(1)).level, 2);
        assert.equal(generate('calc.add', 0, seeded(1)).level, 1);
    });
    test('generate_WithAvoid_GivesAnotherPrompt', () => {
        const rng = seeded(7);
        const seen = new Set();
        for (let i = 0; i < 6; i++) {
            const q = generate('geo.formes', 1, rng, seen);
            if (seen.size < 5) assert.ok(!seen.has(q.prompt), q.prompt);
            seen.add(q.prompt);
        }
    });
});

describe('maths', () => {
    const value = (s) => Number(s.replace(/\s/g, ''));
    test('generate_CalcSkills_AnswerIsTheResult', () => {
        const rng = seeded(42);
        for (let i = 0; i < 300; i++) {
            const level = 1 + (i % 3);
            let q = generate('calc.add', level, rng);
            let [a, b] = q.prompt.replace(' = …', '').split(' + ').map(value);
            assert.equal(value(q.answer), a + b, q.prompt);
            q = generate('calc.sub', level, rng);
            [a, b] = q.prompt.replace(' = …', '').split(' − ').map(value);
            assert.equal(value(q.answer), a - b, q.prompt);
            q = generate('calc.tables', level, rng);
            [a, b] = q.prompt.replace(' = …', '').split(' × ').map(value);
            assert.equal(value(q.answer), a * b, q.prompt);
        }
    });
    test('generate_NumCompare_AnswerIsTheExtreme', () => {
        const rng = seeded(3);
        for (let i = 0; i < 200; i++) {
            const q = generate('num.compare', 1 + (i % 3), rng);
            const nums = q.choices.map(value);
            assert.equal(value(q.answer), q.prompt.includes('grand') ? Math.max(...nums) : Math.min(...nums));
        }
    });
    test('generate_MesHeure_ClockMatchesAnswer', () => {
        const rng = seeded(5);
        for (let i = 0; i < 200; i++) {
            const q = generate('mes.heure', 1 + (i % 3), rng);
            assert.equal(q.answer, fmtTime(q.picture.h, q.picture.m));
        }
    });
    test('formats_NumbersTimesMoney_AsWrittenInClass', () => {
        assert.equal(fmt(4582), '4\u00a0582');
        assert.equal(fmt(3005), '3\u00a0005');
        assert.equal(fmt(999), '999');
        assert.equal(fmtTime(3, 0), '3\u00a0h');
        assert.equal(fmtTime(3, 5), '3\u00a0h\u00a005');
        assert.equal(fmtMoney(80), '80\u00a0c');
        assert.equal(fmtMoney(200), '2\u00a0€');
        assert.equal(fmtMoney(275), '2\u00a0€\u00a075');
    });
});

describe('harder levels', () => {
    const value = (s) => Number(s.replace(/\s/g, ''));
    const run = (skill, level, n, fn) => { const rng = seeded(level * 77 + skill.length); for (let i = 0; i < n; i++) fn(generate(skill, level, rng)); };
    test('generate_CalcLevelFour_AnswerFillsTheBlank', () => {
        const solve = (prompt) => {
            const [left, right] = prompt.split(' = ');
            const [a, op, b] = left.split(' ');
            if (right === '…') return { '+': value(a) + value(b), '−': value(a) - value(b), '×': value(a) * value(b) }[op];
            const r = value(right);
            if (a === '…') return op === '+' ? r - value(b) : r / value(b);
            return op === '−' ? value(a) - r : r / value(a);
        };
        for (const skill of ['calc.add', 'calc.sub', 'calc.tables', 'calc.double']) {
            run(skill, 4, 300, (q) => {
                if (q.prompt.startsWith('Dans')) { const [n, t] = q.prompt.match(/\d+/g).map(Number); assert.equal(value(q.answer) * t, n, q.prompt); return; }
                if (q.prompt.startsWith('Le quart')) { assert.equal(value(q.answer) * 4, Number(q.prompt.match(/\d+/)[0]), q.prompt); return; }
                if (q.prompt.startsWith('Le triple')) { assert.equal(value(q.answer), 3 * Number(q.prompt.match(/\d+/)[0]), q.prompt); return; }
                assert.equal(value(q.answer), solve(q.prompt), q.prompt);
            });
        }
    });
    test('generate_NumCompareLevelFour_OnlyTheAnswerIsBetween', () => {
        run('num.compare', 4, 300, (q) => {
            const [lo, hi] = q.prompt.match(/\d[\d\u00a0]*\d/g).map(value);
            for (const c of q.choices) assert.equal(value(c) > lo && value(c) < hi, c === q.answer, `${q.prompt} ${c}`);
        });
    });
    test('generate_NumDecomposeLevelFour_WordsAndCountsMatch', () => {
        run('num.decompose', 4, 300, (q) => {
            if (q.prompt.startsWith('Écris')) { assert.equal(inWords(value(q.answer)), q.prompt.split('\u00a0: ')[1], q.prompt); return; }
            const n = value(q.prompt.match(/Dans ([\d\u00a0]+),/)[1]);
            assert.equal(value(q.answer), Math.floor(n / (q.prompt.includes('centaines') ? 100 : 10)), q.prompt);
        });
    });
    test('inWords_TrickyNumbers_RectifiedSpelling', () => {
        assert.equal(inWords(1000), 'mille');
        assert.equal(inWords(2000), 'deux-mille');
        assert.equal(inWords(2305), 'deux-mille-trois-cent-cinq');
        assert.equal(inWords(4200), 'quatre-mille-deux-cents');
        assert.equal(inWords(1080), 'mille-quatre-vingts');
        assert.equal(inWords(7081), 'sept-mille-quatre-vingt-un');
        assert.equal(inWords(9971), 'neuf-mille-neuf-cent-soixante-et-onze');
        assert.equal(inWords(3091), 'trois-mille-quatre-vingt-onze');
        assert.equal(inWords(5121), 'cinq-mille-cent-vingt-et-un');
        assert.equal(inWords(6017), 'six-mille-dix-sept');
        assert.equal(inWords(8100), 'huit-mille-cent');
    });
    test('generate_MesHeureLevelFour_DurationsAddUp', () => {
        const min = (t) => { const [h, m = '0'] = t.split('\u00a0h\u00a0'); return Number(h.replace('\u00a0h', '')) * 60 + Number(m); };
        run('mes.heure', 4, 300, (q) => {
            const times = q.prompt.match(/\d+\u00a0h(\u00a0\d\d)?/g);
            if (q.prompt.startsWith('Je pars')) assert.equal(Number(q.answer.split('\u00a0')[0]), min(times[1]) - min(times[0]), q.prompt);
            else assert.equal(min(q.answer), min(times[0]) + Number(q.prompt.match(/(\d+) min/)[1]), q.prompt);
        });
    });
    test('generate_MesMonnaieLevelFour_ChangeIsBillMinusBothPrices', () => {
        const cents = (t) => { const m = t.match(/^(\d+)\u00a0(€|c)(?:\u00a0(\d\d))?$/); return m[2] === 'c' ? Number(m[1]) : Number(m[1]) * 100 + Number(m[3] ?? 0); };
        run('mes.monnaie', 4, 300, (q) => {
            const prices = [...q.prompt.matchAll(/(\d+\u00a0€(?:\u00a0\d\d)?|\d+\u00a0c)(?=[ .])/g)].map(m => cents(m[1]));
            assert.equal(cents(q.answer), prices[2] - prices[0] - prices[1], q.prompt);
        });
    });
});

describe('new notions', () => {
    const value = (s) => Number(s.replace(/\s/g, ''));
    const run = (skill, level, n, fn) => { const rng = seeded(level * 91 + skill.length); for (let i = 0; i < n; i++) fn(generate(skill, level, rng)); };
    const compute = (a, op, b) => ({ '+': a + b, '−': a - b, '×': a * b, '÷': a / b })[op];
    const cents = (t) => { const m = t.match(/(\d+),(\d\d)\u00a0€/); return Number(m[1]) * 100 + Number(m[2]); };
    const ratio = (t) => { const [n, d] = t.split('/').map(Number); return n / d; };
    const same = (a, b) => Math.abs(a - b) < 1e-9;

    test('generate_SamePromptOtherDrawing_IsAnotherQuestion', () => {
        const rng = seeded(11);
        const seen = new Set(), prompts = new Set();
        for (let i = 0; i < 8; i++) { const q = generate('geo.figures', 1, rng, seen); assert.ok(!seen.has(q.key)); seen.add(q.key); prompts.add(q.prompt); }
        assert.equal(prompts.size, 1);
    });
    test('generate_ThreeChoicesOrMore_ExceptTwoWayHomophones', () => {
        each((q, skill) => { if (skill.id !== 'orth.homophones') assert.ok(q.choices.length >= 3, `${skill.id} L${q.level}: ${q.prompt} → ${q.choices}`); });
    });
    test('generate_Fractions_OneChoiceOnlyHasTheRightValue', () => {
        for (let level = 1; level <= 4; level++) {
            run('num.fractions', level, 400, (q) => {
                const blank = q.prompt.match(/^(\d+)\/(\d+) = …\/(\d+)/);
                if (blank) { assert.equal(value(q.answer) * Number(blank[2]), Number(blank[1]) * Number(blank[3]), q.prompt); return; }
                const values = q.choices.filter(c => c.includes('/')).map(ratio);
                if (values.length !== q.choices.length) return;
                const right = ratio(q.answer);
                assert.equal(values.filter(v => same(v, right)).length, 1, `${q.prompt} ${q.choices}`);
                const sum = q.prompt.match(/^(\d+\/\d+) ([+−]) (\d+\/\d+) = …/);
                if (sum) assert.ok(same(compute(ratio(sum[1]), sum[2], ratio(sum[3])), right), q.prompt);
                if (q.prompt.includes('plus petite')) assert.equal(right, Math.min(...values), q.prompt);
                if (q.prompt.includes('plus grande')) assert.equal(right, Math.max(...values), q.prompt);
                const of = q.prompt.match(/égale à (\d+\/\d+)/);
                if (of) assert.ok(same(ratio(of[1]), right), q.prompt);
                const shown = q.picture?.kind === 'fraction' && q.picture.n / q.picture.d;
                if (shown) assert.ok(same(q.prompt.includes('Il en reste') ? 1 - shown : shown, right), JSON.stringify(q));
                if (q.picture?.kind === 'line') assert.ok(same(q.picture.at / q.picture.ticks, right), JSON.stringify(q));
            });
        }
    });
    test('generate_FractionsInWords_NameTheAnswer', () => {
        const names = { demi: 2, tiers: 3, quart: 4, quarts: 4, 'cinquième': 5, 'cinquièmes': 5, 'sixième': 6, 'sixièmes': 6, 'huitième': 8, 'huitièmes': 8 };
        const counts = { un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7 };
        let seen = 0;
        run('num.fractions', 1, 400, (q) => {
            const m = q.prompt.match(/«\u00a0(\S+) (\S+)\u00a0» s’écrit/);
            if (!m) return;
            seen++;
            assert.equal(q.answer, `${counts[m[1]]}/${names[m[2]]}`, q.prompt);
        });
        assert.ok(seen > 60);
    });
    test('generate_MesUnites_ConversionsAreRight', () => {
        const unit = { mm: 1, cm: 10, dm: 100, m: 1000, km: 1000000, g: 1, kg: 1000, t: 1000000, cL: 1, dL: 10, L: 100, min: 1, h: 60, c: 1, '€': 100 };
        let seen = 0;
        for (let level = 1; level <= 4; level++) {
            run('mes.unites', level, 300, (q) => {
                const m = q.prompt.match(/^((?:[\d\u00a0]+ \S+ ?)+)= … (\S+)$/);
                if (!m) return;
                seen++;
                const total = [...m[1].matchAll(/([\d\u00a0]+) (\S+)/g)].reduce((sum, [, n, u]) => sum + value(n) * unit[u], 0);
                assert.equal(value(q.answer) * unit[m[2]], total, q.prompt);
            });
        }
        assert.ok(seen > 700, String(seen));
    });
    test('generate_NumDroite_ArrowPointsAtTheAnswer', () => {
        for (let level = 1; level <= 3; level++) {
            run('num.droite', level, 200, (q) => {
                const [[t0, a], [t1, b]] = [q.picture.labels[0], q.picture.labels.at(-1)];
                assert.equal(value(q.answer), value(a) + ((value(b) - value(a)) * (q.picture.at - t0)) / (t1 - t0), JSON.stringify(q));
            });
        }
    });
    test('generate_CalcMalinAndPartage_AnswerIsTheResult', () => {
        let checked = 0;
        for (const [skill, levels] of [['calc.malin', 4], ['calc.partage', 3]]) {
            for (let level = 1; level <= levels; level++) {
                run(skill, level, 300, (q) => {
                    const op = q.prompt.match(/(?:^|donc )([\d\u00a0]+) ([+−×÷]) ([\d\u00a0]+) = …$/);
                    if (op) { assert.equal(value(q.answer), compute(value(op[1]), op[2], value(op[3])), q.prompt); checked++; return; }
                    const ns = q.prompt.match(/\d+/g)?.map(Number) ?? [];
                    if (/^On partage|^Avec/.test(q.prompt)) { assert.equal(value(q.answer), ns[0] / ns[1], q.prompt); checked++; } else if (/différence/.test(q.prompt)) assert.equal(value(q.answer), ns[0] - ns[1]);
                    else if (/somme/.test(q.prompt)) assert.equal(value(q.answer), ns[0] + ns[1]);
                    else if (/produit/.test(q.prompt)) assert.equal(value(q.answer), ns[0] * ns[1]);
                    else if (/multiple|pair/.test(q.prompt)) for (const c of q.choices) assert.equal(value(c) % (ns[0] ?? 2) === 0, c === q.answer, `${q.prompt} ${c}`);
                    else if (/c’est \d+ \+ …/.test(q.prompt)) assert.equal(ns[0] * ns[1], ns[2] + value(q.answer), q.prompt);
                    else if (/^Pour/.test(q.prompt)) assert.equal(value(q.answer), Math.abs(ns[1] - ns[0]), q.prompt);
                    else assert.equal(2 ** value(q.answer), ns[0], q.prompt); // « Multiplier par 8, c’est doubler 3 fois »
                });
            }
        }
        assert.ok(checked > 800);
    });
    test('generate_Problemes_KnownTextsSolved', () => {
        const solvers = [
            [/gagne (\d+)\. Combien en a-t-elle/, ([a, b]) => a + b], [/Il en donne/, ([a, b]) => a - b], [/pages/, ([a, b]) => a - b], [/filles et/, ([a, b]) => a + b], [/en manque-t-il/, ([a, b]) => b - a],
            [/bus/, ([a, b]) => a - b], [/Lucie en a (\d+) de plus que lui\. Combien Lucie/, ([a, b]) => a + b], [/Il en a (\d+) de plus que Lucie/, ([a, b]) => a - b], [/de moins/, ([a, b]) => a - b],
            [/paquets de|rangées de/, ([a, b]) => a * b], [/tickets/, ([a, b]) => b / a], [/à eux deux/, ([a, b]) => 2 * a + b], [/et un jeu à/, ([k, p, q]) => k * p + q], [/BD/, ([a, k, p]) => a - k * p],
            [/équipes de/, ([a, k, p]) => a - k * p], [/dans un train/, ([a, b, c]) => a - b - c], [/puis en perd/, ([a, b, c]) => a + b - c], [/fois plus cher/, ([p, k]) => k * p], [/fois plus que Paul/, ([a, k]) => a / k],
            [/moins haut/, ([a, k]) => a / k], [/tables de/, ([a, b, c, d]) => a * b + c * d], [/tenues/, ([a, b]) => a * b], [/cartons de/, ([a, k, b]) => a + k * b],
        ];
        for (let level = 1; level <= 4; level++) {
            run('calc.problemes', level, 400, (q) => {
                const solve = solvers.find(([re]) => re.test(q.prompt));
                assert.ok(solve, q.prompt);
                assert.equal(value(q.answer), solve[1](q.prompt.match(/\d+/g).map(Number)), q.prompt);
                for (const c of q.choices) assert.ok(value(c) > 0, `${q.prompt} ${c}`);
            });
        }
    });
    test('generate_MesVirgule_AmountsMatch', () => {
        const words = (t) => { const m = t.match(/(\d+)\u00a0€ et (\d+)\u00a0c/); return Number(m[1]) * 100 + Number(m[2]); };
        for (let level = 1; level <= 3; level++) {
            run('mes.virgule', level, 300, (q) => {
                const [p, a] = [q.prompt, q.answer];
                if (p.includes('s’écrit')) assert.equal(cents(a), words(p), p);
                else if (p.includes('c’est')) assert.equal(words(a), cents(p), p);
                else if (p.startsWith('Attrape')) assert.equal(cents(a), (p.includes('élevé') ? Math.max : Math.min)(...q.choices.map(cents)), p);
                else if (p.startsWith('Je paie')) assert.equal(cents(a), Number(p.match(/billet de (\d+)/)[1]) * 100 - cents(p), p);
                else { const [x, y] = p.split(' + ').map(cents); assert.equal(cents(a), x + y, p); }
            });
        }
    });
    test('generate_MesDonnees_ReadFromTheDrawing', () => {
        for (let level = 1; level <= 3; level++) {
            run('mes.donnees', level, 300, (q) => {
                const { kind, labels, values, cols, rows } = q.picture;
                const of = (text) => values[labels.findIndex(l => text.includes(l))];
                const p = q.prompt;
                if (kind === 'bars') {
                    if (p.startsWith('Que préfèrent')) assert.equal(of(q.answer), Math.max(...values));
                    else if (p.includes('le moins choisi')) assert.equal(of(q.answer), Math.min(...values));
                    else if (p.includes('de plus')) { const [x, y] = p.split(' que '); assert.equal(value(q.answer), of(x) - of(y), p); }
                    else assert.equal(value(q.answer), p.includes('en tout') ? values.reduce((a, b) => a + b) : of(p), p);
                    return;
                }
                const row = rows.find(r => p.includes(r[0])), c = cols.findIndex(x => p.includes(x.toLowerCase())) + 1;
                const expected = row && c ? row[c] : row ? row[1] + row[2] : rows.reduce((sum, r) => sum + r[c], 0);
                assert.equal(value(q.answer), expected, p);
            });
        }
    });
    test('generate_GeoFigures_NoOtherTrueName', () => {
        const alsoTrue = { 'carré': ['rectangle', 'losange'], cube: ['pavé'], 'triangle rectangle': ['triangle'] };
        for (let level = 1; level <= 3; level++) {
            run('geo.figures', level, 300, (q) => {
                if (q.picture?.name === 'angle') { assert.equal(q.answer, q.picture.deg === 90 ? 'droit' : q.picture.deg < 90 ? 'aigu' : 'obtus'); return; }
                if (!q.picture || q.prompt.includes('angle droit')) return;
                assert.equal(q.answer, q.picture.name);
                for (const c of q.choices) assert.ok(!(alsoTrue[q.answer] ?? []).includes(c), `${q.answer}: ${c}`);
            });
        }
    });
});

describe('anglais', () => {
    test('generate_EveryEnglishQuestion_CanBeHeard', () => {
        const flat = (t) => t.replace(/\u00a0/g, ' ').replace(/’/g, "'");
        for (const skill of SKILLS.filter(s => s.id.startsWith('en.'))) {
            for (let level = 1; level <= skill.levels; level++) {
                const rng = seeded(level + 31);
                for (let i = 0; i < 200; i++) {
                    const q = generate(skill.id, level, rng);
                    const where = `${skill.id} L${level}: ${q.prompt}`;
                    assert.ok(q.hear || q.say, where);
                    if (q.hear) { assert.ok(flat(q.prompt).includes(q.hear), `${where} hear ${q.hear}`); assert.notEqual(q.hear, flat(q.answer), where); }
                    if (q.say) assert.ok(q.say.includes(flat(q.answer)) && !/_|…/.test(q.say), `${where} say ${q.say}`);
                }
            }
        }
        each((q, skill) => { if (!skill.id.startsWith('en.')) assert.ok(!q.hear && !q.say, skill.id); });
    });
    test('generate_EnglishLevelOne_InstructionsInFrench', () => {
        for (const skill of SKILLS.filter(s => s.id.startsWith('en.'))) {
            const rng = seeded(5);
            for (let i = 0; i < 100; i++) assert.match(generate(skill.id, 1, rng).prompt, /en anglais|se dit/, skill.id);
        }
    });
    test('generate_EnglishTranslations_OneWordPerMeaning', () => {
        // a French prompt word always maps to one English word, and no English word answers two different prompts
        const byAnswer = new Map();
        for (const skill of SKILLS.filter(s => s.id.startsWith('en.'))) {
            const rng = seeded(9);
            for (let i = 0; i < 400; i++) {
                const q = generate(skill.id, 1 + (i % 3), rng);
                const asked = q.prompt.match(/«\u00a0(.+?)\u00a0»|, (.+) se dit/);
                if (!asked || !/Comment dit-on|se dit/.test(q.prompt)) continue;
                const key = `${skill.id}|${q.level}|${q.answer}`;
                const word = asked[1] ?? asked[2];
                assert.equal(byAnswer.get(key) ?? word, word, `${key}: ${word}`);
                byAnswer.set(key, word);
            }
        }
    });
});

describe('français', () => {
    test('conjugate_RegularVerb_ThreeTenses', () => {
        assert.deepEqual(conjugate('chanter', 'p'), ['chante', 'chantes', 'chante', 'chantons', 'chantez', 'chantent']);
        assert.deepEqual(conjugate('chanter', 'f'), ['chanterai', 'chanteras', 'chantera', 'chanterons', 'chanterez', 'chanteront']);
        assert.deepEqual(conjugate('chanter', 'i'), ['chantais', 'chantais', 'chantait', 'chantions', 'chantiez', 'chantaient']);
    });
    test('conjugate_IrregularVerbs_KnownForms', () => {
        assert.deepEqual(conjugate('être', 'i'), ['étais', 'étais', 'était', 'étions', 'étiez', 'étaient']);
        assert.deepEqual(conjugate('aller', 'f'), ['irai', 'iras', 'ira', 'irons', 'irez', 'iront']);
        assert.equal(conjugate('voir', 'i')[3], 'voyions');
        assert.equal(conjugate('venir', 'f')[5], 'viendront');
        assert.equal(conjugate('faire', 'p')[4], 'faites');
    });
    test('generate_Conjugation_ElidesJeBeforeAVowel', () => {
        const rng = seeded(11);
        for (let i = 0; i < 400; i++) {
            const q = generate('conj.imparfait', 1 + (i % 3), rng);
            if (q.prompt.includes('J’')) assert.match(q.answer, /^[aeiouyéèê]/, q.prompt);
            if (q.prompt.includes('Je ')) assert.doesNotMatch(q.answer, /^[aeiouyéèê]/, q.prompt);
        }
    });
    test('generate_LexAlpha_AnswerSortsFirst', () => {
        const rng = seeded(13);
        const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
        for (let i = 0; i < 200; i++) {
            const q = generate('lex.alpha', 1 + (i % 3), rng);
            assert.equal(q.answer, [...q.choices].sort((a, b) => plain(a).localeCompare(plain(b), 'fr'))[0]);
        }
    });
    test('typo_FrenchPunctuation_NoBreakSpaces', () => {
        assert.equal(typo("« Où vas-tu ? » C'est : oui !"), '«\u00a0Où vas-tu\u00a0?\u00a0» C’est\u00a0: oui\u00a0!');
    });
});

describe('passé composé', () => {
    test('passeCompose_KnownForms_AsInClass', () => {
        const cases = [['jouer', 0, 'ai joué'], ['chanter', 1, 'as chanté'], ['faire', 2, 'a fait'], ['prendre', 3, 'avons pris'], ['voir', 4, 'avez vu'], ['dire', 5, 'ont dit']];
        for (const [verb, person, form] of cases) assert.ok(typo(passeCompose(verb, person)).endsWith(form), `${verb} ${person}: ${passeCompose(verb, person)}`);
        assert.deepEqual([passeCompose('aller', 2, 'e'), passeCompose('venir', 5, 's'), passeCompose('tomber', 5, 'es')], ['est allée', 'sont venus', 'sont tombées']);
    });
    test('generate_ConjPasse_EtreOnlyAtTheLastLevel', () => {
        const rng = seeded(4);
        for (let i = 0; i < 300; i++) {
            const q = generate('conj.passe', 1 + (i % 3), rng);
            assert.equal(/^(suis|es|est|sommes|êtes|sont) /.test(q.answer), q.level === 3, `${q.prompt} ${q.answer}`);
        }
    });
});
