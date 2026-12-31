// Draws a practice sheet on paper-sized pages, with its key on a page of its own.
import { h, m, btn, link, icon, check, field, select, head, input } from '../ui.js';
import { label as math } from '../math/core.js';
import { sheet, customSheet } from '../content/sheets.js';
import { LESSONS } from '../content/lessons.js';
import { DAYS, WEEKS, week } from '../content/course.js';
import { SKILLS, TOPICS, skill } from '../content/skills.js';
import { fixList } from '../learn.js';

const choices = f => h('div.opts2', f.options.map((o, i) => h('span', `${'ABCDEFG'[i]}. `, m(o))));
function question(i) {
  const long = !i.fields && i.open || i.text.length > 330 || (i.fields?.[0]?.type === 'choice' && i.fields[0].options.join('').length > 220);
  return h('div', { class: `pq ${long ? 'wide' : ''}` }, h('b', `${i.n}.`), h('div', m(i.text), i.fig && h('div', { svg: i.fig }), (i.fields || []).filter(f => f.type === 'choice').map(f => h('div', f.label && m(math(f.label)), choices(f))),
    (i.fields || []).length > 1 && h('div', i.fields.filter(f => f.label && f.type !== 'choice').map(f => h('span.blank-line', m(math(f.label)), ' ________')))));
}
export function paper(s, { roomy } = {}) {
  const label = s.week ? `Week ${s.week} · ${s.name}` : 'Practice';
  return h('article', { class: `paper ${roomy ? 'roomy' : ''}` }, h('div.top-line', h('span', 'Name ______________________'), h('span', 'Date ____________'), h('span', label)), h('h1', s.title), h('p', { style: 'margin-top:3px' }, s.points ? `On your own. ${s.points} points.` : 'Work on your own paper. Number each answer.'.replace(roomy ? 'Work on your own paper. Number each answer.' : '\0', 'Show your work under each question.')),
    s.remember.map(id => h('div.remember', h('b', `${skill(id).name}. `), m(LESSONS[id].idea))),
    s.sections.map(x => [x.title && h('h2', x.title, x.note && h('small', x.note)), h('div', { class: `qs ${x.title === 'Warm-up' ? 'four' : ''}` }, x.items.map(question))]),
    h('div.foot', h('span', s.points ? 'Check every answer before you hand it in.' : 'Check with your tutor when you finish.'), h('span', s.week ? `W${String(s.week).padStart(2, '0')} ${s.name.slice(0, 3)}` : '', s.version > 1 && s.week ? ` · version ${s.version}` : '')));
}
export const keyPage = s => h('article.paper', h('div.top-line', h('span', 'Answer key'), h('span', s.week ? `Week ${s.week} · ${s.name}` : 'Practice')), h('h1', s.title), h('div.key', s.sections.map(x => [x.title && h('h3', x.title), h('ol', { style: 'padding:0;margin:0' }, x.items.map(i => h('li', h('b', `${i.n}.`), m(i.key))))])));

