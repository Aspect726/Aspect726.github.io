// Small helpers for building pages.
import { html } from './math/core.js';
const SVG = 'http://www.w3.org/2000/svg';
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.'), el = document.createElement(name || 'div'); if (cls.length) el.className = cls.join(' ');
  if (props && (props.nodeType || typeof props !== 'object' || Array.isArray(props))) { kids.unshift(props); props = null; }
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'math') el.innerHTML = html(v); else if (k === 'svg') el.innerHTML = v;
    else if (k === 'class') el.className = `${el.className} ${v}`.trim(); else if (k in el && !['list', 'form', 'role'].includes(k) && typeof v !== 'string') el[k] = v; else if (k === 'value') el.value = v; else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids); return el;
}
export const add = (el, kids) => { for (const k of [kids].flat(9)) if (k != null && k !== false && k !== '') el.append(k.nodeType ? k : String(k)); return el; };
export const s = (tag, props = {}, ...kids) => { const el = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(props)) if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (v != null) el.setAttribute(k, v); add(el, kids); return el; };
export const m = (text, tag = 'span') => h(tag, { math: text });
const ICONS = {
  today: '<path d="M4 11.5 12 4l8 7.5V20h-5.5v-5h-5v5H4z"/>', practice: '<path d="m14.5 5.5 4 4L8 20H4v-4zM12.5 7.5l4 4"/>', test: '<path d="M6 3h9l4 4v14H6zM14.5 3v4.5H19M9 12h6.5M9 16h6.5"/>', progress: '<path d="M4 4v16h16M8 15l4-4.5 3 2.5 5-6"/>',
  rewards: '<path d="m12 4 2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8L7 19l1.1-5.5L4 9.7 9.6 9z"/>', book: '<path d="M12 6.5C10 5 7 4.6 4 5v13.5c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5zM12 6.5V20"/>', print: '<path d="M7 9V4h10v5M7 17H4v-8h16v8h-3M7 14h10v6H7z"/>', settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', cross: '<path d="M6 6l12 12M18 6 6 18"/>', right: '<path d="m9 5 7 7-7 7"/>', left: '<path d="m15 5-7 7 7 7"/>', hint: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.2 1.1 2.2h5c0-1 .4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>', pencil: '<path d="M3 17c3-6 5-8 6.500-6.500S7 16 9 17s4-4 5.500-3-1 3 1 3 3-2 5-2"/>',
  sound: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', back: '<path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/>', play: '<path d="M7 4.500v15l12-7.500z"/>', toy: '<path d="M4 13h7v7H4zM13 13h7v7h-7zM8.500 4h7v7h-7z"/>', flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2.500-6.500C10 8.500 11 10 11 11c1.500-2 1.500-5 1-8z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>', moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>', lock: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>', look: '<path d="M12 4a8 8 0 1 0 0 16c2 0 1.500-2 1-3s0-2 2-2h2.500c1.500 0 2.500-1 2.500-3a8 8 0 0 0-8-8z"/><circle cx="8" cy="11" r="1"/><circle cx="11.500" cy="8" r="1"/><circle cx="15.500" cy="9.500" r="1"/>',
  profile: '<circle cx="12" cy="8" r="4"/><path d="M4 20c.8-4 3.800-6 8-6s7.200 2 8 6"/>', more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>', out: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>', show: '<path d="M4 5h16v11H4zM12 16v4M8 20h8"/>', work: '<path d="M5 5h14M5 12h14M5 19h9"/>', down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', up: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>'
};
export const icon = name => { const e = s('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true' }); e.innerHTML = ICONS[name]; return e; };
export const logo = () => { const e = s('svg', { viewBox: '0 0 26 26', 'aria-hidden': 'true' }); e.innerHTML = '<rect width="26" height="26" rx="6" fill="var(--logo,var(--blue))"/><path d="M6 5v15h15" fill="none" stroke="var(--on-blue)" stroke-width="1.8" stroke-linecap="round"/><path d="m8.500 17 11-11" stroke="var(--on-blue)" stroke-width="2.200" stroke-linecap="round"/><circle cx="14" cy="11.500" r="2.500" fill="var(--on-blue)"/>'; return e; };
export const btn = (label, onclick, cls = '', o = {}) => h('button', { type: 'button', class: `btn ${cls}`, onclick, ...o }, o.icon && icon(o.icon), label);
export const link = (label, href, cls = '', o = {}) => h('a', { class: `btn ${cls}`, href, ...o }, o.icon && icon(o.icon), label);
export const field = (label, input, note) => h('label.field', label, input, note && h('small', note));
export const input = (o = {}) => h('input', { autocomplete: 'off', ...o });
export const select = (options, value, onchange) => { const e = h('select', { onchange: ev => onchange?.(ev.target.value) }, options.map(([v, t]) => h('option', { value: v }, t))); e.value = value; return e; };
export const seg = (options, value, pick, label) => { const e = h('div.seg', { role: 'group', 'aria-label': label }, options.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === value), onclick: ev => { for (const b of e.children) b.setAttribute('aria-pressed', String(b === ev.currentTarget)); pick(v); } }, t))); return e; };
export const check = (label, on, change) => h('label.check', h('input', { type: 'checkbox', checked: Boolean(on), onchange: e => change(e.target.checked) }), label);
export const bar = (x, label, round = true) => h('div', { class: `bar ${round ? 'round' : ''}`, role: 'img', 'aria-label': label || `${Math.round(x * 100)}%` }, h('i', { style: `width:${Math.max(0, Math.min(1, x)) * 100}%` }));
export const pips = level => h('span.pips', { role: 'img', 'aria-label': `Level ${level} of 3` }, [1, 2, 3].map(i => h('i', { class: i <= level ? 'on' : '' })));
export const head = (title, sub, right, back) => h('header.head', h('div', back && h('a.back', { href: back[1] }, icon('left'), back[0]), h('h1', title), sub && h('p', sub)), right && h('div.row', right));
export const panel = (title, ...kids) => h('section.panel', title && h('h2', title), kids);
export const stat = (label, value, note) => h('div.stat', h('span', label), h('b', value), note && h('small', note));
export const empty = text => h('div.empty', text);
export const table = (cols, rows) => h('div.table', h('table', h('thead', h('tr', cols.map(c => h('th', { scope: 'col', class: c.n ? 'n' : '' }, c.t ?? c)))), h('tbody', rows.map(r => h('tr', r.map((c, i) => h('td', { class: cols[i].n ? 'n' : '' }, c)))))));
export function toast(text) { document.querySelector('.toast')?.remove(); const t = h('div.toast', { role: 'status' }, text); document.body.append(t); setTimeout(() => t.remove(), 3600); }
export function dialog(title, body, actions) {
  const d = h('dialog', h('div.stack', h('h2', title), body, h('div.row', actions(() => d.close())))); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); return d;
}
export const confirm = (title, text, yes, cls = 'go') => new Promise(ok => { let v = false; dialog(title, h('p', text), close => [btn(yes, () => { v = true; close(); }, cls), btn('Cancel', close)]).addEventListener('close', () => ok(v)); });
const D = (d, o) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', o);
export const day = d => D(d, { month: 'short', day: 'numeric' });
export const longDay = d => D(d, { weekday: 'long', month: 'long', day: 'numeric' });
export const fullDay = d => D(d, { month: 'long', day: 'numeric', year: 'numeric' });
export const weekday = d => D(d, { weekday: 'short' });
export const n = (x, one, many = `${one}s`) => `${x.toLocaleString('en-US')} ${x === 1 ? one : many}`;
export const time = sec => sec < 60 ? `${Math.round(sec)} sec` : sec < 3600 ? `${Math.floor(sec / 60)} min${sec < 600 && sec % 60 >= 1 ? ` ${Math.round(sec % 60)} sec` : ''}` : `${Math.floor(sec / 3600)} hr ${Math.round(sec % 3600 / 60)} min`;
export const points = x => String(Math.round(x * 100) / 100);
export function download(name, text) { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
export const readFile = () => new Promise(ok => { const i = h('input', { type: 'file', accept: '.json,application/json' }); i.onchange = async () => ok(i.files[0] ? await i.files[0].text() : null); i.click(); });

export const star = (on = true, cls = '') => { const e = s('svg', { class: `star ${on ? 'on' : ''} ${cls}`, viewBox: '0 0 24 24', 'aria-hidden': 'true' }); e.innerHTML = '<path d="M12 2.500l2.900 6 6.600.900-4.800 4.600 1.200 6.500L12 17.400 6.100 20.500l1.200-6.500L2.500 9.400l6.600-.900z"/>'; return e; };
export const stars3 = (k, label) => h('span.stars3', { role: 'img', 'aria-label': label || `${k} of 3 stars` }, [1, 2, 3].map(i => star(i <= k)));
