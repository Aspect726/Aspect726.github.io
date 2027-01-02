import { rng, q, plain, N, M, clock } from './core.js';
import number from './q-number.js';
import ratio from './q-ratio.js';
import algebra from './q-algebra.js';
import geometry from './q-geometry.js';
import data from './q-data.js';
import long from './q-long.js';
export { grade } from './answers.js';

const bank = { ...number, ...ratio, ...algebra, ...geometry, ...data, ...long };
export const hasSkill = id => id in bank;
export const templates = (id, level) => bank[id][level].length;

const same = (field, value) => {
  const a = [].concat(field.type === 'ineq' ? [field.op, field.answer] : field.answer), b = [].concat(value);
  return a.length === b.length && a.every((x, i) => typeof x === 'string' || typeof b[i] === 'string' && !/^[\d.-]+$/.test(b[i]) ? x === b[i] : q(x).eq(q(b[i])));
};
// The same skill, level and seed always give the same question.
export function make(skill, level = 1, seed = 0, which) {
  const list = bank[skill]?.[level];
  if (!list) throw new Error(`No questions for ${skill} level ${level}`);
  const r = rng(`${skill}/${level}/${seed}`), any = Math.floor(r.next() * list.length), n = which ?? any;
  const made = list[n % list.length](r);
  made.traps = made.traps.filter(t => !same(made.fields[t.field], t.value));
  const an = t => t.replace(/\b([Aa]) (?=(8\d*|11|18)\b(?!\/))/g, '$1n ');
  return { ...made, text: an(made.text), hints: made.hints.map(an), steps: made.steps.map(an), skill, level, seed, which: n % list.length };
}
// Questions for a sheet or a session: rotate the templates and avoid repeats.
// Two questions are the same when the words, the picture and the choices are all the same.
export const idOf = q => plain(q.text) + q.fig + q.fields.map(f => [...(f.options || [])].sort()).join();
export function makeSet(plan, seed, seen = new Set()) {
  const used = {};
  return plan.map(([skill, level], i) => {
    const key = `${skill}/${level}`, n = used[key] = (used[key] ?? Math.floor(rng(`${seed}/${key}`).next() * 9)) + 1;
    for (let t = 0; ; t++) {
      const made = make(skill, level, `${seed}/${i}/${t}`, n), id = idOf(made);
      if (!seen.has(id) || t > 40) { seen.add(id); return made; }
    }
  });
}
// The answer as text, for keys and feedback.
export function answerText(f) {
  const n = v => q(v).terminates && !f.simplest ? N(v) : M(v);
  const unit = f.unit ? f.unit === '%' ? '%' : ` ${f.unit}` : '';
  if (f.type === 'num') return (f.answer.n < 0 && f.pre ? '−' : '') + (f.pre || '') + (f.pre === '$' ? N(f.answer.n < 0 ? f.answer.neg() : f.answer, f.answer.whole ? undefined : 2) : f.within === .05 ? N(f.answer, 1).replace(/\.0$/, '') : n(f.answer)) + unit;
  if (f.type === 'choice') return f.options[f.answer];
  if (f.type === 'point') return `(${f.answer.map(n).join(', ')})`;
  if (f.type === 'list') return f.answer.map(n).join(f.ratio ? ' : ' : ', ');
  if (f.type === 'ineq') return `*${f.letter}* ${f.op} ${n(f.answer)}`;
  if (f.type === 'time') { if (f.clock) return clock(f.answer); const h = Math.floor(f.answer / 60), m = f.answer % 60; return [h && `${h} hour${h > 1 ? 's' : ''}`, m && `${m} minutes`].filter(Boolean).join(' '); }
  const line = ([a, b], v) => { a = q(a); b = q(b); const c = a.eq(1) ? '' : a.eq(-1) ? '−' : n(a); return `${a.n ? `${c}*${v}*` : ''}${b.n ? a.n ? ` ${b.n < 0 ? '−' : '+'} ${n(b.abs())}` : n(b) : ''}`; };
  if (f.type === 'eq') return `*${f.letters[0]}* = ${line(f.answer, f.letters[1])}`;
  if (f.type === 'expr') {
    if (f.form === 'sum') return line(f.answer, f.letter);
    const g = (a, b) => b ? g(b, a % b) : a, k = Math.abs(g(f.answer[0].n, f.answer[1].n));
    return `${k}(${line([f.answer[0].div(k), f.answer[1].div(k)], f.letter)})`;
  }
  return '';
}
export const answersText = question => question.fields.map(f => (f.label && question.fields.length > 1 ? `${f.label}: ` : '') + answerText(f)).join('; ');
