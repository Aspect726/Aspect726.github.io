// The pages the student sees.
import { check, dialog, star, stars3, h, m, icon, head, panel, link, btn, bar, empty, pips, day, longDay, n, points, stat, toast, seg, weekday, confirm } from '../ui.js';
import { TOPICS, skillName, SKILLS } from '../content/skills.js';
import { PARTS, partPoints } from '../content/test.js';
import { WEEKS, EARLIER, week, dayTopic, addDays, daysBetween, READY_BY } from '../content/course.js';
import { weekRow, settings, phase, weekNow, answersOn, answers, dateOf, fixList, allStats, pointsFor, streak, testReport, plan, daily, pct, accuracy, STATES, sinceFresh } from '../learn.js';
import { packets, owed, dueToday, finish } from '../packets.js';
import { stateTag } from './lesson.js';
import { courseTabs, readyCount } from './ready.js';
import { reportView } from './report.js';
import { WORLDS, BUDDIES, buddy, buddySvg, look, setLook, sceneSvg, starCount, paint } from '../worlds.js';
import { sound, confetti } from '../fx.js';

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
    course && packetCard(ctx),
    h('section.card.quest', h('div.row.between', h('h2', left ? 'Today’s quest' : 'Quest complete!'), h('b.num', { style: 'font:600 22px var(--fun)' }, `${c} of ${s.goal}`)), questMap(store, c, s.goal),
      h('div.row.between', h('p.soft', { style: 'flex:1 1 240px' }, course && now ? `Week ${now.week} questions with some review.` : open.length ? 'Mostly your fix-up skills, with some review.' : 'A mix of skills, picked for you.'), link(c ? (left ? 'Keep going' : 'Play more') : 'Play', '#/daily', 'go playbtn', { icon: 'play' }))),
    h('div.pagegrid', h('div',
      course && now && !now.over && h('section.card', thisWeek(ctx, now)),
      fix.length ? h('section.card', h('div', h('h2', 'Fix-up skills'), h('p.soft', open.length ? 'Get 5 of your last 6 right to win each one back.' : 'You won back every skill. Amazing!')), h('div.fixgrid', fix.slice(0, 8).map(f => h('a.fix', { href: `#/skill/${f.skill}`, class: f.fixed ? 'done' : '' }, h('span', skillName(f.skill)), f.fixed ? h('span.row.right-t', tick(), 'Won back') : h('span.goals', { role: 'img', 'aria-label': `${f.good} of 5` }, [1, 2, 3, 4, 5].map(i => h('i', { class: i <= f.good ? 'on' : '' }))))))) : null),
    h('div',
      course && road(ctx),
      !course && next && h('section.card', h('h2', 'Practice test'), h('a.mission-card', { href: '#/test' }, h('span.num', String(next.n)), h('span', h('b', s.partsDone.length ? `Next: Part ${next.n}` : 'Start with Part 1'), h('br'), h('span.soft', `${next.title}. On paper.`)))),
      h('section.card', h('h2', 'Your week'), h('ol.weekdots', { 'aria-label': 'The last seven days' }, week.map(x => h('li', h('i', { class: x.count >= s.goal ? 'full' : x.count ? 'part' : '', style: `--p:${Math.min(100, x.count / s.goal * 100)}%`, title: n(x.count, 'question') }, x.count >= s.goal && tick()), weekday(x.d).slice(0, 2))))),
      soon || prize ? h('section.card', h('h2', 'Coming up'), soon && h('div.stack.tight', h('div.row.between', h('span', soon.name), h('span.soft.small', `${soon.need - total} more stars`)), bar(total / soon.need, `${total} of ${soon.need} stars`)), prize && h('div.stack.tight', h('div.row.between', h('span', prize.name), h('span.soft.small', `${points(prize.cost - pts)} more points`)), bar(pts / prize.cost, `${pts} of ${prize.cost} points`)), h('div', link('See rewards', '#/rewards', 'sm'))) : null)));
}
// The road to the April test: one stone for each unit.
function road(ctx) {
  const r = readyCount(ctx.store), left = daysBetween(dateOf(), READY_BY);
  return h('section.card', h('h2', 'Ready for April'), h('a.mission-card', { href: '#/weeks/ready' }, h('span.num', String(r.skills)), h('span', h('b', `${r.skills} of ${r.all} skills ready`), h('br'), h('span.soft', left > 0 ? `${n(left, 'day')} until April 1` : 'Show what you know!'))), h('div.stones', { role: 'img', 'aria-label': `${r.ready} of ${r.of} units ready` }, r.units.map(u => h('i', { title: u.name, style: `--p:${Math.round(u.x * 100)}%`, class: u.done ? 'on' : '' }))));
}
// The packet for today, and any he still owes. Paper comes first.
function packetCard(ctx) {
  const { store } = ctx, d = dateOf(), list = packets(store, d), late = owed(list), now = dueToday(list, d), row = (p, first) => h('div', { class: `packet ${p.state}` }, h('span.num', p.state === 'checked' || p.state === 'done' ? icon('check') : p.name.slice(0, 3)), h('div', { style: 'flex:1 1 210px' }, h('b', p.title), h('p.soft.small', p.state === 'owed' ? `From ${p.name}, ${day(p.due)}. ${first ? 'Do this one first.' : 'Do this one next.'}` : p.state === 'checked' ? p.score ? `Checked. ${points(p.score.score)} of ${points(p.score.max)}.` : 'Checked.' : p.state === 'done' ? 'Finished. Your tutor checks it next.' : p.state === 'away' ? 'You are excused today.' : 'On paper, about 30 minutes.')),
    p.state === 'owed' || p.state === 'today' ? btn('I finished it', () => handIn(ctx, p), 'go') : p.state === 'done' ? btn('Not yet', async () => { await clearDone(store, p); ctx.sync?.now(); ctx.redraw(); }, 'quiet sm') : '');
  if (!now && !late.length) return null;
  return h('section.card.packets', h('div.row.between', h('h2', late.length ? 'Packets to finish' : 'Today’s packet'), h('span.tag.gold', 'Packet first, then screens')), late.slice(0, 1).map(p => row(p, true)), now && row(now), late.length > 1 && h('p.soft', `After that: ${late.slice(1).map(p => p.name).join(', ')}. One each day is plenty.`));
}
const clearDone = (store, p) => store.set(`packet:${p.id}`, { done: null });
// He checks his own work before he hands it in.
function handIn(ctx, p) {
  const C = ['I read each question twice and answered every part.', 'My steps are on the paper.', 'My answers have units.', 'Every answer makes sense.'], on = C.map(() => false);
  dialog(`${p.name} packet`, h('div.stack', h('p', 'Check these four things on your paper first.'), C.map((t, i) => check(t, false, v => { on[i] = v; }))), close => [btn('Hand it in', async () => { if (!on.every(Boolean)) { toast('Check all four first. Look back at your paper.'); return; } await finish(ctx.store, p); close(); sound.right(4); confetti(60); ctx.sync?.now(); ctx.redraw(); }, 'go'), btn('Not yet', close)]);
}
function thisWeek(ctx, now) {
  const w = week(now.week), d = now.day, t = dayTopic(w, d), skills = t.skills.length ? t.skills : [...new Set(w.lessons.flatMap(l => l.skills))], row = weekRow(ctx.store, w);
  return h('div.stack', h('h2', `Week ${w.n}: ${w.title}`), h('p.soft', m(w.goal)), h('ul.list', d < 2 && h('li', h('div.item', icon('book'), h('span.grow', h('b', `Today’s lesson: ${t.title}`), h('span.soft', 'With your tutor')))), d === w.test && h('li', h('div.item', icon('test'), h('span.grow', h('b', t.title), h('span.soft', 'On paper, on your own')))),
    skills.slice(0, 6).map(k => h('li', h('a.item', { href: `#/skill/${k}` }, icon('practice'), h('span.grow', h('b', skillName(k)), h('span.soft', 'Lesson and practice')), stateTag(allStats(ctx.store).get(k).state)))), row.slides && h('li', h('a.item', { href: row.slides, target: '_blank', rel: 'noopener' }, icon('show'), h('span.grow', h('b', 'Lesson slides')), icon('right')))));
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
  const { store } = ctx, s = settings(store), dates = plan(s), now = weekNow(s), stats = allStats(store), all = packets(store), today = dateOf();
  const card = (w, i) => { const mine = all.filter(p => p.tag === w.tag), got = mine.filter(p => p.finished || p.away).length, here = now?.week === w.n && !w.earlier && !now.over, done = w.earlier || weekRow(store, w).done || (dates[w.n].last < today && got === mine.length), skills = [...new Set([...w.lessons, ...(w.earlier ? [] : [w.wed, w.thu])].flatMap(l => l.skills))];
    return h('li', { class: `card weekcard k${i % 5} ${done ? 'done' : ''} ${here ? 'here' : ''}` }, h('div.topichead', h('span.badge2', done ? icon('check') : String(w.n)), h('div', { style: 'flex:1;min-width:0' }, h('h2', w.title), h('p.soft.small', here ? 'This week' : w.earlier ? 'Finished in November' : done ? 'Finished' : `Starts ${day(dates[w.n].first)}`)), buddyFace(i)), h('p', m(w.goal)), !w.earlier && dates[w.n].first <= today && h('p.soft.small', `${got} of ${mine.length} packets finished`),
      skills.length ? h('div.skillrows', skills.slice(0, 8).map(k => h('a', { href: `#/skill/${k}` }, h('span', skillName(k)), stars3(skillStars(stats.get(k)), STATES[stats.get(k).state])))) : ''); };
  return h('div.page.free', head('Lessons', 'Thirteen weeks, from January to the start of April.', courseTabs(ctx, '')), h('ol.weekgrid', WEEKS.map(card)), !settings(ctx.store).fresh && h('h2', { style: 'margin-top:10px' }, 'From November'), !settings(ctx.store).fresh && h('ol.weekgrid', EARLIER.map(card)));
}
const buddyFace = i => h('span.buddy', { 'aria-hidden': 'true', svg: buddySvg(BUDDIES[i % 4].id) });
export function rewardsPage(ctx) {
  const { store } = ctx, s = settings(store), b = pointsFor(store).balance, c = answersOn(store, dateOf()).length, nextAt = c < s.first ? s.first : s.first + (Math.floor((c - s.first) / s.step) + 1) * s.step;
  const asks = store.list('ask:').filter(a => a.state === 'open'), prizes = store.list('prize:').filter(p => p.active !== false).sort((a, z) => a.cost - z.cost), hist = [...sinceFresh(store, store.list('pt:')).map(p => ({ d: p.d, why: 'Practice', points: p.points })), ...sinceFresh(store, store.list('ledger:'))].sort((a, z) => (a.d < z.d ? 1 : -1));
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
