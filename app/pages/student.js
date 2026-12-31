// The pages the student sees.
import { star, stars3, h, m, icon, head, panel, link, btn, bar, empty, pips, day, longDay, n, points, stat, toast, seg, weekday, confirm } from '../ui.js';
import { TOPICS, skillName, SKILLS } from '../content/skills.js';
import { PARTS, partPoints } from '../content/test.js';
import { WEEKS, DAYS, addDays } from '../content/course.js';
import { settings, phase, weekNow, answersOn, answers, dateOf, fixList, allStats, pointsFor, streak, testReport, plan, daily, pct, accuracy, STATES } from '../learn.js';
import { stateTag } from './lesson.js';
import { reportView } from './report.js';
import { WORLDS, BUDDIES, buddy, buddySvg, look, setLook, sceneSvg, starCount, paint } from '../worlds.js';
import { sound } from '../fx.js';

// How well a skill is known, as stars.
export const skillStars = st => ({ strong: 3, growing: 2, needs: 1, early: 1 })[st.state] || 0;
const tick = () => icon('check');
// A winding road with one stop for every question of the day. The buddy walks it.
function questMap(store, c, goal) {
  const n = Math.min(goal, 30), done = Math.min(n, Math.round(c / goal * n)), P = i => { const x = 40 + i / n * 720; return [x, 92 - 34 * Math.sin(i / n * Math.PI * 3)]; }, path = to => { let d = ''; for (let i = 0; i <= to * 6; i++) { const [x, y] = P(i / 6); d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } return d; };
  const stops = [.25, .5, .75, 1].map(v => Math.round(v * n)), [bx, by] = P(done); let b = `<path class="road" d="${path(n)}"/>${done ? `<path class="walked" d="${path(done)}"/>` : ''}`;
  for (let i = 0; i <= n; i++) { const [x, y] = P(i), big = stops.includes(i); b += big ? `<g transform="translate(${x} ${y})"><circle class="node ${i <= done ? 'on' : ''}" r="19"/><path d="M0-11l3.300 7 7.700 1-5.600 5.300 1.400 7.600L0 6.200-6.800 9.900l1.400-7.600L-11-3l7.700-1z" fill="${i <= done ? '#243653' : 'var(--line2)'}"/></g><text x="${x}" y="${y + 38}">${Math.round(i / n * goal)}</text>` : `<circle class="node ${i <= done && c ? 'on' : ''}" cx="${x}" cy="${y}" r="6.500"/>`; }
  return h('div', { role: 'img', 'aria-label': `${c} of ${goal} questions done today`, svg: `<svg class="questmap" viewBox="0 -18 800 178" aria-hidden="true">${b}<g transform="translate(${bx - 34} ${by - 82})"><svg width="68" height="68" viewBox="0 0 68 68">${buddySvg(look(store).buddy, c >= goal ? 'happy' : 'idle').replace('<svg ', '<svg width="68" height="68" ')}</svg></g></svg>` });
}
export function todayPage(ctx) {
  const { store } = ctx, s = settings(store), d = dateOf(), c = answersOn(store, d).length, left = Math.max(0, s.goal - c), course = phase(s) === 'course', now = weekNow(s), pts = pointsFor(store).balance, run = streak(store);
  const week = daily(store, addDays(d, -6), d), fix = fixList(store), open = fix.filter(f => !f.fixed), next = PARTS.find(p => !s.partsDone.includes(p.n)), prize = store.list('prize:').filter(p => p.active !== false && p.cost > pts).sort((a, z) => a.cost - z.cost)[0], total = starCount(store), soon = WORLDS.find(w => w.need > total);
  const say = !left ? 'You met today’s goal. Way to go!' : c ? `${left} more and you reach the last star!` : run > 1 ? `${run} days in a row! Let’s keep it going.` : 'Ready for today’s adventure?';
  return h('div.page.free',
    h('section.hero', buddy(store, left ? 'idle' : 'happy'), h('div', h('div.speech', say), h('h1', s.name ? `Hi, ${s.name}!` : 'Hi there!')), h('div.badges', h('a.badge', { href: '#/progress', title: 'Days in a row' }, icon('flame'), String(run), h('small', run === 1 ? 'day' : 'days')), h('a.badge', { href: '#/rewards', title: 'Right answers' }, star(), total.toLocaleString('en-US'), h('small', 'stars')), h('a.badge', { href: '#/rewards', title: 'Points for prizes' }, h('span.gem'), points(pts), h('small', 'points')))),
    h('section.card.quest', h('div.row.between', h('h2', left ? 'Today’s quest' : 'Quest complete!'), h('b.num', { style: 'font:600 22px var(--fun)' }, `${c} of ${s.goal}`)), questMap(store, c, s.goal),
      h('div.row.between', h('p.soft', { style: 'flex:1 1 240px' }, course && now ? `Week ${now.week} questions with some review.` : open.length ? 'Mostly your fix-up skills, with some review.' : 'A mix of skills, picked for you.'), link(c ? (left ? 'Keep going' : 'Play more') : 'Play', '#/daily', 'go playbtn', { icon: 'play' }))),
    h('div.pagegrid', h('div',
      course && now && h('section.card', thisWeek(ctx, now, s)),
      fix.length ? h('section.card', h('div', h('h2', 'Fix-up skills'), h('p.soft', open.length ? 'Get 5 of your last 6 right to win each one back.' : 'You won back every skill. Amazing!')), h('div.fixgrid', fix.slice(0, 8).map(f => h('a.fix', { href: `#/skill/${f.skill}`, class: f.fixed ? 'done' : '' }, h('span', skillName(f.skill)), f.fixed ? h('span.row.right-t', tick(), 'Won back') : h('span.goals', { role: 'img', 'aria-label': `${f.good} of 5` }, [1, 2, 3, 4, 5].map(i => h('i', { class: i <= f.good ? 'on' : '' }))))))) : null),
    h('div',
      !course && next && h('section.card', h('h2', 'Practice test'), h('a.mission-card', { href: '#/test' }, h('span.num', String(next.n)), h('span', h('b', s.partsDone.length ? `Next: Part ${next.n}` : 'Start with Part 1'), h('br'), h('span.soft', `${next.title}. On paper.`)))),
      h('section.card', h('h2', 'Your week'), h('ol.weekdots', { 'aria-label': 'The last seven days' }, week.map(x => h('li', h('i', { class: x.count >= s.goal ? 'full' : x.count ? 'part' : '', style: `--p:${Math.min(100, x.count / s.goal * 100)}%`, title: n(x.count, 'question') }, x.count >= s.goal && tick()), weekday(x.d).slice(0, 2))))),
      soon || prize ? h('section.card', h('h2', 'Coming up'), soon && h('div.stack.tight', h('div.row.between', h('span', soon.name), h('span.soft.small', `${soon.need - total} more stars`)), bar(total / soon.need, `${total} of ${soon.need} stars`)), prize && h('div.stack.tight', h('div.row.between', h('span', prize.name), h('span.soft.small', `${points(prize.cost - pts)} more points`)), bar(pts / prize.cost, `${pts} of ${prize.cost} points`)), h('div', link('See rewards', '#/rewards', 'sm'))) : null)));
}
function thisWeek(ctx, now, s) {
  const w = WEEKS[now.week - 1], day = now.day, lesson = day < 2 ? w.lessons[day] : null;
  return h('div.stack', h('h2', `Week ${w.n}: ${w.title}`), h('p.soft', m(w.goal)), h('ul.list', [lesson && h('li', h('div.item', icon('book'), h('span.grow', h('b', `Today’s lesson: ${lesson.title}`), h('span.soft', 'With your tutor')))), ...(lesson ? lesson.skills : w.lessons.flatMap(l => l.skills)).map(k => h('li', h('a.item', { href: `#/skill/${k}` }, icon('practice'), h('span.grow', h('b', skillName(k)), h('span.soft', 'Lesson and practice')), stateTag(allStats(ctx.store).get(k).state)))), h('li', h('a.item', { href: `#/print/week/${w.n}/${day}`, }, icon('print'), h('span.grow', h('b', `${DAYS[day]} sheet`), h('span.soft', 'On paper')), icon('right')))]));
}
export function testPage(ctx, tab) {
  const s = settings(ctx.store), r = testReport(ctx.store), shared = s.shareReport && r.count, next = PARTS.find(p => !s.partsDone.includes(p.n)), view = tab || (shared ? 'report' : 'plan');
  return h('div.page', head('Grade 6 practice test', 'On paper, in six parts. There is no time limit.', shared && seg([['plan', 'Plan'], ['report', 'Report']], view, v => ctx.go(`#/test/${v}`), 'Show')),
    view === 'report' && shared ? reportView(ctx) : [h('ul.list', PARTS.map(p => { const done = s.partsDone.includes(p.n), g = r.parts[p.n - 1]; return h('li', h('div.item', h('span', { class: done ? 'right-t' : 'soft', style: 'width:26px;display:inline-flex;justify-content:center;font-weight:700' }, done ? icon('check') : String(p.n)), h('span.grow', h('b', `Part ${p.n}: ${p.title}`), h('span.soft', `Questions ${p.first} to ${p.last}, ${partPoints(p.n)} points`)), shared && g.graded ? h('b.num', `${points(g.got)} of ${g.outOf}`) : done ? h('span.tag.good', 'Done') : p === next ? h('span.tag.blue', 'Next') : '')); })),
      h('section.stack', h('h2', 'Before you start a part'), h('ul.work', ['Get two sharp pencils, an eraser and scratch paper. No calculator.', 'Show your work. It can earn points even if the answer is wrong.', 'Underline what each question asks for. Check that you answered every part of it.', 'Write fractions in simplest form, and write units.', 'Stuck? Circle the number, skip it, and come back.'].map(t => h('li', t)))),
      next && h('div.row', link('Warm up for this part', '#/daily', 'go'))]);
}
export function practicePage(ctx) {
  const stats = allStats(ctx.store), q = h('input', { type: 'search', placeholder: 'Find a skill', 'aria-label': 'Find a skill', style: 'width:220px' }), out = h('div.stack', { style: 'gap:22px' });
  const kid = ctx.role !== 'teacher', SIGN = { number: '2³', decimals: '0.5', fractions: '½', ratios: '3:2', percents: '%', expressions: '3x', equations: '=', signed: '−4', plane: '(x,y)', relations: 'y=', area: '□', scale: '×2', circles: '○', data: '∴' };
  const draw = () => { const t = q.value.trim().toLowerCase(); const list = TOPICS.map((x, i) => ({ ...x, i, skills: x.skills.filter(k => !t || k.name.toLowerCase().includes(t) || x.name.toLowerCase().includes(t)) })).filter(x => x.skills.length);
    out.replaceChildren(...(list.length ? list.map(x => { const got = x.skills.reduce((n, k) => n + skillStars(stats.get(k.id)), 0); return h('section.card.topic', { class: `k${x.i % 5}` }, h('div.topichead', h('span.badge2', { style: SIGN[x.id].length > 3 ? 'font-size:15px' : '' }, SIGN[x.id]), h('h2', { style: 'flex:1' }, x.name), h('span.row.small.soft', star(got > 0), `${got} of ${x.skills.length * 3}`)), h('div.skillgrid', x.skills.map(k => { const st = stats.get(k.id); return h('a.fix', { href: `#/skill/${k.id}` }, h('span', k.name), stars3(skillStars(st), STATES[st.state])); }))); }) : [h('div.card', empty('No skill matches that. Try a shorter word.'))])); };
  q.addEventListener('input', draw); draw();
  return h('div.page.free', head(kid ? 'Practice' : 'Lessons', kid ? 'Pick any skill. Earn three stars on every one.' : 'A short lesson, something to play with, and questions for every skill.', [q, kid && link('Daily quest', '#/daily', 'go')]), out);
}
export function weeksPage(ctx) {
  const s = settings(ctx.store), dates = plan(s), now = weekNow(s), stats = allStats(ctx.store);
  return h('div.page.free', head('Lessons', 'Twelve weeks, two lessons a week.'), h('ol.weekgrid', WEEKS.map((w, i) => { const done = w.n < s.from || ctx.store.get(`week:${w.n}`)?.done, here = now?.week === w.n; return h('li', { class: `card weekcard k${i % 5} ${done ? 'done' : ''} ${here ? 'here' : ''}` }, h('div.topichead', h('span.badge2', done ? icon('check') : String(w.n)), h('div', { style: 'flex:1;min-width:0' }, h('h2', w.title), h('p.soft.small', here ? 'This week' : done ? 'Finished' : `Starts ${day(dates[w.n].first)}`)), buddyFace(i)), h('p', m(w.goal)), h('div.skillrows', w.lessons.flatMap(l => l.skills).map(k => h('a', { href: `#/skill/${k}` }, h('span', skillName(k)), stars3(skillStars(stats.get(k)), STATES[stats.get(k).state]))))); })));
}
const buddyFace = i => h('span.buddy', { 'aria-hidden': 'true', svg: buddySvg(BUDDIES[i % 4].id) });
export function rewardsPage(ctx) {
  const { store } = ctx, s = settings(store), b = pointsFor(store).balance, c = answersOn(store, dateOf()).length, nextAt = c < s.first ? s.first : s.first + (Math.floor((c - s.first) / s.step) + 1) * s.step;
  const asks = store.list('ask:').filter(a => a.state === 'open'), prizes = store.list('prize:').filter(p => p.active !== false).sort((a, z) => a.cost - z.cost), hist = [...store.list('pt:').map(p => ({ d: p.d, why: 'Practice', points: p.points })), ...store.list('ledger:')].sort((a, z) => (a.d < z.d ? 1 : -1));
  const ask = async p => { if (await confirm(p.name, `Ask for this? It costs ${n(p.cost, 'point')}. Your tutor says yes before any points are used.`, 'Ask')) { store.add('ask', { prize: p.id, name: p.name, cost: p.cost, d: dateOf(), state: 'open' }); ctx.sync?.now(); toast('Asked. Your tutor will see it.'); ctx.redraw(); } };
  const total = starCount(store), l = look(store), choose = patch => { setLook(store, patch); paint(store); ctx.sync?.now(); sound.right(3); ctx.redraw(); }, held = asks.reduce((t, a) => t + a.cost, 0);
  return h('div.page.free', head('Rewards', 'Spend points on prizes. Collect stars to open new worlds. Make the site yours.'),
    h('section.card', h('div.row.between', h('h2', 'Prizes'), h('span.row', h('span.gem'), h('b', { style: 'font:600 24px var(--fun)' }, points(b)), n(b, 'point').replace(/^\S+ /, ''))), h('p.soft', `Answer ${s.first} questions in a day to earn a point, then ${s.step} more for each extra one. Next point: ${nextAt - c} more today.`),
      prizes.length ? h('div.prizes', prizes.map(p => { const wait = asks.some(a => a.prize === p.id), have = b - held, can = have >= p.cost; return h('div.prize', h('b', p.name), h('span.cost', h('span.gem'), n(p.cost, 'point')), wait ? h('span.tag.gold', 'Waiting for a yes') : can ? btn('Ask for it', () => ask(p), 'go') : h('div.stack.tight', bar(Math.max(0, have) / p.cost), h('span.soft.small', `${points(p.cost - have)} more to go`))); })) : empty('Prizes show up here when your tutor adds them.')),
    h('section.card', h('div.row.between', h('h2', 'Worlds'), h('span.row', star(), h('b', { style: 'font:600 24px var(--fun)' }, total.toLocaleString('en-US')), 'stars')), h('p.soft', 'Every right answer is a star. Pick a world to travel there.'),
      h('div.worlds', WORLDS.map(w => { const openW = total >= w.need; return h('button.world', { type: 'button', disabled: !openW, 'aria-pressed': String(l.world === w.id), 'aria-label': openW ? w.name : `${w.name}, opens at ${w.need} stars`, onclick: () => choose({ world: w.id }) }, h('span', { style: 'all:unset', svg: sceneSvg(w).replace(/id="(\w\w)/g, 'id="t$1').replace(/url\(#(\w\w)/g, 'url(#t$1') }), !openW && h('div.lockup', icon('lock')), h('span', w.name, h('small', openW ? (l.world === w.id ? 'You are here' : 'Go here') : `${w.need - total} more stars`))); }))),
    h('section.card', h('h2', 'Your buddy'), h('div.buddies', BUDDIES.map(p => h('button.pal', { type: 'button', 'aria-pressed': String(l.buddy === p.id), onclick: () => choose({ buddy: p.id }) }, h('span.buddy', { svg: buddySvg(p.id, l.buddy === p.id ? 'happy' : 'idle') }), h('div', p.name))))),
    h('section.card', h('h2', 'Light or dark'), h('p.soft', 'Your choice follows you to every device.'), h('div', seg([['light', 'Light'], ['dark', 'Dark']], l.theme, v => choose({ theme: v }), 'Light or dark'))),
    hist.length ? h('section.card', h('h2', 'Points history'), h('ul.list', hist.slice(0, 30).map(x => h('li', h('div.item', { style: 'padding:9px 6px' }, h('span.grow', x.why), h('span.soft.small', { style: 'display:inline' }, day(x.d)), h('b.num', `${x.points > 0 ? '+' : '−'}${points(Math.abs(x.points))}`)))))) : null);
}
