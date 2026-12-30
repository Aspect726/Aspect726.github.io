// Reading and grading typed answers. Every field of a question is one of these:
//   num    a number: 3.5, 7/2 and 3 1/2 all match. `simplest` asks for lowest terms.
//   expr   an expression in one letter, with `form` 'sum' or 'product'
//   eq     a rule such as y = 3x + 2
//   ineq   an inequality such as x > 4
//   point  an ordered pair
//   list   numbers in order, or in any order with `set`
//   choice one of `options`
//   time   a clock time or a length of time in minutes
import { Q, q, gcd } from './core.js';

const tidy = s => String(s ?? '').trim()
  .replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[“”"]/g, '')
  .replace(/≤|=<|<=/g, '≤').replace(/≥|=>|>=/g, '≥').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, ' ');

// Returns {value, n, d, mixed} or null.
export function readNumber(text) {
  let s = tidy(text).replace(/^\$|^-\$/, m => m.startsWith('-') ? '-' : '').replace(/(\d),(?=\d{3}(\D|$))/g, '$1').trim();
  let m;
  if (m = s.match(/^(-?)\s*(\d+)\s+(\d+)\s*\/\s*(\d+)$/)) {
    if (!+m[4]) return null;
    const v = new Q(+m[2] * +m[4] + +m[3], +m[4]);
    return { value: m[1] ? v.neg() : v, n: +m[3], d: +m[4], mixed: true };
  }
  if (m = s.match(/^([-+]?)\s*(\d+)\s*\/\s*(-?\d+)$/)) {
    if (!+m[3]) return null;
    const v = new Q(+m[2], +m[3]);
    return { value: m[1] === '-' ? v.neg() : v, n: +m[2], d: Math.abs(+m[3]) };
  }
  if (/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) && s.replace(/\D/g, '').length < 15) return { value: q(s.replace('+', '')), decimal: true };
  return null;
}

