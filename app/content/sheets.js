// Builds the printable packets and tests. The same week, day, version and focus
// always build the same sheet, so the key always matches the paper.
//
// A packet is one sheet, front and back: Remember, You already know this, Today,
// Story problems, Fix-up, Explain. Weeks 1 and 3 use finished PDFs instead.
import { make, makeSet, templates, answersText, idOf } from '../math/questions.js';
import { rng, plain } from '../math/core.js';
import { LESSONS } from './lessons.js';
import { WEEKS, UNITS, DAYS, week, dayTopic, taughtBy } from './course.js';
import { TOPICS, skillName } from './skills.js';

const cycle = (skills, levels, from = 0) => skills.length ? levels.map((l, i) => [skills[(i + from) % skills.length], l]) : [];
const asItem = (q, pts) => ({ q, text: q.text.replace(/\bType\b/g, 'Write'), fig: q.fig, fields: q.fields, key: answersText(q), steps: q.steps, skill: q.skill, ...(pts ? { pts } : {}) });
// A question that tells a story: more than one sentence, or a long one.
const isStory = q => { const t = plain(q.text); return t.length > 105 || (t.length > 70 && /[a-z]{3}[^.?]*\. .*[.?]$/.test(t)); };
// His gaps on the practice test. They fill the Fix-up part until newer misses take their place.
const GAPS = ['frac-left', 'parallelograms', 'box-plots', 'triangles', 'quartiles', 'rates', 'mean', 'ratios', 'inequalities', 'dec-mul'];
// The full practice test leaves out a few skills that hide inside other questions.
const TEST_A = ['factors', 'exponents', 'order', 'dec-add-sub', 'dec-mul', 'dec-div', 'money-steps', 'frac-mul', 'frac-div', 'frac-whole', 'frac-left', 'ratios', 'rates', 'units', 'ratio-puzzles', 'fdp', 'percent', 'percent-change', 'distribute', 'factor-expr', 'like-terms', 'one-step', 'equation-stories', 'inequalities', 'two-step'];
const TEST_B = ['absolute', 'signed-add', 'signed-mul', 'plane', 'plane-distance', 'rules', 'graphs', 'proportional', 'rules-match', 'parallelograms', 'triangles', 'composite', 'surface', 'volume', 'scale-copies', 'maps', 'circumference', 'circle-area', 'displays', 'mean', 'median', 'outliers', 'quartiles', 'box-plots', 'mad'];
const HARD = new Set(['money-steps', 'frac-left', 'ratio-puzzles', 'rules-match', 'mean', 'rates', 'percent-change', 'surface', 'maps', 'inequalities']);

function builder(seed) {
  const r = rng(seed), seen = new Set(), sections = [], used = {};
  // When every kind of question at a level is on the page already, take the next level instead.
  const spread = list => list.map(([k, l]) => { const open = [l, l + 1, l - 1, 3, 1].find(x => x > 0 && x < 4 && (used[`${k}/${x}`] || 0) < templates(k, x)) || l; used[`${k}/${open}`] = (used[`${k}/${open}`] || 0) + 1; return [k, open]; });
  const qs = (list, tag, pts) => makeSet(spread(list), `${seed}/${tag}`, seen).map((q, i) => asItem(q, Array.isArray(pts) ? pts[i] : pts));
  // Picks a story for each skill, from level 3 first.
  const stories = (skills, tag) => skills.map((k, i) => {
    const all = [3, 2].flatMap(l => r.shuffle(Array.from({ length: templates(k, l) }, (_, w) => [l, w]))).map(([l, w]) => make(k, l, `${seed}/${tag}/${i}`, w)), fresh = all.filter(q => !seen.has(idOf(q)));
    const q = fresh.find(isStory) || fresh[0] || all[0]; seen.add(idOf(q)); return asItem(q);
  });
  const add = (title, note, items, o = {}) => { if (items.length) sections.push({ title, note, items, ...o }); };
  return { r, qs, stories, add, sections };
}
const finish = (o, sections, extra = {}) => { let k = 0, points = 0; for (const s of sections) for (const i of s.items) { i.n = ++k; points += i.pts || 0; } return { ...o, sections, count: k, points, remember: [], ...extra }; };
const ask = s => ({ text: `${LESSONS[s].ask}`, open: true, skill: s, key: 'Look for a clear reason in the student’s own words.' });
const mistake = s => ({ text: `A student wrote: “${LESSONS[s].watch.wrong}” Explain what went wrong, and fix it.`, open: true, skill: s, key: LESSONS[s].watch.fix });

