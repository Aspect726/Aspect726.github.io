// The teacher portal.
import { h, m, icon, head, panel, link, btn, empty, day, fullDay, n, points, toast, seg, table, field, input, select, check, confirm, dialog, download, readFile, time } from '../ui.js';
import { TOPICS, skillName, skill } from '../content/skills.js';
import { PARTS, partPoints, TOTAL } from '../content/test.js';
import { WEEKS, EARLIER, DAYS, byTag, week as courseWeek, weekLabel, dayTopic, READY_BY, addDays, daysBetween } from '../content/course.js';
import { weekRow, settings, phase, weekNow, answersOn, answers, dateOf, allStats, pointsFor, testReport, plan, pct, scores, allAnswers } from '../learn.js';
import { facts, saturday, writing } from '../weekly.js';
import { weekName } from './weekly.js';
import { packets, owed, setMiss, setAway, clearPacket, note as momNote, notesToSend, undecided, isPacket, SAY } from '../packets.js';
import { pdfOf, sheetOf } from './sheetview.js';
import { stateTag, present } from './lesson.js';
import { reportView } from './report.js';
import { answerRow } from './progress.js';
import { importText, exportAll } from '../data/transfer.js';
import { changeLogin, changeToken, checkToken, remember } from '../data/session.js';
import { passwordProblem, suggestPassword } from '../data/crypto.js';
import { tokenSteps } from './gate.js';
import { setLook } from '../worlds.js';

const save = (ctx, patch) => ctx.store.set('settings', { ...settings(ctx.store), ...patch });
export const openAsks = store => store.list('ask:').filter(a => a.state === 'open');

