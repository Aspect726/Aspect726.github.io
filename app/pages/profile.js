// The student profile, for the teacher.
import { h, m, head, panel, stat, bar, empty, btn, link, points, fullDay, day, n, table, select, toast, icon } from '../ui.js';
import { bars } from '../charts.js';
import { CAUSES } from '../content/test.js';
import { skillName } from '../content/skills.js';
import { testReport, pct, answers, allAnswers, accuracy, scores, settings } from '../learn.js';
import { profiles, areas, gaps, online, LEVELS } from '../profile.js';

let pick = '';
const TAG = { secure: 'good', developing: 'gold', notyet: 'bad' };
const nums = l => l.map((q, i) => [i ? ', ' : '', h('a', { href: `#/tests/q${q}` }, String(q))]), from = l => l.length ? [' (question', l.length > 1 ? 's ' : ' ', nums(l), ')'] : '';
const tries = l => h('ol.redo', l.map(([q, a]) => h('li', m(q, 'p'), h('p.soft', 'Answer: ', m(a, 'b')))));
const FIRST = 6;
// Scores from before the fresh start. They are kept here and count for nothing else.
function earlierScores(store) {
  const from = settings(store).fresh; if (!from) return '';
  const list = scores(store, true).filter(x => x.d < from).reverse(), old = allAnswers(store).filter(a => a.d < from); if (!list.length && !old.length) return '';
  return panel('Earlier scores', h('p.soft.small', `From before the fresh start on ${fullDay(from)}.`), list.length ? table(['Date', 'What', { t: 'Score', n: 1 }, { t: 'Percent', n: 1 }], list.map(x => [day(x.d), x.title, x.missing ? 'Not done' : `${points(x.score)} of ${x.max}`, x.missing ? '' : pct(x.pct)])) : '', old.length ? h('p.soft.small', `Online practice: ${n(old.length, 'question')}, ${pct(accuracy(old))} right.`) : '');
}
export function profilePage(ctx) {
  const { store } = ctx, all = profiles(store), p = all.find(x => x.id === pick) || all[0];
  if (!p) return h('div.page', head('Profile', 'What is solid, what is missing, and what to teach next.'), empty('The profile appears after a test is graded. Ask Claude in your project to make one from the marks.'));
  const r = testReport(store), list = areas(store, p), fix = gaps(store, p), on = online(store), sorted = [...list].sort((a, b) => b.share - a.share), closed = fix.filter(g => g.closed).length, place = p.placement;
  const notes = h('textarea', { rows: '4', placeholder: 'What you notice when you work together', 'aria-label': 'Your notes', onchange: e => { store.set('note:profile', { text: e.target.value }); toast('Saved.'); } }); notes.value = store.get('note:profile')?.text || '';
  const skills = (title, l, none) => panel(title, l.length ? h('ul.list', l.slice(0, 6).map(k => h('li', h('a.item', { href: `#/work/${k.id}` }, h('span.grow', h('b', k.name), h('span.soft', `${k.right} of ${k.count} right, level ${k.level}`)), icon('right'))))) : h('p.soft', none));
  const gap = (g, i) => h('article.panel.gap', h('div.row.between', h('h3', `${i + 1}. ${g.name}`), h('span', { class: `tag ${g.closed ? 'good' : g.tried ? 'gold' : ''}` }, g.closed ? 'Closed' : g.tried ? `${g.good} of 5` : 'Not practiced yet')),
    h('p', m(g.evidence), from(g.questions)), h('p', h('b', 'How to teach it: '), m(g.teach)),
    g.skills.length ? h('div.goals', { role: 'img', 'aria-label': `${g.good} of 5 right` }, [1, 2, 3, 4, 5].map(k => h('i', { class: k <= g.good ? 'on' : '' }))) : '',
    g.practice.length ? h('details', h('summary', `Try ${g.practice.length > 1 ? 'these' : 'this'} together`), tries(g.practice)) : '',
    g.skills.length ? h('div.row.noprint', g.skills.map(k => link(`Lesson: ${skillName(k)}`, `#/skill/${k}`, 'sm')), link('Make a sheet', `#/print/${g.skills[0]}`, 'quiet sm', { icon: 'print' })) : '');
  return h('div.page.profile', head('Profile', `${p.title || 'Student profile'}. Written ${fullDay(p.d)}. The numbers update with every new mark and answer.`, [all.length > 1 && select(all.map(x => [x.id, fullDay(x.d)]), p.id, v => { pick = v; ctx.redraw(); }), btn('Print', () => print(), 'noprint', { icon: 'print' })]),
    h('div.stats', r.count && stat('Practice test', pct(r.got / r.of), `${points(r.got)} of ${r.of} points`), sorted.length > 1 && stat('Areas secure', `${list.filter(x => x.level === 'secure').length} of ${list.length}`, '85% or more'), sorted.length > 1 && stat('Lowest area', pct(sorted.at(-1).share), sorted.at(-1).name), fix.length && stat('Gaps closed', `${closed} of ${fix.length}`, closed ? '' : 'from practice since the test')),
    p.headline && h('section.panel.finding', h('h2', 'The main finding'), p.headline.split('\n').filter(Boolean).map(t => m(t, 'p')), h('p.byline', 'Written by Claude')),
    p.findings.length ? panel('What the test showed', h('div.facts', p.findings.map(f => h('div', h('h3', f.title), m(f.text, 'p'))))) : '',
    h('div.cols', r.parts.some(x => x.graded) ? panel('Test scores by part', bars(r.parts.filter(x => x.graded).map(x => ({ name: `${x.n}. ${x.title}`, x: x.got / x.of, value: pct(x.got / x.of), note: `${points(x.got)} of ${x.of}` })))) : '', r.count ? panel('Why test points were lost', bars(CAUSES.filter(c => r.causes[c.id]).map(c => ({ name: c.name, x: r.causes[c.id] / (r.of - r.got || 1), value: points(r.causes[c.id]), note: c.say }))), h('p.soft.small', `${points(r.of - r.got)} points lost out of ${r.of}.`)) : ''),
    list.length ? panel('Test scores by area', h('ul.areas', sorted.map(a => h('li', h('div.areatop', h('b', a.name), h('span', { class: `tag ${TAG[a.level]}` }, LEVELS[a.level]), h('span.num', `${points(a.got)} of ${a.of}`)), bar(a.share, `${a.name}: ${pct(a.share)}`), h('p.soft.small', 'Question', a.questions.length > 1 ? 's ' : ' ', nums(a.questions), Object.keys(a.lost).length ? `. Lost ${CAUSES.filter(c => a.lost[c.id]).map(c => `${points(a.lost[c.id])} to ${{ teach: 'ideas that need teaching', directions: 'missed directions', slip: 'small slips' }[c.id]}`).join(', ')}.` : '. Full marks.'))))) : '',
    p.sessions.length ? panel('The next lessons, in order', h('ol.redo', p.sessions.map(x => h('li', h('p', h('b', x.name), from(x.questions)), x.practice.length ? x.practice.map(([q, a]) => h('p.soft', 'Start with: ', m(q), ' ', h('span.nowrap', '(', m(a), ')'))) : '')))) : '',
    fix.length ? h('section.stack', h('div', h('h2', 'Every gap, most important first'), h('p.soft', 'A gap closes after 5 of the last 6 online answers on that skill are right, at the level it needs.')), h('div.gaps', fix.slice(0, FIRST).map(gap)), fix.length > FIRST ? h('details.moregaps', h('summary', `Show ${fix.length - FIRST} smaller gaps`), h('div.gaps', fix.slice(FIRST).map((g, i) => gap(g, i + FIRST)))) : '') : '',
    h('div.cols', p.strengths.length ? panel('Strengths', h('ul.ticks.good', p.strengths.map(x => h('li', icon('check'), h('span', m(x.text), from(x.questions)))))) : '', p.habits.length ? panel('Habits to work on', h('ul.ticks', p.habits.map(x => h('li', icon('pencil'), h('span', m(x.text), x.tip && h('span.soft', ' ', h('b', 'Try: '), m(x.tip))))))) : ''),
    place ? panel('ALEKS check', h('p.soft.small', `${place.name}, ${fullDay(place.d)}`), bars([['Mastered', place.mastered], ['Learned', place.learned], ['Still to learn', place.remaining]].map(([name, v]) => ({ name, x: v / (place.mastered + place.learned + place.remaining), value: String(v) }))), h('p.soft.small', `${pct(place.mastered / (place.mastered + place.learned + place.remaining))} of the topics are mastered.`)) : '',
    answers(store).length ? h('div.cols', skills('Strong in online practice', on.strong, 'None yet.'), skills('Needs work in online practice', on.needs, 'None right now.')) : '',
    earlierScores(store),
    panel('Your notes', notes));
}
