// SVG figures. Lines use the text color and fills use --fig, so every figure
// follows the page theme and prints in black.
import { esc, N, html } from './core.js';

const wrap = (w, h, body, label) => `<svg class="fig" viewBox="0 0 ${w} ${h}" style="max-width:${w}px" role="img" aria-label="${esc(label)}">${body}</svg>`;
const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="${o.base || 'middle'}"${o.size ? ` font-size="${o.size}"` : ''}${o.bold ? ' font-weight="700"' : ''}${o.italic ? ' font-style="italic"' : ''}>${esc(s)}</text>`;
const line = (x1, y1, x2, y2, o = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${o}/>`;
const poly = (pts, cls = 'shape') => `<polygon class="${cls}" points="${pts.map(p => p.join(',')).join(' ')}"/>`;
const mark = (x, y, dx, dy, s = 9) => `<path class="thin" d="M${x + dx * s} ${y}v${dy * s}h${-dx * s}" fill="none"/>`;
const arrowhead = (x, y, dx, dy) => `<path class="ink" d="M${x} ${y}l${-dx * 8 - dy * 4} ${-dy * 8 - dx * 4}l${dy * 8} ${dx * 8}z"/>`;

export function table(rows, { head = 'col', label = 'Table' } = {}) {
  return `<div class="figtable"><table aria-label="${esc(label)}">${rows.map((r, i) => `<tr>${r.map((c, j) => {
    const th = head === 'row' ? i === 0 : j === 0;
    return `<${th ? 'th' : 'td'}>${html(String(c))}</${th ? 'th' : 'td'}>`;
  }).join('')}</tr>`).join('')}</table></div>`;
}

export function numberLine(lo, hi, { step = 1, points = [], ray, labels = true, minor = 0, arrow } = {}) {
  const W = 520, x = v => 30 + (v - lo) / (hi - lo) * (W - 60), y = 46;
  let b = line(8, y, W - 8, y) + arrowhead(W - 4, y, 1, 0) + arrowhead(4, y, -1, 0);
  if (minor) for (let v = lo; v <= hi + 1e-9; v += minor) b += line(x(v), y - 4, x(v), y + 4, 'class="thin"');
  for (let v = lo; v <= hi + 1e-9; v += step) { v = Math.round(v * 1e6) / 1e6; b += line(x(v), y - 7, x(v), y + 7); if (labels) b += text(x(v), y + 22, N(v)); }
  if (ray) {
    const to = ray.dir > 0 ? W - 10 : 10;
    b += line(x(ray.at), y, to, y, 'class="strong"') + `<circle cx="${x(ray.at)}" cy="${y}" r="6" class="${ray.closed ? 'dot' : 'open'}"/>`;
  }
  for (const p of points) b += `<circle cx="${x(p.at)}" cy="${y}" r="5" class="dot"/>` + (p.label ? text(x(p.at), y - 20, p.label, { bold: true }) : '');
  if (arrow) b += line(x(arrow.from), y - 22, x(arrow.to), y - 22, 'class="strong"') + arrowhead(x(arrow.to), y - 22, Math.sign(arrow.to - arrow.from), 0) + (arrow.label ? text((x(arrow.from) + x(arrow.to)) / 2, y - 36, arrow.label) : '');
  return wrap(W, 80, b, `Number line from ${lo} to ${hi}${points.length ? '. ' + points.map(p => `${p.label || 'Point'} is marked at ${labels ? p.at : 'a tick'}`).join('. ') : ''}${ray ? `. ${ray.closed ? 'Filled' : 'Open'} dot at ${ray.at}, shaded to the ${ray.dir > 0 ? 'right' : 'left'}` : ''}`);
}

