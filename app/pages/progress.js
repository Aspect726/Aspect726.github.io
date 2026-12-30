// Progress with graphs. The student and the teacher see the same numbers.
import { h, m, s as svg, head, panel, stat, table, seg, empty, day, n, time, pips, bar, points, weekday, fullDay, select, btn, icon } from '../ui.js';
import { columns, line, bars, heat } from '../charts.js';
import { SKILLS, TOPICS, skillName } from '../content/skills.js';
import { TEST_TOPICS, CAUSES } from '../content/test.js';
import { addDays, daysBetween } from '../content/course.js';
import { answers, settings, dateOf, daily, accuracy, pct, allStats, streak, testReport, isKnown } from '../learn.js';
import { stateTag } from './lesson.js';
import { make, answersText } from '../math/questions.js';

let range = '';
export function scores(store) {
  const list = store.list('score:').map(r => ({ ...r, pct: r.missing ? null : r.score / r.max })); const t = testReport(store);
  if (t.count) list.push({ id: 'test', title: t.count === 82 ? 'Grade 6 practice test' : `Grade 6 practice test, first ${t.count} questions`, kind: 'Test', d: store.get('settings')?.testDate || dateOf(), score: t.got, max: t.of, pct: t.got / t.of });
  return list.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
}
const weekStart = d => addDays(d, -((new Date(`${d}T12:00:00Z`).getUTCDay() + 1) % 7));
export function answerRow(a) {
  return h('details.item', { style: 'display:block' }, h('summary', { style: 'cursor:pointer;display:flex;gap:12px;align-items:baseline' }, h('span', { class: a.ok ? 'right-t' : 'wrong-t', style: 'display:inline-flex;align-self:center', role: 'img', 'aria-label': a.ok ? 'Right' : 'Wrong' }, icon(a.ok ? 'check' : 'cross')), h('span.grow', a.x), h('span.soft.nowrap', { style: 'display:inline' }, day(a.d))),
    h('div.stack.tight', { style: 'padding:12px 0 4px 32px' }, a.seed != null && a.which != null && figureOf(a), h('p', 'Answered: ', h('b', a.g || 'nothing')), !a.ok && h('p', 'Correct answer: ', h('b', a.r)), h('p.soft.small', [skillName(a.skill), a.level && `level ${a.level}`, a.sec && time(a.sec), a.hint && n(a.hint, 'hint')].filter(Boolean).join(', '))));
}
const figureOf = a => { try { const q = make(a.skill, a.level, a.seed, a.which); return q.fig ? h('div', { svg: q.fig, style: 'max-width:380px' }) : ''; } catch { return ''; } };

