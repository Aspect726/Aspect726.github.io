// The teacher portal.
import { h, m, icon, head, panel, link, btn, bar, empty, day, fullDay, longDay, n, points, stat, toast, seg, table, field, input, select, check, confirm, dialog, download, readFile, time } from '../ui.js';
import { SKILLS, TOPICS, skillName, skill } from '../content/skills.js';
import { PARTS, partPoints, TOTAL } from '../content/test.js';
import { WEEKS, EARLIER, DAYS, byTag, week as courseWeek, weekLabel, dayTopic, READY_BY, addDays, daysBetween } from '../content/course.js';
import { weekRow, settings, phase, weekNow, answersOn, answers, dateOf, fixList, allStats, pointsFor, streak, testReport, plan, daily, pct, accuracy, scores } from '../learn.js';
import { facts, saturday, writing } from '../weekly.js';
import { weekName } from './weekly.js';
import { packets, owed, setMiss, setAway, clearPacket, note as momNote, notesToSend, undecided, isPacket, SAY } from '../packets.js';
import { courseTabs, readyCount } from './ready.js';
import { pdfOf, sheetOf } from './sheetview.js';
import { stateTag, present } from './lesson.js';
import { reportView } from './report.js';
import { answerRow } from './progress.js';
import { columns } from '../charts.js';
import { importText, exportAll } from '../data/transfer.js';
import { changeLogin, changeToken, checkToken, remember } from '../data/session.js';
import { passwordProblem, suggestPassword } from '../data/crypto.js';
import { TOKEN_URL, tokenSteps } from './gate.js';
import { buddySvg } from '../worlds.js';

const save = (ctx, patch) => ctx.store.set('settings', { ...settings(ctx.store), ...patch });
export const openAsks = store => store.list('ask:').filter(a => a.state === 'open');