// Recursive-descent parser for linear expressions. Values are [coefficient, constant].
export function readExpression(text, letter = 'x') {
  const s = tidy(text).toLowerCase().replace(/\s+/g, ' ').replace(/(\d) (?=\d+\s*\/)/g, '$1#').replace(/ /g, '');
  let i = 0; const L = letter.toLowerCase();
  const fail = () => { throw new Error('Cannot read'); };
  const isConst = a => a[0].n === 0;
  const mul = (a, b) => isConst(a) ? [b[0].mul(a[1]), b[1].mul(a[1])] : isConst(b) ? [a[0].mul(b[1]), a[1].mul(b[1])] : fail();
  function sum() {
    let a = term();
    while (s[i] === '+' || s[i] === '-') { const op = s[i++], b = term(); a = op === '+' ? [a[0].add(b[0]), a[1].add(b[1])] : [a[0].sub(b[0]), a[1].sub(b[1])]; }
    return a;
  }
  function term() {
    if (s[i] === '-') { i++; return mul([q(0), q(-1)], term()); }
    let a = atom();
    for (;;) {
      if (s[i] === '*') { i++; a = mul(a, s[i] === '-' ? term() : atom()); }
      else if (s[i] === '/') { i++; const b = atom(); if (!isConst(b) || !b[1].n) fail(); a = [a[0].div(b[1]), a[1].div(b[1])]; }
      else if (s[i] === '(' || s[i] === L) a = mul(a, atom());
      else return a;
    }
  }
  function atom() {
    if (s[i] === '(') { i++; const a = sum(); if (s[i++] !== ')') fail(); return a; }
    if (s[i] === L) { i++; return [q(1), q(0)]; }
    const m = s.slice(i).match(/^(\d+)#(\d+)\/(\d+)|^(\d+\.?\d*|\.\d+)/);
    if (!m) fail();
    i += m[0].length;
    return [q(0), m[1] !== undefined ? new Q(+m[1] * +m[3] + +m[2], +m[3]) : q(m[4])];
  }
  try { const v = sum(); return i === s.length && s ? v : null; } catch { return null; }
}
const sameLine = (a, b) => a && b && a[0].eq(b[0]) && a[1].eq(b[1]);

function readSide(text, letters) {
  const m = tidy(text).toLowerCase().replace(/\s/g, '').match(/^([^=]+)=([^=]+)$/);
  if (!m) return null;
  const [y, x] = letters.map(l => l.toLowerCase());
  if (m[1] === y) return readExpression(m[2], x);
  if (m[2] === y) return readExpression(m[1], x);
  return null;
}
export function readInequality(text, letter = 'x') {
  const m = tidy(text).toLowerCase().replace(/\s/g, '').match(/^(.+?)([<>≤≥])(.+)$/);
  if (!m) return null;
  const flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
  if (m[1] === letter) { const n = readNumber(m[3]); return n && { op: m[2], value: n.value }; }
  if (m[3] === letter) { const n = readNumber(m[1]); return n && { op: flip[m[2]], value: n.value }; }
  return null;
}
const readList = text => {
  const parts = tidy(text).replace(/^[([{]|[)\]}]$/g, '').split(/\s*[,;:]\s*|\s+(?:and|to)\s+/).filter(Boolean);
  const nums = (parts.length === 1 ? parts[0].split(' ') : parts).map(readNumber);
  return nums.length && nums.every(Boolean) ? nums.map(n => n.value) : null;
};
export function readMinutes(text, clockTime) {
  const s = tidy(text).toLowerCase().replace(/\./g, m => m);
  let m;
  if (clockTime) {
    m = s.match(/^(\d{1,2})\s*:\s*(\d{2})\s*(a|p)?\.?\s*m?\.?$/);
    return m && +m[2] < 60 ? { t: +m[1] % 12 * 60 + +m[2], half: m[3] } : null;
  }
  if (m = s.match(/^(?:(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)\.?)?\s*(?:and\s*)?(?:(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)\.?)?$/)) {
    if (m[1] === undefined && m[2] === undefined) return null;
    return { t: (+m[1] || 0) * 60 + (+m[2] || 0) };
  }
  return null;
}

// "x = 5", "$5", "5 square feet" and "5%" all leave 5.
const stripUnits = (text, letter = '[a-z]') => tidy(text).replace(new RegExp(`^${letter}\\s*=\\s*`, 'i'), '').replace(/^([-+$\d./,\s]*\d)\s*[a-z%].*$/i, '$1').trim();

// Result: {ok, state} where state is 'right', 'wrong', 'unreadable', 'form'.
export function gradeField(field, input) {
  const res = (state, say) => ({ ok: state === 'right', state, say });
  if (field.type === 'choice') return res(+input === field.answer ? 'right' : input === '' || input == null ? 'unreadable' : 'wrong', input === '' || input == null ? 'Choose an answer first.' : '');
  let raw = tidy(input);
  if (!raw) return res('unreadable', 'Type an answer first.');
  if (field.type === 'num') {
    // Units are shown beside the box, so a typed unit is ignored, not punished.
    const clean = stripUnits(raw, field.letter);
    const n = readNumber(clean);
    if (!n) return res('unreadable', 'I could not read that as a number. Try something like 3.5 or 7/2.');
    const target = q(field.answer);
    const near = field.within !== undefined && Math.abs(n.value.v - target.v) <= field.within + 1e-9;
    if (!n.value.eq(target) && !near) return res('wrong');
    if (field.simplest && n.d && (gcd(n.n, n.d) !== 1 || (n.d === 1 && !n.mixed))) return res('form', 'That is equal to the answer. Now write it in simplest form.');
    if (field.simplest && n.mixed && n.n >= n.d) return res('form', 'The fraction part should be less than 1.');
    return res('right');
  }
  if (field.type === 'expr') {
    const v = readExpression(raw, field.letter);
    if (!v) return res('unreadable', `Write an expression, such as 4${field.letter} + 6 or 2(${field.letter} + 3).`);
    if (!sameLine(v, field.answer.map(v => q(v)))) return res('wrong');
    const s = raw.replace(/\s/g, '').toLowerCase();
    if (field.form === 'sum' && (/[()]/.test(s) || (s.match(new RegExp(field.letter, 'gi')) || []).length > 1 || (s.replace(/^-/, '').split(/[+-]/).length > (field.answer[1] ? 2 : 1)))) return res('form', 'That is equal to the answer, but it can still be simplified. Remove parentheses and combine like terms.');
    if (field.form === 'product') {
      const m = s.match(/^\(?(-?\d+)\)?\*?\((.+)\)$/) || (s.match(/^\((.+)\)\*?(\d+)$/) ? [0, s.match(/(\d+)$/)[1], s.slice(1, s.lastIndexOf(')'))] : null);
      if (!m) return res('form', 'That is equal, but it is not factored yet. Write a number times parentheses.');
      const inside = readExpression(m[2], field.letter);
      if (!inside || !inside[0].whole || !inside[1].whole || gcd(inside[0].n, inside[1].n) !== 1) return res('form', 'Good start. There is still a common factor inside the parentheses.');
    }
    return res('right');
  }
  if (field.type === 'eq') {
    const v = readSide(raw, field.letters);
    if (!v) return res('unreadable', `Write a rule that starts with ${field.letters[0]} =.`);
    return res(sameLine(v, field.answer.map(v => q(v))) ? 'right' : 'wrong');
  }
  if (field.type === 'ineq') {
    const v = readInequality(raw, field.letter);
    if (!v) return res('unreadable', `Write an inequality such as ${field.letter} < 5.`);
    return res(v.op === field.op && v.value.eq(field.answer) ? 'right' : 'wrong');
  }
  if (field.type === 'point' || field.type === 'list') {
    const v = readList(raw);
    if (!v) return res('unreadable', field.type === 'point' ? 'Write a point like (3, -2).' : 'Write the numbers with commas between them.');
    let want = field.answer.map(v => q(v));
    if (field.set) { const by = (a, b) => a.v - b.v; v.sort(by); want = [...want].sort(by); }
    return res(v.length === want.length && v.every((x, i) => x.eq(want[i])) ? 'right' : 'wrong');
  }
  if (field.type === 'time') {
    const v = readMinutes(raw, field.clock) || (!field.clock && readNumber(raw) && { t: readNumber(raw).value.v });
    if (!v) return res('unreadable', field.clock ? 'Write a time like 2:45 p.m.' : 'Write a time like 1 hour 20 minutes.');
    if (!field.clock) return res(Math.abs(v.t - field.answer) < 1e-9 ? 'right' : 'wrong');
    const half = field.answer % 1440 < 720 ? 'a' : 'p';
    return res(v.t === field.answer % 720 && (!v.half || v.half === half) ? 'right' : 'wrong');
  }
  throw new Error(`Unknown field type ${field.type}`);
}

export function grade(question, inputs) {
  const fields = question.fields.map((f, i) => gradeField(f, inputs[i]));
  const unreadable = fields.find(f => f.state === 'unreadable');
  const form = fields.find(f => f.state === 'form');
  const ok = fields.every(f => f.ok);
  let say = '';
  if (!ok) {
    if (unreadable) say = unreadable.say;
    else {
      // A known wrong answer gets an explanation of the likely mistake.
      const i = fields.findIndex(f => f.state === 'wrong');
      if (i >= 0) say = question.fields[i].says?.[+inputs[i]] || '';
      if (i >= 0 && !say) {
        for (const trap of question.traps || []) if ((trap.field || 0) === i && matches(question.fields[i], inputs[i], trap.value)) { say = trap.say; break; }
      } else if (i < 0 && form) say = form.say;
    }
  }
  return { ok, fields, say, retry: Boolean(unreadable) || (!ok && fields.every(f => f.ok || f.state === 'form')) };
}
function matches(field, input, value) {
  if (field.type === 'choice') return +input === value;
  if (field.type === 'num') { const n = readNumber(stripUnits(input)); return Boolean(n) && Math.abs(n.value.v - q(value).v) < 1e-9; }
  if (field.type === 'expr') return sameLine(readExpression(input, field.letter), value.map(v => q(v)));
  if (field.type === 'eq') return sameLine(readSide(input, field.letters), value.map(v => q(v)));
  if (field.type === 'ineq') { const v = readInequality(input, field.letter); return Boolean(v) && v.op === value[0] && v.value.eq(value[1]); }
  if (field.type === 'point' || field.type === 'list') { const v = readList(input); return Boolean(v) && v.length === value.length && v.every((x, i) => x.eq(value[i])); }
  if (field.type === 'time') { const v = readMinutes(input, field.clock); return Boolean(v) && v.t === (field.clock ? value % 720 : value); }
  return false;
}