export function plane({ size = 6, points = [], shape, first = false } = {}) {
  const u = first ? 26 : 156 / size, lo = first ? 0 : -size, W = 26 * 2 + u * (size - lo), x = v => 26 + (v - lo) * u, y = v => W - 26 - (v - lo) * u;
  let b = '';
  for (let v = lo; v <= size; v++) b += line(x(v), y(lo), x(v), y(size), 'class="grid"') + line(x(lo), y(v), x(size), y(v), 'class="grid"');
  b += line(x(lo) - (first ? 0 : 8), y(0), x(size) + 10, y(0)) + arrowhead(x(size) + 13, y(0), 1, 0) + line(x(0), y(lo) + (first ? 0 : 8), x(0), y(size) - 10) + arrowhead(x(0), y(size) - 13, 0, -1);
  const every = size > 6 ? 2 : 1;
  for (let v = lo; v <= size; v++) if (v && v % every === 0) b += text(x(v), y(0) + 11, N(v), { size: 11 }) + text(x(0) - 5, y(v), N(v), { size: 11, anchor: 'end' });
  b += text(x(size) + 18, y(0) - 11, 'x', { italic: true }) + text(x(0) + 12, y(size) - 14, 'y', { italic: true });
  if (shape) b += poly(shape.map(p => [x(p[0]), y(p[1])]));
  for (const p of points) b += `<circle cx="${x(p.x)}" cy="${y(p.y)}" r="5" class="dot"/>` + text(x(p.x) + 11, y(p.y) - 11, p.label || '', { bold: true });
  return wrap(W + 14, W, b, `Coordinate plane. ${points.map(p => `Point ${p.label || ''}`).join(', ')} plotted.`);
}

// A straight or stepped graph in the first quadrant with labeled axes.
export function graph({ xs, ys, points, line: ln, xLabel, yLabel, name = 'Graph' }) {
  const W = 340, H = 270, L = 52, B = 46, xm = xs[xs.length - 1], ym = ys[ys.length - 1];
  const x = v => L + v / xm * (W - L - 16), y = v => H - B - v / ym * (H - B - 14);
  let b = '';
  for (const v of xs) b += line(x(v), y(0), x(v), y(ym), 'class="grid"') + text(x(v), y(0) + 14, N(v), { size: 12 });
  for (const v of ys) b += line(x(0), y(v), x(xm), y(v), 'class="grid"') + (v ? text(x(0) - 7, y(v), N(v), { size: 12, anchor: 'end' }) : '');
  b += line(x(0), y(0), x(xm), y(0)) + line(x(0), y(0), x(0), y(ym));
  if (ln) b += line(x(ln[0][0]), y(ln[0][1]), x(ln[1][0]), y(ln[1][1]), 'class="strong"');
  for (const p of points || []) b += `<circle cx="${x(p[0])}" cy="${y(p[1])}" r="5" class="dot"/>`;
  b += text((x(0) + x(xm)) / 2, H - 9, xLabel, { size: 13 }) + `<text transform="translate(12 ${(y(0) + y(ym)) / 2}) rotate(-90)" text-anchor="middle" dominant-baseline="middle" font-size="13">${esc(yLabel)}</text>`;
  return wrap(W, H, b, `${name}: ${yLabel} against ${xLabel}`);
}

// Rows of equal boxes. rows: [{name, boxes:[label…], ghost: count, total}]
export function tape(rows, { box = 54 } = {}) {
  const L = Math.max(...rows.map(r => (r.name || '').length)) * 8.2 + 10, most = Math.max(...rows.map(r => r.boxes.length + (r.ghost || 0)));
  const W = L + most * box + (rows.some(r => r.total) ? 80 : 8); let b = '';
  rows.forEach((r, i) => {
    const y = 8 + i * 50;
    b += text(L - 8, y + 17, r.name || '', { anchor: 'end' });
    r.boxes.forEach((t, j) => { const on = !r.shade || j < r.shade; b += `<rect x="${L + j * box}" y="${y}" width="${box}" height="34" class="${on ? 'shape' : 'blank'}"/>` + text(L + (j + .5) * box, y + 18, t); });
    for (let j = 0; j < (r.ghost || 0); j++) b += `<rect x="${L + (r.boxes.length + j) * box}" y="${y}" width="${box}" height="34" class="ghost"/>`;
    if (r.total) b += text(L + (r.boxes.length + (r.ghost || 0)) * box + 10, y + 18, r.total, { anchor: 'start' });
  });
  return wrap(Math.round(W), rows.length * 50 + 2, b, `Tape diagram: ${rows.map(r => `${r.name || 'bar'} ${r.boxes.length} boxes`).join(', ')}`);
}

