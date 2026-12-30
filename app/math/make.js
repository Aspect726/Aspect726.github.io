// Small builders shared by the question files.
import { q } from './core.js';
export const num = (answer, o = {}) => ({ type: 'num', answer: q(answer), ...o });
export const frac = (answer, o = {}) => num(answer, { simplest: true, ...o });
export const near = (answer, within, o = {}) => num(answer, { within, ...o });
export const expr = (a, b, letter, form = 'sum') => ({ type: 'expr', answer: [q(a), q(b)], letter, form });
export const rule = (a, b, letters = ['y', 'x'], o = {}) => ({ type: 'eq', answer: [q(a), q(b)], letters, ...o });
export const ineq = (letter, op, value, o = {}) => ({ type: 'ineq', letter, op, answer: q(value), ...o });
export const point = (x, y, o = {}) => ({ type: 'point', answer: [q(x), q(y)], ...o });
export const list = (values, o = {}) => ({ type: 'list', answer: values.map(v => q(v)), ...o });
export const minutes = (t, o = {}) => ({ type: 'time', answer: t, ...o });
export const at = (t, o = {}) => ({ type: 'time', clock: true, answer: t, ...o });
// wrongs: strings, or [string, what this mistake usually means]
export function choice(r, right, wrongs, o = {}) {
  const items = [[right], ...wrongs.map(w => Array.isArray(w) ? w : [w])];
  const order = o.keep ? items.sort((a, b) => o.keep.indexOf(a[0]) - o.keep.indexOf(b[0])) : r.shuffle(items);
  const { keep, ...rest } = o;
  return { type: 'choice', options: order.map(i => i[0]), says: order.map(i => i[1] || ''), answer: order.findIndex(i => i[0] === right), ...rest };
}
export const yesNo = (r, yes, o = {}) => choice(r, yes ? 'Yes' : 'No', [yes ? 'No' : 'Yes'], { keep: ['Yes', 'No'], ...o });
// t: prompt, f: fields, h: hints, s: worked steps, x: [wrong value, what it means, field]
export const Qn = (t, f, h, s, x = [], fig = '') => ({
  text: t, fields: Array.isArray(f) ? f : [f], hints: [].concat(h), steps: s,
  traps: x.map(([value, say, field = 0]) => ({ value, say, field })), fig
});