// Everything that waits for the teacher, most pressing first.
function todoList(ctx, all) {
  const { store } = ctx, s = settings(store), d = dateOf(), r = testReport(store), recent = facts(store, addDays(saturday(d), -7));
  return [
    ...openAsks(store).map(a => h('div.item.wrap', icon('rewards'), h('span.grow', h('b', `Wants: ${a.name}`), h('span.soft', `${n(a.cost, 'point')}, asked ${day(a.d)}`)), btn('Yes', async () => { await store.put({ ...a, state: 'given' }); store.add('ledger', { points: -a.cost, why: a.name, d }); toast('Points used.'); ctx.redraw(); }, 'go sm'), btn('Not yet', async () => { await store.put({ ...a, state: 'no' }); ctx.redraw(); }, 'sm'))),
    ...undecided(all).map(p => h('div.item.wrap', icon('pencil'), h('span.grow', h('b', p.state === 'owed' ? `${p.name}’s packet is not finished` : `${p.name}’s packet was finished late`), h('span.soft', `Week ${p.week}, due ${day(p.due)}. What happened?`)), btn('He missed it', async () => { await setMiss(store, p, true); toast(s.missCost ? `Missed. ${n(s.missCost, 'point')} taken away.` : 'Marked as missed.'); ctx.redraw(); }, 'sm'), btn('Done on time', async () => { await store.set(`packet:${p.id}`, { miss: false, done: p.due }); ctx.redraw(); }, 'sm'), btn('Sick or away', async () => { await setAway(store, p); toast('Excused. No points lost.'); ctx.redraw(); }, 'quiet sm'))),
    ...notesToSend(store, all).map(x => h('div.item.wrap', icon('work'), h('span.grow', h('b', `${all.filter(p => p.week === x.n && p.miss).length} missed packets in week ${x.n}`), h('span.soft', 'Time for a note to Mom. It is written and ready to copy.')), btn('See the note', () => noteForm(ctx, all, x), 'go sm'))),
    ...all.filter(p => p.state === 'done').map(p => h('div.item.wrap', icon('check'), h('span.grow', h('b', `Check ${p.name}’s packet`), h('span.soft', `${p.title}. Finished ${day(p.finished)}.`)), btn('Add the score', () => sheetScore(ctx, byTag(p.tag), p.d), 'go sm'))),
    r.unchecked && h('a.item', { href: '#/tests' }, icon('test'), h('span.grow', h('b', `Check ${n(r.unchecked, 'test score')}`), h('span.soft', 'Look over the graded questions before you share the report.')), icon('right')),
    !allAnswers(store).length && h('a.item', { href: '#/settings' }, icon('up'), h('span.grow', h('b', 'Bring in earlier work'), h('span.soft', 'Import your file with old answers, scores and the test report.')), icon('right')),
    !recent.empty && h('a.item', { href: `#/reports/${recent.first}` }, icon('work'), h('span.grow', h('b', `Report for ${weekName(recent.first)}`), h('span.soft', writing(store, recent.first).length ? 'Ready to print or save.' : 'Ready to print. Nobody has written on it yet.')), icon('right'))
  ].filter(Boolean);
}
export function testsPage(ctx, tab = 'report') {
  const open = +/^q(\d+)$/.exec(tab)?.[1] || null; if (open) tab = 'report';
  const { store } = ctx, s = settings(store), views = { report: () => [
    h('div.row', check('Student can see the report', s.shareReport, v => { save(ctx, { shareReport: v }); toast(v ? 'The report is shared.' : 'The report is hidden.'); }), btn('Import marks', () => importFile(ctx), '', { icon: 'up' }), testReport(store).unchecked ? btn('Mark all as checked', async () => { if (await confirm('Mark every score as checked?', 'Do this after you have looked them over. You can still change any score.', 'Mark all')) { await store.put(...store.list('mark:').filter(k => !k.checked).map(k => ({ ...k, checked: true }))); ctx.redraw(); } }, 'quiet') : ''),
    reportView(ctx, open)],
  plan: () => [h('p.soft', 'Check off each part when it is finished. The student sees which part is next.'), h('ul.list', PARTS.map(p => h('li', h('div.item', check('', s.partsDone.includes(p.n), v => { save(ctx, { partsDone: v ? [...settings(store).partsDone, p.n].sort() : settings(store).partsDone.filter(x => x !== p.n) }); }), h('span.grow', h('b', `Part ${p.n}: ${p.title}`), h('span.soft', `Questions ${p.first} to ${p.last}, ${partPoints(p.n)} points`))))),),
    panel('How to grade from scans', h('ol.howto', h('li', 'Scan or photograph the finished pages.'), h('li', 'Send them to Claude in your project and ask for the test to be graded.'), h('li', 'Claude gives you a marks file with each score, the reasons, and pictures of the work.'), h('li', 'Press “Import marks” on the Report tab, then look over the scores.')), h('p.soft', { style: 'margin-top:14px' }, 'You can also grade by hand: open a question on the Report tab and set the score.'))],
  scores: () => { const list = scores(store).filter(x => x.id !== 'test').reverse(); return [h('div.row', btn('Add a score', () => scoreForm(ctx), 'go')), list.length ? panel('', table(['Date', 'What', 'Kind', { t: 'Score', n: 1 }, { t: 'Percent', n: 1 }, ''], list.map(x => [day(x.d), h('span', x.title, x.note && h('span.soft.small', { style: 'display:block' }, x.note)), x.kind || 'Test', x.missing ? 'Missing' : `${points(x.score)} of ${points(x.max)}`, pct(x.pct), btn('Edit', () => scoreForm(ctx, store.get(x.id)), 'quiet sm')]))) : empty('No scores yet. Add a weekly check, a paper sheet or any other test.')]; } };
  return h('div.page', head('Tests', `Grade 6 practice test, ${TOTAL} points, and every other score.`, seg([['report', 'Report'], ['plan', 'Parts'], ['scores', 'Other scores']], tab, v => ctx.go(`#/tests/${v}`), 'Show')), views[tab] ? views[tab]() : views.report());
}
function scoreForm(ctx, row) {
  const f = { title: input({ value: row?.title || '', required: true, placeholder: 'Weekly check, week 3' }), kind: select([['Weekly check', 'Weekly check'], ['Paper sheet', 'Paper sheet'], ['Test', 'Test'], ['Quiz', 'Quiz'], ['Other', 'Other']], row?.kind || 'Weekly check'), d: input({ type: 'date', value: row?.d || dateOf(), required: true }), score: input({ type: 'number', step: '.5', min: '0', value: row ? String(row.score) : '', required: true }), max: input({ type: 'number', step: '.5', min: '1', value: row ? String(row.max) : '21', required: true }), note: h('textarea', { placeholder: 'What to remember about it' }) }; f.note.value = row?.note || '';
  const form = h('form.stack', field('Name', f.title), h('div.formgrid', field('Kind', f.kind), field('Date', f.d)), h('div.formgrid', field('Score', f.score), field('Out of', f.max)), field('Note, only for you', f.note));
  dialog(row ? 'Edit score' : 'Add a score', form, close => [btn('Save', async () => { if (!form.reportValidity()) return; if (+f.score.value > +f.max.value) { toast('The score is higher than the total.'); return; } const v = { title: f.title.value.trim(), kind: f.kind.value, d: f.d.value, score: +f.score.value, max: +f.max.value, missing: false, note: f.note.value.trim() }; if (row) await ctx.store.set(row.id, v); else ctx.store.add('score', v); close(); ctx.redraw(); }, 'go'), btn('Cancel', close), row && btn('Delete', async () => { close(); if (await confirm('Delete this score?', row.title, 'Delete', 'bad')) { await ctx.store.remove(row.id); ctx.redraw(); } }, 'quiet bad')]);
}
async function importFile(ctx) {
  const text = await readFile(); if (!text) return;
  try { const r = await importText(ctx.store, text); toast(r.say); ctx.sync?.now(); ctx.redraw(); } catch (e) { dialog('That file did not work', h('p', e.message), close => [btn('Close', close, 'go')]); }
}