export function parallelogram(base, height, slant, unit) {
  const w = 190, h = Math.max(54, Math.min(120, w * height / base)), s = Math.max(26, Math.min(70, Math.sqrt(Math.max(0, slant * slant - height * height)) / base * w || 40));
  const x0 = 56, y0 = 16;
  const b = poly([[x0, y0 + h], [x0 + w, y0 + h], [x0 + w + s, y0], [x0 + s, y0]]) + line(x0 + s, y0, x0 + s, y0 + h, 'class="dash"') + mark(x0 + s, y0 + h, 1, -1)
    + text(x0 + w / 2, y0 + h + 17, `${N(base)} ${unit}`) + text(x0 + s + 8, y0 + h / 2, `${N(height)} ${unit}`, { anchor: 'start' }) + text(x0 + s / 2 - 8, y0 + h / 2 - 4, `${N(slant)} ${unit}`, { anchor: 'end' });
  return wrap(x0 + w + s + 14, y0 + h + 30, b, `Parallelogram with base ${base} ${unit}, height ${height} ${unit} and slanted side ${slant} ${unit}`);
}

// kind: 'inside', 'right' or 'outside' says where the height falls.
export function triangle(base, height, unit, { kind = 'inside', side, baseText, heightText } = {}) {
  const w = kind === 'outside' ? 130 : 200, h = Math.max(70, Math.min(140, 200 * height / base)), x0 = 40, y0 = 14;
  const ax = kind === 'right' ? x0 : kind === 'outside' ? x0 + w + 62 : x0 + w * .36;
  let b = poly([[x0, y0 + h], [x0 + w, y0 + h], [ax, y0]]);
  if (kind === 'outside') b += line(x0 + w, y0 + h, ax, y0 + h, 'class="dash"');
  if (kind !== 'right') b += line(ax, y0, ax, y0 + h, 'class="dash"');
  b += mark(ax, y0 + h, kind === 'outside' ? -1 : 1, -1);
  const bt = baseText ?? `${N(base)} ${unit}`, ht = heightText ?? `${N(height)} ${unit}`;
  b += text(x0 + w / 2, y0 + h + 17, bt) + text(kind === 'right' ? ax - 6 : ax + 8, y0 + h / 2 + 10, ht, { anchor: kind === 'right' ? 'end' : 'start' });
  if (side) b += text((x0 + w + ax) / 2 + 8, y0 + h / 2 - 8, `${N(side)} ${unit}`, { anchor: 'start' });
  return wrap(Math.max(x0 + w, ax) + 70, y0 + h + 30, b, `Triangle with base ${bt} and perpendicular height ${ht}${kind === 'outside' ? ', drawn outside the triangle' : ''}`);
}

export function rectangle(w, h, wText, hText, { split, inside } = {}) {
  const W = 200, H = Math.max(44, Math.min(130, W * h / w)), x = 60, y = 24;
  let b = `<rect x="${x}" y="${y}" width="${W}" height="${H}" class="shape"/>` + text(x + W / 2, split ? -20 : y - 11, split ? '' : wText) + text(x - 8, y + H / 2, hText, { anchor: 'end' });
  if (split) { const s = x + W * split.at; b += line(s, y, s, y + H) + text((x + s) / 2, y - 11, split.left) + text((s + x + W) / 2, y - 11, split.right); }
  if (inside) b += text(x + W / 2, y + H / 2, inside);
  return wrap(x + W + 24, y + H + 12, b, `Rectangle, ${split ? `${split.left} plus ${split.right}` : wText} by ${hText}`);
}

