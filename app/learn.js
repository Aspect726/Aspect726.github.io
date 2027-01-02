// Turns saved answers into what to practice next and how it is going.
import { SKILLS, skill as known } from './content/skills.js';
import { UNITS, LAST, DEFAULT_BEGIN, week as courseWeek, dayTopic, taughtBy, schedule, today as courseDay, addDays, daysBetween } from './content/course.js';
import { QUESTIONS, PARTS } from './content/test.js';

export const dateOf = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const DEFAULTS = { name: '', goal: 20, first: 35, step: 10, phase: 'auto', begin: DEFAULT_BEGIN, off: [], missCost: 1, momAfter: 2, fresh: '', partsDone: [], shareReport: false, dark: '' };
export const settings = store => ({ ...DEFAULTS, ...(store.get('settings') || {}) });
// Slides and notes for a week. November's weeks were saved by number before the weeks had tags.
export const weekRow = (store, w) => ({ ...(w.tag[0] === 'w' ? store.get(`week:${w.tag.slice(1)}`) : {}), ...(store.get(`week:${w.tag}`) || {}) });
export const plan = s => schedule({ begin: s.begin, off: s.off });
// 'test' until the course starts, unless the teacher chose one.
export function phase(s, date = dateOf()) { return s.phase !== 'auto' ? s.phase : date >= s.begin ? 'course' : 'test'; }
export const weekNow = (s, date = dateOf()) => courseDay(plan(s), date) || (date < s.begin ? null : date > plan(s)[LAST].last ? { week: LAST, day: 6, over: true } : null);

// A fresh start: work from before settings.fresh stays saved, but only the profile and the weekly reports still show it.
export const sinceFresh = (store, rows) => { const from = settings(store).fresh; return from ? rows.filter(r => !r.d || r.d >= from) : rows; };
let cache = {};
function load(store) {
  if (cache.store !== store || cache.version !== store.version) { const all = store.list('a:').sort((a, b) => (a.at || a.t) - (b.at || b.t)); cache = { store, version: store.version, all, list: sinceFresh(store, all) }; }
  return cache;
}
export const answers = store => load(store).list;
export const allAnswers = store => load(store).all;
export const answersOn = (store, date) => answers(store).filter(a => a.d === date);
export const accuracy = list => list.length ? list.filter(a => a.ok).length / list.length : null;
export const pct = x => x == null ? '' : `${Math.round(x * 100)}%`;

// Strength from 0 to 1. Recent and harder questions count for more, and a few
// right answers are not enough to be sure.
export function strength(list) {
  let up = 0, all = 0, w = 1;
  for (const a of [...list].reverse().slice(0, 12)) { const v = w * (.7 + .3 * (a.level || 1)); all += v; if (a.ok) up += v * (a.hint ? .7 : 1); w *= .88; }
  return all ? up / (all + 1.1) : 0;
}
export function skillStats(store, id) {
  const list = answers(store).filter(a => a.skill === id), s = strength(list), last = list.at(-1);
  const state = !list.length ? 'new' : list.length < 3 ? 'early' : list.length >= 5 && s >= .72 ? 'strong' : s >= .5 ? 'growing' : 'needs';
  return { id, list, count: list.length, right: list.filter(a => a.ok).length, strength: s, state, last: last?.d, level: levelFor(list) };
}
export const STATES = { new: 'Not started', early: 'Just started', needs: 'Needs work', growing: 'Getting there', strong: 'Strong' };
// Three right in a row moves up a level. Two wrong in a row moves down.
export function levelFor(list) {
  let level = 1, run = 0;
  for (const a of list) {
    const l = a.level || 1; if (l < level) continue;
    run = a.ok && !a.hint ? Math.max(0, run) + 1 : a.ok ? Math.max(0, run) : Math.min(0, run) - 1;
    if (run >= 3 && level < 3) { level++; run = 0; } else if (run <= -2 && level > 1) { level--; run = 0; }
  }
  return level;
}
export const allStats = store => {
  if (cache.stats && cache.version === store.version && cache.store === store) return cache.stats;
  answers(store); return cache.stats = new Map(SKILLS.map(s => [s.id, skillStats(store, s.id)]));
};