function noteForm(ctx, all, w) {
  const text = h('textarea', { rows: '11' }); text.value = momNote(all, w); const count = all.filter(p => p.week === w.n && p.miss).length;
  dialog('A note to Mom', h('div.stack', h('p.soft', 'Change anything you like. Copy it into a text or an email. The website never sends it by itself.'), text), close => [
    btn('Copy and mark as sent', async () => { try { await navigator.clipboard.writeText(text.value); } catch { text.select(); toast('Copy the note by hand, then press this again.'); return; } await ctx.store.set(`week:${w.tag}`, { told: dateOf(), toldAt: count }); close(); toast('Copied. Paste it into your message.'); ctx.redraw(); }, 'go'),
    btn('Skip it this time', async () => { await ctx.store.set(`week:${w.tag}`, { toldAt: count }); close(); ctx.redraw(); }, 'quiet'), btn('Cancel', close)]);
}
// The week the teacher most likely wants: this one, or the next one before the course or in a week off.
const homeWeek = (s, d = dateOf()) => { const now = weekNow(s, d); return now ? courseWeek(now.week) : WEEKS.find(w => plan(s)[w.n].last >= d) || WEEKS.at(-1); };
const weekState = (ctx, w, all) => { const { store } = ctx, dates = plan(settings(store))[w.n], d = dateOf(), mine = all.filter(p => p.tag === w.tag); return { dates, now: dates.first <= d && dates.last >= d, past: weekRow(store, w).done || dates.last < d, owes: mine.filter(p => p.state === 'owed').length, got: mine.filter(p => p.finished || p.away).length, of: mine.length }; };
// All 13 weeks, always at the top. One click opens any of them.
function weekPicker(ctx, tag, all) {
  const picker = h('nav.weekpick', { 'aria-label': 'Weeks' }, WEEKS.map(w => { const x = weekState(ctx, w, all), say = `Week ${w.n}: ${w.title}, ${day(x.dates.first)}${x.now ? ', this week' : x.past ? ', done' : ''}${x.owes ? `, ${n(x.owes, 'packet')} owed` : ''}`;
    return h('a', { href: `#/course/${w.tag}`, title: say, 'aria-label': say, 'aria-current': w.tag === tag ? 'page' : null, class: `${x.now ? 'now' : ''} ${x.past ? 'past' : ''}` }, h('b', String(w.n)), h('span', x.now ? 'Now' : day(x.dates.first)), x.owes ? h('i') : ''); }));
  // On a phone the row scrolls, so start at the open week.
  requestAnimationFrame(() => { const on = picker.querySelector('[aria-current]'); if (on) picker.scrollLeft = on.offsetLeft - picker.clientWidth / 2 + on.offsetWidth / 2; }); return picker;
}
export function coursePage(ctx, tag) {
  const { store } = ctx, s = settings(store), all = packets(store);
  if (tag !== 'all') return weekPage(ctx, tag);
  return h('div.page', head('All weeks', `January to April, ending ${fullDay(plan(s)[WEEKS.length].last)}.`, null, ['This week', '#/']),
    h('ol.weekcards', WEEKS.map(w => { const x = weekState(ctx, w, all); return h('li', h('a', { href: `#/course/${w.tag}`, class: x.now ? 'now' : x.past ? 'past' : '' }, h('span.soft.small', `Week ${w.n}, ${day(x.dates.first)} to ${day(x.dates.last)}`), h('b', w.title), h('span.small', x.now ? 'This week' : x.past ? 'Done' : 'Coming up', x.dates.first <= dateOf() ? `. ${x.got} of ${x.of} packets finished` : ''))); })),
    h('details.extra', h('summary', 'The two weeks from November'), h('ul.list', EARLIER.map(w => h('li', h('a.item', { href: `#/course/${w.tag}` }, h('span.grow', h('b', w.title)), icon('right')))))));
}
// One week, one row for each day. This is also the teacher's home page.
export function weekPage(ctx, tag) {
  const { store } = ctx, s = settings(store), home = !tag, w = tag ? byTag(tag) : homeWeek(s); if (!w) return h('div.page', head('There is no such week', '', null, ['This week', '#/']));
  tag = w.tag; const d = dateOf(), dates = w.earlier ? null : plan(s)[w.n], row = weekRow(store, w), key = `week:${tag}`, all = packets(store), mine = all.filter(p => p.tag === tag), stats = allStats(store), todo = home ? todoList(ctx, all) : [], owes = owed(all);
  const note = h('textarea', { placeholder: 'What went well, what to come back to', onchange: e => { store.set(key, { note: e.target.value }); toast('Saved.'); } }); note.value = row.note || '';
  const slides = input({ type: 'url', value: row.slides || '', placeholder: 'https://claude.ai/…', onchange: e => { const v = e.target.value.trim(); if (v && !/^https:\/\//.test(v)) { toast('Paste the whole link, starting with https://.'); return; } store.set(key, { slides: v }); toast('Saved.'); ctx.redraw(); } });
  const line = (date, title, text, state, buttons, on) => h('li', { class: on ? 'on' : '' }, h('div.when', h('b', title), h('span', on ? 'Today' : date ? day(date) : '')), h('div.what', h('b', text[0]), h('span.soft', text[1])), h('div.state', state), h('div.acts', buttons));
  const dayRow = i => { const sc = store.get(`score:${tag}d${i}`), p = mine.find(x => x.d === i), t = dayTopic(w, i), test = i === w.test || (w.earlier && i === 6), teach = i < 2 && !test && t.skills.length && !w.exam, due = dates && addDays(dates.first, i), name = test ? 'Test' : i < 2 ? w.exam ? 'Practice test' : 'Lesson' : 'Packet';
    const mark = p && p.state !== 'later' ? h('button', { type: 'button', class: `tag ${p.miss ? 'gold' : { checked: 'good', done: 'blue', owed: 'gold', today: 'blue' }[p.state] || ''}`, title: 'Change this', 'aria-label': `${p.miss ? 'Missed' : SAY[p.state]}. Change this`, onclick: () => packetForm(ctx, p) }, p.miss ? (p.finished ? 'Late' : 'Missed') : SAY[p.state]) : '';
    return line(due, DAYS[i], [t.title, name], [mark, sc && h('b.num', sc.missing ? 'Not done' : `${points(sc.score)} of ${points(sc.max)}`)], [(!due || due <= d) && btn(sc ? 'Edit score' : 'Add score', () => sheetScore(ctx, w, i), 'quiet sm'), teach && btn('Teach', () => present(t.skills, t.title), 'sm', { icon: 'show' }), link(test ? 'Open test' : i < 2 ? 'Open sheet' : 'Open packet', `#/print/week/${tag}/${i}`, due === d ? 'go sm' : 'sm')], due === d); };
  const rows = DAYS.map((_, i) => dayRow(i));
  if (w.files) rows.unshift(line(dates && addDays(dates.first, -1), 'Friday', ['Start packet', 'Warm-up before week 1'], '', [link('Open packet', '/packets/start-packet.pdf', dates && addDays(dates.first, -1) === d ? 'go sm' : 'sm', { target: '_blank', rel: 'noopener' })], dates && addDays(dates.first, -1) === d));
  if (tag === 'w3') rows.push(line(null, 'Extra', ['Fix-up page', 'Two questions a day on weeks 1 and 2'], '', [link('Open page', `#/print/week/${tag}/7`, 'sm')]));
  const skills = [...new Set([...w.lessons, w.wed, w.thu].filter(Boolean).flatMap(l => l.skills))], recap = [...new Set((w.recap || []).concat(w.five || []))], today = answersOn(store, d).length, show = 3;
  const prev = WEEKS[w.n - 2], next = WEEKS[w.n], soon = dates && dates.first > d ? daysBetween(d, dates.first) : 0;
  return h('div.page.weekpage', h('div.row.between', todo.length ? btn(`${n(todo.length, 'thing')} ${todo.length === 1 ? 'needs' : 'need'} you`, () => document.getElementById('todo').scrollIntoView({ behavior: 'smooth' }), 'gold sm') : h('b', 'Choose a week'), h('a', { href: '#/course/all' }, 'See all weeks with names')), weekPicker(ctx, tag, all),
    h('section.week', h('header', h('div', h('p.soft', w.earlier ? 'From November' : `${day(dates.first)} to ${day(dates.last)}${dates.first <= d && dates.last >= d ? ', this week' : soon ? `, starts ${soon === 1 ? 'tomorrow' : `in ${soon} days`}` : ''}`), h('h1', `${weekLabel(w)}: ${w.title}`)),
        h('div.row', row.slides && link('Slides', row.slides, '', { target: '_blank', rel: 'noopener', icon: 'show' }), !w.printed && !w.files && link('Print the week', `#/print/week/${tag}/all`, '', { icon: 'print' }))),
      h('ol.days', rows),
      home && h('p.soft.weekfoot', `Online today: ${today} of ${s.goal} questions. Prize points: ${points(pointsFor(store).balance)}.${owes.length ? ` Packets owed: ${owes.map(p => p.week === w.n ? p.name : `${p.name} of week ${p.week}`).join(', ')}.` : ''}`)),
    todo.length ? h('section.todo', { id: 'todo' }, h('h2', `Needs you (${todo.length})`), h('ul.list', todo.slice(0, show).map(t => h('li', t))), todo.length > show ? h('details', h('summary', `Show ${todo.length - show} more`), h('ul.list', todo.slice(show).map(t => h('li', t)))) : '') : null,
    h('details.extra', h('summary', 'Skills, slides link, notes and week off'), h('div.stack', h('p', m(w.goal)),
      h('div', h('h3', 'Skills this week'), h('ul.chips', skills.map(k => h('li', h('a', { href: `#/skill/${k}` }, skillName(k), ' ', stateTag(stats.get(k).state)))))), recap.length ? h('p.soft', h('b', 'Comes back this week: '), recap.map(skillName).join(', '), '.') : '',
      field('Link to the slides', slides), field('Your notes', note),
      !w.earlier && h('div.row', btn(row.done ? 'Mark as not done' : 'Mark as done', async () => { await store.set(key, { done: !row.done }); ctx.redraw(); }, 'sm'), btn('Take a week off first', async () => { if (await confirm('Take a week off?', `Week ${w.n} and every week after it move one week later.`, 'Move them')) { await save(ctx, w.n === 1 ? { begin: addDays(s.begin, 7) } : { off: [...s.off, dates.first] }); ctx.redraw(); } }, 'quiet sm')))),
    !w.earlier && h('div.row.between', prev ? link(`Week ${prev.n}`, `#/course/${prev.tag}`, 'quiet', { icon: 'left' }) : h('span'), next && link(`Week ${next.n}`, `#/course/${next.tag}`, 'quiet', { icon: 'right' })));
}
// The start date and what the student sees. This lives in Settings.
function coursePanel(ctx) {
  const s = settings(ctx.store), today = dateOf(), end = plan(s)[WEEKS.length].last;
  const start = input({ type: 'date', value: s.begin, onchange: e => { const v = e.target.value; if (!v) return; const wd = new Date(`${v}T12:00:00Z`).getUTCDay(), sat = wd === 6 ? v : addDays(v, 6 - wd); save(ctx, { begin: sat, off: s.off.filter(x => x > sat) }).then(ctx.redraw); if (sat !== v) toast(`Weeks start on Saturday, so this moved to ${day(sat)}.`); } });
  return panel('Weeks', h('div.formgrid', field('Week 1 starts', start, `The last week ends ${fullDay(end)}.`), field('Student view', select([['auto', today < s.begin ? `Practice test now, lessons from ${day(s.begin)}` : 'Lessons and packets'], ['test', 'Always the practice test'], ['course', 'Always the lessons']], s.phase, v => { save(ctx, { phase: v }); toast('Changed what the student sees.'); }))),
    daysBetween(READY_BY, end) > 2 && h('p.banner', { style: 'margin-top:14px' }, 'The last week ends after the start of April, so the final check may come too late.'));
}
function packetForm(ctx, p) {
  const { store } = ctx, s = settings(store), act = (label, text, f) => h('li', h('button.item', { type: 'button', style: 'text-align:left;border:0;background:none', onclick: async () => { await f(); d.close(); ctx.redraw(); } }, h('span.grow', h('b', label), h('span.soft', text))));
  const d = dialog(`${p.name}, week ${p.week}`, h('ul.list', act('Finished on time', 'No points lost.', () => store.set(`packet:${p.id}`, { done: p.due, miss: false, away: false }).then(() => setMiss(store, p, false))), act('Missed', s.missCost ? `Takes away ${n(s.missCost, 'point')}. He still has to finish it.` : 'He still has to finish it.', () => setMiss(store, p, true)), act('Finished today', 'If it was late, decide if it counts as missed.', () => store.set(`packet:${p.id}`, { done: dateOf() })), act('Sick or away', 'Excused, with no points lost.', () => setAway(store, p)), act('Clear it', 'Start over, as if nothing was marked.', () => clearPacket(store, p))), close => [btn('Cancel', close)]);
}
// A score for a sheet. The questions he missed tell the next packets what to fix.
function sheetScore(ctx, w, i) {
  const { store } = ctx, id = `score:${w.tag}d${i}`, sc = store.get(id), sh = pdfOf(w, i) ? null : sheetOf(ctx, w, i, true), items = sh ? sh.sections.flatMap(x => x.items) : w.questions?.[i], points0 = items?.reduce((t, x) => t + (x.pts || 0), 0), total = sc?.max || points0 || items?.length || (i === 6 ? 21 : i < 2 ? 27 : 29), p = store.get(`packet:${w.tag}d${i}`), due = w.earlier ? null : addDays(plan(settings(store))[w.n].first, i), test = i === w.test || (w.earlier && i === 6);
  const score = input({ type: 'number', step: '.5', min: '0', value: sc ? String(sc.score) : '' }), max = input({ type: 'number', step: '.5', min: '1', value: String(total) }), date = input({ type: 'date', value: sc?.d || p?.done || (due && due < dateOf() ? due : dateOf()) }), missed = input({ value: (sc?.missed || []).join(', '), placeholder: 'For example 3, 7, 12', inputmode: 'numeric' }), helped = h('p.soft.small');
  const skillAt = k => items?.[k - 1]?.skill, worth = k => items?.[k - 1]?.pts || 1, top = items?.length || 0, read = () => [...new Set((missed.value.match(/\d+/g) || []).map(Number))].filter(k => !top || (k >= 1 && k <= top)).sort((a, b) => a - b);
  const names = () => [...new Set(read().map(skillAt).filter(Boolean))]; let own = Boolean(sc);
  const fill = () => { if (!own && top) score.value = String(Math.max(0, +max.value - read().reduce((t, k) => t + worth(k), 0))); const l = names(); helped.textContent = l.length ? `Goes into Fix-up: ${l.map(skillName).join(', ')}.` : ''; };
  missed.addEventListener('input', fill); score.addEventListener('input', () => { own = score.value !== ''; }); fill();
  dialog(`${weekLabel(w)}, ${DAYS[i]}`, h('div.stack', top ? field('Questions he missed', missed, 'The score fills in by itself. Change it for half points.') : '', helped, h('div.formgrid', field('Right', score), field('Out of', max), field('Finished on', date)), h('p.soft.small', 'A question done with help counts as missed. An unsimplified fraction or a missing unit loses half a point.')), close => [btn('Save', async () => { if (score.value === '' || +score.value > +max.value) { toast('Check the score.'); return; } const list = read(); await store.set(id, { title: test ? (w.name || `${weekLabel(w)} test`) : `${weekLabel(w)}, ${DAYS[i]} ${i < 2 ? 'sheet' : 'packet'}`, kind: test ? 'Weekly check' : 'Paper sheet', d: date.value, score: +score.value, max: +max.value, missing: false, missed: list, skills: names() }); if (!w.earlier && isPacket(w, i)) await store.set(`packet:${w.tag}d${i}`, { checked: dateOf(), done: p?.done || date.value }); close(); ctx.redraw(); }, 'go'), btn('Cancel', close), sc && btn('Delete', async () => { await store.remove(id); if (store.get(`packet:${w.tag}d${i}`)) await store.set(`packet:${w.tag}d${i}`, { checked: null }); close(); ctx.redraw(); }, 'quiet bad')]);
}

export function workPage(ctx, id) {
  let show = 'all', limit = 40; const list = h('div.stack'), all = answers(ctx.store), known = id && skill(id);
  const draw = () => { const l = [...all].reverse().filter(a => (!id || a.skill === id) && (show === 'all' || (show === 'wrong') === !a.ok)); list.replaceChildren(l.length ? h('ul.list', l.slice(0, limit).map(a => h('li', answerRow(a)))) : empty('No answers here yet.'), l.length > limit ? btn(`Show more of ${l.length}`, () => { limit += 100; draw(); }) : ''); }; draw();
  const pick = select([['', 'Every skill'], ...TOPICS.flatMap(t => t.skills).filter(k => all.some(a => a.skill === k.id)).map(k => [k.id, k.name])], id || '', v => ctx.go(v ? `#/work/${v}` : '#/work')); pick.style.width = 'auto'; pick.setAttribute('aria-label', 'Skill');
  const st = known && allStats(ctx.store).get(id);
  return h('div.page', head(known ? skillName(id) : 'Answers', known ? `${st.right} of ${st.count} right. Level ${st.level}.` : `${n(all.length, 'answer')} so far. Tap one to see the details.`, known && link('Open the lesson', `#/skill/${id}`), ['Progress', '#/progress']), h('div.row', pick, seg([['all', 'All'], ['wrong', 'Wrong'], ['right', 'Right']], show, v => { show = v; draw(); }, 'Show')), list);
}

export function settingsPage(ctx) {
  const { store } = ctx, s = settings(store), num = (key, min, max) => input({ type: 'number', min: String(min), max: String(max), value: String(s[key]), onchange: e => { const v = Math.round(+e.target.value); if (v >= min && v <= max) { save(ctx, { [key]: v }); toast('Saved.'); } else { e.target.value = String(settings(store)[key]); toast(`Choose a number from ${min} to ${max}.`); } } });
  const prizes = store.list('prize:').sort((a, b) => a.cost - b.cost);
  return h('div.page', head('Settings'),
    panel('Practice', h('div.formgrid', field('Student’s first name', input({ value: s.name, placeholder: 'Shown on the Today page', onchange: e => { save(ctx, { name: e.target.value.trim() }); toast('Saved.'); } })), field('Questions a day', num('goal', 5, 100)), field('First point at', num('first', 5, 200), 'questions in one day'), field('Then a point every', num('step', 1, 100), 'more questions'))),
    coursePanel(ctx),
    panel('Packets', h('p.soft', 'A packet is due by the end of its day. You confirm every miss on the Weeks page, so a late check never costs points by mistake.'), h('div.formgrid', { style: 'margin-top:14px' }, field('Points a missed packet costs', num('missCost', 0, 10), '0 turns this off'), field('Misses in a week before a note to Mom', num('momAfter', 0, 5), '0 turns this off'))),
    panel('Prizes', prizes.length ? h('ul.list', prizes.map(p => h('li', h('div.item', h('span.grow', h('b', p.name), h('span.soft', n(p.cost, 'point'))), p.active === false && h('span.tag', 'Hidden'), btn('Edit', () => prizeForm(ctx, p), 'quiet sm'))))) : h('p.soft', 'No prizes yet.'), h('div.row', { style: 'margin-top:14px' }, btn('Add a prize', () => prizeForm(ctx)), btn('Give or take points', () => pointForm(ctx), 'quiet'))),
    ctx.session ? panel('Logins', h('p.soft', 'Changing a password signs nobody out on devices that are already signed in. A new password works about two minutes after you save it.'), h('div.row', { style: 'margin-top:14px' }, btn('Change the student login', () => loginForm(ctx, 'student')), btn('Change your login', () => loginForm(ctx, 'teacher')))) : null,
    ctx.session ? panel('GitHub key', h('p.soft', 'The site saves work with this key. If it expires, saving stops until you add a new one.'), h('div.row', { style: 'margin-top:14px' }, btn('Replace the key', () => tokenForm(ctx)))) : null,
    panel('Fresh start', h('p.soft', s.fresh ? `Stars, points, practice and progress count from ${fullDay(s.fresh)}. Earlier scores are in the Profile, and earlier weeks are in Reports.` : 'Stars, points, practice and progress begin again at zero. Nothing is deleted: earlier scores stay in the Profile.'), h('div.row', { style: 'margin-top:14px' },
      s.fresh ? btn('Bring the earlier work back', async () => { if (await confirm('Bring the earlier work back?', 'Stars, points and progress will count everything again.', 'Bring it back')) { save(ctx, { fresh: '' }); ctx.redraw(); } })
        : btn('Start fresh today', async () => { if (await confirm('Start fresh today?', 'Stars, points, practice and progress go back to zero. You can undo this here.', 'Start fresh')) { save(ctx, { fresh: dateOf() }); setLook(store, { world: 'meadow' }); ctx.redraw(); } }))),
    panel('Import and backup', h('p.soft', 'Import takes a marks file, a list of scores, or a backup. It adds to what is here and never deletes anything.'), h('div.row', { style: 'margin-top:14px' }, btn('Import a file', () => importFile(ctx), '', { icon: 'up' }), btn('Download a backup', () => download(`math-backup-${dateOf()}.json`, exportAll(store)), '', { icon: 'down' }))),
    panel('This device', h('div.row', field('Colors', select([['light', 'Light'], ['dark', 'Dark'], ['auto', 'Match the device']], localStorage.getItem('theme') || 'light', v => { localStorage.setItem('theme', v); ctx.theme(); }))), h('div.row', { style: 'margin-top:14px' }, btn('Sign out', ctx.signOut, 'bad', { icon: 'out' }))));
}
function prizeForm(ctx, p) {
  const name = input({ value: p?.name || '' }), cost = input({ type: 'number', min: '1', value: String(p?.cost || 5) }); let active = p?.active !== false;
  dialog(p ? 'Edit prize' : 'Add a prize', h('div.stack', field('Prize', name), field('Cost in points', cost), check('Show it to the student', active, v => { active = v; })), close => [btn('Save', async () => { if (!name.value.trim() || !(+cost.value > 0)) return toast('Add a name and a cost.'); const v = { name: name.value.trim(), cost: +cost.value, active }; if (p) await ctx.store.set(p.id, v); else ctx.store.add('prize', v); close(); ctx.redraw(); }, 'go'), btn('Cancel', close), p && btn('Delete', async () => { await ctx.store.remove(p.id); close(); ctx.redraw(); }, 'quiet bad')]);
}
function pointForm(ctx) {
  const amount = input({ type: 'number', value: '1' }), why = input({ placeholder: 'Helped with something, prize given' });
  dialog('Give or take points', h('div.stack', field('Points', amount, 'Use a minus sign to take points away.'), field('Why', why)), close => [btn('Save', () => { if (!+amount.value || !why.value.trim()) return toast('Add a number and a reason.'); ctx.store.add('ledger', { points: +amount.value, why: why.value.trim(), d: dateOf() }); close(); toast('Saved.'); }, 'go'), btn('Cancel', close)]);
}
export function passwordFields(role) {
  const user = input({ autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }), pass = input({ autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  return { user, pass, el: h('div.formgrid', field(role === 'student' ? 'Student username' : 'Your username', user), field(role === 'student' ? 'Student password' : 'Your password', pass)), suggest: btn('Suggest a password', () => { pass.value = suggestPassword(); }, 'quiet sm'), problem: () => !user.value.trim() ? 'Type a username.' : passwordProblem(pass.value) };
}
function loginForm(ctx, role) {
  const f = passwordFields(role); dialog(role === 'student' ? 'Change the student login' : 'Change your login', h('div.stack', f.el, h('div', f.suggest), h('p.soft.small', 'Write it down before you save. The site cannot show it to you later.')), close => [btn('Save', async e => { const p = f.problem(); if (p) return toast(p); const b = e.currentTarget; b.disabled = true; try { await changeLogin(ctx.session, role, f.user.value, f.pass.value); close(); toast('Saved. It works in about two minutes.'); } catch (err) { b.disabled = false; toast(err.message); } }, 'go'), btn('Cancel', close)]);
}
export function tokenForm(ctx) {
  const t = input({ type: 'password', placeholder: 'github_pat_…' }); dialog('Replace the GitHub key', h('div.stack', tokenSteps(), field('New key', t)), close => [btn('Save', async e => { const b = e.currentTarget, v = t.value.trim(); b.disabled = true; const r = await checkToken(v); if (r.problem) { b.disabled = false; return toast(r.problem); } try { ctx.session = await changeToken(ctx.session, v); remember(ctx.session); ctx.sync.github.token = v; ctx.sync.now(); close(); toast('The new key works.'); } catch (err) { b.disabled = false; toast(err.message); } }, 'go'), btn('Cancel', close)]);
}
