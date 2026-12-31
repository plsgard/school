// tests/jeu-pictures.test.mjs
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { drawing, FIGURES } from '../assets/jeu/pictures.js';
import { CARDS } from '../assets/jeu/cards.js';
import { SKILLS, generate, skillById } from '../assets/jeu/questions.js';

const specs = [
    { kind: 'clock', h: 3, m: 45 }, { kind: 'fraction', n: 3, d: 8, shape: 'bar' }, { kind: 'fraction', n: 1, d: 3, shape: 'disc' },
    { kind: 'line', ticks: 10, labels: [[0, '0'], [10, '1']], at: 10 },
    { kind: 'bars', title: 'T', labels: ['a', 'b', 'c', 'd'], values: [5, 40, 15, 25], step: 10 },
    { kind: 'table', cols: ['A', 'B'], rows: [['x', 1, 2], ['y', 3, 4]] },
    ...FIGURES.map(name => ({ kind: 'figure', name, deg: 120, turn: 45 })),
];
const numbers = (node) => Object.entries(node[1]).filter(([k]) => /^(x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|width|height|d|points)$/.test(k))
    .flatMap(([k, v]) => (typeof v === 'number' ? [[k, v]] : String(v).match(/-?[\d.]+|NaN|undefined|Infinity/g).map(x => [k, Number(x)])));

describe('drawing', () => {
    test('drawing_EveryKind_FiniteNumbersAndALabel', () => {
        for (const spec of specs) {
            const d = drawing(spec);
            assert.ok(d.w > 0 && d.h > 0 && d.nodes.length && d.label, JSON.stringify(spec));
            for (const n of d.nodes) for (const [k, v] of numbers(n)) assert.ok(Number.isFinite(v), `${JSON.stringify(spec)} ${n[0]}.${k}`);
        }
    });
    test('drawing_Points_StayInsideThePanel', () => {
        for (const spec of specs) {
            const { w, h, nodes } = drawing(spec);
            for (const [tag, a] of nodes) {
                const at = tag === 'line' ? [[a.x1, a.y1], [a.x2, a.y2]] : tag === 'polygon' ? a.points.split(' ').map(p => p.split(',').map(Number)) : tag === 'text' ? [[a.x, a.y]] : tag === 'rect' ? [[a.x, a.y], [a.x + a.width, a.y + a.height]] : [];
                for (const [x, y] of at) assert.ok(x >= -1 && y >= -1 && x <= w + 1 && y <= h + 1, `${JSON.stringify(spec)} ${tag} ${x},${y}`);
            }
        }
    });
    test('drawing_Angle_EveryDirectionStaysInsideThePanel', () => {
        for (let turn = 0; turn < 360; turn += 15) {
            for (const deg of [25, 60, 90, 120, 155]) {
                for (const [tag, a] of drawing({ kind: 'figure', name: 'angle', deg, turn }).nodes) {
                    if (tag === 'line') for (const [x, y] of [[a.x1, a.y1], [a.x2, a.y2]]) assert.ok(x >= 2 && x <= 118 && y >= 2 && y <= 98, `${deg}° turned ${turn}: ${x},${y}`);
                }
            }
        }
    });
    test('drawing_TurnedShapes_StayInsideThePanel', () => {
        for (let turn = 0; turn < 360; turn += 45) {
            const [, [, a]] = drawing({ kind: 'figure', name: 'triangle rectangle', turn }).nodes;
            for (const [x, y] of a.points.split(' ').map(p => p.split(',').map(Number))) assert.ok(x >= 3 && x <= 117 && y >= 3 && y <= 97, `turned ${turn}: ${x},${y}`);
        }
    });
    test('drawing_Fraction_ColoursNPartsOutOfD', () => {
        for (const shape of ['bar', 'disc']) {
            const fills = drawing({ kind: 'fraction', n: 3, d: 8, shape }).nodes.map(n => n[1].fill);
            assert.equal(fills.length, 8);
            assert.equal(fills.filter(f => f === fills[0]).length, 3);
        }
    });
    test('drawing_EveryGeneratedQuestion_CanBeDrawnAndTheLabelHidesTheAnswer', () => {
        for (const { id, levels } of SKILLS) {
            for (let level = 1; level <= levels; level++) {
                for (let i = 0; i < 60; i++) {
                    const q = generate(id, level, Math.random);
                    if (q.picture) assert.ok(!drawing(q.picture).label.toLowerCase().includes(q.answer.toLowerCase()), `${id}: ${q.answer}`);
                }
            }
        }
    });
});

describe('cards', () => {
    test('CARDS_EveryNotion_ShortLinesInCorrectTypography', () => {
        for (const [id, card] of Object.entries(CARDS)) {
            assert.ok(skillById(id), id);
            assert.ok(card.lines.length >= 2 && card.lines.length <= 4, id);
            assert.ok((card.level ?? 1) <= skillById(id).levels, id);
            for (const line of card.lines) {
                assert.ok(line.length <= 100, `${id}: ${line}`);
                assert.doesNotMatch(line, / [?!:;»]|« |'/, `${id}: ${line}`);
            }
            if (card.picture) assert.ok(drawing(card.picture).nodes.length, id);
        }
    });
    test('CARDS_TheNewNotions_AllHaveOne', () => {
        const added = ['num.droite', 'num.fractions', 'calc.malin', 'calc.partage', 'calc.problemes', 'mes.virgule', 'geo.figures', 'mes.donnees', 'conj.infinitif', 'conj.passe',
            'gram.phrase', 'lex.prefixes', 'lex.sens', 'orth.feminin', 'orth.mots', 'en.corps', 'en.meteo', 'en.mois', 'mon.vivant', 'mon.corps', 'mon.matiere', 'mon.espace', 'mon.temps'];
        assert.equal(added.length, 23);
        assert.deepEqual(Object.keys(CARDS).sort(), [...added, 'gram.nature', 'mes.unites'].sort());
        assert.deepEqual([CARDS['gram.nature'].level, CARDS['mes.unites'].level], [4, 2]);
    });
});
