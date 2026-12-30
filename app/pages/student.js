// The pages the student sees.
import { h, m, icon, head, panel, link, btn, bar, empty, pips, day, longDay, n, points, stat, toast, seg, weekday, confirm } from '../ui.js';
import { TOPICS, skillName, SKILLS } from '../content/skills.js';
import { PARTS, partPoints } from '../content/test.js';
import { WEEKS, DAYS, addDays } from '../content/course.js';
import { settings, phase, weekNow, answersOn, answers, dateOf, fixList, allStats, pointsFor, streak, testReport, plan, daily, pct, accuracy } from '../learn.js';
import { stateTag } from './lesson.js';
import { reportView } from './report.js';

export function todayPage(ctx) {
  const { store } = ctx, s = settings(store), d = dateOf(), c = answersOn(store, d).length, left = Math.max(0, s.goal - c), course = phase(s) === 'course', now = weekNow(s), pts = pointsFor(store).balance;
  const week = daily(store, addDays(d, -6), d), fix = fixList(store), open = fix.filter(f => !f.fixed), next = PARTS.find(p => !s.partsDone.includes(p.n)), hour = new Date().getHours(), hi = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return h('div.page', head(s.name ? `${hi}, ${s.name}` : hi, longDay(d)),
    h('section.today',
      h('div', h('h2', left ? (c ? `${left} more to go today` : `Today’s practice: ${s.goal} questions`) : 'You met today’s goal'), h('p.soft', course && now ? `Week ${now.week} questions, with some review mixed in.` : open.length ? 'Mostly the skills you missed on the test, with some review mixed in.' : 'A mix of skills, picked for you.')),
      h('div.row', { style: 'flex-wrap:nowrap' }, h('div', { style: 'flex:1' }, bar(c / s.goal, `${c} of ${s.goal}`)), h('b.num.nowrap', `${c} of ${s.goal}`)),
      h('div.row.between', link(c ? (left ? 'Keep going' : 'Do some more') : 'Start', '#/daily', 'go big'), h('ol.dots', { 'aria-label': 'The last seven days' }, week.map(x => h('li', h('i', { class: x.count >= s.goal ? 'full' : x.count ? 'part' : '', title: `${n(x.count, 'question')}` }, x.count >= s.goal && icon('check')), weekday(x.d)))))),
    course && now && thisWeek(ctx, now, s),
    !course && next && h('section.stack', h('h2', 'Practice test'), h('a.item.panel', { href: '#/test', style: 'padding:20px 22px' }, icon('test'), h('span.grow', h('b', s.partsDone.length ? `Next: Part ${next.n}` : 'Start with Part 1'), h('span.soft', `${next.title}. ${next.last - next.first + 1} questions, ${partPoints(next.n)} points, on paper.`)), icon('right'))),
    fix.length ? h('section.stack', h('div', h('h2', 'Fix-up list'), h('p.soft', open.length ? 'Skills that lost points on the test. Get 5 of 6 right to cross one off.' : 'You crossed off every skill. Great work.')), h('ul.list', fix.slice(0, 6).map(f => h('li', h('a.item', { href: `#/skill/${f.skill}` }, h('span', { class: f.fixed ? 'right-t' : 'soft', style: 'display:inline-flex' }, f.fixed ? icon('check') : h('span', { style: 'width:20px;height:20px;border:2px solid var(--line2);border-radius:50%' })), h('span.grow', h('b', skillName(f.skill)), h('span.soft', f.fixed ? 'Fixed' : f.tried ? f.tried < 6 ? `${f.good} right so far` : `${f.good} of your last 6 right` : 'Start with the lesson')), icon('right')))))) : null,
    h('div.stats', stat('Points', points(pts), h('a', { href: '#/rewards' }, 'See rewards')), stat('Days in a row', String(streak(store))), stat('Right this week', pct(accuracy(answers(store).filter(a => a.d >= addDays(d, -6)))) || 'None yet', h('a', { href: '#/progress' }, 'See your graphs'))));
}
function thisWeek(ctx, now, s) {
  const w = WEEKS[now.week - 1], day = now.day, lesson = day < 2 ? w.lessons[day] : null;
  return h('section.stack', h('h2', `Week ${w.n}: ${w.title}`), h('p.soft', m(w.goal)), h('ul.list', [lesson && h('li', h('div.item', icon('book'), h('span.grow', h('b', `Today’s lesson: ${lesson.title}`), h('span.soft', 'With your tutor')))), ...(lesson ? lesson.skills : w.lessons.flatMap(l => l.skills)).map(k => h('li', h('a.item', { href: `#/skill/${k}` }, icon('practice'), h('span.grow', h('b', skillName(k)), h('span.soft', 'Lesson and practice')), stateTag(allStats(ctx.store).get(k).state)))), h('li', h('a.item', { href: `#/print/week/${w.n}/${day}`, }, icon('print'), h('span.grow', h('b', `${DAYS[day]} sheet`), h('span.soft', 'On paper')), icon('right')))]));
}
export function testPage(ctx, tab) {
  const s = settings(ctx.store), r = testReport(ctx.store), shared = s.shareReport && r.count, next = PARTS.find(p => !s.partsDone.includes(p.n)), view = tab || (shared ? 'report' : 'plan');
  return h('div.page', head('Grade 6 practice test', 'On paper, in six parts. There is no time limit.', shared && seg([['plan', 'Plan'], ['report', 'Report']], view, v => ctx.go(`#/test/${v}`), 'Show')),
    view === 'report' && shared ? reportView(ctx) : [h('ul.list', PARTS.map(p => { const done = s.partsDone.includes(p.n), g = r.parts[p.n - 1]; return h('li', h('div.item', h('span', { class: done ? 'right-t' : 'soft', style: 'width:26px;display:inline-flex;justify-content:center;font-weight:700' }, done ? icon('check') : String(p.n)), h('span.grow', h('b', `Part ${p.n}: ${p.title}`), h('span.soft', `Questions ${p.first} to ${p.last}, ${partPoints(p.n)} points`)), shared && g.graded ? h('b.num', `${points(g.got)} of ${g.outOf}`) : done ? h('span.tag.good', 'Done') : p === next ? h('span.tag.blue', 'Next') : '')); })),
      h('section.stack', h('h2', 'Before you start a part'), h('ul.work', ['Get two sharp pencils, an eraser and scratch paper. No calculator.', 'Show your work. It can earn points even if the answer is wrong.', 'Underline what each question asks for. Check that you answered every part of it.', 'Write fractions in simplest form, and write units.', 'Stuck? Circle the number, skip it, and come back.'].map(t => h('li', t)))),
      next && h('div.row', link('Warm up for this part', '#/daily', 'go'))]);
}
export function practicePage(ctx) {
  const stats = allStats(ctx.store), q = h('input', { type: 'search', placeholder: 'Find a skill', 'aria-label': 'Find a skill', style: 'width:220px' }), out = h('div.stack', { style: 'gap:28px' });
  const draw = () => { const t = q.value.trim().toLowerCase(); const list = TOPICS.map(x => ({ ...x, skills: x.skills.filter(k => !t || k.name.toLowerCase().includes(t) || x.name.toLowerCase().includes(t)) })).filter(x => x.skills.length);
    out.replaceChildren(...(list.length ? [h('div.cols', { style: 'gap:30px 44px' }, list.map(x => h('section', h('h2', x.name), h('ul.list', { style: 'margin-top:8px' }, x.skills.map(k => { const st = stats.get(k.id); return h('li', h('a.item', { href: `#/skill/${k.id}`, style: 'padding:11px 6px' }, h('span.grow', h('b', k.name)), st.count ? stateTag(st.state) : '', pips(st.count ? st.level : 0), icon('right'))); })))))] : [empty('No skill matches that. Try a shorter word.')])); };
  q.addEventListener('input', draw); draw();
  return h('div.page', head(ctx.role === 'teacher' ? 'Lessons' : 'Practice', ctx.role === 'teacher' ? 'A short lesson and practice questions for every skill.' : 'Pick any skill. Each one has a short lesson and three levels.', [q, ctx.role !== 'teacher' && link('Daily practice', '#/daily', 'go')]), out);
}
export function weeksPage(ctx) {
  const s = settings(ctx.store), dates = plan(s), now = weekNow(s);
  return h('div.page', head('Lessons', 'Twelve weeks, two lessons a week.'), h('ul.list', WEEKS.map(w => { const done = w.n < s.from || ctx.store.get(`week:${w.n}`)?.done; return h('li', h('div.item', { style: 'align-items:flex-start' }, h('span', { class: done ? 'right-t' : 'soft', style: 'width:26px;font-weight:700;display:inline-flex;justify-content:center' }, done ? icon('check') : String(w.n)), h('span.grow', h('b', w.title), h('span.soft', m(w.goal)), h('span.row.small', { style: 'margin-top:6px;gap:4px 16px' }, w.lessons.flatMap(l => l.skills).map(k => h('a', { href: `#/skill/${k}` }, skillName(k))))), now?.week === w.n ? h('span.tag.blue', 'This week') : done ? '' : h('span.soft.small.nowrap', { style: 'display:inline' }, day(dates[w.n].first)))); })));
}
export function rewardsPage(ctx) {
  const { store } = ctx, s = settings(store), b = pointsFor(store).balance, c = answersOn(store, dateOf()).length, nextAt = c < s.first ? s.first : s.first + (Math.floor((c - s.first) / s.step) + 1) * s.step;
  const asks = store.list('ask:').filter(a => a.state === 'open'), prizes = store.list('prize:').filter(p => p.active !== false).sort((a, z) => a.cost - z.cost), hist = [...store.list('pt:').map(p => ({ d: p.d, why: 'Practice', points: p.points })), ...store.list('ledger:')].sort((a, z) => (a.d < z.d ? 1 : -1));
  const ask = async p => { if (await confirm(p.name, `Ask for this? It costs ${n(p.cost, 'point')}. Your tutor says yes before any points are used.`, 'Ask')) { store.add('ask', { prize: p.id, name: p.name, cost: p.cost, d: dateOf(), state: 'open' }); ctx.sync?.now(); toast('Asked. Your tutor will see it.'); ctx.redraw(); } };
  return h('div.page', head('Rewards', `You earn a point at ${s.first} questions in a day, then one more for every ${s.step} after that.`),
    h('div.stats', stat('Your points', points(b)), stat('Next point', `${nextAt - c} more`, `${c} answered today`)),
    h('section.stack', h('h2', 'Prizes'), prizes.length ? h('ul.list', prizes.map(p => { const wait = asks.some(a => a.prize === p.id), held = asks.reduce((t, a) => t + a.cost, 0), can = b - held >= p.cost; return h('li', h('div.item', h('span.grow', h('b', p.name), h('span.soft', n(p.cost, 'point'))), wait ? h('span.tag.gold', 'Waiting for a yes') : can ? btn('Ask for it', () => ask(p), 'go') : h('span.soft.small', { style: 'display:inline' }, `${points(p.cost - (b - held))} more to go`))); })) : empty('Prizes show up here when your tutor adds them.')),
    hist.length ? h('section.stack', h('h2', 'History'), h('ul.list', hist.slice(0, 30).map(x => h('li', h('div.item', { style: 'padding:9px 6px' }, h('span.grow', x.why), h('span.soft.small', { style: 'display:inline' }, day(x.d)), h('b.num', `${x.points > 0 ? '+' : '−'}${points(Math.abs(x.points))}`)))))) : null);
}