// L-shape: a W×H rectangle with a w×h corner missing at the top right.
export function lshape(W, H, w, h, unit) {
  const k = Math.min(200 / W, 150 / H), x = 50, y = 24, a = W * k, c = H * k, p = w * k, r = h * k;
  const b = poly([[x, y], [x + a - p, y], [x + a - p, y + r], [x + a, y + r], [x + a, y + c], [x, y + c]])
    + text(x + a / 2, y + c + 16, `${N(W)} ${unit}`) + text(x - 7, y + c / 2, `${N(H)} ${unit}`, { anchor: 'end' })
    + text(x + a - p / 2, y + r - 10, `${N(w)} ${unit}`) + text(x + a - p + 7, y + r / 2 - 4, `${N(h)} ${unit}`, { anchor: 'start' });
  return wrap(x + a + 40, y + c + 30, b, `L-shape: a ${W} by ${H} ${unit} rectangle with a ${w} by ${h} ${unit} corner missing`);
}

export function trapezoid(top, bottom, height, unit) {
  const k = 200 / bottom, x = 40, y = 26, h = Math.max(50, Math.min(120, height * k)), o = (bottom - top) / 2 * k;
  const b = poly([[x, y + h], [x + 200, y + h], [x + 200 - o, y], [x + o, y]]) + line(x + o, y, x + o, y + h, 'class="dash"') + mark(x + o, y + h, 1, -1)
    + text(x + 100, y - 11, `${N(top)} ${unit}`) + text(x + 100, y + h + 16, `${N(bottom)} ${unit}`) + text(x + o + 8, y + h / 2, `${N(height)} ${unit}`, { anchor: 'start' });
  return wrap(280, y + h + 30, b, `Trapezoid with parallel sides ${top} and ${bottom} ${unit} and height ${height} ${unit}`);
}

export function box(l, w, h, unit, { fill } = {}) {
  const m = Math.max(l, w * .8, h), k = 130 / m, a = Math.max(46, l * k), c = Math.max(36, h * k), d = Math.max(24, w * k * .5), x = 58, y = d * .7 + 10;
  const t = v => typeof v === 'string' ? v : N(v);
  let b = '';
  if (fill) { const fy = y + c * (1 - fill); b += `<rect x="${x}" y="${fy}" width="${a}" height="${c * fill}" class="shape"/>` + line(x, fy, x + a, fy, 'class="dash"'); }
  b += `<rect x="${x}" y="${y}" width="${a}" height="${c}" class="${fill ? 'none' : 'shape'}"/>` + poly([[x, y], [x + d, y - d * .7], [x + a + d, y - d * .7], [x + a, y]], fill ? 'none' : 'shape2') + poly([[x + a, y], [x + a + d, y - d * .7], [x + a + d, y + c - d * .7], [x + a, y + c]], fill ? 'none' : 'shape3')
    + text(x + a / 2, y + c + 16, `${t(l)} ${unit}`) + text(x - 7, y + c / 2, `${t(h)} ${unit}`, { anchor: 'end' }) + text(x + a + d / 2 + 9, y + c - d * .35 + 8, `${t(w)} ${unit}`, { anchor: 'start' });
  return wrap(x + a + d + 66, y + c + 30, b, `Box ${t(l)} by ${t(w)} by ${t(h)} ${unit}`);
}

