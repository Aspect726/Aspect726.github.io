// The question screen, used for daily practice and for one skill at a time.
import { h, m, btn, icon, bar, toast, link, pips } from '../ui.js';
import { make, grade, answersText, answerText } from '../math/questions.js';
import { plain, label as math } from '../math/core.js';
import { skillName } from '../content/skills.js';
import { LESSONS } from '../content/lessons.js';
import { settings, answersOn, dateOf, countPoints, skillStats, nextSkill } from '../learn.js';

const KEYS = { num: ['/', '−'], expr: f => [f.letter, '+', '−', '(', ')', '/'], eq: f => [f.letters[0], '=', f.letters[1], '+', '−', '/'], ineq: ['<', '>', '≤', '≥', '−'], point: ['(', ',', ')', '−'], list: [',', '/', '−'], time: f => f.clock ? [':', ' a.m.', ' p.m.'] : [' hours ', ' minutes'] };
const HINT = { num: 'Your answer', expr: 'Your expression', eq: 'Your rule', ineq: 'Your inequality', point: 'Your point', list: 'Your numbers', time: 'Your time', choice: '' };

// One question with its answer boxes. Returns {el, read(), mark(result), lock(), focus()}.
export function answerBoxes(q, onEnter) {
  const parts = q.fields.map((f, i) => {
    const label = f.label || (q.fields.length > 1 ? `Answer ${i + 1}` : '');
    if (f.type === 'choice') {
      const name = `f${i}-${Math.random().toString(36).slice(2)}`, opts = f.options.map((o, k) => h('label.opt', h('input', { type: 'radio', name, value: String(k) }), m(o)));
      return { el: h('fieldset.ans', { style: 'border:0;margin:0;padding:0' }, h('legend', { class: label ? 'soft' : 'sr', style: 'padding:0;margin-bottom:6px' }, label ? m(math(label)) : 'Choose an answer'), h('div.opts', opts)), read: () => opts.findIndex(o => o.firstChild.checked) + '' === '-1' ? '' : String(opts.findIndex(o => o.firstChild.checked)), text: v => v === '' ? '' : plain(f.options[+v]),
        mark: ok => opts.forEach(o => { o.classList.remove('ok', 'no'); if (o.firstChild.checked) o.classList.add(ok ? 'ok' : 'no'); }), lock: v => opts.forEach(o => { o.firstChild.disabled = v; }), focus() {}, key: null };
    }
    const box = h('input', { type: 'text', inputmode: f.type === 'num' && !f.simplest ? 'text' : 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': plain(label || HINT[f.type]) });
    box.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); onEnter?.(); } }); box.addEventListener('input', () => box.classList.remove('ok', 'no'));
    const keys = typeof KEYS[f.type] === 'function' ? KEYS[f.type](f) : KEYS[f.type];
    const row = h('div.keys', keys.map(k => h('button', { type: 'button', 'aria-label': `Insert ${k.trim()}`, onpointerdown: e => e.preventDefault(), onclick: () => { const a = box.selectionStart ?? box.value.length, b = box.selectionEnd ?? a; box.setRangeText(k, a, b, 'end'); box.focus(); } }, k.trim())));
    return { el: h('div.ans', label && m(math(label), 'div'), h('div.in', f.pre && h('span', f.pre), box, f.unit && m(f.unit)), row), read: () => box.value, text: v => v, mark: ok => { box.classList.toggle('ok', ok); box.classList.toggle('no', !ok); }, lock: v => { box.readOnly = v; row.hidden = v; }, focus: () => box.focus({ preventScroll: true }) };
  });
  return { el: h('div.answers', parts.map(p => p.el)), read: () => parts.map(p => p.read()), given: () => parts.map(p => p.text(p.read())).filter(Boolean).join('; '), mark: r => parts.forEach((p, i) => p.mark(r.fields[i].ok)), lock: v => parts.forEach(p => p.lock(v)), focus: () => (parts.find(p => p.read() === '') || parts[0]).focus() };
}
export const steps = list => h('ol.work', list.map(t => h('li', m(t))));
function scratch() {
  const c = h('canvas'), lines = []; let cur = null;
  const draw = () => { const r = c.getBoundingClientRect(), k = devicePixelRatio || 1; if (!r.width) return; c.width = r.width * k; c.height = r.height * k; const g = c.getContext('2d'); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 2.4; g.strokeStyle = getComputedStyle(c).color; for (const l of lines) { g.beginPath(); l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (l.length === 1) g.lineTo(l[0][0] + .1, l[0][1]); g.stroke(); } };
  const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); cur = [at(e)]; lines.push(cur); draw(); }); c.addEventListener('pointermove', e => { if (cur) { for (const x of e.getCoalescedEvents?.() || [e]) cur.push(at(x)); draw(); } }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { cur = null; });
  new ResizeObserver(draw).observe(c);
  return h('div.scratch', h('div.row', btn('Undo', () => { lines.pop(); draw(); }, 'sm quiet'), btn('Clear', () => { lines.length = 0; draw(); }, 'sm quiet'), h('span.soft.small', 'This is just for you. It is not saved.')), c);
}

