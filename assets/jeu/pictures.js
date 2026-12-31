// assets/jeu/pictures.js
// Pure: the drawings shown beside a question, as data. drawing(spec) → { label, w, h, nodes: [tag, attrs, text?][] },
// a list of SVG elements in a w × h view box; app.js turns it into DOM. The label (for screen readers) never gives the
// answer. Specs:
//   { kind: 'clock', h, m }
//   { kind: 'fraction', n, d, shape: 'bar' | 'disc' }           n parts out of d are coloured
//   { kind: 'line', ticks, labels: [[tick, text]], at }          ticks intervals, an arrow « ? » on tick `at`
//   { kind: 'bars', title, labels, values, step }                one bar per label, a grid line every `step`
//   { kind: 'table', cols, rows: [[label, ...values]] }
//   { kind: 'figure', name, turn?, deg? }                        a flat shape, an angle of `deg` degrees, or a solid

const INK = '#1d2433', FILL = '#ffd23f', SOFT = '#cfe8ff', RED = '#e4572e', GRID = '#c9cfdb';
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const r1 = (x) => Math.round(x * 10) / 10;

const panel = (w, h) => ['rect', { x: 0, y: 0, width: w, height: h, rx: 10, fill: '#fff' }];
const line = (x1, y1, x2, y2, extra = {}) => ['line', { x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2), stroke: INK, 'stroke-width': 2.5, 'stroke-linecap': 'round', ...extra }];
const text = (x, y, content, extra = {}) => ['text', { x: r1(x), y: r1(y), 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: INK, 'font-family': FONT, ...extra }, String(content)];
const polygon = (points, extra = {}) => ['polygon', { points: points.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' '), fill: SOFT, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round', ...extra }];

function clock({ h, m }) {
    const nodes = [['circle', { cx: 50, cy: 50, r: 47, fill: '#fff', stroke: FILL, 'stroke-width': 5 }]];
    for (let i = 1; i <= 12; i++) {
        const a = (i * Math.PI) / 6;
        nodes.push(text(50 + Math.sin(a) * 36, 50 - Math.cos(a) * 36 + 4.5, i, { 'font-size': 12, 'font-weight': 800 }));
    }
    const hand = (a, len, width, stroke) => line(50, 50, 50 + Math.sin(a) * len, 50 - Math.cos(a) * len, { stroke, 'stroke-width': width });
    nodes.push(hand(((h % 12) + m / 60) * (Math.PI / 6), 20, 5, INK), hand(m * (Math.PI / 30), 31, 3, RED), ['circle', { cx: 50, cy: 50, r: 3.5, fill: INK }]);
    return { label: 'Une horloge', w: 100, h: 100, nodes };
}

function fraction({ n, d, shape }) {
    const label = 'Une figure partagée en parts égales';
    const fill = (i) => (i < n ? FILL : '#fff');
    if (shape === 'disc') {
        const at = (i) => { const a = (2 * Math.PI * i) / d; return `${r1(50 + Math.sin(a) * 44)} ${r1(50 - Math.cos(a) * 44)}`; };
        return { label, w: 100, h: 100, nodes: Array.from({ length: d }, (_, i) => ['path',
            { d: `M50 50 L${at(i)} A44 44 0 ${d === 1 ? 1 : 0} 1 ${at(i + 1)} Z`, fill: fill(i), stroke: INK, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }]) };
    }
    const w = 220, cell = (w - 8) / d;
    return { label, w, h: 56, nodes: Array.from({ length: d }, (_, i) => ['rect', { x: r1(4 + i * cell), y: 4, width: r1(cell), height: 48, fill: fill(i), stroke: INK, 'stroke-width': 2.5 }]) };
}

function graduated({ ticks, labels, at }) {
    const w = 320, h = 84, x = (i) => 26 + (i * (w - 52)) / ticks;
    const nodes = [panel(w, h), line(12, 52, w - 12, 52, { 'stroke-width': 3 })];
    for (let i = 0; i <= ticks; i++) nodes.push(line(x(i), labels.some(([t]) => t === i) ? 42 : 46, x(i), labels.some(([t]) => t === i) ? 62 : 58));
    for (const [i, t] of labels) nodes.push(text(x(i), 77, t));
    nodes.push(line(x(at), 20, x(at), 36, { stroke: RED, 'stroke-width': 3 }), ['polygon', { points: `${r1(x(at) - 5)},34 ${r1(x(at) + 5)},34 ${r1(x(at))},43`, fill: RED }],
        text(x(at), 16, '?', { fill: RED, 'font-size': 17, 'font-weight': 800 }));
    return { label: 'Une droite graduée', w, h, nodes };
}

function bars({ title, labels, values, step }) {
    const w = 260, h = 160, left = 32, base = 134, top = 28;
    const max = Math.ceil(Math.max(...values) / step) * step;
    const y = (v) => base - (v * (base - top)) / max;
    const nodes = [panel(w, h), text(w / 2, 15, title, { 'font-size': 12 })];
    for (let v = 0; v <= max; v += step) nodes.push(line(left, y(v), w - 8, y(v), { stroke: v ? GRID : INK, 'stroke-width': v ? 1 : 2 }), text(left - 5, y(v) + 3.5, v, { 'text-anchor': 'end', 'font-size': 10 }));
    const slot = (w - 8 - left) / labels.length;
    labels.forEach((l, i) => {
        nodes.push(['rect', { x: r1(left + slot * (i + 0.2)), y: r1(y(values[i])), width: r1(slot * 0.6), height: r1(base - y(values[i])), fill: ['#ffb703', '#8ecae6', '#90be6d', '#f28482'][i % 4], stroke: INK, 'stroke-width': 1.5 }]);
        nodes.push(text(left + slot * (i + 0.5), base + 16, l, { 'font-size': 12 }));
    });
    return { label: 'Un graphique en barres', w, h, nodes };
}

function table({ cols, rows }) {
    const first = 86, cw = 66, rh = 28, w = first + cw * cols.length, h = rh * (rows.length + 1);
    const nodes = [panel(w, h), ['rect', { x: first, y: 0, width: w - first, height: rh, fill: SOFT }], ['rect', { x: 0, y: rh, width: first, height: h - rh, fill: SOFT }]];
    for (let i = 1; i <= rows.length; i++) nodes.push(line(0, rh * i, w, rh * i, { 'stroke-width': 1.5 }));
    for (let i = 0; i < cols.length; i++) nodes.push(line(first + cw * i, 0, first + cw * i, h, { 'stroke-width': 1.5 }));
    cols.forEach((c, i) => nodes.push(text(first + cw * (i + 0.5), 19, c)));
    rows.forEach(([l, ...values], i) => {
        nodes.push(text(first / 2, rh * (i + 1) + 19, l));
        values.forEach((v, j) => nodes.push(text(first + cw * (j + 0.5), rh * (i + 1) + 19, v)));
    });
    return { label: 'Un tableau', w, h, nodes };
}

// Flat shapes around (60, 50), turned by `turn` degrees.
const regular = (n) => Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * i) / n; return [60 + Math.sin(a) * 40, 50 - Math.cos(a) * 40]; });
const FLAT = {
    'carré': [[30, 20], [90, 20], [90, 80], [30, 80]],
    rectangle: [[14, 27], [106, 27], [106, 73], [14, 73]],
    losange: [[60, 6], [88, 50], [60, 94], [32, 50]],
    triangle: [[60, 14], [98, 82], [28, 74]],
    'triangle rectangle': [[24, 20], [24, 82], [100, 82]],
    pentagone: regular(5),
    hexagone: regular(6),
};
const turned = (points, deg = 0) => {
    const a = (deg * Math.PI) / 180;
    return points.map(([x, y]) => [60 + (x - 60) * Math.cos(a) - (y - 50) * Math.sin(a), 50 + (x - 60) * Math.sin(a) + (y - 50) * Math.cos(a)]);
};
const edges = (list, extra) => list.map(([a, b]) => line(...a, ...b, { 'stroke-width': 3, ...extra }));
const HIDDEN = { 'stroke-dasharray': '4 5', 'stroke-width': 2 };
// A box seen from the front right: w × h face, the depth going up and to the right. Hidden edges are dotted.
function box(x, y, w, h, dx, dy) {
    const [a, b, c, d] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const back = ([px, py]) => [px + dx, py - dy];
    return [polygon([a, b, c, d]), polygon([a, back(a), back(b), b], { fill: '#e6f3ff' }), polygon([b, back(b), back(c), c], { fill: '#b4d8f7' }),
        ...edges([[d, back(d)], [back(d), back(c)], [back(d), back(a)]], HIDDEN)];
}
const SOLID = {
    cube: () => box(26, 34, 52, 52, 22, 20),
    'pavé': () => box(10, 44, 78, 36, 20, 18),
    pyramide: () => {
        const [a, b, c, d, top] = [[16, 80], [78, 88], [106, 66], [44, 60], [60, 10]];
        return [polygon([a, b, top]), polygon([b, c, top], { fill: '#b4d8f7' }), ...edges([[a, d], [d, c], [d, top]], HIDDEN)];
    },
    cylindre: () => [['path', { d: 'M30 24 L30 78 A30 11 0 0 0 90 78 L90 24 Z', fill: SOFT, stroke: INK, 'stroke-width': 3 }], ['ellipse', { cx: 60, cy: 24, rx: 30, ry: 11, fill: '#e6f3ff', stroke: INK, 'stroke-width': 3 }],
        ['path', { d: 'M30 78 A30 11 0 0 1 90 78', fill: 'none', stroke: INK, ...HIDDEN }]],
    'cône': () => [['path', { d: 'M60 8 L28 78 A32 11 0 0 0 92 78 Z', fill: SOFT, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }], ['path', { d: 'M28 78 A32 11 0 0 1 92 78', fill: 'none', stroke: INK, ...HIDDEN }]],
    boule: () => [['circle', { cx: 60, cy: 50, r: 40, fill: SOFT, stroke: INK, 'stroke-width': 3 }], ['path', { d: 'M20 50 A40 12 0 0 0 100 50', fill: 'none', stroke: INK, 'stroke-width': 2 }],
        ['path', { d: 'M20 50 A40 12 0 0 1 100 50', fill: 'none', stroke: INK, ...HIDDEN }], ['ellipse', { cx: 46, cy: 30, rx: 9, ry: 6, fill: '#fff' }]],
};
export const FIGURES = [...Object.keys(FLAT), 'cercle', 'angle', ...Object.keys(SOLID)];
function figure({ name, turn = 0, deg }) {
    const nodes = [panel(120, 100)];
    if (name === 'angle') {
        const ray = (a) => [60 + Math.cos(a) * 46, 50 - Math.sin(a) * 46];
        const t = (turn * Math.PI) / 180, b = t + (deg * Math.PI) / 180, mid = (t + b) / 2;
        // the corner is moved back along the middle of the angle so that both sides stay inside the panel
        const shift = 23 * Math.cos((deg * Math.PI) / 360);
        const move = ([x, y]) => [x - Math.cos(mid) * shift, y + Math.sin(mid) * shift];
        const [o, p, q] = [[60, 50], ray(t), ray(b)].map(move);
        const arc = (a) => `${r1(o[0] + Math.cos(a) * 16)} ${r1(o[1] - Math.sin(a) * 16)}`;
        nodes.push(line(...o, ...p, { 'stroke-width': 4 }), line(...o, ...q, { 'stroke-width': 4 }), ['path', { d: `M${arc(t)} A16 16 0 0 0 ${arc(b)}`, fill: 'none', stroke: RED, 'stroke-width': 3 }]);
    } else if (name === 'cercle') nodes.push(['circle', { cx: 60, cy: 50, r: 38, fill: 'none', stroke: INK, 'stroke-width': 3.5 }]);
    else if (FLAT[name]) nodes.push(polygon(turned(FLAT[name], turn)));
    else nodes.push(...SOLID[name]());
    return { label: name === 'angle' ? 'Un angle' : 'Une figure', w: 120, h: 100, nodes };
}

const KINDS = { clock, fraction, line: graduated, bars, table, figure };
export const drawing = (spec) => KINDS[spec.kind](spec);