export function net(l, w, h, unit) {
  const k = 250 / (2 * h + 2 * w + l * 0 + w * 0 + l) , L = l * k, W = w * k, H = h * k, x = 40, y = 14;
  const r = (a, b, c, d, cls = 'shape') => `<rect x="${a}" y="${b}" width="${c}" height="${d}" class="${cls}"/>`;
  // Column: side(h), bottom(w), side(h), top(w); ends attached to the bottom.
  const X = x + H;
  const b = r(X, y, L, H) + r(X, y + H, L, W, 'shape2') + r(X, y + H + W, L, H) + r(X, y + 2 * H + W, L, W, 'shape2') + r(X - H, y + H, H, W, 'shape3') + r(X + L, y + H, H, W, 'shape3')
    + text(X + L / 2, y + 2 * H + 2 * W + 15, `${N(l)} ${unit}`) + text(X + L + 7, y + H * .5, `${N(h)} ${unit}`, { anchor: 'start' }) + text(X + L + 7, y + 2 * H + 1.5 * W, `${N(w)} ${unit}`, { anchor: 'start' });
  return wrap(Math.ceil(X + L + H + 46), Math.ceil(y + 2 * H + 2 * W + 28), b, `Net of a box ${l} by ${w} by ${h} ${unit}`);
}

export function pyramidNet(edge, slant, unit) {
  const k = 200 / (edge + 2 * slant), e = edge * k, s = slant * k, c = 20 + s;
  const b = `<rect x="${c}" y="${c}" width="${e}" height="${e}" class="shape2"/>` + poly([[c, c], [c + e, c], [c + e / 2, c - s]]) + poly([[c, c + e], [c + e, c + e], [c + e / 2, c + e + s]]) + poly([[c, c], [c, c + e], [c - s, c + e / 2]]) + poly([[c + e, c], [c + e, c + e], [c + e + s, c + e / 2]])
    + line(c + e / 2, c, c + e / 2, c - s, 'class="dash"') + text(c + e / 2 + 34, c - s + 12, `${N(slant)} ${unit}`, { anchor: 'start' }) + text(c + e / 2, c + e - 10, `${N(edge)} ${unit}`, { size: 13 });
  return wrap(Math.ceil(2 * c + e + 20), Math.ceil(2 * c + e), b, `Net of a square pyramid with base edge ${edge} ${unit} and triangle height ${slant} ${unit}`);
}

export function circle(show, label, unit) {
  const c = 88, r = 72;
  const b = `<circle cx="${c}" cy="${c}" r="${r}" class="shape"/><circle cx="${c}" cy="${c}" r="3" class="dot"/>` + (show === 'd' ? line(c - r, c, c + r, c) : line(c, c, c + r, c)) + text(show === 'd' ? c : c + r / 2, c - 12, `${label} ${unit}`);
  return wrap(176, 176, b, `Circle with ${show === 'd' ? 'diameter' : 'radius'} ${label} ${unit}`);
}
export function windowShape(w, h, unit) {
  const k = 120 / w, H = Math.min(150, h * k), x = 56, y = 70;
  const b = `<path class="shape" d="M${x} ${y}a60 60 0 0 1 120 0v${H}h-120z"/>` + line(x, y, x + 120, y, 'class="dash"') + text(x + 60, y + H + 16, `${N(w)} ${unit}`) + text(x - 7, y + H / 2, `${N(h)} ${unit}`, { anchor: 'end' });
  return wrap(200, y + H + 30, b, `Rectangle ${w} by ${h} ${unit} with a half circle on top`);
}
export function squareWithCircle(side, unit) {
  const b = `<rect x="46" y="10" width="140" height="140" class="shape"/><circle cx="116" cy="80" r="70" class="hole"/>` + text(116, 166, `${N(side)} ${unit}`);
  return wrap(230, 180, b, `Square with side ${side} ${unit} and the largest circle that fits inside it. The corners are shaded.`);
}