// Marks from the printed test. mark:12 = {score, causes: [{cause, points, note}], said, right, checked}
export const marks = store => new Map(QUESTIONS.map(q => [q.n, store.get(`mark:${q.n}`)]).filter(([, m]) => m && m.score != null));
export function testReport(store) {
  const m = marks(store), done = QUESTIONS.filter(q => m.has(q.n)), add = (list, f) => list.reduce((n, q) => n + f(q), 0);
  const total = list => ({ got: add(list, q => m.get(q.n).score), of: add(list, q => q.points), count: list.length });
  const topics = [...new Set(done.map(q => q.topic))].map(t => ({ topic: t, ...total(done.filter(q => q.topic === t)) }));
  const causes = {}; for (const q of done) for (const c of m.get(q.n).causes || []) causes[c.cause] = (causes[c.cause] || 0) + c.points;
  const parts = PARTS.map(p => { const all = QUESTIONS.filter(q => q.part === p.n), list = all.filter(q => m.has(q.n)); return { ...p, graded: list.length === all.length, started: list.length > 0, ...total(list), outOf: add(all, q => q.points) }; });
  return { marks: m, done, topics, causes, parts, ...total(done), unchecked: done.filter(q => !m.get(q.n).checked).length };
}
// Every score, with the practice test as one of them. `all` adds the ones from before a fresh start.
export function scores(store, all = false) {
  const list = store.list('score:').map(r => ({ ...r, pct: r.missing ? null : r.score / r.max })); const t = testReport(store);
  if (t.count) list.push({ id: 'test', title: t.count === 82 ? 'Grade 6 practice test' : `Grade 6 practice test, first ${t.count} questions`, kind: 'Test', d: store.get('settings')?.testDate || dateOf(), score: t.got, max: t.of, pct: t.got / t.of });
  return (all ? list : sinceFresh(store, list)).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
}
// Skills to fix, most lost points first. Ideas that need teaching weigh double.
export function fixList(store) {
  const m = marks(store), out = new Map(), stats = allStats(store);
  for (const q of QUESTIONS) {
    const mark = m.get(q.n); if (!mark || mark.score >= q.points) continue;
    const causes = mark.causes || [], teach = causes.filter(c => c.cause === 'teach').reduce((n, c) => n + c.points, 0), lost = q.points - mark.score;
    const list = mark.skills?.length ? mark.skills : q.skills;
    for (const s of list) { const o = out.get(s) || { skill: s, lost: 0, weight: 0, from: [] }; o.lost += lost / list.length; o.weight += (lost + teach) / list.length; o.from.push(q.n); out.set(s, o); }
  }
  // A skill leaves the list after five right answers in the last six since the test.
  const since = store.get('settings')?.testDate || '0000';
  return [...out.values()].map(o => { const after = stats.get(o.skill).list.filter(a => a.d >= since), recent = after.slice(-6), good = recent.filter(a => a.ok).length; return { ...o, good, fixed: recent.length >= 5 && good >= 5, tried: after.length }; }).sort((a, b) => a.fixed - b.fixed || b.weight - a.weight);
}

// Skills missed on packets and Friday tests in the last three weeks, newest and most missed first.
// A skill drops out after three right answers in a row online.
export function paperMisses(store, date = dateOf()) {
  const from = addDays(date, -21), stats = allStats(store), out = new Map();
  for (const x of store.list('score:')) if (x.skills?.length && x.d >= from && x.d <= date) for (const k of x.skills) { const o = out.get(k) || { skill: k, count: 0, last: x.d }; o.count++; if (x.d > o.last) o.last = x.d; out.set(k, o); }
  return [...out.values()].filter(o => { const l = stats.get(o.skill)?.list.filter(a => a.d >= o.last).slice(-3) || []; return !(l.length === 3 && l.every(a => a.ok)); }).sort((a, b) => a.last < b.last ? 1 : a.last > b.last ? -1 : b.count - a.count);
}
// What the next packets should fix: newest paper misses first, then the practice test.
export const focus = (store, count = 6) => [...new Set([...paperMisses(store).map(x => x.skill), ...fixList(store).filter(f => !f.fixed).map(f => f.skill)])].slice(0, count);