function viewer(ctx, back, bar, pages) {
  return h('div.sheetview', h('div.sheetbar.noprint', h('a.btn.sm', { href: back }, icon('left'), 'Back'), bar, h('span', { style: 'margin-left:auto' }), btn('Print', () => print(), 'go sm', { icon: 'print' })), pages);
}
export function weekSheet(ctx, n, d) {
  const id = `sheet:w${n}d${d}`, teacher = ctx.role === 'teacher', back = teacher ? `#/course/${n}` : '#/';
  if (n <= 3) { const src = `/sheets/week-${n}-day-${d + 1}.pdf`; return h('div.page', head(`Week ${n}, ${DAYS[d]}`, 'This is the original printed sheet.', link('Open the PDF', src, 'go', { target: '_blank', rel: 'noopener', icon: 'print' }), ['Back', back]), teacher && ctx.store.get(`key:w${n}d${d}`) ? h('section.stack', h('h2', 'Answer key'), h('ol.work', ctx.store.get(`key:w${n}d${d}`).items.map(t => h('li', m(t))))) : ''); }
  let row = ctx.store.get(id); let roomy = false, key = false;
  // The focus skills are fixed the first time a sheet is opened, so the key always matches the paper.
  if (!row?.version && teacher) { row = { ...row, version: 1, focus: fixList(ctx.store).filter(f => !f.fixed).slice(0, 6).map(f => f.skill) }; ctx.store.set(id, row); }
  if (!row?.version) return h('div.page', head(`Week ${n}, ${DAYS[d]}`, 'Your tutor prints this sheet for you.', null, ['Back', back]));
  const box = h('div'), draw = () => { const s = sheet(n, d, row.version, row.focus || []); box.replaceChildren(paper(s, { roomy }), ...(key ? [keyPage(s)] : [])); }; draw();
  return viewer(ctx, back, [h('b', `Week ${n}, ${DAYS[d]}`), check('Room to work', roomy, v => { roomy = v; draw(); }), teacher && check('Answer key', key, v => { key = v; draw(); }), teacher && btn('New questions', () => { row = { ...row, version: row.version + 1 }; ctx.store.set(id, row); draw(); }, 'sm')], box);
}
const made = { skills: [], count: 12, level: 0, seed: 1 };
export function printPage(ctx, first) {
  if (first && skill(first) && !made.skills.includes(first)) made.skills = [first];
  const box = h('div.stack'); const go = h('div.row');
  const draw = () => go.replaceChildren(btn(made.skills.length ? `Make the sheet with ${made.skills.length} skill${made.skills.length > 1 ? 's' : ''}` : 'Choose at least one skill', () => { made.seed = Math.floor(Math.random() * 1e6); ctx.go('#/print/sheet'); }, 'go big', { disabled: !made.skills.length }), made.skills.length ? btn('Clear', () => { made.skills = []; ctx.redraw(); }, 'quiet') : '');
  draw(); const fix = fixList(ctx.store).filter(f => !f.fixed);
  return h('div.page', head('Print a sheet', 'Choose skills and get a clean practice sheet with its own answer key.'),
    h('section.stack', h('div.formgrid', field('Questions', select([[8, '8'], [12, '12'], [16, '16'], [24, '24']], made.count, v => { made.count = +v; })), field('Level', select([[0, 'Starts easy, gets harder'], [1, 'Level 1'], [2, 'Level 2'], [3, 'Level 3']], made.level, v => { made.level = +v; })), fix.length ? btn('Pick the fix-up skills', () => { made.skills = fix.slice(0, 6).map(f => f.skill); ctx.redraw(); }) : ''), go),
    h('div.pickgrid', TOPICS.map((t, i) => h('section.panel.pick', { class: `k${i % 5}` }, h('h2', t.name), t.skills.map(k => check(k.name, made.skills.includes(k.id), v => { made.skills = v ? [...made.skills, k.id] : made.skills.filter(x => x !== k.id); draw(); }))))),
    h('section.stack', h('h2', 'Printable practice test'), h('p.soft', 'The full Grade 6 practice test and its key are PDFs in your project files. They stay off the website so the answers stay private.')));
}
export function customPage(ctx) {
  if (!made.skills.length) { ctx.go('#/print'); return h('div'); }
  let roomy = false, key = true; const box = h('div'), draw = () => { const s = customSheet({ ...made, title: made.skills.length === 1 ? skill(made.skills[0]).name : 'Practice' }); box.replaceChildren(paper(s, { roomy }), ...(key ? [keyPage(s)] : [])); }; draw();
  return viewer(ctx, '#/print', [check('Room to work', roomy, v => { roomy = v; draw(); }), check('Answer key', key, v => { key = v; draw(); }), btn('New questions', () => { made.seed++; draw(); }, 'sm')], box);
}