export function sheet(n, day, version = 1, focus = []) {
  const w = week(n), seed = `j${n}d${day}v${version}`, b = builder(seed), { r, qs, stories, add, sections } = b, topic = dayTopic(w, day), taught = taughtBy(n);
  const base = { week: n, tag: w.tag, day, name: DAYS[day], title: topic.title, version };
  const weak = [...new Set([...focus, ...GAPS])].filter(k => taught.includes(k));
  if (w.exam && day < 2 && n === 12) return examPart(base, b, day);
  if (day === w.test) return n === 13 ? finalCheck(base, b, focus) : w.halfway ? halfway(base, b, taught) : friday(base, b, w, n, weak);
  // Repair lessons take the two weakest skills. Win-back days start with the skills that lost points.
  let skills = topic.skills; if (!skills.length) { skills = [weak[day] || GAPS[day]]; base.title = `${topic.title}: ${skillName(skills[0])}`; }
  if (w.exam && day > 1) skills = [...skills.filter(k => focus.includes(k)), ...skills.filter(k => !focus.includes(k))].slice(0, 6);
  // Recap turns through the week's list, so each old skill comes back two or three times.
  const pool = w.recap.filter(k => !skills.includes(k)), at = day * 4, recap = Array.from({ length: 4 }, (_, i) => [pool[(at + i) % pool.length], (day + i) % 3 === 2 ? 2 : 1]);
  if (day === 2 || day === 5) recap[3] = [w.five, 2];
  const known = (count = 4) => add('You already know this', day < 2 ? 'Keep it sharp.' : 'About 5 minutes.', qs(recap.slice(0, count), 'known'));
  const fix = weak.filter(k => !skills.includes(k) && !recap.slice(0, 4).some(x => x[0] === k)), fixUp = () => add('Fix-up', 'You have missed these before. Win them back.', qs(cycle(fix, [2, 2], (day - 2) * 2), 'fix'));
  if (day < 2) {
    add('With your teacher', '', qs(cycle(skills, [1, 2, 2]), 'a'));
    add('On your own', 'Draw it if you get stuck.', qs(cycle(skills, [1, 2, 2], 1), 'b'));
    add('Story problems', 'Read twice. Show every step.', stories(cycle(skills, [3, 3]).map(x => x[0]), 'c'));
    add('Exit question', 'No help on this one.', qs(cycle(skills, [2], r.int(0, 5)), 'd'));
    known(4);
  } else {
    const long = day === 5;
    known(); add('Today', 'Draw it if you get stuck.', qs(cycle(skills, long ? [1, 2, 2] : [1, 2, 2, 2]), 'a'));
    add('Story problems', 'Read twice. Show every step.', stories(cycle(skills, long ? [3, 3, 3] : [3, 3], 1).map(x => x[0]), 'c'));
    fixUp(); add('Explain', 'Write a sentence with the word “because.”', [(day % 2 ? mistake : ask)(skills[r.int(0, skills.length - 1)])]);
  }
  return finish(base, sections, { remember: skills.slice(0, 1) });
}
// 20 points: 12 on this week, 6 on earlier weeks or a retest, 2 for an explanation.
function friday(base, { qs, stories, add, sections, r }, w, n, weak) {
  const own = [...new Set([...w.lessons, w.wed, w.thu].flatMap(x => x.skills))], earlier = [...new Set([...weak, ...w.recap])].filter(k => !own.includes(k));
  add('This week', '1 point each.', qs(cycle(own, [1, 2, 2, 2, 2, 2]), 'a', 1));
  add('Story problems', '2 points each: one for the steps and one for the answer.', stories(cycle(own, [3, 3, 3], r.int(0, 5)).map(x => x[0]), 'b').map(i => ({ ...i, pts: 2 })));
  if (w.retest) add('Retest', '1 point each. These are like questions from the practice test.', qs(w.retest.split(' ').map(k => [k, 3]), 'r', 1));
  else add('Earlier weeks', '1 point each.', qs(cycle(r.shuffle(earlier), [2, 1, 2, 1, 2, 2]), 'c', 1));
  add('Explain', '2 points. Write a sentence with the word “because.”', [{ ...ask(own[r.int(0, own.length - 1)]), pts: 2 }]);
  return finish(base, sections, { test: true });
}
// 30 points: four from each of the first seven units, and 2 for an explanation.
function halfway(base, { qs, add, sections, r }, taught) {
  const all = UNITS.slice(0, 7).map(u => qs(cycle(r.shuffle(u.skills.filter(k => taught.includes(k))), [2, 2, 3]), u.id, [1, 1, 2]));
  add('Part 1', '1 point each.', all.flatMap(q => q.slice(0, 2))); add('Part 2', '2 points each: one for the steps and one for the answer.', all.map(q => q[2]));
  add('Explain', '2 points. Write a sentence with the word “because.”', [{ ...ask(r.pick(['frac-left', 'ratios', 'one-step', 'parallelograms'])), pts: 2 }]);
  return finish(base, sections, { test: true });
}
// The full practice test: 25 questions, 50 points in each sitting.
function examPart(base, { qs, add, sections }, day) {
  const list = day ? TEST_B : TEST_A; let first = 0;
  for (const t of TOPICS) { const own = list.filter(k => t.skills.some(s => s.id === k)); if (own.length) add(t.name, first++ ? '' : '2 points each.', qs(own.map(k => [k, HARD.has(k) ? 3 : 2]), t.id, 2)); }
  return finish(base, sections, { test: true });
}
// Two questions from every unit. Skills that still need work go first.
function finalCheck(base, { qs, add, sections, r }, focus) {
  const all = []; for (const u of UNITS) { const mix = r.shuffle(u.skills), own = [...mix.filter(k => focus.includes(k)), ...mix.filter(k => !focus.includes(k))]; all.push(...qs(cycle(own, [2, 3]), u.id, 1)); }
  add('Two from every unit', '1 point each.', all);
  return finish(base, sections, { test: true });
}
// One extra page for week 3, whose packets were printed in November: two questions a day on weeks 1 and 2.
export function fixPage(version = 1, focus = []) {
  const { qs, add, sections } = builder(`j3fix-v${version}`), own = ['frac-left', 'parallelograms', 'frac-whole', 'box-plots', 'triangles', 'quartiles', 'frac-div', 'median', 'money-steps', 'frac-left'];
  const list = [...new Set([...focus.filter(k => own.includes(k)), ...own])]; while (list.length < 10) list.push(own[list.length % 3]);
  ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].forEach((d, i) => add(d, '', qs(list.slice(i * 2, i * 2 + 2).map(k => [k, 2]), d)));
  return finish({ week: 3, tag: 'w3', day: 7, name: 'Fix-up page', title: 'Fix-up page', version }, sections, { note: 'Two a day, after the printed packet. Work on your own paper and number each answer.' });
}
// A sheet of any skills, for the sheet maker.
export function customSheet({ title = 'Practice', skills, count = 12, level = 0, seed = 1 }) {
  const plan = Array.from({ length: count }, (_, i) => [skills[i % skills.length], level || (i < count / 3 ? 1 : i < count * 5 / 6 ? 2 : 3)]);
  return finish({ title, version: seed }, [{ title: '', note: '', items: makeSet(plan, `custom/${seed}`).map(q => asItem(q)) }]);
}
export const GENERATED = WEEKS.filter(w => !w.files && !w.printed).map(w => w.n);