export function overviewPage(ctx) {
  const { store } = ctx, s = settings(store), d = dateOf(), c = answersOn(store, d), week = daily(store, addDays(d, -13), d), list = answers(store).filter(a => a.d >= addDays(d, -6)), r = testReport(store), now = weekNow(s), course = phase(s) === 'course';
  const weak = SKILLS.map(k => allStats(store).get(k.id)).filter(k => k.count >= 3 && k.state === 'needs').sort((a, b) => a.strength - b.strength), fix = fixList(store).filter(f => !f.fixed), last = answers(store).at(-1);
  const recent = facts(store, addDays(saturday(d), -7)), all = course ? packets(store, d) : [], w = course && now && !now.over ? courseWeek(now.week) : null, ready = readyCount(store);
  const todo = [
    ...openAsks(store).map(a => h('div.item.wrap', icon('rewards'), h('span.grow', h('b', `Wants: ${a.name}`), h('span.soft', `${n(a.cost, 'point')}, asked ${day(a.d)}`)), btn('Yes', async () => { await store.put({ ...a, state: 'given' }); store.add('ledger', { points: -a.cost, why: a.name, d }); toast('Points used.'); ctx.redraw(); }, 'go sm'), btn('Not yet', async () => { await store.put({ ...a, state: 'no' }); ctx.redraw(); }, 'sm'))),
    ...undecided(all).map(p => h('div.item.wrap', icon('pencil'), h('span.grow', h('b', p.state === 'owed' ? `${p.name}’s packet is not finished` : `${p.name}’s packet was finished late`), h('span.soft', `Week ${p.week}, due ${day(p.due)}. What happened?`)), btn('He missed it', async () => { await setMiss(store, p, true); toast(s.missCost ? `Missed. ${n(s.missCost, 'point')} taken away.` : 'Marked as missed.'); ctx.redraw(); }, 'sm'), btn('Done on time', async () => { await store.set(`packet:${p.id}`, { miss: false, done: p.due }); ctx.redraw(); }, 'sm'), btn('Sick or away', async () => { await setAway(store, p); toast('Excused. No points lost.'); ctx.redraw(); }, 'quiet sm'))),
    ...notesToSend(store, all).map(x => h('div.item.wrap', icon('work'), h('span.grow', h('b', `${all.filter(p => p.week === x.n && p.miss).length} missed packets in week ${x.n}`), h('span.soft', 'Time for a note to Mom. It is written and ready to copy.')), btn('See the note', () => noteForm(ctx, all, x), 'go sm'))),
    ...all.filter(p => p.state === 'done').map(p => h('div.item.wrap', icon('check'), h('span.grow', h('b', `Check ${p.name}’s packet`), h('span.soft', `${p.title}. Finished ${day(p.finished)}.`)), btn('Add the score', () => sheetScore(ctx, byTag(p.tag), p.d), 'go sm'))),
    r.unchecked && h('a.item', { href: '#/tests' }, icon('test'), h('span.grow', h('b', `Check ${n(r.unchecked, 'test score')}`), h('span.soft', 'Look over the graded questions before you share the report.')), icon('right')),
    !answers(store).length && h('a.item', { href: '#/settings' }, icon('up'), h('span.grow', h('b', 'Bring in earlier work'), h('span.soft', 'Import your file with old answers, scores and the test report.')), icon('right')),
    !recent.empty && h('a.item', { href: `#/reports/${recent.first}` }, icon('work'), h('span.grow', h('b', `Report for ${weekName(recent.first)}`), h('span.soft', writing(store, recent.first).length ? 'Ready to print or save.' : 'Ready to print. Nobody has written on it yet.')), icon('right')),
    !course && h('a.item', { href: '#/course' }, icon('book'), h('span.grow', h('b', `Lessons start ${day(s.begin)}`), h('span.soft', 'Until then the student sees the practice test and daily practice.')), icon('right'))
  ].filter(Boolean);
  return h('div.page', h('div.headline', h('span.buddy', { style: 'width:92px', svg: buddySvg('pip') }), head('Overview', longDay(d))),
    h('div.stats', stat('Today', `${c.length} of ${s.goal}`, c.length ? `${pct(accuracy(c))} right` : last ? `last practiced ${day(last.d)}` : 'nothing yet'), stat('Last 7 days', n(list.length, 'question'), list.length ? `${pct(accuracy(list))} right` : ''), stat('Ready for April', h('a', { href: '#/course/ready' }, `${ready.skills} of ${ready.all}`), `skills. ${n(Math.max(0, daysBetween(d, READY_BY)), 'day')} to go`), stat('Points saved', points(pointsFor(store).balance), n(streak(store), 'day') + ' in a row')),
    w && h('section.panel', h('div.row.between', h('h2', `Week ${w.n}: ${w.title}`), link('Open the week', `#/course/${w.tag}`, 'sm')), h('p', { style: 'margin-top:8px' }, now.day < 2 ? h('b', 'Today’s lesson: ') : now.day === w.test ? h('b', 'Today’s test: ') : h('b', 'Today’s packet: '), dayTopic(w, now.day).title), packetStrip(all.filter(p => p.week === w.n)), owed(all).length ? h('p.soft', `He owes ${owed(all).map(p => p.week === w.n ? p.name : `${p.name} of week ${p.week}`).join(', ')}.`) : ''),
    todo.length ? h('section.stack', h('h2', 'For you'), h('ul.list', { style: 'margin-top:10px' }, todo.map(t => h('li', t)))) : null,
    week.some(x => x.count) ? panel('Last two weeks', columns(week, { goal: s.goal }), h('p', { style: 'margin-top:10px' }, h('a', { href: '#/progress' }, 'See all graphs'))) : null,
    h('div.cols', fix.length ? panel('Teach next, from the test', h('ul.list', fix.slice(0, 6).map(f => h('li', h('a.item', { href: `#/skill/${f.skill}` }, h('span.grow', h('b', skillName(f.skill)), h('span.soft', `Lost points on question${f.from.length > 1 ? 's' : ''} ${f.from.join(', ')}`)), icon('right')))))) : null,
      weak.length ? panel('Struggling in practice', h('ul.list', weak.slice(0, 6).map(k => h('li', h('a.item', { href: `#/work/${k.id}` }, h('span.grow', h('b', skillName(k.id)), h('span.soft', `${k.right} of ${k.count} right`)), icon('right')))))) : null));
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

const packetStrip = list => h('ol.strip', list.map(p => h('li', { class: p.miss && p.state !== 'checked' ? 'owed' : p.state }, h('b', p.name.slice(0, 3)), h('span', p.miss ? (p.finished ? 'Late' : 'Missed') : SAY[p.state]))));
function noteForm(ctx, all, w) {
  const text = h('textarea', { rows: '11' }); text.value = momNote(all, w); const count = all.filter(p => p.week === w.n && p.miss).length;
  dialog('A note to Mom', h('div.stack', h('p.soft', 'Change anything you like. Copy it into a text or an email. The website never sends it by itself.'), text), close => [
    btn('Copy and mark as sent', async () => { try { await navigator.clipboard.writeText(text.value); } catch { text.select(); toast('Copy the note by hand, then press this again.'); return; } await ctx.store.set(`week:${w.tag}`, { told: dateOf(), toldAt: count }); close(); toast('Copied. Paste it into your message.'); ctx.redraw(); }, 'go'),
    btn('Skip it this time', async () => { await ctx.store.set(`week:${w.tag}`, { toldAt: count }); close(); ctx.redraw(); }, 'quiet'), btn('Cancel', close)]);
}
export function coursePage(ctx, tag) {
  if (tag) return weekPage(ctx, tag);
  const { store } = ctx, s = settings(store), dates = plan(s), now = weekNow(s), today = dateOf(), all = packets(store), done = w => w.earlier || weekRow(store, w).done || dates[w.n].last < today;
  const start = input({ type: 'date', value: s.begin, onchange: e => { const v = e.target.value; if (!v) return; const wd = new Date(`${v}T12:00:00Z`).getUTCDay(), sat = wd === 6 ? v : addDays(v, 6 - wd); save(ctx, { begin: sat, off: s.off.filter(x => x > sat) }).then(ctx.redraw); if (sat !== v) toast(`Weeks start on Saturday, so this moved to ${day(sat)}.`); } });
  const row = w => { const mine = all.filter(p => p.tag === w.tag), got = mine.filter(p => p.finished || p.away).length, begun = !w.earlier && dates[w.n].first <= today;
    return h('li', h('a.item', { href: `#/course/${w.tag}` }, h('span', { class: done(w) ? 'right-t' : 'soft', style: 'width:26px;font-weight:700;display:inline-flex;justify-content:center' }, done(w) ? icon('check') : String(w.n)), h('span.grow', h('b', w.title), h('span.soft', w.lessons.map(l => l.title).join('. '))), begun && h('span.tag', { class: got === mine.length ? 'good' : '' }, `${got} of ${mine.length} packets`), w.printed && !w.earlier && h('span.tag', 'Printed'), h('span.soft.small.nowrap', { style: 'display:inline' }, w.earlier ? 'Done' : now?.week === w.n && !now.over ? 'This week' : day(dates[w.n].first)), icon('right'))); };
  const end = dates[WEEKS.length].last, late = daysBetween(READY_BY, end) > 2;
  return h('div.page', head('Curriculum', 'Thirteen weeks to the April test, built on Imagine Math Grade 6 and IMT1.', courseTabs(ctx, '')),
    h('div.formgrid', field('Week 1 starts', start), field('Student view', select([['auto', today < s.begin ? `Practice test now, lessons from ${day(s.begin)}` : 'Lessons and packets'], ['test', 'Always the practice test'], ['course', 'Always the lessons']], s.phase, v => { save(ctx, { phase: v }); toast('Changed what the student sees.'); }))),
    late && h('p.banner', h('span', `The last week now ends ${fullDay(end)}. That is after the start of April, so the final check may come too late.`)),
    h('ul.list.weeklist', WEEKS.map(row)),
    h('p.soft.small', `The last week ends ${fullDay(end)}. To take a week off, open the week and press “Start one week later”.`),
    h('section.stack', h('h2', 'From November'), h('ul.list.weeklist', EARLIER.map(row))));
}
function weekPage(ctx, tag) {
  const w = byTag(tag); if (!w) return h('div.page', head('Curriculum', '', null, ['Curriculum', '#/course']), empty('There is no such week.'));
  const { store } = ctx, s = settings(store), dates = w.earlier ? null : plan(s)[w.n], row = weekRow(store, w), key = `week:${tag}`, stats = allStats(store), all = packets(store), mine = all.filter(p => p.tag === tag), note = h('textarea', { placeholder: 'What went well, what to come back to', onchange: e => { store.set(key, { note: e.target.value }); toast('Saved.'); } }); note.value = row.note || '';
  const slides = input({ type: 'url', value: row.slides || '', placeholder: 'https://claude.ai/…', onchange: e => { const v = e.target.value.trim(); if (v && !/^https:\/\//.test(v)) { toast('Paste the whole link, starting with https://.'); return; } store.set(key, { slides: v }); toast('Saved.'); ctx.redraw(); } });
  const lesson = (l, name) => l && (l.skills.length || l.title) && panel(`${name}: ${l.title}`, l.im.length ? h('p.soft.small', `IM sections ${l.im.join(', ')}`) : '', l.skills.length ? h('ul.list', l.skills.map(k => h('li', h('a.item', { href: `#/skill/${k}` }, h('span.grow', h('b', skillName(k))), stateTag(stats.get(k).state), icon('right'))))) : h('p.soft', 'No new skills.'), l.skills.length ? h('div', { style: 'margin-top:16px' }, btn('Present this lesson', () => present(l.skills, l.title), 'go', { icon: 'show' })) : '');
  const extra = w.tag === 'w3' ? [7] : [], dayRow = i => { const id = `score:${tag}d${i}`, sc = store.get(id), p = mine.find(x => x.d === i), t = i === 7 ? { title: 'Two questions a day on weeks 1 and 2, after the printed packet' } : dayTopic(w, i), test = i === w.test || (w.earlier && i === 6);
    return h('li', h('div.item.wrap', h('span.grow', h('b', i === 7 ? 'Fix-up page' : DAYS[i]), h('span.soft', t.title, p?.finished ? `. Finished ${day(p.finished)}${p.late ? ', late' : ''}` : '')), p && p.state !== 'later' && h('span.tag', { class: { checked: 'good', done: 'blue', owed: 'gold', today: 'blue' }[p.state] || '' }, p.miss ? (p.finished ? 'Late' : 'Missed') : SAY[p.state]), sc && h('b.num', sc.missing ? 'Missing' : `${points(sc.score)} of ${points(sc.max)}`),
      i < 7 && btn(sc ? 'Edit score' : test ? 'Add score' : 'Check', () => sheetScore(ctx, w, i), 'quiet sm'), p && p.state !== 'later' && btn('Change', () => packetForm(ctx, p), 'quiet sm'), link(pdfOf(w, i) ? 'Open' : 'Print', `#/print/week/${tag}/${i}`, 'sm', { icon: pdfOf(w, i) ? undefined : 'print' }))); };
  const back = ['Curriculum', '#/course'], recap = (w.recap || []).concat(w.five || []);
  return h('div.page', head(`${weekLabel(w)}: ${w.title}`, h('span', m(w.goal), dates && ` ${day(dates.first)} to ${day(dates.last)}.`), w.earlier ? h('span.tag.good', 'Done') : [btn(row.done ? 'Mark as not done' : 'Mark as done', async () => { await store.set(key, { done: !row.done }); ctx.redraw(); }), btn('Start one week later', async () => { if (await confirm('Take a week off?', `Week ${w.n} and every week after it move one week later.`, 'Move them')) { await save(ctx, w.n === 1 ? { begin: addDays(s.begin, 7) } : { off: [...s.off, dates.first] }); ctx.redraw(); } }, 'quiet')], back),
    mine.some(p => p.state !== 'later') && packetStrip(mine),
    h('div.cols', w.lessons.map((l, i) => lesson(l, DAYS[i]))), !w.earlier && !w.printed && !w.exam ? h('div.cols', lesson(w.wed, 'Wednesday'), lesson(w.thu, 'Thursday')) : null,
    recap.length ? h('p.soft', h('b', 'Comes back this week: '), [...new Set(recap)].map(skillName).join(', '), '.') : null,
    h('section.stack', h('div.row.between', h('h2', 'Packets and the test'), !w.printed && !w.files && link('Print the whole week', `#/print/week/${tag}/all`, 'go sm', { icon: 'print' })), w.printed && h('p.soft', 'These are the exact sheets you printed. The site never changes them.'), w.files && h('p.soft', 'These are the finished PDFs for week 1. ', h('a', { href: '/packets/start-packet.pdf', target: '_blank', rel: 'noopener' }, 'Open the start packet'), '.'), h('ul.list.sheetlist', [...DAYS.keys(), ...extra].map(dayRow))),
    h('section.stack', h('h2', 'Slides and notes'), field('Link to the slides', slides), row.slides && h('div', link('Open the slides', row.slides, '', { target: '_blank', rel: 'noopener', icon: 'show' })), field('Your notes', note)));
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
    panel('Packets', h('p.soft', 'A packet is due by the end of its day. You confirm every miss on the Overview, so a late check never costs points by mistake.'), h('div.formgrid', { style: 'margin-top:14px' }, field('Points a missed packet costs', num('missCost', 0, 10), '0 turns this off'), field('Misses in a week before a note to Mom', num('momAfter', 0, 5), '0 turns this off'))),
    panel('Prizes', prizes.length ? h('ul.list', prizes.map(p => h('li', h('div.item', h('span.grow', h('b', p.name), h('span.soft', n(p.cost, 'point'))), p.active === false && h('span.tag', 'Hidden'), btn('Edit', () => prizeForm(ctx, p), 'quiet sm'))))) : h('p.soft', 'No prizes yet.'), h('div.row', { style: 'margin-top:14px' }, btn('Add a prize', () => prizeForm(ctx)), btn('Give or take points', () => pointForm(ctx), 'quiet'))),
    ctx.session ? panel('Logins', h('p.soft', 'Changing a password signs nobody out on devices that are already signed in. A new password works about two minutes after you save it.'), h('div.row', { style: 'margin-top:14px' }, btn('Change the student login', () => loginForm(ctx, 'student')), btn('Change your login', () => loginForm(ctx, 'teacher')))) : null,
    ctx.session ? panel('GitHub key', h('p.soft', 'The site saves work with this key. If it expires, saving stops until you add a new one.'), h('div.row', { style: 'margin-top:14px' }, btn('Replace the key', () => tokenForm(ctx)))) : null,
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
