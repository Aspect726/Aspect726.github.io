// Made-up data for looking around without a login. Nothing here is real.
import { rng } from '../math/core.js';
import { make, answersText } from '../math/questions.js';
import { plain } from '../math/core.js';
import { QUESTIONS } from '../content/test.js';
import { addDays, WEEKS } from '../content/course.js';
import { dateOf } from '../learn.js';
export async function fillDemo(store) {
  const r = rng('demo'), today = dateOf(), rows = [], skills = ['dec-add-sub', 'dec-mul', 'frac-mul', 'frac-div', 'rates', 'ratios', 'percent', 'fdp', 'factors', 'order', 'distribute', 'one-step'], sat = addDays(today, -((new Date(`${today}T12:00:00`).getDay() + 1) % 7)), begin = addDays(sat, -21);
  for (let i = 44; i >= 0; i--) { const d = addDays(today, -i); if (r.next() < .25 && i) continue; const n = i ? r.int(9, 27) : 7;
    for (let k = 0; k < n; k++) { const skill = r.pick(skills.slice(0, 5 + Math.floor((44 - i) / 6))), level = r.int(1, 2 + (i < 20)), seed = `${d}/${k}`, q = make(skill, level, seed), ok = r.next() < .55 + (44 - i) * .008 - level * .04, trap = q.traps.find(t => t.field === 0 && !Array.isArray(t.value) && q.fields[0].type === 'num'); rows.push({ id: `a:demo${i}-${k}`, t: 1, at: Date.parse(`${d}T16:00:00`) + k * 6e4, d, skill, level, x: plain(q.text), g: ok ? plain(answersText(q)) : trap ? String(+(+trap.value.v || +trap.value).toFixed(2)) : '12', r: plain(answersText(q)), ok, sec: r.int(18, 95) + level * 12, src: 'daily', ...(q.fig ? { seed, which: q.which } : {}) }); } }
  for (const q of QUESTIONS.slice(0, 24)) { const lost = r.next() < .4 ? 1 : 0; rows.push({ id: `mark:${q.n}`, t: 1, score: q.points - lost, said: '', right: '', causes: lost ? [{ cause: r.pick(['teach', 'directions', 'slip']), points: 1, note: 'An example note about this question.' }] : [], checked: q.n < 18 }); }
  rows.push({ id: 'settings', t: 1, name: 'Sam', goal: 20, partsDone: [1, 2], shareReport: true, testDate: addDays(today, -2), begin });
  // Three weeks of packets are behind, and the fourth week is going on.
  for (let i = 1; i < 24; i++) { const d = addDays(begin, i), n = Math.floor(i / 7) + 1, day = i % 7, w = WEEKS[n - 1], id = `${w.tag}d${day}`; if (d >= today || day < 2) continue;
    if (day === 6) { const score = [14, 16, 18][n - 1]; rows.push({ id: `score:${id}`, t: 1, title: `${w.title} test`, kind: 'Friday test', d, score, max: 20, missed: [5, 9, 14], skills: w.recap.slice(0, 2) }); continue; }
    if (i === 12 || d === addDays(today, -1)) { if (i === 12) rows.push({ id: `packet:${id}`, t: 1, miss: true, done: addDays(d, 1), checked: addDays(d, 1) }, { id: `ledger:miss-${id}`, t: 1, points: -1, why: 'Missed packet', d }); continue; }
    rows.push({ id: `packet:${id}`, t: 1, done: d, ...(r.next() < .8 ? { checked: addDays(d, 1) } : {}) }); }
  ['Pick the movie', 'Extra dessert', 'One hour of games'].forEach((name, i) => rows.push({ id: `prize:d${i}`, t: 1, name, cost: [5, 2, 8][i], active: true }));
  [[40, 13, 23], [33, 15, 21], [26, 16.5, 21], [19, 18, 21], [12, 17.5, 21], [5, 19, 21]].forEach(([ago, score, max], i) => rows.push({ id: `score:d${i}`, t: 1, title: `Check ${i + 1}`, kind: 'Weekly check', d: addDays(today, -ago), score, max }));
  rows.push({ id: 'ledger:d', t: 1, points: 6, why: 'Practice before today', d: addDays(today, -3) }, { id: 'ask:d', t: 1, prize: 'prize:d1', name: 'Extra dessert', cost: 2, d: today, state: 'open' });
  await store.merge(rows);
}
