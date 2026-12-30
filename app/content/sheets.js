// Builds the printable sheets for weeks 4 to 12. The same week, day, version
// and focus always build the same sheet, so the key always matches the paper.
import { makeSet, answersText } from '../math/questions.js';
import { rng } from '../math/core.js';
import { LESSONS } from './lessons.js';
import { WEEKS, DAYS, earlierSkills, weekSkills } from './course.js';

const cycle = (skills, levels, from = 0) => levels.map((l, i) => [skills[(i + from) % skills.length], l]);
// Review leans toward recent weeks and toward the skills that need more work.
function review(n, count, r, focus, levels = [1, 2]) {
  const pool = earlierSkills(n), recent = [n - 1, n - 2].filter(w => w > 0).flatMap(weekSkills), seen = new Set(), out = [];
  const weak = focus.filter(s => pool.includes(s));
  while (out.length < count) {
    const from = weak.length && out.length % 3 === 0 ? weak : out.length % 2 ? recent : pool;
    const open = from.filter(s => !seen.has(s)), rest = pool.filter(s => !seen.has(s));
    const skill = r.pick(open.length ? open : rest.length ? rest : pool);
    seen.add(skill); out.push([skill, levels[out.length % levels.length]]);
  }
  return out;
}
const facts = r => Array.from({ length: 8 }, (_, i) => {
  const a = r.int(3, 12), b = r.int(3, 12);
  return i % 2 ? { text: `${a * b} ÷ ${a}`, key: String(b) } : { text: `${a} × ${b}`, key: String(a * b) };
});
const asItem = q => ({ q, text: q.text.replace(/\bType\b/g, 'Write'), fig: q.fig, fields: q.fields, key: answersText(q), steps: q.steps, skill: q.skill });
const mistake = (r, skills, n) => r.shuffle(skills).slice(0, n).map(s => ({
  text: `A student wrote this: “${LESSONS[s].watch.wrong}” What went wrong? Explain it and fix it.`, key: LESSONS[s].watch.fix, skill: s, open: true
}));

export function sheet(n, day, version = 1, focus = []) {
  const w = WEEKS[n - 1], seed = `w${n}d${day}v${version}`, r = rng(seed), all = weekSkills(n);
  const lesson = day < 2 ? w.lessons[day] : day < 4 ? w.lessons[day - 2] : null;
  const seen = new Set(), plan = [], add = (title, note, items) => plan.push({ title, note, items });
  const qs = (list, tag) => makeSet(list, `${seed}/${tag}`, seen).map(asItem);
  let title, remember = [], points = 0;
  if (day < 2) {
    title = lesson.title;
    add('During the lesson', '', qs(cycle(lesson.skills, [1, 1, 1, 2, 2, 2]), 'a'));
    add('Challenges', 'Plan, solve, then explain.', qs(cycle(lesson.skills, [3, 3], 1), 'b'));
    add('Exit ticket', 'On your own.', qs(cycle(lesson.skills, [2], r.int(0, 5)), 'c'));
    add('More practice', 'After the lesson.', qs(cycle(lesson.skills, [1, 2, 1, 2, 2, 2, 3, 2], 1), 'd'));
    add('Review', 'Ideas from earlier weeks.', qs(review(n, 10, r, focus), 'e'));
  } else if (day < 4) {
    title = lesson.title; remember = lesson.skills;
    add('Warm-up', 'Quick, from memory.', facts(r));
    add('Practice', '', qs(cycle(lesson.skills, [1, 1, 1, 2, 2, 2, 2, 2, 3, 3]), 'a'));
    add('Review', 'Ideas from earlier weeks.', qs(review(n, 10, r, focus), 'b'));
    add('Think', 'Explain in a sentence or two.', [{ text: LESSONS[r.pick(lesson.skills)].ask, open: true, key: 'Talk about it together.' }]);
  } else if (day === 4) {
    title = 'Mixed practice';
    add('Warm-up', 'Quick, from memory.', facts(r));
    add('Practice', 'Both topics from this week.', qs(cycle(r.shuffle(all), [2, 1, 2, 2, 1, 2, 2, 3, 2, 3]), 'a'));
    add('Review', 'Ideas from earlier weeks.', qs(review(n, 10, r, focus, [2, 1]), 'b'));
    add('Puzzle', 'Take your time.', qs(cycle(all, [3], r.int(0, 5)), 'c'));
  } else if (day === 5) {
    title = 'Word problems and finding mistakes';
    add('Warm-up', 'Quick, from memory.', facts(r));
    add('Find the mistake', '', mistake(r, all, 2));
    add('Practice', 'Read each question twice.', qs(cycle(r.shuffle(all), [2, 3, 2, 3, 2, 3, 2, 3]), 'a'));
    add('Review', 'Ideas from earlier weeks.', qs(review(n, 10, r, focus, [2, 2, 3]), 'b'));
  } else {
    title = n === 12 ? 'Final check' : 'Weekly check'; points = 21;
    add('This week', '1 point each.', qs(cycle(all, [1, 2, 2, 1, 2, 2, 2, 2, 3, 3]), 'a'));
    add('Earlier weeks', '1 point each.', qs(review(n, 10, r, focus, [2, 2, 1]), 'b'));
    add('Explain', '1 point.', [{ text: LESSONS[r.pick(all)].ask, open: true, key: 'Give the point for a clear reason in the student’s own words.' }]);
  }
  let k = 0; for (const s of plan) for (const i of s.items) i.n = ++k;
  return { week: n, day, name: DAYS[day], title, remember, sections: plan, points, version, count: k };
}
// A sheet of any skills, for the sheet maker.
export function customSheet({ title = 'Practice', skills, count = 12, level = 0, seed = 1 }) {
  const plan = Array.from({ length: count }, (_, i) => [skills[i % skills.length], level || (i < count / 3 ? 1 : i < count * 5 / 6 ? 2 : 3)]);
  const items = makeSet(plan, `custom/${seed}`).map(asItem); items.forEach((q, i) => { q.n = i + 1; });
  return { title, remember: [], sections: [{ title: '', note: '', items }], points: 0, version: seed, count };
}