// opts: {title, back, pick(history) → {skill, level}, daily}
export function practice(ctx, opts) {
  const { store } = ctx, page = h('div.page.narrow'), recent = []; let right = 0, done = 0, scratchOpen = false;
  const s = settings(store), count = () => answersOn(store, dateOf()).length;
  const top = h('div.runbar'), body = h('div.ask'); page.append(h('h1.sr', opts.title), top, body);
  function drawTop() {
    const c = count(), goal = s.goal; top.replaceChildren(h('a.btn.quiet.sm', { href: opts.back, 'aria-label': 'Stop practicing' }, icon('cross')), bar(c / goal, `${c} of ${goal} questions today`), h('span.num.nowrap', c >= goal ? h('b.right-t', `${c} today, goal met`) : `${c} of ${goal} today`));
  }
  function next() {
    const pick = opts.pick(recent), q = make(pick.skill, pick.level, `${Date.now()}-${Math.random()}`); recent.push(pick.skill);
    let hints = 0, saved = false, tries = 0, finished = false; const began = Date.now();
    const note = h('div', { 'aria-live': 'polite' }), hintBox = h('div.stack'), acts = h('div.row');
    const boxes = answerBoxes(q, () => finished ? next() : check());
    const save = ok => { if (saved) return; saved = true; done++; if (ok) right++;
      const at = Date.now(), d = dateOf(at); store.put({ id: `a:${at.toString(36)}${Math.random().toString(36).slice(2, 6)}`, at, d, skill: q.skill, level: q.level, x: plain(q.text), g: boxes.given(), r: plain(answersText(q)), ok, sec: Math.min(1800, Math.round((at - began) / 1000)), ...(hints ? { hint: hints } : {}), src: opts.daily ? 'daily' : 'skill', ...(q.fig ? { seed: q.seed, which: q.which } : {}) });
      const got = countPoints(store, d); if (got) toast(got === 1 ? 'You earned a point!' : `You earned ${got} points!`); drawTop(); if (count() === s.goal && opts.daily) toast('You met today’s goal.'); };
    const finish = () => { finished = true; boxes.lock(true); acts.replaceChildren(btn('Next question', next, 'go big'), btn('Stop here', () => stop(), 'quiet')); acts.firstChild.focus({ preventScroll: true }); };
    const showWork = () => { note.replaceChildren(h('div.say.tip', h('h3', 'How to do it'), steps(q.steps), h('p', 'Answer: ', h('b', m(answersText(q)))), h('p', h('a', { href: `#/skill/${q.skill}` }, `See the lesson: ${skillName(q.skill)}`)))); finish(); note.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    function check() {
      const res = grade(q, boxes.read());
      if (res.retry) { note.replaceChildren(h('div.say.tip', h('p', m(res.say)))); if (!res.fields.some(f => f.state === 'unreadable')) boxes.mark(res); return; }
      boxes.mark(res); tries++; const first = !saved; save(res.ok);
      if (res.ok) { note.replaceChildren(h('div.say.good', h('h3', icon('check'), first ? 'Correct' : 'You fixed it'), h('details', h('summary', 'See the steps'), steps(q.steps)))); finish(); return; }
      if (tries > 1) { showWork(); note.firstChild.prepend(h('h3', 'Not yet. Look at each step.')); note.firstChild.children[1].remove(); return; }
      note.replaceChildren(h('div.say.no', h('h3', icon('cross'), 'Not quite'), h('p', m(res.say || q.hints[0] || 'Check each step once more.'))));
      acts.replaceChildren(btn('Try again', () => { note.replaceChildren(); draw(); boxes.focus(); }, 'go big'), btn('Show me how', showWork)); note.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    const draw = () => acts.replaceChildren(...[btn('Check', check, 'go big'), hints < q.hints.length && btn(hints ? 'Another hint' : 'Hint', () => { hintBox.append(h('div.say.tip', h('p', m(q.hints[hints++])))); draw(); }, '', { icon: 'hint' }), btn('Scratch paper', () => { scratchOpen = !scratchOpen; pad.replaceChildren(...(scratchOpen ? [scratch()] : [])); }, '', { icon: 'pencil' })].filter(Boolean));
    const pad = h('div'); if (scratchOpen) pad.append(scratch());
    body.replaceChildren(h('div.row.between', h('a.soft.small', { href: `#/skill/${q.skill}` }, skillName(q.skill)), h('span.row.small.soft', 'Level', pips(q.level))), h('div.q', { math: q.text }), q.fig ? h('div', { svg: q.fig }) : '', boxes.el, hintBox, pad, note, acts); draw(); scrollTo(0, 0); if (matchMedia('(hover:hover)').matches) boxes.focus();
    page.current = q;
  }
  function stop() {
    if (!done) return ctx.go(opts.back); ctx.sync?.now();
    const c = count(); body.replaceChildren(h('div.stack', h('h2', `${right} of ${done} right this time`), h('p.soft', c >= s.goal ? `You answered ${c} questions today and met your goal.` : `You answered ${c} questions today. ${s.goal - c} more to reach your goal.`), h('div.row', btn('Keep going', next, 'go'), link('Done', opts.back)))); scrollTo(0, 0);
  }
  drawTop(); next(); return page;
}
export const dailyPractice = ctx => practice(ctx, { title: 'Daily practice', back: '#/', daily: true, pick: recent => { const skill = nextSkill(ctx.store, { recent }); return { skill, level: skillStats(ctx.store, skill).level }; } });
export const skillPractice = (ctx, skill, level) => practice(ctx, { title: skillName(skill), back: `#/skill/${skill}`, pick: () => ({ skill, level: +level || skillStats(ctx.store, skill).level }) });