// How ready he is for April, unit by unit. Online practice counts first. With little practice, the test marks speak.
export function readiness(store, units = UNITS) {
  const stats = allStats(store), m = marks(store), missed = new Set(paperMisses(store).map(x => x.skill)), seen = new Map();
  for (const q of QUESTIONS) { const mark = m.get(q.n); if (mark) for (const k of q.skills) { const o = seen.get(k) || { got: 0, of: 0 }; o.got += mark.score; o.of += q.points; seen.set(k, o); } }
  const of = id => { const st = stats.get(id), t = seen.get(id), p = t ? t.got / t.of : null; const state = st.count >= 5 ? { strong: 'ready', growing: 'close', needs: 'work' }[st.state] : p == null ? 'unknown' : p >= .85 ? 'ready' : p >= .6 ? 'close' : 'work'; return { id, state: state === 'ready' && missed.has(id) ? 'close' : state, count: st.count, test: p }; };
  return units.map(u => { const skills = u.skills.map(of), n = s => skills.filter(k => k.state === s).length, x = (n('ready') + n('close') * .5) / skills.length; return { ...u, skills, ready: n('ready'), x, done: skills.every(k => k.state === 'ready') }; });
}

// Chooses the next question for the daily practice.
export function nextSkill(store, { recent = [], random = Math.random, date = dateOf() } = {}) {
  const s = settings(store), stats = allStats(store), fix = focus(store, 12), now = weekNow(s, date), course = phase(s, date) === 'course';
  // Practice follows the packets: this week's topics up to today, then old skills this week brings back, then everything taught before.
  const w = course && now ? courseWeek(now.week) : null, days = w ? Array.from({ length: now.day + 1 }, (_, i) => dayTopic(w, i).skills) : [], week = [...new Set(days.flat())], done = w ? [...w.recap, ...taughtBy(now.week - 1)] : [];
  const nextPart = PARTS.find(p => !s.partsDone.includes(p.n)), coming = course || !nextPart ? [] : [...new Set(QUESTIONS.filter(q => q.part === nextPart.n).flatMap(q => q.skills))];
  const seen = SKILLS.filter(k => stats.get(k.id).count).map(k => k.id);
  const groups = course ? [[week, 5], [fix, 2.5], [[...new Set([...done, ...seen])], 2.5]] : [[fix, 5], [coming, 2.5], [seen, 2.5]];
  const open = groups.map(([list, w]) => [list.filter(k => !recent.slice(-2).includes(k)), w]).filter(([l]) => l.length);
  if (!open.length) open.push([SKILLS.map(k => k.id), 1]);
  let x = random() * open.reduce((n, g) => n + g[1], 0), group = open[0][0]; for (const [l, w] of open) { if ((x -= w) <= 0) { group = l; break; } }
  const weight = k => { const st = stats.get(k), rest = st.last ? Math.min(14, Math.max(0, daysBetween(st.last, date))) : 4; return .4 + (1 - st.strength) * 2 + rest / 7; };
  let y = random() * group.reduce((n, k) => n + weight(k), 0); for (const k of group) if ((y -= weight(k)) <= 0) return k;
  return group.at(-1);
}

// Points: one at `first` answers in a day, then one for each `step` more.
export const earned = (count, s) => count < s.first ? 0 : 1 + Math.floor((count - s.first) / Math.max(1, s.step));
export const pointsFor = store => {
  const ledger = sinceFresh(store, store.list('ledger:')), got = sinceFresh(store, store.list('pt:')).reduce((n, r) => n + r.points, 0), extra = ledger.reduce((n, r) => n + r.points, 0);
  return { balance: got + extra, earned: got + ledger.filter(r => r.points > 0).reduce((n, r) => n + r.points, 0) };
};
export function countPoints(store, date) {
  const n = earned(answersOn(store, date).length, settings(store)), old = store.get(`pt:${date}`)?.points || 0;
  if (n > old) { store.set(`pt:${date}`, { points: n, d: date }); return n - old; } return 0;
}
export function streak(store, date = dateOf()) {
  const days = new Set(answers(store).map(a => a.d)); let n = 0, at = days.has(date) ? date : addDays(date, -1);
  while (days.has(at)) { n++; at = addDays(at, -1); } return n;
}
// Everything the graphs need, for the days from `from` to `to`.
export function daily(store, from, to, list = answers(store)) {
  const by = new Map(); for (let d = from; d <= to; d = addDays(d, 1)) by.set(d, { d, count: 0, right: 0, sec: 0 });
  for (const a of list) { const o = by.get(a.d); if (o) { o.count++; o.right += a.ok ? 1 : 0; o.sec += Math.min(a.sec || 0, 600); } }
  return [...by.values()];
}
export const isKnown = id => Boolean(known(id));