export function dotPlot(values, lo, hi, label) {
  const k = Math.min(48, 460 / (hi - lo + 1)), W = k * (hi - lo) + 60, x = v => 30 + (v - lo) * k, count = {}; let top = 1, b = '';
  for (const v of values) { count[v] = (count[v] || 0) + 1; top = Math.max(top, count[v]); }
  const y = top * 17 + 16;
  for (const v in count) for (let i = 0; i < count[v]; i++) b += `<circle cx="${x(+v)}" cy="${y - 12 - i * 17}" r="6" class="dot"/>`;
  b += line(12, y, W - 12, y);
  for (let v = lo; v <= hi; v++) b += line(x(v), y - 4, x(v), y + 4) + text(x(v), y + 17, N(v));
  b += text(W / 2, y + 39, label, { size: 14 });
  return wrap(W, y + 50, b, `Dot plot of ${label}: ${Object.entries(count).map(([v, n]) => `${n} at ${v}`).join(', ')}`);
}
export function histogram(edges, counts, label, yLabel = 'How many') {
  const W = 380, H = 240, L = 46, B = 48, m = Math.max(...counts), step = m > 10 ? 2 : 1, ym = Math.ceil(m / step) * step, bw = (W - L - 12) / counts.length, y = v => H - B - v / ym * (H - B - 12); let b = '';
  for (let v = 0; v <= ym; v += step) b += line(L, y(v), W - 12, y(v), 'class="grid"') + text(L - 7, y(v), N(v), { size: 12, anchor: 'end' });
  counts.forEach((c, i) => { b += `<rect x="${L + i * bw}" y="${y(c)}" width="${bw}" height="${y(0) - y(c)}" class="shape"/>`; });
  edges.forEach((e, i) => { b += text(L + i * bw, y(0) + 14, N(e), { size: 12 }); });
  b += text((L + W) / 2, H - 10, label, { size: 13 }) + `<text transform="translate(12 ${(y(0) + 12) / 2}) rotate(-90)" text-anchor="middle" dominant-baseline="middle" font-size="13">${esc(yLabel)}</text>`;
  return wrap(W, H, b, `Histogram of ${label}: ${counts.map((c, i) => `${edges[i]} to ${edges[i + 1]}, ${c}`).join('; ')}`);
}
export function boxPlots(sets, lo, hi, step, label) {
  const W = 480, L = sets.some(s => s.name) ? 74 : 26, x = v => L + (v - lo) / (hi - lo) * (W - L - 26); let b = '';
  sets.forEach((s, i) => {
    const y = 26 + i * 48, [a, q1, m, q3, z] = s.five.map(x);
    b += line(a, y, q1, y) + line(q3, y, z, y) + line(a, y - 8, a, y + 8) + line(z, y - 8, z, y + 8) + `<rect x="${q1}" y="${y - 15}" width="${q3 - q1}" height="30" class="shape"/>` + line(m, y - 15, m, y + 15, 'class="strong"') + (s.name ? text(L - 12, y, s.name, { anchor: 'end' }) : '');
  });
  const y = 26 + sets.length * 48 - 6; b += line(L - 10, y, W - 12, y);
  for (let v = lo; v <= hi; v++) if ((v - lo) % step === 0 || step <= 5) b += line(x(v), y - ((v - lo) % step ? 3 : 6), x(v), y + ((v - lo) % step ? 3 : 6)) + ((v - lo) % step ? '' : text(x(v), y + 19, N(v), { size: 13 }));
  b += text((L + W) / 2, y + 40, label, { size: 14 });
  return wrap(W, y + 52, b, `Box plot${sets.length > 1 ? 's' : ''} of ${label}: ${sets.map(s => `${s.name || ''} minimum ${s.five[0]}, lower quartile ${s.five[1]}, median ${s.five[2]}, upper quartile ${s.five[3]}, maximum ${s.five[4]}`).join('. ')}`);
}
export function stemLeaf(values) {
  const rows = {}; for (const v of [...values].sort((a, b) => a - b)) (rows[Math.floor(v / 10)] ||= []).push(v % 10);
  return `<div class="figtable stem"><table aria-label="Stem-and-leaf plot"><tr><th>Stem</th><th>Leaf</th></tr>${Object.entries(rows).map(([s, l]) => `<tr><th>${s}</th><td>${l.join('&ensp;')}</td></tr>`).join('')}</table></div><p class="fignote">Key: ${Object.keys(rows)[0]} | ${rows[Object.keys(rows)[0]][0]} means ${Object.keys(rows)[0]}${rows[Object.keys(rows)[0]][0]}</p>`;
}
export function circleGraph(parts) {
  const c = 110, r = 98; let at = -90, b = `<circle cx="${c}" cy="${c}" r="${r}" class="shape"/>`;
  for (const p of parts) {
    const t = at * Math.PI / 180, mid = (at + p.pct * 1.8) * Math.PI / 180; at += p.pct * 3.6;
    b += line(c, c, c + r * Math.cos(t), c + r * Math.sin(t)) + text(c + 62 * Math.cos(mid), c + 62 * Math.sin(mid) - 7, p.name, { size: 13 }) + text(c + 62 * Math.cos(mid), c + 62 * Math.sin(mid) + 9, p.show, { size: 13 });
  }
  return wrap(220, 220, b, `Circle graph: ${parts.map(p => `${p.name} ${p.show}`).join(', ')}`);
}
export function doubleLine(top, bottom, topName, bottomName) {
  const W = 480, L = 92, n = top.length - 1, x = i => L + 10 + i * (W - L - 40) / n; let b = '';
  [[top, topName, 30], [bottom, bottomName, 78]].forEach(([vals, name, y], k) => {
    b += line(L, y, W - 8, y) + text(L - 10, y, name, { anchor: 'end', size: 14 });
    vals.forEach((v, i) => { b += line(x(i), y - 6, x(i), y + 6) + text(x(i), k ? y + 19 : y - 17, v); });
  });
  return wrap(W, 106, b, `Double number line. ${topName}: ${top.join(', ')}. ${bottomName}: ${bottom.join(', ')}.`);
}
export function fractionBars(list) {
  const W = 300; let b = '';
  list.forEach(([n, d], i) => { const y = 6 + i * 40, w = W / d; for (let j = 0; j < d; j++) b += `<rect x="${6 + j * w}" y="${y}" width="${w}" height="28" class="${j < n ? 'shape' : 'blank'}"/>`; });
  return wrap(W + 12, list.length * 40 + 2, b, `Fraction bars: ${list.map(([n, d]) => `${n} of ${d} parts shaded`).join('; ')}`);
}
export function areaModel(a, b, c, d) {
  const W = 200, H = 120, x = 8, y = 8; let s = '';
  s += `<rect x="${x}" y="${y}" width="${W * a / b}" height="${H}" class="shape"/>`;
  // Stripes, clipped to the shaded rows.
  s += `<defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="thin" x1="0" y1="0" x2="0" y2="9"/></pattern></defs><rect x="${x}" y="${y}" width="${W}" height="${H * c / d}" style="fill:url(#hatch)"/>`;
  for (let i = 0; i <= b; i++) s += line(x + W * i / b, y, x + W * i / b, y + H);
  for (let i = 0; i <= d; i++) s += line(x, y + H * i / d, x + W, y + H * i / d);
  return wrap(W + 16, H + 16, s, `A rectangle cut into ${b} columns and ${d} rows. ${a} columns and ${c} rows are shaded.`);
}
export function tilePattern(count, tail) {
  let b = '', x = 8;
  for (let n = 1; n <= 3; n++) {
    for (let i = 0; i < n; i++) for (let j = 0; j < count; j++) b += `<rect x="${x + i * 20}" y="${8 + (count - 1 - j) * 20}" width="20" height="20" class="shape"/>`;
    for (let i = 0; i < tail; i++) b += `<rect x="${x + (n + i) * 20}" y="${8 + (count - 1) * 20}" width="20" height="20" class="shape2"/>`;
    b += text(x + (n + tail) * 10, 8 + count * 20 + 16, `Figure ${n}`, { size: 14 }); x += (n + tail) * 20 + 40;
  }
  return wrap(x - 24, count * 20 + 38, b, `Tile pattern. Figure 1, 2 and 3 have 1, 2 and 3 columns of ${count} tiles, plus ${tail} extra tiles.`);
}
