// The interactive report for the printed practice test.
import { h, m, icon, stat, panel, seg, empty, points, btn, link, toast } from '../ui.js';
import { bars } from '../charts.js';
import { QUESTIONS, PARTS, TEST_TOPICS, CAUSES } from '../content/test.js';
import { skillName } from '../content/skills.js';
import { testReport, pct, settings, dateOf } from '../learn.js';
import { getFile } from '../data/sync.js';

const urls = new Map();
export async function picture(ctx, name) {
  if (urls.has(name)) return urls.get(name);
  const bytes = await getFile(ctx.store, ctx.sync, name); if (!bytes) return null;
  const url = URL.createObjectURL(new Blob([bytes], { type: name.endsWith('.png') ? 'image/png' : 'image/jpeg' })); urls.set(name, url); return url;
}
export function saveMark(store, n, patch) { const old = store.get(`mark:${n}`) || {}; const p = store.set(`mark:${n}`, { ...old, ...patch }); if (!store.get('settings')?.testDate) store.set('settings', { testDate: dateOf() }); return p; }

function question(ctx, q, mark, teacher, moved) {
  const box = h('section.panel', { id: 'question' }), lost = mark ? q.points - mark.score : 0;
  const img = mark?.img && h('img.scan', { alt: `Scan of question ${q.n}`, hidden: true }); if (img) picture(ctx, mark.img).then(u => { if (u) { img.src = u; img.hidden = false; } }).catch(() => {});
  const set = patch => saveMark(ctx.store, q.n, patch).then(moved);
  box.append(h('div.stack',
    h('div.row.between', h('div', h('h2', `${q.n}. ${q.label}`), h('p.soft.small', TEST_TOPICS.find(t => t.id === q.topic).name)), teacher
      ? h('div.stepper', h('button', { type: 'button', 'aria-label': 'Half a point less', disabled: !mark || mark.score <= 0, onclick: () => set({ score: Math.max(0, (mark?.score ?? q.points) - .5) }) }, '−'), h('b.num', mark ? `${points(mark.score)} of ${q.points}` : `? of ${q.points}`), h('button', { type: 'button', 'aria-label': 'Half a point more', disabled: mark?.score >= q.points, onclick: () => set({ score: Math.min(q.points, (mark?.score ?? 0) + .5) }) }, '+'))
      : mark && h('b.num', { style: 'font-size:20px' }, `${points(mark.score)} of ${q.points}`)),
    teacher && !mark && h('div.row', btn('Full points', () => set({ score: q.points, checked: true })), btn('No points', () => set({ score: 0 }))),
    img, mark && (mark.said || mark.right) && h('div.watch', h('div', h('h3', teacher ? 'Student’s answer' : 'What you wrote'), h('p', m(mark.said || ''))), h('div', h('h3', 'Correct answer'), h('p', m(mark.right || '')))),
    (mark?.causes || []).map(c => h('p', h('span', { class: `tag ${c.cause === 'teach' ? 'gold' : ''}` }, `${CAUSES.find(x => x.id === c.cause)?.name}, −${points(c.points)}`), ' ', m(c.note || ''))),
    teacher && mark?.note && h('p.small', h('b', 'Worth a look: '), m(mark.note)),
    teacher && mark && lost > 0 && h('div.row', h('span.soft.small', 'Why were the points lost?'), CAUSES.map(c => { const on = (mark.causes || []).some(x => x.cause === c.id); return h('button', { type: 'button', class: 'btn sm', 'aria-pressed': String(on), style: on ? 'border-color:var(--blue);background:var(--blue-wash)' : '', onclick: () => { const rest = (mark.causes || []).filter(x => x.cause !== c.id), next = on ? rest : [...rest, { cause: c.id, points: 0, note: '' }], fixed = next.reduce((t, x) => t + x.points, 0); if (!on) next.at(-1).points = Math.max(.5, lost - fixed); set({ causes: next }); } }, c.name); })),
    lost > 0 && h('div.row', h('span.soft.small', 'Practice:'), (mark.skills?.length ? mark.skills : q.skills).map(s => h('a', { href: `#/skill/${s}` }, skillName(s)))),
    teacher && mark && h('label.check', h('input', { type: 'checkbox', checked: Boolean(mark.checked), onchange: e => set({ checked: e.target.checked }) }), 'I checked this score')));
  return box;
}
export function reportView(ctx, open) {
  const teacher = ctx.role === 'teacher', wrap = h('div.stack', { style: 'gap:30px' }); let pickN = open && QUESTIONS[open - 1] ? open : null, filter = 'all';
  function draw(keep) {
    const r = testReport(ctx.store); if (!r.count && !teacher) return wrap.replaceChildren(empty('The report shows up here after your test is graded.'));
    const lost = r.done.filter(q => r.marks.get(q.n).score < q.points), shown = filter === 'lost' ? lost : filter === 'all' ? QUESTIONS : filter === 'check' ? r.done.filter(q => !r.marks.get(q.n).checked) : QUESTIONS.filter(q => q.topic === filter);
    if (!keep && pickN == null) pickN = (lost[0] || r.done[0] || QUESTIONS[0]).n;
    const move = d => { const i = shown.findIndex(q => q.n === pickN), t = shown[i < 0 ? 0 : i + d]; if (t) { pickN = t.n; draw(true); } };
    const y = scrollY;
    wrap.replaceChildren(...[
      r.count ? h('div.stats', stat('Score so far', `${points(r.got)} of ${r.of}`, pct(r.got / r.of)), stat('Questions graded', `${r.count} of ${QUESTIONS.length}`, r.parts.filter(p => p.graded).length ? `Parts ${r.parts.filter(p => p.graded).map(p => p.n).join(', ')} done` : ''), stat('Points lost', points(r.of - r.got), `on ${lost.length} questions`), teacher && stat('Left to check', String(r.unchecked), r.unchecked ? 'scores to look over' : 'all checked')) : h('p.soft', 'Grade by tapping a question below, or import a marks file made from the scans.'),
      r.count ? h('div.cols', panel('By part', bars(r.parts.filter(p => p.count).map(p => ({ name: `Part ${p.n}`, x: p.got / p.of, value: pct(p.got / p.of), note: `${points(p.got)} of ${p.of}` })))), panel('Why points were lost', Object.keys(r.causes).length ? bars(CAUSES.filter(c => r.causes[c.id]).map(c => ({ name: c.name, x: r.causes[c.id] / Math.max(...Object.values(r.causes)), value: points(r.causes[c.id]), note: c.say }))) : h('p', 'Nothing lost.'))) : '',
      r.count ? panel('By topic', bars(r.topics.map(t => ({ name: TEST_TOPICS.find(x => x.id === t.topic).name, x: t.got / t.of, value: pct(t.got / t.of), note: `${points(t.got)} of ${t.of}` })))) : '',
      h('section.stack', h('div.row.between', h('h2', 'Every question'), h('div.row', h('label.row.small.soft', 'Show ', h('select', { style: 'width:auto', onchange: e => { filter = e.target.value; pickN = null; draw(); } }, [['all', 'All questions'], ['lost', 'Points lost'], ...(teacher ? [['check', 'Left to check']] : []), ...TEST_TOPICS.map(t => [t.id, t.name])].map(([v, t]) => h('option', { value: v, ...(v === filter ? { selected: true } : {}) }, t)))))),
        shown.length ? PARTS.filter(p => shown.some(q => q.part === p.n)).map(p => h('div.stack.tight', h('h3.small.soft', `Part ${p.n}: ${p.title}`), h('div.qgrid', shown.filter(q => q.part === p.n).map(q => { const k = r.marks.get(q.n); return h('button', { type: 'button', class: `qcell ${!k ? 'none' : k.score >= q.points ? 'full' : 'lost'}`, 'aria-current': q.n === pickN ? 'true' : null, 'aria-label': `Question ${q.n}, ${k ? `${points(k.score)} of ${q.points}` : 'not graded'}`, onclick: () => { pickN = q.n; draw(true); document.getElementById('question')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } }, String(q.n), h('small', k ? `${points(k.score)}/${q.points}` : q.points)); })))) : empty('Nothing to show here.')),
      (r.marks.get(pickN) || teacher) && pickN ? h('div.stack', question(ctx, QUESTIONS[pickN - 1], r.marks.get(pickN), teacher, () => draw(true)), h('div.row.between', btn('Previous', () => move(-1), '', { icon: 'left' }), btn('Next', () => move(1)))) : ''
    ].filter(Boolean)); if (keep) scrollTo(0, y);
  }
  draw(); if (pickN === open) setTimeout(() => document.getElementById('question')?.scrollIntoView({ block: 'start' }), 60); return wrap;
}
