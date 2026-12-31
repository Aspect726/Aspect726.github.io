// Graphs for the progress pages. Every graph has a hover label and the same
// numbers in a table below it.
import { h, s, day, table } from './ui.js';
const tipFor = box => { const t = h('div.hover', { hidden: true }); box.append(t); return {
  show(x, y, title, lines) { t.replaceChildren(h('b', title), ...lines.map(l => h('span', l))); t.hidden = false; const w = box.clientWidth, tw = t.offsetWidth, k = w / box.w; t.style.left = `${Math.max(0, Math.min(w - tw, x * k - tw / 2))}px`; t.style.top = `${Math.max(-8, y * k - t.offsetHeight - 12)}px`; }, hide() { t.hidden = true; } }; };
const widthOf = () => (innerWidth < 700 ? 420 : 760);
const ticks = max => { const raw = max / 4, p = 10 ** Math.floor(Math.log10(raw || 1)), step = Math.max(1, [1, 2, 5, 10].find(k => k * p >= raw) * p); const out = []; for (let v = 0; v <= max + step * .999; v += step) out.push(v); return out; };
const path = (x, y, w, hh, r) => hh <= 0 ? '' : `M${x} ${y + hh}V${y + Math.min(r, hh)}q0 ${-Math.min(r, hh)} ${Math.min(r, w / 2)} ${-Math.min(r, hh)}h${w - 2 * Math.min(r, w / 2)}q${Math.min(r, w / 2)} 0 ${Math.min(r, w / 2)} ${Math.min(r, hh)}V${y + hh}z`;
const showLabel = (i, len, W) => { const every = Math.ceil(len / (W < 500 ? 5 : 9)); return (len - 1 - i) % every === 0; };
const withTable = (box, cols, rows) => h('div.stack.tight', box, h('details.data', h('summary', 'Show the numbers'), table(cols, rows)));