export function progressPage(ctx) {
  const { store } = ctx, teacher = ctx.role === 'teacher', body = h('div.stack', { style: 'gap:30px' }), set = settings(store), today = dateOf();
  if (!range) range = answers(store).some(a => a.d > addDays(today, -30)) ? '30' : 'all';
  const page = h('div.page', head('Progress', teacher ? 'Practice, skills and scores in one place.' : 'See how your practice adds up.', answers(store).length ? seg([['7', '7 days'], ['30', '30 days'], ['90', '90 days'], ['all', 'All']], range, v => { range = v; draw(); }, 'Time') : null), body);
  function draw() {
    const all = answers(store), sc = scores(store);
    if (!all.length && !sc.length) return body.replaceChildren(empty('The graphs start after the first question is answered.'));
    const first = all[0]?.d || today, span = Math.max(6, Math.min(daysBetween(first, today), range === 'all' ? Infinity : +range - 1)), from = addDays(today, -span), days = daily(store, from, today), list = all.filter(a => a.d >= from);
    const before = all.filter(a => a.d < from && a.d >= addDays(from, -span - 1)), acc = accuracy(list), was = accuracy(before), sec = list.reduce((t, a) => t + Math.min(a.sec || 0, 600), 0), active = days.filter(d => d.count).length, met = days.filter(d => d.count >= set.goal).length;
    // Accuracy is the share right over the last 30 answers, so one bad day does not swing it.
    const perDay = days.filter(d => d.count).map(d => { const upTo = all.filter(a => a.d <= d.d).slice(-30); return { x: day(d.d), y: accuracy(upTo), note: `${d.right} of ${d.count} right that day` }; });
    const group = span > 45 ? weekly(days) : days, stats = allStats(store), used = SKILLS.map(k => ({ ...stats.get(k.id), name: k.name })).filter(k => k.count);
    const count = st => used.filter(k => k.state === st).length;
    const slow = days.filter(d => d.count).map(d => ({ x: day(d.d), y: Math.round(d.sec / d.count), note: `${d.count} questions` }));
    const report = testReport(store), show = teacher || set.shareReport;
    body.replaceChildren(...[
      h('div.stats', stat('Questions', list.length.toLocaleString('en-US'), before.length && range !== 'all' ? `${before.length} in the ${span + 1} days before` : `on ${n(active, 'day')}`), stat('Right', pct(acc) || 'None yet', was != null && acc != null && range !== 'all' ? `${acc >= was ? 'up' : 'down'} from ${pct(was)}` : 'on the first try'), stat('Time practicing', sec ? time(sec) : '0 min', list.length ? `${time(sec / list.length)} a question` : ''), stat('Goal met', n(met, 'day'), `${n(streak(store), 'day')} in a row now`)),
      list.length ? panel(span > 45 ? 'Questions each week' : 'Questions each day', columns(group, { goal: span > 45 ? undefined : set.goal, label: d => d.label || day(d.d) })) : empty('No practice in these days.'),
      h('div.cols', perDay.length > 1 && panel('Accuracy over time', h('p.soft.small', 'Share right in the last 30 questions, at the end of each day.'), line(perDay, { half: true })), slow.length > 1 && panel('Time per question', h('p.soft.small', 'Average for each day.'), line(slow, { max: Math.max(...slow.map(p => p.y)), fmt: v => v >= 90 ? `${Math.floor(v / 60)}:${String(Math.round(v % 60)).padStart(2, '0')}` : `${Math.round(v)}s`, name: 'Average time', half: true }))),
      sc.length && show ? panel('Test and paper scores', sc.length > 1 && line(sc.filter(x => x.pct != null).map(x => ({ x: day(x.d), y: x.pct, note: `${x.title}: ${points(x.score)} of ${points(x.max)}` })), { name: 'Score', dots: true }), table(['Date', 'What', { t: 'Score', n: 1 }, { t: 'Percent', n: 1 }], [...sc].reverse().map(x => [h('span.nowrap', day(x.d)), h('span', x.title, x.note && teacher ? h('span.soft.small', { style: 'display:block' }, x.note) : ''), x.missing ? 'Missing' : h('span.nowrap', `${points(x.score)} of ${points(x.max)}`), pct(x.pct)]))) : '',
      report.count && show ? h('div.cols', panel('Practice test by topic', bars(report.topics.map(t => ({ name: TEST_TOPICS.find(x => x.id === t.topic).name, x: t.got / t.of, value: pct(t.got / t.of), note: `${points(t.got)} of ${t.of} points` })))), panel('Where test points were lost', Object.keys(report.causes).length ? bars(CAUSES.filter(c => report.causes[c.id]).map(c => ({ name: c.name, x: report.causes[c.id] / Math.max(...Object.values(report.causes)), value: points(report.causes[c.id]), note: c.say }))) : h('p', 'No points lost so far.'))) : '',
      used.length ? panel('Skills', h('p.soft', [['strong', 'strong'], ['growing', 'getting there'], ['needs', 'needing work'], ['early', 'just started']].filter(([k]) => count(k)).map(([k, t]) => `${count(k)} ${t}`).join(', ') + '.'), skillTable(used, teacher)) : '',
      used.length ? panel('Skills week by week', heatmap(all, used, id => ctx.go(teacher ? `#/work/${id}` : `#/skill/${id}`))) : '',
      mistakes(list, teacher), list.length ? panel('Latest answers', h('ul.list', [...list].reverse().slice(0, 12).map(a => h('li', answerRow(a)))), teacher && h('p', { style: 'margin-top:12px' }, h('a', { href: '#/work' }, 'See every answer'))) : ''
    ].filter(Boolean));
  }
  draw(); return page;
}
function weekly(days) { const by = new Map(); for (const d of days) { const k = weekStart(d.d), o = by.get(k) || { d: k, count: 0, right: 0, sec: 0, label: day(k) }; o.count += d.count; o.right += d.right; o.sec += d.sec; by.set(k, o); } return [...by.values()]; }
function skillTable(used, teacher) {
  const box = h('div'); let sort = 'weak';
  const draw = () => { const list = [...used].sort(sort === 'weak' ? (a, b) => a.strength - b.strength : sort === 'recent' ? (a, b) => (a.last < b.last ? 1 : -1) : (a, b) => b.count - a.count);
    box.replaceChildren(table(['Skill', 'Now', 'Level', { t: 'Right', n: 1 }, 'Last 10', 'Practiced'], list.map(k => [h('a', { href: teacher ? `#/work/${k.id}` : `#/skill/${k.id}` }, k.name), stateTag(k.state), pips(k.level), h('span.nowrap', `${k.right} of ${k.count}`), last10(k.list), h('span.nowrap', day(k.last))]))); };
  draw(); return h('div.stack', h('div.row', h('span.soft.small', 'Sort by'), seg([['weak', 'Needs work first'], ['recent', 'Newest'], ['most', 'Most practiced']], sort, v => { sort = v; draw(); }, 'Sort skills')), box);
}
const last10 = list => { const l = list.slice(-10), g = svg('svg', { viewBox: '0 0 110 16', width: 110, height: 16, role: 'img', 'aria-label': l.map(a => a.ok ? 'right' : 'wrong').join(', ') }); l.forEach((a, i) => g.append(svg('rect', { x: i * 11, y: a.ok ? 0 : 10, width: 9, height: a.ok ? 16 : 6, rx: 2, fill: a.ok ? 'var(--c1)' : 'var(--c2)' }))); return g; };
function heatmap(all, used, open) {
  const end = weekStart(dateOf()), begin = weekStart(all[0].d), weeks = []; for (let w = begin; w <= end; w = addDays(w, 7)) weeks.push(w); const show = weeks.slice(-16);
  const rows = TOPICS.flatMap(t => t.skills).filter(k => used.some(u => u.id === k.id)).map(k => ({ id: k.id, name: k.name, cells: show.map(w => { const l = all.filter(a => a.skill === k.id && a.d >= w && a.d < addDays(w, 7)); return l.length ? { v: accuracy(l), count: l.length, right: l.filter(a => a.ok).length } : null; }) }));
  return heat(rows, show.map(day), open);
}
function mistakes(list, teacher) {
  const by = new Map(); for (const a of list) if (!a.ok && isKnown(a.skill)) by.set(a.skill, (by.get(a.skill) || 0) + 1);
  const top = [...by].sort((a, b) => b[1] - a[1]).slice(0, 8); if (!top.length) return '';
  return panel('Most mistakes', h('p.soft.small', 'Wrong first answers in these days.'), bars(top.map(([id, c]) => ({ name: skillName(id), x: c / top[0][1], value: String(c), href: teacher ? `#/work/${id}` : `#/skill/${id}` }))));
}
