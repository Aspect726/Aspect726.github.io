// Draws a practice sheet on paper-sized pages, with its key on a page of its own.
import { h, m, btn, link, icon, check, field, select, head, input } from '../ui.js';
import { label as math } from '../math/core.js';
import { sheet, fixPage, customSheet } from '../content/sheets.js';
import { LESSONS } from '../content/lessons.js';
import { DAYS, byTag, weekLabel, dayTopic } from '../content/course.js';
import { SKILLS, TOPICS, skill } from '../content/skills.js';
import { focus } from '../learn.js';

const choices = f => h('div.opts2', f.options.map((o, i) => h('span', `${'ABCDEFG'[i]}. `, m(o))));
function question(i) {
  const long = !i.fields && i.open || i.text.length > 330 || (i.fields?.[0]?.type === 'choice' && i.fields[0].options.join('').length > 220);
  return h('div', { class: `pq ${long ? 'wide' : ''}` }, h('b', `${i.n}.`), h('div', i.pts > 1 && h('span.pts', `[${i.pts}]`), m(i.text), i.fig && h('div', { svg: i.fig }), (i.fields || []).filter(f => f.type === 'choice').map(f => h('div', f.label && m(math(f.label)), choices(f))),
    (i.fields || []).length > 1 && h('div', i.fields.filter(f => f.label && f.type !== 'choice').map(f => h('span.blank-line', m(math(f.label)), ' ________')))));
}
const CHECKS = ['Read each question twice', 'Steps shown', 'Units written', 'Answers make sense'];
const line = (label, width) => h('span', `${label} `, h('i.rule', { style: `width:${width}` }));
export function paper(s, { roomy } = {}) {
  const label = s.week ? `Week ${s.week} · ${s.name}` : 'Practice', own = 'Work on your own paper and number each answer.';
  return h('article', { class: `paper ${roomy ? 'roomy' : s.week ? 'packet1' : ''}` }, h('div.top-line', line('Name', '2.3in'), line('Date', '1.1in'), h('span', label)), h('h1', s.title),
    h('p.how', s.note || (s.test ? `On your own. ${s.points} points.${s.points > 30 ? ' There is no time limit.' : ''} ${roomy ? '' : own}` : roomy ? 'Show your work under each question.' : s.week && s.day > 1 ? `About 30 minutes. ${own}` : own)),
    s.remember.map(id => h('div.remember', h('b', 'Remember. '), m(LESSONS[id].idea), ' ', h('b', 'Example. '), m(LESSONS[id].ex.q), ' ', m(LESSONS[id].ex.steps.join('  ·  ')))),
    s.sections.map(x => [x.title && h('h2', x.title, x.note && h('small', x.note)), h('div.qs', x.items.map(question))]),
    s.test ? h('div.foot', h('span', 'Check: read twice, steps shown, units written, answers make sense.'), h('b', line('Score', '.6in'), ` / ${s.points}`))
      : s.week ? h('div.hand', h('b', 'Before you hand it in'), h('div', CHECKS.map(t => h('span', h('i.box'), t))), h('div', line('Time started', '.9in'), line('Time finished', '.9in'), line('Checked by', '1.3in')))
        : h('div.foot', h('span', 'Check with your tutor when you finish.')),
    s.version > 1 && s.week ? h('p.ver', `Version ${s.version}`) : '');
}
export const keyPage = (s, steps = true) => h('article.paper', h('div.top-line', h('span', 'Answer key'), h('span', s.week ? `Week ${s.week} · ${s.name}` : 'Practice')), h('h1', s.title), h('div.key', s.sections.map(x => [x.title && h('h3', x.title), h('ol', { style: 'padding:0;margin:0' }, x.items.map(i => h('li', h('b', `${i.n}.`), h('div', m(i.key), i.pts > 1 && ` [${i.pts}]`, steps && i.steps?.length ? h('small', i.steps.map(t => h('span', m(t)))) : ''))))])));