// Stacked columns: right answers at the bottom, wrong ones on top.
export function columns(days, { goal, label = d => day(d.d), half = false } = {}) {
  const W = half ? 420 : widthOf(), H = 230, L = 34, B = 26, T = 14, R = goal ? 58 : 0, T2 = ticks(Math.max(goal || 0, ...days.map(d => d.count), 4)), top = T2.at(-1), y = v => T + (H - T - B) * (1 - v / top), step = (W - L - R) / days.length, bw = Math.min(24, Math.max(3, step * .68));
  const box = h('div.chart'); box.w = W; const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Questions answered' }); box.append(svg); const tip = tipFor(box);
  for (const v of T2) svg.append(s('line', { class: v ? 'g' : 'ax', x1: L, x2: W - R, y1: y(v), y2: y(v) }), s('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }, v));
  days.forEach((d, i) => {
    const x = L + step * i + (step - bw) / 2, wrong = d.count - d.right, yr = y(d.right), g = s('g', { tabindex: d.count ? 0 : null, role: 'img', 'aria-label': `${label(d)}: ${d.count} answered, ${d.right} right` });
    if (d.right) g.append(s('path', { class: 'm1', d: path(x, yr, bw, y(0) - yr, wrong ? 0 : 4) }));
    if (wrong) { const gap = d.right ? 2 : 0; g.append(s('path', { class: 'm2', d: path(x, y(d.count), bw, Math.max(1, yr - y(d.count) - gap), 4) })); }
    const on = () => { g.classList.add('on'); tip.show(x + bw / 2, y(d.count), `${d.count} answered`, [`${d.right} right, ${wrong} wrong`, label(d)]); }, off = () => { g.classList.remove('on'); tip.hide(); };
    g.append(s('rect', { class: 'hit', x: L + step * i, y: T, width: step, height: H - T - B })); g.addEventListener('pointerenter', on); g.addEventListener('pointerleave', off); g.addEventListener('focus', on); g.addEventListener('blur', off); svg.append(g);
    if (showLabel(i, days.length, W)) svg.append(s('text', { x: L + step * (i + .5), y: H - 6, 'text-anchor': 'middle' }, label(d)));
  });
  if (goal) svg.append(s('line', { class: 'ref', x1: L, x2: W - R, y1: y(goal), y2: y(goal), 'pointer-events': 'none' }), s('text', { x: W - R + 7, y: y(goal) + 4 }, `Goal ${goal}`));
  return h('div.stack.tight', h('div.legend', h('span', h('i', { style: 'background:var(--c1)' }), 'Right'), h('span', h('i', { style: 'background:var(--c2)' }), 'Wrong')), withTable(box, ['Day', { t: 'Answered', n: 1 }, { t: 'Right', n: 1 }, { t: 'Wrong', n: 1 }], days.filter(d => d.count).map(d => [label(d), d.count, d.right, d.count - d.right])));
}
// A line of values. points: [{x label, y, note}]. Empty values leave a gap.
export function line(points, { max = 1, fmt = v => `${Math.round(v * 100)}%`, name = 'Accuracy', tall = 220, ref, dots = false, half = false } = {}) {
  const W = half ? 420 : widthOf(), H = tall, L = 46, B = 26, T = 18, R = 44, x = i => points.length < 2 ? (L + W - R) / 2 : L + 6 + i / (points.length - 1) * (W - L - R - 6), T2 = max === 1 ? [0, .25, .5, .75, 1] : ticks(max), top = T2.at(-1), y = v => T + (H - T - B) * (1 - v / top);
  const box = h('div.chart'); box.w = W; const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${name} over time`, tabindex: 0 }); box.append(svg); const tip = tipFor(box);
  for (const v of T2) svg.append(s('line', { class: v ? 'g' : 'ax', x1: L, x2: W - R + 8, y1: y(v), y2: y(v) }), s('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }, fmt(v)));
  const real = points.map((p, i) => ({ ...p, i })).filter(p => p.y != null);
  if (real.length > 1) { const d = real.map((p, k) => `${k ? 'L' : 'M'}${x(p.i)} ${y(p.y)}`).join(''); svg.append(s('path', { class: 'ar', d: `${d}L${x(real.at(-1).i)} ${y(0)}L${x(real[0].i)} ${y(0)}z` }), s('path', { class: 'ln', d })); }
  if (ref != null) svg.append(s('line', { class: 'ref', x1: L, x2: W - R + 8, y1: y(ref[0]), y2: y(ref[0]) }), s('text', { x: L + 4, y: y(ref[0]) - 6 }, ref[1]));
  for (const p of dots || real.length < 3 ? real : real.slice(-1)) svg.append(s('circle', { class: 'pt', cx: x(p.i), cy: y(p.y), r: 5 }));
  points.forEach((p, i) => { if (showLabel(i, points.length, W)) svg.append(s('text', { x: x(i), y: H - 6, 'text-anchor': 'middle' }, p.short ?? p.x)); });
  if (real.length) { const l = real.at(-1); svg.append(s('text', { class: 'lab', x: x(l.i) + 9, y: y(l.y) + 4 }, fmt(l.y))); }
  const cross = s('line', { class: 'cross', y1: T, y2: y(0), visibility: 'hidden' }), dot = s('circle', { class: 'pt', r: 5, visibility: 'hidden' }); svg.append(cross, dot); let at = real.length - 1;
  const on = k => { at = Math.max(0, Math.min(real.length - 1, k)); const p = real[at]; if (!p) return; for (const [e, a] of [[cross, { x1: x(p.i), x2: x(p.i) }], [dot, { cx: x(p.i), cy: y(p.y) }]]) { for (const [n, v] of Object.entries(a)) e.setAttribute(n, v); e.setAttribute('visibility', 'visible'); } tip.show(x(p.i), y(p.y), fmt(p.y), [p.note, p.x].filter(Boolean)); };
  const off = () => { cross.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); tip.hide(); };
  svg.addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W; let b = 0; real.forEach((p, k) => { if (Math.abs(x(p.i) - px) < Math.abs(x(real[b].i) - px)) b = k; }); on(b); });
  svg.addEventListener('pointerleave', off); svg.addEventListener('focus', () => on(at)); svg.addEventListener('blur', off); svg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); on(at - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); on(at + 1); } });
  return withTable(box, ['When', { t: name, n: 1 }, ''], real.map(p => [p.x, fmt(p.y), p.note || '']));
}
// Rows of bars with the value at the end. rows: [{name, x 0..1, value, note, href}]
export const bars = rows => h('div.hbars', rows.map(r => h('div.hbar', { title: r.note }, r.href ? h('a', { href: r.href }, r.name) : h('span', r.name), h('div.bar', h('i', { style: `width:${Math.max(0, Math.min(1, r.x)) * 100}%` })), h('b', r.value))));
// Skills down the side, weeks across. Darker means more right answers.
const STEPS = [18, 36, 56, 78, 100];
export const shade = v => v == null ? '' : `background:color-mix(in srgb,var(--c1) ${STEPS[Math.min(4, Math.floor(v * 5))]}%,var(--panel))`;
export function heat(rows, cols, open) {
  const box = h('div.chart'), grid = h('div.heat', { style: `grid-template-columns:minmax(120px,220px) repeat(${cols.length},minmax(18px,1fr))` }); box.append(grid); const tip = tipFor(box);
  grid.append(h('span'), ...cols.map((c, i) => h('span.h', showLabel(i, cols.length, innerWidth) ? c : '')));
  for (const r of rows) { grid.append(h('span.r', r.name)); r.cells.forEach((c, i) => { const e = h('button.c', { type: 'button', style: shade(c?.v), disabled: !c, 'aria-label': c ? `${r.name}, week of ${cols[i]}: ${c.right} of ${c.count} right` : `${r.name}, week of ${cols[i]}: none`, onclick: () => open?.(r.id) }); if (c) { const on = () => { const b = box.getBoundingClientRect(), q = e.getBoundingClientRect(); box.w = box.clientWidth; tip.show(q.left - b.left + q.width / 2, q.top - b.top, `${c.right} of ${c.count} right`, [r.name, `Week of ${cols[i]}`]); }; e.addEventListener('pointerenter', on); e.addEventListener('focus', on); e.addEventListener('pointerleave', tip.hide); e.addEventListener('blur', tip.hide); } grid.append(e); }); }
  return h('div.stack', box, h('div.heatkey', 'Few right', STEPS.map(p => h('i', { style: `background:color-mix(in srgb,var(--c1) ${p}%,var(--panel))` })), 'All right'));
}
