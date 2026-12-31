// The ways to answer a question: big answer tiles, a keypad, number chips to
// tap, a plane to put a point on, and an inequality builder. Every one of them
// ends up as text in an answer box, so typing always works too.
import { h, m, s as svg, icon } from './ui.js';
import { plain, label as math, q as Q } from './math/core.js';
import { numberLine } from './math/figures.js';
import { readNumber, readInequality } from './math/answers.js';
import { sound } from './fx.js';

const HINT = { num: 'Your answer', expr: 'Your expression', eq: 'Your rule', ineq: 'Your inequality', point: 'Your point', list: 'Your numbers', time: 'Your time' };
const EXTRA = { num: () => [], expr: f => [f.letter, '+', '(', ')'], eq: f => [...f.letters, '=', '+'], ineq: f => [f.letter, '<', '>', '≤', '≥'], point: () => ['(', ')'], list: () => [], time: f => f.clock ? [':', ' a.m.', ' p.m.'] : [' hours ', ' minutes'] };
const SAY = { '−': 'minus', '/': 'fraction bar', '.': 'decimal point', ',': 'comma', ' ': 'space' };
const touch = () => matchMedia('(pointer:coarse)').matches;
// "1 3/4" looks like a real fraction while it is being typed.
const pretty = t => math(t.replace(/(\d+)\s*\/\s*(\d+)/g, '{$1/$2}').replace(/(\d) (?=\{)/g, '$1').replace(/-/g, '−'));

function tiles(f, onPick) {
  const label = f.label || '', name = `f${Math.random().toString(36).slice(2)}`, short = f.options.length === 2 && f.options.every(o => o.length < 12);
  const opts = f.options.map((o, k) => h('label.tile', { class: `k${k % 5}` }, h('input', { type: 'radio', name, value: String(k), onchange: () => { sound.tap(); onPick?.(); } }), !short && h('span.letter', 'ABCDEFGH'[k]), h('span.grow', m(o))));
  const chosen = () => opts.findIndex(o => o.firstChild.checked);
  return { el: h('fieldset.ans', h('legend', { class: label ? 'soft' : 'sr' }, label ? m(math(label)) : 'Choose an answer'), h('div', { class: `tiles ${short ? 'pair' : ''}` }, opts)), read: () => chosen() < 0 ? '' : String(chosen()), text: v => v === '' ? '' : plain(f.options[+v]), tiles: opts, focus() {},
    mark: ok => opts.forEach(o => { o.classList.remove('ok', 'no'); if (o.firstChild.checked) o.classList.add(ok ? 'ok' : 'no'); }), lock: v => opts.forEach(o => { o.firstChild.disabled = v; }) };
}
// Numbers in the question become chips. Tap them in order, or tap the ones that fit.
function chips(q, f, box) {
  const row = q.text.split('\n').slice(1).find(t => /[,]/.test(t)); if (f.type !== 'list' || !row) return null;
  const items = row.split(/,\s+/).map(t => t.trim()).filter(Boolean); if (items.length < 3 || !items.every(t => readNumber(plain(t).trim()))) return null;
  const picked = [], say = k => plain(items[k]).trim().replace(/−/g, '-'), els = items.map((t, k) => h('button.chip', { type: 'button', 'aria-pressed': 'false', onclick: () => { const i = picked.indexOf(k); if (i >= 0) picked.splice(i, 1); else picked.push(k); sound.tap(); draw(); box.value = picked.map(say).join(', '); box.dispatchEvent(new Event('input')); } }, h('i'), m(t)));
  const draw = () => els.forEach((e, k) => { const i = picked.indexOf(k); e.setAttribute('aria-pressed', String(i >= 0)); e.firstChild.textContent = i >= 0 && !f.set ? i + 1 : ''; });
  return h('div.stack.tight', h('p.soft.small', f.set ? 'Tap every number that fits.' : 'Tap the numbers in order.'), h('div.chips', els));
}
// Tap or drag to put a point on the grid.
export function planePick(size, value, change, marks = []) {
  const U = 15, W = size * U * 2 + 40, X = v => W / 2 + v * U, g = svg('svg', { class: 'plane', viewBox: `0 0 ${W} ${W}`, role: 'img', 'aria-label': 'Coordinate plane. Tap to put a point on it, or type the point in the box.' }); let b = '';
  for (let v = -size; v <= size; v++) b += `<path class="${v ? 'grid' : 'axis'}" d="M${X(v)} ${X(-size)}V${X(size)}M${X(-size)} ${X(v)}H${X(size)}"/>` + (v && v % 2 === 0 ? `<text x="${X(v)}" y="${X(0) + 13}" text-anchor="middle">${v < 0 ? '−' : ''}${Math.abs(v)}</text><text x="${X(0) - 5}" y="${X(-v) + 4}" text-anchor="end">${v < 0 ? '−' : ''}${Math.abs(v)}</text>` : '');
  g.innerHTML = b + marks.map(p => `<circle cx="${X(p[0])}" cy="${X(-p[1])}" r="5" class="fixed"/>`).join('') + '<g class="pin" visibility="hidden"><path class="guide"/><circle r="8"/></g>';
  const pin = g.querySelector('.pin'), show = p => { pin.setAttribute('visibility', p ? 'visible' : 'hidden'); if (!p) return; pin.lastChild.setAttribute('cx', X(p[0])); pin.lastChild.setAttribute('cy', X(-p[1])); pin.firstChild.setAttribute('d', `M${X(p[0])} ${X(0)}V${X(-p[1])}H${X(0)}`); };
  let held = false, last = ''; const at = e => { const r = g.getBoundingClientRect(), k = W / r.width, c = v => Math.max(-size, Math.min(size, Math.round(v))), p = [c(((e.clientX - r.left) * k - W / 2) / U), c(-((e.clientY - r.top) * k - W / 2) / U)]; if (String(p) !== last) { last = String(p); show(p); change(p); } };
  g.addEventListener('pointerdown', e => { held = true; g.setPointerCapture(e.pointerId); at(e); sound.tap(); }); g.addEventListener('pointermove', e => held && at(e)); for (const n of ['pointerup', 'pointercancel']) g.addEventListener(n, () => { held = false; });
  if (value) show(value); g.show = p => { last = String(p); show(p); }; return g;
}
function pointWidget(q, f, box) {
  const v = f.answer.map(x => Q(x)); const mirror = q.skill === 'reflect'; if ((q.fig && !mirror) || !v.every(x => x.whole)) return null; // reading a point off a figure is the skill itself
  const size = v.every(x => Math.abs(x.v) <= 6) ? 6 : 10; if (v.some(x => Math.abs(x.v) > 10)) return null;
  const g = planePick(size, null, p => { box.value = `(${p.join(', ')})`; box.dispatchEvent(new Event('input')); }, mirror ? [q.text.replace(/−/g, '-').match(/\((-?\d+), (-?\d+)\)/).slice(1).map(Number)] : []);
  box.addEventListener('input', () => { const n = box.value.replace(/−/g, '-').match(/-?\d+/g); g.show(n?.length === 2 && n.every(x => Math.abs(x) <= size) ? n.map(Number) : null); });
  return h('div.stack.tight', h('p.soft.small', 'Tap the grid to place your point.'), g);
}
// Shows the inequality on a number line as it is built.
function lineWidget(q, f, box) {
  if (/graph shows/.test(q.text)) return null;
  const out = h('div.lineview'), draw = () => { const v = readInequality(box.value, f.letter); if (!v) return out.replaceChildren(h('p.soft.small', 'Your graph shows up here.')); const at = v.value.v, step = Math.abs(at) > 40 ? 10 : 1, mid = Math.round(at / step) * step; out.innerHTML = numberLine(mid - 5 * step, mid + 5 * step, { step, ray: { at, closed: /[≤≥]/.test(v.op), dir: /[>≥]/.test(v.op) ? 1 : -1 } }); };
  box.addEventListener('input', draw); draw(); return out;
}

// Returns {el, read(), given(), mark(result), lock(on), focus()}.
export function answerBoxes(q, onEnter) {
  let active = null; const pad = h('div.pad'), needPad = q.fields.some(f => f.type !== 'choice');
  const put = k => { if (!active || active.readOnly) return; const a = active.selectionStart ?? active.value.length, b = active.selectionEnd ?? a; if (k === null) { if (a === b && a) active.setRangeText('', a - 1, a, 'end'); else active.setRangeText('', a, b, 'end'); } else active.setRangeText(k, a, b, 'end'); active.dispatchEvent(new Event('input')); active.focus({ preventScroll: true }); sound.tap(); };
  const key = (k, cls = '', face = k?.trim?.() || k, name) => h('button', { type: 'button', tabindex: '-1', class: `key ${cls}`, 'aria-label': name || SAY[k] || (typeof k === 'string' ? k.trim() : ''), onpointerdown: e => e.preventDefault(), onclick: () => put(k) }, face);
  const drawPad = f => { const extra = EXTRA[f.type](f); pad.replaceChildren(extra.length ? h('div.keyrow', extra.map(k => key(k, 'fn', /^[a-z]$/.test(k) ? h('span.v', k) : undefined))) : '', h('div.keygrid', ['7', '8', '9'].map(k => key(k)), key(null, 'fn', icon('back'), 'Delete'), ['4', '5', '6'].map(k => key(k)), key('/', 'fn', h('span.fr', h('span', '▢'), h('span', '▢'))), ['1', '2', '3'].map(k => key(k)), key('−', 'fn'), key('0'), key('.'), key(' ', ['list', 'point'].includes(f.type) ? 'space' : 'space wide', 'space'), ['list', 'point'].includes(f.type) && key(',', 'fn'))); };
  const parts = q.fields.map((f, i) => {
    const label = f.label || (q.fields.length > 1 ? `Answer ${i + 1}` : ''); if (f.type === 'choice') return tiles(f);
    const box = h('input.answer', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', inputmode: touch() ? 'none' : 'text', placeholder: '?', 'aria-label': plain(label || HINT[f.type]) }), see = h('div.see', { 'aria-hidden': 'true' });
    box.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); onEnter?.(); } });
    box.addEventListener('input', () => { box.classList.remove('ok', 'no'); const v = box.value; see.replaceChildren(...(/[/a-z]/i.test(v) && f.type !== 'time' ? [m(pretty(v))] : [])); });
    box.addEventListener('focus', () => { if (active !== box) { active = box; drawPad(f); } });
    active ||= (drawPad(f), box);
    const extra = f.type === 'point' ? pointWidget(q, f, box) : f.type === 'ineq' ? lineWidget(q, f, box) : chips(q, f, box);
    return { tap: Boolean(extra) && f.type !== 'ineq', el: h('div.ans', label && m(math(label), 'div'), extra, h('div.in', f.pre && h('span', f.pre), box, f.unit && m(f.unit), see)), read: () => box.value, text: v => v, mark: ok => { box.classList.toggle('ok', ok); box.classList.toggle('no', !ok); }, lock: v => { box.readOnly = v; extra?.toggleAttribute('inert', v); }, focus: () => box.focus({ preventScroll: true }) };
  });
  const tapOnly = q.fields.length === 1 && parts[0].tap, more = tapOnly && h('button.btn.quiet.sm', { type: 'button', onclick: () => { pad.hidden = false; more.remove(); } }, 'Use the keypad'); if (tapOnly) pad.hidden = true;
  const keys = e => { // A to E, or 1 to 5, pick an answer tile
    if (e.ctrlKey || e.metaKey || e.altKey || document.activeElement?.matches('input[type=text],textarea') || document.querySelector('dialog[open]')) return; const t = parts.find(p => p.tiles); if (!t || !t.el.isConnected) return;
    if (e.key === 'Enter' && !document.activeElement?.matches('button,a,summary')) { e.preventDefault(); return onEnter?.(); } const i = '12345'.indexOf(e.key) >= 0 ? +e.key - 1 : 'abcde'.indexOf(e.key.toLowerCase()), o = i >= 0 && e.key.length === 1 && t.tiles[i]?.firstChild; if (o && !o.disabled) { o.checked = true; o.dispatchEvent(new Event('change')); }
  };
  return { el: h('div.answers', parts.map(p => p.el), needPad && pad, more), keys, read: () => parts.map(p => p.read()), given: () => parts.map(p => p.text(p.read())).filter(Boolean).join('; '), mark: r => parts.forEach((p, i) => p.mark(r.fields[i].ok)), lock: v => { parts.forEach(p => p.lock(v)); pad.hidden = v || Boolean(more?.isConnected); }, focus: () => (parts.find(p => p.read() === '') || parts[0]).focus() };
}
// A sheet of paper to draw on. Works with a finger, a mouse or a pencil.
export function scratch() {
  const c = h('canvas', { 'aria-label': 'Scratch paper' }), lines = []; let cur = null, color = 'var(--ink)';
  const draw = () => { const r = c.getBoundingClientRect(), k = devicePixelRatio || 1; if (!r.width) return; c.width = r.width * k; c.height = r.height * k; const g = c.getContext('2d'); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 3; for (const l of lines) { g.strokeStyle = l.color; g.beginPath(); l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (l.length === 1) g.lineTo(l[0][0] + .1, l[0][1]); g.stroke(); } };
  const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); cur = [at(e)]; cur.color = color.startsWith('var') ? getComputedStyle(c).color : color; lines.push(cur); draw(); }); c.addEventListener('pointermove', e => { if (cur) { for (const x of e.getCoalescedEvents?.() || [e]) cur.push(at(x)); draw(); } }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { cur = null; });
  new ResizeObserver(draw).observe(c);
  const pens = [['var(--ink)', 'Dark pen'], ['#e0532f', 'Red pen'], ['#6d4cd6', 'Purple pen'], ['#1b8a55', 'Green pen']].map(([v, n], i) => h('button.pen', { type: 'button', style: `--p:${v}`, 'aria-label': n, 'aria-pressed': String(!i), onclick: e => { color = v; for (const b of pens) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }));
  return h('div.scratch', h('div.row', pens, h('button.btn.quiet.sm', { type: 'button', onclick: () => { lines.pop(); draw(); } }, 'Undo'), h('button.btn.quiet.sm', { type: 'button', onclick: () => { lines.length = 0; draw(); } }, 'Clear')), c);
}