// A long packet gets smaller gaps and pictures, so it still fits on one sheet, front and back.
const fit = box => requestAnimationFrame(() => { for (const el of box.querySelectorAll('.paper.packet1')) { el.classList.remove('tight'); if (el.offsetHeight > 1560) el.classList.add('tight'); } });
function viewer(ctx, back, bar, pages) {
  return h('div.sheetview', h('div.sheetbar.noprint', h('a.btn.sm', { href: back }, icon('left'), 'Back'), bar, h('span', { style: 'margin-left:auto' }), btn('Print', () => print(), 'go sm', { icon: 'print' })), pages);
}
// The finished PDFs: November's weeks and week 3 in `sheets`, and week 1 in `packets`.
export const pdfOf = (w, d) => d > 6 ? null : w.printed ? `/sheets/week-${w.tag.slice(1)}-day-${d + 1}.pdf` : w.files ? `/packets/week-1-day-${d + 1}.pdf` : null;
export const keyOf = (store, w, d) => store.get(`key:${w.tag}d${d}`)?.items;
// The sheet for a day, with its version and focus. The focus is fixed the first time the teacher opens it, so the key always matches the paper.
export function sheetOf(ctx, w, d, make = false) {
  const id = `sheet:${w.tag}d${d}`; let row = ctx.store.get(id);
  if (!row?.version && make) { row = { ...row, version: 1, focus: focus(ctx.store) }; ctx.store.set(id, row); }
  return row?.version ? d === 7 ? fixPage(row.version, row.focus) : sheet(w.n, d, row.version, row.focus || []) : null;
}
export function weekSheet(ctx, tag, d) {
  const w = byTag(tag), teacher = ctx.role === 'teacher', back = teacher ? `#/course/${tag}` : '#/', name = d === 7 ? 'Fix-up page' : DAYS[d], title = `${weekLabel(w)}, ${name}`, pdf = pdfOf(w, d);
  if (pdf) { const key = teacher && keyOf(ctx.store, w, d); return h('div.page', head(title, d < 7 ? dayTopic(w, d).title : '', link('Open the PDF', pdf, 'go', { target: '_blank', rel: 'noopener', icon: 'print' }), ['Back', back]), w.printed && h('p.soft', 'This is the original printed sheet. The site never changes it.'), key ? h('section.stack', h('h2', 'Answer key'), h('ol.plain', key.map(t => h('li', m(t))))) : ''); }
  if (!sheetOf(ctx, w, d, teacher)) return h('div.page', head(title, 'Your tutor prints this sheet for you.', null, ['Back', back]));
  let roomy = false, key = false; const id = `sheet:${w.tag}d${d}`, box = h('div'), draw = () => { const s = sheetOf(ctx, w, d); box.replaceChildren(paper(s, { roomy }), ...(key ? [keyPage(s)] : [])); fit(box); }; draw();
  const fresh = async () => { const row = ctx.store.get(id); await ctx.store.set(id, { ...row, version: row.version + 1, focus: focus(ctx.store) }); draw(); };
  return viewer(ctx, back, [h('b', title), check('Room to work', roomy, v => { roomy = v; draw(); }), teacher && check('Answer key', key, v => { key = v; draw(); }), teacher && btn('New questions', fresh, 'sm')], box);
}
// Every packet of a week in one print job, with the keys at the end.
export function weekPrint(ctx, tag) {
  const w = byTag(tag); let keys = true; const days = [0, 1, 2, 3, 4, 5, 6], box = h('div'), draw = () => { const all = days.map(d => sheetOf(ctx, w, d, true)); box.replaceChildren(...all.map(s => paper(s)), ...(keys ? all.map(s => keyPage(s)) : [])); fit(box); }; draw();
  return viewer(ctx, `#/course/${tag}`, [h('b', `${weekLabel(w)}, all seven days`), check('Answer keys at the end', keys, v => { keys = v; draw(); })], box);
}
const made = { skills: [], count: 12, level: 0, seed: 1 };
export function printPage(ctx, first) {
  if (first && skill(first) && !made.skills.includes(first)) made.skills = [first];
  const box = h('div.stack'); const go = h('div.row');
  const draw = () => go.replaceChildren(btn(made.skills.length ? `Make the sheet with ${made.skills.length} skill${made.skills.length > 1 ? 's' : ''}` : 'Choose at least one skill', () => { made.seed = Math.floor(Math.random() * 1e6); ctx.go('#/print/sheet'); }, 'go big', { disabled: !made.skills.length }), made.skills.length ? btn('Clear', () => { made.skills = []; ctx.redraw(); }, 'quiet') : '');
  draw(); const fix = focus(ctx.store, 6);
  return h('div.page', head('Print a sheet', 'Choose skills and get a clean practice sheet with its own answer key.'),
    h('section.stack', h('div.formgrid', field('Questions', select([[8, '8'], [12, '12'], [16, '16'], [24, '24']], made.count, v => { made.count = +v; })), field('Level', select([[0, 'Starts easy, gets harder'], [1, 'Level 1'], [2, 'Level 2'], [3, 'Level 3']], made.level, v => { made.level = +v; })), fix.length ? btn('Pick the fix-up skills', () => { made.skills = fix; ctx.redraw(); }) : ''), go),
    h('div.pickgrid', TOPICS.map((t, i) => h('section.panel.pick', { class: `k${i % 5}` }, h('h2', t.name), t.skills.map(k => check(k.name, made.skills.includes(k.id), v => { made.skills = v ? [...made.skills, k.id] : made.skills.filter(x => x !== k.id); draw(); }))))),
    h('section.stack', h('h2', 'Printable practice test'), h('p.soft', 'The full Grade 6 practice test and its key are PDFs in your project files. They stay off the website so the answers stay private.')));
}
export function customPage(ctx) {
  if (!made.skills.length) { ctx.go('#/print'); return h('div'); }
  let roomy = false, key = true; const box = h('div'), draw = () => { const s = customSheet({ ...made, title: made.skills.length === 1 ? skill(made.skills[0]).name : 'Practice' }); box.replaceChildren(paper(s, { roomy }), ...(key ? [keyPage(s)] : [])); }; draw();
  return viewer(ctx, '#/print', [check('Room to work', roomy, v => { roomy = v; draw(); }), check('Answer key', key, v => { key = v; draw(); }), btn('New questions', () => { made.seed++; draw(); }, 'sm')], box);
}
