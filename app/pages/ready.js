// Ready for April: every unit of the course, and how well he knows it now.
import { h, icon, head, seg, bar, n, day, stat, star } from '../ui.js';
import { NEXT, READY_BY, WEEKS, daysBetween } from '../content/course.js';
import { skillName } from '../content/skills.js';
import { readiness, dateOf, plan, settings } from '../learn.js';

const WORD = { ready: 'Ready', close: 'Almost there', work: 'Needs work', unknown: 'Not practiced yet' }, TAG = { ready: 'good', close: 'blue', work: 'gold', unknown: '' };
// The weeks that teach a unit, from the sections each lesson names.
const weeksFor = id => WEEKS.filter(w => [...w.lessons, w.wed, w.thu].some(l => l.im.some(x => x.startsWith(id)))).map(w => w.n);
export const courseTabs = (ctx, at) => { const base = ctx.role === 'teacher' ? 'course' : 'weeks'; return seg([['', 'Weeks'], ['ready', 'Ready for April']], at, v => ctx.go(`#/${base}${v ? `/${v}` : ''}`), 'Show'); };
export const readyCount = store => { const u = readiness(store); return { units: u, ready: u.filter(x => x.done).length, of: u.length, skills: u.reduce((t, x) => t + x.ready, 0), all: u.reduce((t, x) => t + x.skills.length, 0) }; };
export function readyPage(ctx) {
  const { store } = ctx, teacher = ctx.role === 'teacher', r = readyCount(store), left = daysBetween(dateOf(), READY_BY), dates = plan(settings(store)), next = readiness(store, NEXT);
  const unit = u => { const w = weeksFor(u.id), open = u.skills.filter(k => k.state !== 'ready').sort((a, b) => ['work', 'close', 'unknown'].indexOf(a.state) - ['work', 'close', 'unknown'].indexOf(b.state));
    return h('li', { class: `card unit ${u.done ? 'done' : ''}` }, h('div.unithead', h('span.badge2', u.done ? icon('check') : u.id), h('div', { style: 'flex:1;min-width:0' }, h('h2', u.name), h('p.soft.small', w.length ? `${w.length > 1 ? 'Weeks' : 'Week'} ${w.join(', ')}` : '')), h('b.num', `${u.ready} of ${u.skills.length}`)), bar(u.x, `${Math.round(u.x * 100)}% ready`),
      open.length ? h('ul.unitskills', open.map(k => h('li', h('a', { href: `#/skill/${k.id}` }, h('span', skillName(k.id)), h('span', { class: `tag ${TAG[k.state]}` }, WORD[k.state])), teacher && h('span.soft.small', [k.count ? n(k.count, 'answer') : 'No online practice', k.test != null && `${Math.round(k.test * 100)}% on the practice test`].filter(Boolean).join(', '))))) : h('p.row.right-t', star(), 'Every skill is ready.')); };
  return h(teacher ? 'div.page' : 'div.page.free', head('Ready for April', teacher ? 'Each unit of IMT1, from the practice test, the packets and online practice.' : 'Finish every unit before the test.', courseTabs(ctx, 'ready')),
    h('div.stats', stat('Units ready', `${r.ready} of ${r.of}`, r.ready === r.of ? 'All of them!' : ''), stat('Skills ready', `${r.skills} of ${r.all}`), stat('Until April 1', left > 0 ? n(left, 'day') : 'It is time', left > 0 ? `${n(Math.ceil(left / 7), 'week')} to go` : ''), teacher && stat('Last new lesson', day(dates[11].last), 'then testing and repair')),
    teacher && h('p.soft', 'A skill is ready when online practice is strong. With fewer than 5 answers online, it needs 85% on the practice test. A miss on a recent packet moves it back to “almost there”.'),
    h('ol.units', r.units.map(unit)),
    teacher && h('section.stack', h('h2', 'A head start on IMT2'), h('ol.units', next.map(unit))));
}
