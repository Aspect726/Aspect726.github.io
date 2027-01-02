import { q, N, F, M, P, $, gcd } from './core.js';
import { num, frac, expr, ineq, list, choice, yesNo, point, rule, Qn } from './make.js';
import * as fig from './figures.js';
const X = r => r.pick(['x', 'n', 'm', 'y', 'k']);
const cx = (c, v) => `${c === 1 ? '' : c === -1 ? '−' : N(c)}*${v}*`;

export default {
  evaluate: {
    1: [r => {
      const a = r.int(4, 9), b = r.int(2, 6), m = r.int(3, 6), n = r.until(() => r.int(1, 5), n => n * b < m * a && n > 1 || b >= 6 && n === 1);
      return Qn(`Find the value of ${m}*a* − ${cx(n, 'b')} when *a* = ${a} and *b* = ${b}.`, num(m * a - n * b), [`${m}*a* means ${m} × *a*.`, 'Put each number in place of its letter.'], [`${m} × ${a} − ${n === 1 ? '' : `${n} × `}${b}`, `= ${m * a} − ${n * b} = ${m * a - n * b}`], [[q(`${m}${a}`).sub(q(`${n}${b}`)), `${m}*a* means ${m} times *a*, not the digits side by side.`]]);
    }],
    2: [r => {
      const a = r.int(2, 6), b = r.int(1, 5), k = r.int(2, 4);
      return Qn(`Find the value of ${k}(*a* + *b*)^2 when *a* = ${a} and *b* = ${b}.`, num(k * (a + b) ** 2), ['Replace the letters, then do the parentheses first.', 'The exponent comes before multiplying.'], [`${k}(${a} + ${b})^2 = ${k} × ${a + b}^2`, `= ${k} × ${(a + b) ** 2} = ${k * (a + b) ** 2}`], [[(k * (a + b)) ** 2, `Square ${a + b} first. The exponent does not include the ${k}.`], [k * (a * a + b * b), 'Add inside the parentheses before you square.']]);
    }, r => {
      const b = r.pick([2, 4, 6, 8, 10]), a = r.int(3, 9), d = 2;
      return Qn(`Find the value of *a*^2 + *b* ÷ ${d} when *a* = ${a} and *b* = ${b}.`, num(a * a + b / d), ['Do the exponent, then the division, then add.'], [`${a}^2 + ${b} ÷ ${d} = ${a * a} + ${b / d} = ${a * a + b / d}`], [[q(a * a + b, d), 'You added before dividing.'], [2 * a + b / d, `${a}^2 is ${a} × ${a}, not ${a} × 2.`]]);
    }],
    3: [r => {
      const a = r.frac([2, 3, 4]), b = r.int(2, 6) * a.d, c = r.int(2, 9);
      return Qn(`Find the value of *xy* − ${c}*x* + *y* when *x* = ${F(a)} and *y* = ${b * 2}. Write a fraction or a decimal.`, num(a.mul(b * 2).sub(a.mul(c)).add(b * 2)), ['*xy* means *x* times *y*.', 'Find each part, then combine from left to right.'], [`*xy* = ${F(a)} × ${b * 2} = ${N(a.mul(b * 2))}`, `${c}*x* = ${F(a.mul(c))}`, `${N(a.mul(b * 2))} − ${F(a.mul(c))} + ${b * 2} = ${M(a.mul(b * 2).sub(a.mul(c)).add(b * 2))}`]);
    }, r => {
      const [f, p, g] = [r.pick([12, 15, 18]), r.pick([3, 4, 5]), r.int(6, 12)];
      return Qn(`A bowling alley charges *s* dollars for shoes and *g* dollars for each game. Four friends each rent shoes and each play ${p} games. Which expression gives the total cost?`, choice(r, `4(*s* + ${p}*g*)`, [[`4*s* + ${p}*g*`, `Each of the 4 friends plays ${p} games, so the games also need the 4.`], `4 + *s* + ${p}*g*`, `${4 * p}(*s* + *g*)`]), ['Write the cost for one friend first.', 'Then multiply all of it by 4.'], [`One friend: *s* + ${p}*g*`, `Four friends: 4(*s* + ${p}*g*)`]);
    }]
  },
  distribute: {
    1: [r => {
      const v = X(r), a = r.int(2, 9), b = r.int(2, 12);
      return Qn(`Write ${a}(*${v}* + ${b}) without parentheses.`, expr(a, a * b, v), [`The ${a} multiplies both parts inside.`], [`${a} × *${v}* = ${a}*${v}*`, `${a} × ${b} = ${a * b}`, `${a}*${v}* + ${a * b}`], [[[a, b], `The ${a} must multiply the ${b} too.`], [[a, a + b], `Multiply ${a} × ${b}. Do not add them.`]], fig.rectangle(10, 5, '', String(a), { split: { at: .6, left: v, right: String(b) } }));
    }],
    2: [r => {
      const v = X(r), a = r.int(2, 8), c = r.int(2, 6), b = r.int(1, 9), minus = r.next() < .5;
      return Qn(`Write ${a}(${c}*${v}* ${minus ? '−' : '+'} ${b}) without parentheses.`, expr(a * c, minus ? -a * b : a * b, v), [`Multiply ${a} × ${c}*${v}* and ${a} × ${b}.`, 'Keep the sign between them.'], [`${a} × ${c}*${v}* = ${a * c}*${v}*`, `${a} × ${b} = ${a * b}`, `${a * c}*${v}* ${minus ? '−' : '+'} ${a * b}`], [[[a * c, minus ? -b : b], `The ${a} must multiply the ${b} too.`], [[a + c, minus ? -a * b : a * b], `${a} × ${c}*${v}* means multiply ${a} and ${c}.`]]);
    }, r => {
      const [who] = r.names(1), a = r.int(3, 7), b = r.int(2, 6), x = r.int(2, 5);
      return Qn(`${who} says ${a}(*x* + ${b}) and ${a}*x* + ${b} are equivalent. Put *x* = ${x} into both. What do you get?`, [num(a * (x + b), { label: `${a}(x + ${b})` }), num(a * x + b, { label: `${a}x + ${b}` }), yesNo(r, false, { label: `Is ${who} right?` })], ['For the first one, add inside the parentheses first.', 'Equivalent expressions match for every number.'], [`${a}(${x} + ${b}) = ${a} × ${x + b} = ${a * (x + b)}`, `${a} × ${x} + ${b} = ${a * x + b}`, `They are different, so they are not equivalent. ${a}(*x* + ${b}) = ${a}*x* + ${a * b}.`]);
    }],
    3: [r => {
      const v = X(r), a = r.int(2, 5), b = r.int(2, 5), c = r.int(1, 6), d = r.int(2, 6), e = r.int(1, 6);
      return Qn(`Write ${a}(${b}*${v}* + ${c}) + ${d}(*${v}* + ${e}) without parentheses, in simplest form.`, expr(a * b + d, a * c + d * e, v), ['Expand each part on its own first.', 'Then combine like terms.'], [`${a}(${b}*${v}* + ${c}) = ${a * b}*${v}* + ${a * c}`, `${d}(*${v}* + ${e}) = ${d}*${v}* + ${d * e}`, `Together: ${a * b + d}*${v}* + ${a * c + d * e}`]);
    }, r => {
      const w = r.int(4, 9), b = r.int(3, 9), x = r.int(4, 12), A = w * (x + b);
      return Qn(`A garden ${w} feet wide is split into two beds. One bed is *x* feet long and the other is ${b} feet long. The total area is ${A} square feet. Find *x*.`, num(x, { label: 'x', unit: 'feet' }), [`The whole garden is ${w} by (*x* + ${b}).`, `Take away the area of the bed you know, ${w} × ${b}.`], [`${w}(*x* + ${b}) = ${A}`, `${w}*x* + ${w * b} = ${A}`, `${w}*x* = ${A - w * b}, so *x* = ${x}`], [[x + b, `That is the length of the whole garden. Take away ${b}.`]], fig.rectangle(10, 4, '', `${w} ft`, { split: { at: .58, left: 'x ft', right: `${b} ft` } }));
    }]
  },
  'factor-expr': {
    1: [r => {
      const v = X(r), [a, b] = r.until(() => [r.int(1, 6), r.int(2, 9)], ([a, b]) => gcd(a, b) === 1), g = r.int(2, 9);
      return Qn(`Factor ${g * a}*${v}* + ${g * b}. Take out the greatest common factor.`, expr(g * a, g * b, v, 'product'), [`What is the largest number that divides both ${g * a} and ${g * b}?`, `Write it outside, then divide each term by it.`], [`The greatest common factor of ${g * a} and ${g * b} is ${g}.`, `${g}(${cx(a, v)} + ${b})`, `Check by expanding: ${g * a}*${v}* + ${g * b}`]);
    }],
    2: [r => {
      const v = X(r), [a, b] = r.until(() => [r.int(2, 7), r.int(2, 9)], ([a, b]) => gcd(a, b) === 1), g = r.pick([4, 6, 8, 9, 12]);
      return Qn(`Fill in the blanks: ${g * a}*${v}* + ${g * b} = ${g}( ? + ? ). Type the whole right side.`, expr(g * a, g * b, v, 'product'), [`Divide each term by ${g}.`], [`${g * a}*${v}* ÷ ${g} = ${a}*${v}*`, `${g * b} ÷ ${g} = ${b}`, `${g}(${a}*${v}* + ${b})`]);
    }],
    3: [r => {
      const [a, b] = r.until(() => [r.int(2, 5), r.int(3, 9)], ([a, b]) => gcd(a, b) === 1), g = r.pick([4, 6, 8]), v = X(r);
      return Qn(`A rectangle has an area of (${g * a}*${v}* + ${g * b}) square feet. Its width is ${g} feet. Write an expression for its length.`, expr(a, b, v), [`Length = area ÷ width. Divide both terms by ${g}.`], [`${g * a}*${v}* + ${g * b} = ${g}(${a}*${v}* + ${b})`, `The length is ${a}*${v}* + ${b} feet.`], [[[a, g * b], `Divide ${g * b} by ${g} too.`]]);
    }, r => {
      const a = r.int(13, 38), b = r.int(13, 38), s = r.pick([10, 20, 50, 100]), A = r.int(11, s - 1 > 89 ? 89 : s - 1), k = r.pick([7, 13, 17, 23]);
      const x = s > 20 ? A : r.int(1, s - 1);
      return Qn(`Use factoring to find ${k} × ${x} + ${k} × ${s - x} in your head.`, num(k * s), [`Both products have a ${k}. Take it out.`, `${x} + ${s - x} = ${s}`], [`${k}(${x} + ${s - x})`, `= ${k} × ${s} = ${N(k * s)}`]);
    }]
  },
  'like-terms': {
    1: [r => {
      const v = X(r), a = r.int(2, 9), b = r.int(2, 9), c = r.int(1, 9), d = r.int(1, 9);
      return Qn(`Simplify ${a}*${v}* + ${c} + ${b}*${v}* + ${d}.`, expr(a + b, c + d, v), [`Count the *${v}*’s together. Count the plain numbers together.`], [`${a}*${v}* + ${b}*${v}* = ${a + b}*${v}*`, `${c} + ${d} = ${c + d}`, `${a + b}*${v}* + ${c + d}`], [[[a + b + c + d, 0], `Plain numbers and *${v}*’s are different kinds of things, so they stay apart.`]]);
    }],
    2: [r => {
      const v = X(r), a = r.int(5, 12), b = r.int(1, 4), c = r.int(8, 15), d = r.int(1, 7);
      return Qn(`Simplify ${a}*${v}* + ${c} − ${cx(b, v)} − ${d}.`, expr(a - b, c - d, v), ['The sign in front of a term belongs to it.', `${a} *${v}*’s take away ${b}.`], [`${a}*${v}* − ${cx(b, v)} = ${a - b}*${v}*`, `${c} − ${d} = ${c - d}`, `${a - b}*${v}* + ${c - d}`], [[[a + b, c - d], `Look at the sign in front of ${cx(b, v)}.`], [[a - b, c + d], `Look at the sign in front of ${d}.`]]);
    }, r => {
      const v = X(r), a = r.int(2, 5), b = r.int(2, 6), c = r.int(2, 9), e = r.int(2, 8);
      return Qn(`Simplify ${a}(${b}*${v}* + ${c}) + ${e}*${v}*.`, expr(a * b + e, a * c, v), ['Remove the parentheses first.', 'Then combine the like terms.'], [`${a}(${b}*${v}* + ${c}) = ${a * b}*${v}* + ${a * c}`, `${a * b}*${v}* + ${e}*${v}* = ${a * b + e}*${v}*`, `${a * b + e}*${v}* + ${a * c}`], [[[a * b + e, c], `Multiply ${a} by the ${c} too.`]]);
    }],
    3: [r => {
      const a = r.int(2, 4), b = r.int(1, 6), c = r.int(1, 5);
      return Qn(`A rectangle is (*x* + ${b}) cm long and ${a}*x* cm wide. Write its perimeter in simplest form. Then find the perimeter when *x* = ${c}.`, [expr(2 * a + 2, 2 * b, 'x', 'sum'), num((2 * a + 2) * c + 2 * b, { label: `When x = ${c}`, unit: 'cm' })].map((f, i) => i ? f : { ...f, label: 'Perimeter' }), ['Add all four sides: two lengths and two widths.', '2(*x* + ' + b + `) + 2(${a}*x*)`], [`2(*x* + ${b}) = 2*x* + ${2 * b}`, `2(${a}*x*) = ${2 * a}*x*`, `Perimeter: ${2 * a + 2}*x* + ${2 * b}`, `When *x* = ${c}: ${(2 * a + 2) * c} + ${2 * b} = ${(2 * a + 2) * c + 2 * b} cm`], [[[a + 1, b], 'That is only one length and one width.']], fig.rectangle(10, 6, `x + ${b}`, `${a}x`));
    }, r => {
      const n = r.int(4, 9), b = r.int(1, 5);
      return Qn(`Three numbers in a row are *n*, *n* + 1 and *n* + 2. Write their sum in simplest form. Which three numbers in a row add to ${3 * (n * 3) + 3}? Type the smallest.`, [{ ...expr(3, 3, 'n'), label: 'Sum' }, num(n * 3, { label: 'Smallest number' })], ['Add the *n*’s, then add the plain numbers.', 'Set your expression equal to the total.'], ['*n* + *n* + 1 + *n* + 2 = 3*n* + 3', `3*n* + 3 = ${9 * n + 3}`, `3*n* = ${9 * n}, so *n* = ${3 * n}`]);
    }]
  },
  'one-step': {
    1: [r => {
      const v = X(r), a = q(r.int(12, 95), 10), x = q(r.int(15, 140), 10), minus = r.next() < .4;
      return minus ? Qn(`Solve *${v}* − ${N(a)} = ${N(x)}.`, num(x.add(a), { label: v }), ['What undoes subtracting?', `Add ${N(a)} to both sides.`], [`*${v}* = ${N(x)} + ${N(a)} = ${N(x.add(a))}`, `Check: ${N(x.add(a))} − ${N(a)} = ${N(x)}`], [[x.sub(a), `You subtracted. Undo “− ${N(a)}” by adding.`]])
        : Qn(`Solve *${v}* + ${N(a)} = ${N(x.add(a))}.`, num(x, { label: v }), ['What undoes adding?', `Subtract ${N(a)} from both sides.`], [`*${v}* = ${N(x.add(a))} − ${N(a)} = ${N(x)}`, `Check: ${N(x)} + ${N(a)} = ${N(x.add(a))}`], [[x.add(a).add(a), `You added. Undo “+ ${N(a)}” by subtracting.`]]);
    }, r => {
      const v = X(r), a = r.int(3, 12), x = r.pick([q(r.int(3, 15)), q(r.int(5, 29), 2)]);
      return Qn(`Solve ${a}*${v}* = ${N(x.mul(a))}.`, num(x, { label: v }), [`${a}*${v}* means ${a} times *${v}*.`, `Divide both sides by ${a}.`], [`*${v}* = ${N(x.mul(a))} ÷ ${a} = ${N(x)}`], [[x.mul(a).sub(a), `You subtracted ${a}. The ${a} is multiplying, so divide.`], [x.mul(a).mul(a), 'You multiplied. Undo multiplying by dividing.']]);
    }],
    2: [r => {
      const v = X(r), f = r.frac([3, 4, 5, 6, 8]), x = r.int(2, 9) * f.d;
      return Qn(`Solve ${F(f)}*${v}* = ${N(f.mul(x))}.`, num(x, { label: v }), [`${N(f.mul(x))} is ${f.n} of ${f.d} equal parts of *${v}*.`, `Multiply both sides by {${f.d}/${f.n}}.`], [`*${v}* = ${N(f.mul(x))} × {${f.d}/${f.n}} = ${x}`, `Check: ${F(f)} of ${x} is ${N(f.mul(x))}`], [[f.mul(x).mul(f), `You multiplied by ${F(f)} again. Use the reciprocal, {${f.d}/${f.n}}.`]]);
    }, r => {
      const v = X(r), a = q(r.pick([2, 4, 5, 6, 8, 15, 25]), 10), x = r.int(4, 24);
      return Qn(`Solve ${N(a)}*${v}* = ${N(a.mul(x))}.`, num(x, { label: v }), [`Divide both sides by ${N(a)}.`], [`*${v}* = ${N(a.mul(x))} ÷ ${N(a)} = ${x}`, `Check: ${N(a)} × ${x} = ${N(a.mul(x))}`], [[q(x, 10), 'The decimal point is one place off. Check your answer in the equation.'], [x * 10, 'The decimal point is one place off. Check your answer in the equation.']]);
    }, r => {
      const v = X(r), d = r.int(3, 9), y = q(r.int(12, 60), 10);
      return Qn(`Solve {*${v}*/${d}} = ${N(y)}.`, num(y.mul(d), { label: v }), [`*${v}* is divided by ${d}. What undoes that?`], [`*${v}* = ${N(y)} × ${d} = ${N(y.mul(d))}`], [[y.div(d).terminates ? y.div(d) : 0, 'You divided again. Undo dividing by multiplying.']]);
    }],
    3: [r => {
      const v = X(r), [a, b] = r.until(() => [r.frac([3, 4, 5, 6]), r.frac([4, 5, 6, 8, 10])], ([a, b]) => !a.eq(b)), x = b.div(a);
      return Qn(`Solve ${F(a)}*${v}* = ${F(b)}. Write a fraction in simplest form.`, frac(x, { label: v }), [`Multiply both sides by the reciprocal of ${F(a)}.`], [`*${v}* = ${F(b)} × {${a.d}/${a.n}} = ${F(x)}`, `Check: ${F(a)} × ${F(x)} = ${F(b)}`], [[b.mul(a), `You multiplied by ${F(a)}. Use its reciprocal.`]]);
    }, r => {
      const x = r.int(3, 12), a = r.int(3, 8), b = r.until(() => r.int(1, 6), b => b < a);
      return Qn(`Solve ${a}*x* − ${cx(b, 'x')} = ${(a - b) * x}.`, num(x, { label: 'x' }), ['Combine the like terms first.'], [`${a}*x* − ${cx(b, 'x')} = ${cx(a - b, 'x')}`, `${cx(a - b, 'x')} = ${(a - b) * x}, so *x* = ${x}`], [[(a - b) * x, 'You found the total. How much is one *x*?']]);
    }]
  },
  'equation-stories': {
    1: [r => {
      const k = r.int(5, 15), n = r.int(18, 45);
      const o = r.pick([[`${k} less than a number is ${n}.`, `*n* − ${k} = ${n}`, n + k, [`${k} − *n* = ${n}`, `“${k} less than a number” starts with the number and takes ${k} away.`], `*n* + ${k} = ${n}`], [`${k} more than a number is ${n + k}.`, `*n* + ${k} = ${n + k}`, n, `${k}*n* = ${n + k}`, `*n* − ${k} = ${n + k}`], [`The product of ${k} and a number is ${k * 6}.`, `${k}*n* = ${k * 6}`, 6, [`*n* + ${k} = ${k * 6}`, 'Product means multiply.'], `{*n*/${k}} = ${k * 6}`]]);
      return Qn(`${o[0]} Choose the equation, then solve it.`, [choice(r, o[1], [o[3], o[4]], { label: 'Equation' }), num(o[2], { label: 'n' })], ['Let *n* be the number. Read the words in order.', 'Then undo what was done to *n*.'], [o[1], `*n* = ${o[2]}`]);
    }],
    2: [r => {
      const o = r.pick([() => { const k = q(r.pick([15, 25, 35]), 10), f = r.int(20, 48) * 10; return [`A bridge is ${N(k.mul(f))} feet long. That is ${N(k)} times as long as a ferry. How long is the ferry?`, f, 'feet', `${N(k)}*f* = ${N(k.mul(f))}`, `${N(k.mul(f))} ÷ ${N(k)} = ${f}`, k.mul(f).mul(k)]; },
      () => { const s = r.int(12, 40), c = q(r.pick([4, 6]), 10), T = r.pick([20, 30, 45, 60]); return [`${N(c.mul(T))} students in a club play soccer. That is ${N(c)} of the club. How many students are in the club?`, T, 'students', `${N(c)}*c* = ${N(c.mul(T))}`, `${N(c.mul(T))} ÷ ${N(c)} = ${T}`, c.mul(T).mul(c)]; },
      () => { const a = q(r.int(800, 1900), 100), b = q(r.int(210, 690), 100), [w] = r.names(1); return [`After spending ${$(a)} on a gift, ${w} has ${$(b)} left. How much did ${w} have at first?`, a.add(b), 'dollars', `*m* − ${N(a, 2)} = ${N(b, 2)}`, `${N(b, 2)} + ${N(a, 2)} = ${N(a.add(b), 2)}`, a.sub(b)]; },
      () => { const n = r.pick([4, 6, 8]), p = q(r.int(5, 19), 4); return [`A pack of ${n} juice boxes costs ${$(p.mul(n))}. What does one box cost?`, p, 'dollars', `${n}*b* = ${N(p.mul(n), 2)}`, `${N(p.mul(n), 2)} ÷ ${n} = ${N(p, 2)}`, p.mul(n).sub(n)]; }])();
      return Qn(`${o[0]} Write an equation first.`, num(o[1], { unit: o[2] }), ['What is unknown? Give it a letter.', `One equation that works is ${o[3]}.`], [o[3], o[4]], [[o[5], 'Check it in the story. Does the equation come out true?']]);
    }],
    3: [r => {
      const [a, b] = r.names(2), k = r.int(2, 4), x = r.int(6, 20), T = x * (k + 1);
      return Qn(`${a} has ${k === 2 ? 'twice' : `${k} times`} as many stickers as ${b}. Together they have ${T}. How many does ${a} have?`, num(k * x), [`Let ${b} have *s* stickers. Then ${a} has ${k}*s*.`, `*s* + ${k}*s* = ${T}`], [`*s* + ${k}*s* = ${k + 1}*s*`, `${k + 1}*s* = ${T}, so *s* = ${x}`, `${a} has ${k} × ${x} = ${k * x}`], [[x, `That is how many ${b} has.`], [q(T, k).terminates ? q(T, k) : 0, `There are ${k + 1} equal shares in all, not ${k}.`]]);
    }, r => {
      const f = r.pick([q(2, 3), q(3, 5), q(3, 4), q(2, 5), q(5, 8)]), one = r.int(4, 12), spent = f.n * one, [w] = r.names(1);
      return Qn(`${w} spent ${F(f)} of the money on a book that cost $${spent}. How much is left?`, num((f.d - f.n) * one, { pre: '$' }), ['Find how much there was at first.', `${F(f)}*m* = ${spent}`], [`*m* = ${spent} × {${f.d}/${f.n}} = ${f.d * one}`, `Left: $${f.d * one} − $${spent} = $${(f.d - f.n) * one}`], [[f.d * one, 'That is how much there was at first.']]);
    }]
  },
  perimeter: {
    1: [r => {
      const w = r.int(3, 9), l = r.int(w + 1, 18);
      return Qn(`A rectangle is ${w} cm wide. Its perimeter is ${2 * (w + l)} cm. How long is it?`, num(l, { unit: 'cm' }), ['Perimeter = two lengths + two widths.', `Take away the two widths, ${2 * w} cm.`], [`${2 * (w + l)} − ${2 * w} = ${2 * l}`, `${2 * l} ÷ 2 = ${l} cm`], [[2 * l, 'That is both lengths together.'], [2 * l + w, 'There are two widths to take away.']], fig.rectangle(l, w, '?', `${w} cm`));
    }],
    2: [r => {
      const w = q(r.int(5, 19), 2), l = w.add(q(r.int(3, 18), 2));
      return Qn(`A rectangle is ${N(w)} cm wide. Its perimeter is ${N(w.add(l).mul(2))} cm. How long is it?`, num(l, { unit: 'cm' }), ['Half of the perimeter is one length and one width.'], [`${N(w.add(l).mul(2))} ÷ 2 = ${N(w.add(l))}`, `${N(w.add(l))} − ${N(w)} = ${N(l)} cm`], [[w.add(l), 'That is a length and a width together.'], [l.mul(2), 'That is both lengths together.']]);
    }, r => {
      const s = q(r.int(21, 99), 10);
      return Qn(`A square has a perimeter of ${N(s.mul(4))} cm. How long is each side?`, num(s, { unit: 'cm' }), ['A square has 4 equal sides.', `4*s* = ${N(s.mul(4))}`], [`${N(s.mul(4))} ÷ 4 = ${N(s)} cm`], [[s.mul(2), 'Divide by 4, not by 2.']]);
    }],
    3: [r => {
      const w = r.int(3, 7), x = q(r.int(5, 15), 2), b = q(r.pick([5, 3, 7]), 2);
      return Qn(`A rectangle is ${w} cm wide and (*x* + ${N(b)}) cm long. Its perimeter is ${N(x.add(b).add(w).mul(2))} cm. Find *x*.`, num(x, { label: 'x' }), ['Find the whole length first.', `Then take away ${N(b)}.`], [`Half the perimeter: ${N(x.add(b).add(w))}`, `Length: ${N(x.add(b).add(w))} − ${w} = ${N(x.add(b))}`, `*x* = ${N(x.add(b))} − ${N(b)} = ${N(x)}`], [[x.add(b), 'That is the whole length. *x* is part of it.']]);
    }, r => {
      const w = q(r.int(7, 15), 1), l = w.add(q(r.int(5, 19), 2)), c = q(r.pick([225, 250, 350, 175]), 100), P2 = w.add(l).mul(2);
      return Qn(`A dog run is a rectangle with a perimeter of ${N(P2)} feet. It is ${N(l)} feet long. How wide is it? How much does it cost to fence the whole run at ${$(c)} per foot?`, [num(w, { label: 'Width', unit: 'feet' }), num(P2.mul(c), { label: 'Fence cost', pre: '$' })], ['Take away both lengths, then split what is left.', 'The fence goes all the way around.'], [`${N(P2)} − 2 × ${N(l)} = ${N(w.mul(2))}, so the width is ${N(w)} feet`, `${N(P2)} × ${$(c)} = ${$(P2.mul(c))}`]);
    }]
  },
  inequalities: {
    1: [r => {
      const n = r.int(5, 60), o = r.pick([[`You must be at least ${n % 15 + 40} inches tall (*h*) to ride.`, 'h', '≥', '“At least” means that number or more.'], [`Fewer than ${n} people (*p*) came.`, 'p', '<', `${n} does not count, because it is not fewer than ${n}.`], [`The box can hold at most ${n} pounds (*w*).`, 'w', '≤', '“At most” means that number or less.'], [`It is more than ${n} degrees (*t*) outside.`, 't', '>', `${n} does not count, because it is not more than ${n}.`]]);
      const flip = { '≥': '≤', '≤': '≥', '<': '>', '>': '<' }, eq = { '≥': '>', '≤': '<', '<': '≤', '>': '≥' };
      const k = o[1] === 'h' ? n % 15 + 40 : n;
      return Qn(`Write an inequality. ${o[0]}`, ineq(o[1], o[2], k), [o[3]], [`*${o[1]}* ${o[2]} ${k}`], [[[flip[o[2]], k], 'The symbol points the wrong way. Try a number and see if it fits the words.'], [[eq[o[2]], k], o[3]]]);
    }, r => {
      const a = r.int(-4, 4), right = r.next() < .5, c = r.next() < .5, op = right ? c ? '≥' : '>' : c ? '≤' : '<';
      return Qn('Write the inequality that this graph shows. Use *x*.', ineq('x', op, a), ['Which way does the shading go?', 'A filled dot means the number counts. An open dot means it does not.'], [`The dot is at ${N(a)} and it is ${c ? 'filled' : 'open'}.`, `The shading goes ${right ? 'right' : 'left'}: *x* ${op} ${N(a)}`], [[[{ '≥': '>', '>': '≥', '≤': '<', '<': '≤' }[op], a], `Look at the dot again. It is ${c ? 'filled, so the number counts' : 'open, so the number does not count'}.`]], fig.numberLine(-6, 6, { ray: { at: a, dir: right ? 1 : -1, closed: c } }));
    }],
    2: [r => {
      const a = r.int(2, 9), b = r.int(a + 4, 20), s = b - a, opts = r.some([s - 3, s - q(1, 2).v, s, s + .5, s + 2.2, s + 4], 4).sort((x, y) => x - y).map(v => q(String(v))), ok = opts.filter(v => v.v > s);
      if (!ok.length) opts[3] = q(s + 1), ok.push(q(s + 1));
      return Qn(`Which of these numbers make *x* + ${a} > ${b} true? Type all of them.\n${opts.map(v => N(v)).join(',   ')}`, list(ok, { set: true }), ['Put each number in place of *x*.', `When is *x* + ${a} exactly ${b}? Does that number count?`], [`*x* + ${a} = ${b} when *x* = ${s}. We need more than that.`, `The numbers greater than ${s} are ${ok.map(v => N(v)).join(', ')}.`]);
    }, r => {
      const c = r.int(3, 9), n = r.int(4, 12), m = c * n + r.int(0, c - 1), [w] = r.names(1);
      return Qn(`${w} has $${m}. Notebooks cost $${c} each. What is the greatest number of notebooks ${w} can buy?`, num(n), [`${c}*n* ≤ ${m}`, 'Part of a notebook does not count.'], [`${m} ÷ ${c} ${m % c ? `is a little more than ${n}` : `= ${n}`}`, `${n} notebooks cost $${c * n}, and ${n + 1} would cost $${c * (n + 1)}.`], m % c ? [[n + 1, `That would cost $${c * (n + 1)}.`]] : []);
    }],
    3: [r => {
      const c = r.int(4, 9), f = r.int(6, 20), n = r.int(5, 12), m = c * n + f;
      return Qn(`A skating rink costs $${f} for a party plus $${c} for each guest. The budget is at most $${m}. Solve for the number of guests, *g*. Write an inequality.`, ineq('g', '≤', n), [`${c}*g* + ${f} ≤ ${m}`, `Take away the ${f} first, then divide.`], [`${c}*g* ≤ ${m - f}`, `*g* ≤ ${n}`], [[['<', n], `With ${n} guests the cost is exactly $${m}, and that is allowed.`], [['≥', n], 'More guests would cost more than the budget.']]);
    }, r => {
      const c = r.int(6, 14), have = r.int(20, 90), n = r.int(5, 12), goal = have + c * n - r.int(0, c - 1), [who] = r.names(1);
      return Qn(`${who} has $${have} and earns $${c} for each lawn. ${who} needs at least $${goal} for a bike. What is the smallest number of lawns that is enough? Write an inequality for the number of lawns *n* that says this.`, [num(n, { label: 'Lawns' }), ineq('n', '≥', n, { label: 'Inequality' })], [`${have} + ${c}*n* must be ${goal} or more.`, `How much money is still needed?`, '“At least” means that number or more.'], [`Still needed: ${goal} − ${have} = $${goal - have}`, `${goal - have} ÷ ${c} ${(goal - have) % c ? `is more than ${n - 1}, so ${who} needs ${n} lawns` : `= ${n} lawns`}`, `*n* ≥ ${n}`], [[n - 1, `${n - 1} lawns is not enough. Round up.`], [['≤', n], 'More lawns are fine too. Which way should the symbol point?', 1]]);
    }]
  },
  'two-step': {
    1: [r => {
      const v = X(r), a = r.int(2, 9), b = r.int(2, 15), x = r.int(3, 12), minus = r.next() < .4, c = minus ? a * x - b : a * x + b;
      return Qn(`Solve ${a}*${v}* ${minus ? '−' : '+'} ${b} = ${N(c)}.`, num(x, { label: v }), [`Undo the ${minus ? 'subtracting' : 'adding'} first.`, `Then divide by ${a}.`], [`${a}*${v}* = ${N(c)} ${minus ? '+' : '−'} ${b} = ${a * x}`, `*${v}* = ${a * x} ÷ ${a} = ${x}`, `Check: ${a} × ${x} ${minus ? '−' : '+'} ${b} = ${N(c)}`], [[a * x, `You found ${a}*${v}*. Divide by ${a}.`], [q(minus ? c - b : c + b, a).terminates ? q(minus ? c - b : c + b, a) : 0, `Undo “${minus ? '−' : '+'} ${b}” with the opposite operation.`]]);
    }],
    2: [r => {
      const a = q(r.pick([5, 15, 25, 35]), 10), x = r.int(2, 8) * 2, b = r.int(2, 9);
      return Qn(`Solve ${N(a)}*n* − ${b} = ${N(a.mul(x).sub(b))}.`, num(x, { label: 'n' }), [`Add ${b} to both sides first.`, `Then divide by ${N(a)}.`], [`${N(a)}*n* = ${N(a.mul(x))}`, `*n* = ${N(a.mul(x))} ÷ ${N(a)} = ${x}`], [[a.mul(x), `You found ${N(a)}*n*. One more step.`]]);
    }, r => {
      const s = r.int(3, 9), m = r.int(2, 6), n = r.int(4, 15), o = r.pick([[`A taxi charges $${s} to get in, plus $${m} for each mile. A ride cost $${s + m * n}. How many miles was it?`, 'miles'], [`A gym charges a $${s} fee plus $${m} per visit. The bill was $${s + m * n}. How many visits were there?`, 'visits'], [`A plant was ${s} cm tall. It grows ${m} cm each week. After how many weeks is it ${s + m * n} cm tall?`, 'weeks']]);
      return Qn(o[0], num(n, { unit: o[1] }), [`${m}*n* + ${s} = ${s + m * n}`, `Take away the ${s} first.`], [`${s + m * n} − ${s} = ${m * n}`, `${m * n} ÷ ${m} = ${n} ${o[1]}`], [[q(s + m * n, m).terminates ? q(s + m * n, m) : 0, `Take away the starting ${s} before you divide.`]]);
    }],
    3: [r => {
      const a = r.int(2, 6), b = r.int(2, 9), x = r.int(3, 12);
      return Qn(`Solve ${a}(*x* + ${b}) = ${a * (x + b)}.`, num(x, { label: 'x' }), [`Divide both sides by ${a} first, or remove the parentheses.`], [`*x* + ${b} = ${a * (x + b)} ÷ ${a} = ${x + b}`, `*x* = ${x}`], [[x + b, `Take away the ${b} too.`]]);
    }, r => {
      const [w] = r.names(1), n = r.int(3, 6), each = q(r.int(9, 25), 2), f = q(r.int(7, 19), 2), T = each.mul(n).add(f);
      return Qn(`${w} buys ${n} plants that cost the same and one ${$(f)} pot. The total is ${$(T)}. ${w} then returns one plant. How much money does ${w} get back?`, num(each, { pre: '$' }), ['How much did the plants cost together?', 'Then find the price of one plant.'], [`${$(T)} − ${$(f)} = ${$(each.mul(n))}`, `${$(each.mul(n))} ÷ ${n} = ${$(each)}`], [[each.mul(n), 'That is the cost of all the plants.']]);
    }]
  },
  opposites: {
    1: [r => {
      const L = r.shuffle([r.int(1, 4), -r.int(1, 4), -r.int(6, 9), r.int(5, 9), 0]).slice(0, 4), s = [...L].sort((a, b) => a - b);
      return Qn(`Put these in order from least to greatest.\n${L.map(v => N(v)).join(',   ')}`, list(s, { wide: true }), ['Picture a number line. Farther left is less.', 'The negative number farthest from 0 is the least.'], [`From left to right: ${s.map(v => N(v)).join(', ')}`], [[[...L.filter(v => v < 0).sort((a, b) => b - a), ...L.filter(v => v >= 0).sort((a, b) => a - b)], 'Check the negative numbers. Farther from zero on the left is less.'], [[...s].reverse(), 'That is greatest to least.']], fig.numberLine(-10, 10, { step: 2, minor: 1 }));
    }, r => {
      const a = r.int(2, 15);
      return r.next() < .5 ? Qn(`What is the opposite of ${N(-a)}?`, num(a), ['It is the same distance from 0, on the other side.'], [`${N(-a)} is ${a} to the left of 0, so its opposite is ${a}.`], [[-a, 'That is the number itself. Its opposite is on the other side of 0.']]) : Qn(`What is −(−${a})?`, num(a), ['Read it as “the opposite of negative ' + a + '.”'], [`The opposite of ${N(-a)} is ${a}.`], [[-a, 'Two opposites bring you back to the positive side.']]);
    }],
    2: [r => {
      const L = r.pick([['-2.5', q(7, 4), q(-1, 2), '-3'], ['-1.5', q(-7, 4), '0.5', '-0.75'], [q(-5, 2), '-2.25', q(3, 4), '-0.5'], ['-3.2', q(-13, 4), '2.5', q(-1, 4)]]).map(v => q(v)), show = v => v.d === 10 || v.d === 5 ? N(v) : M(v), s = [...L].sort((a, b) => a.v - b.v);
      return Qn(`Which is the least?\n${L.map(show).join(',   ')}`, choice(r, show(s[0]), s.slice(1).map(show)), ['Change the fractions to decimals.', 'Least means farthest left on the number line.'], [`As decimals: ${L.map(v => N(v)).join(', ')}`, `From least to greatest: ${s.map(show).join(', ')}`]);
    }, r => {
      const lo = -r.int(6, 15), hi = -r.int(1, 5), [a, b] = r.pick([['Fargo', 'Boise'], ['Nome', 'Duluth'], ['Town A', 'Town B']]);
      return Qn(`It is ${N(lo)}°F in ${a} and ${N(hi)}°F in ${b}. Which statement is true?`, choice(r, `${a} is colder, because ${N(lo)} < ${N(hi)}`, [[`${b} is colder, because ${N(hi)} < ${N(lo)}`, 'Farther below zero is colder.'], [`${a} is warmer, because ${-lo} > ${-hi}`, 'Those are distances from zero. Below zero, farther means colder.']]), ['Which temperature is farther below zero?'], [`${N(lo)} is to the left of ${N(hi)} on a number line, so it is less and colder.`]);
    }],
    3: [r => {
      const a = r.int(2, 8), b = a + r.int(1, 4), t = (a + b) / 2;
      return Qn(`Type any number that is less than ${N(-a)} and greater than ${N(-b)}.`, { type: 'num', answer: q(-t * 2, 2), within: (b - a) / 2 - .0001 }, [`It has to be between ${N(-b)} and ${N(-a)} on the number line.`, 'Fractions and decimals are allowed.'], [`One answer is ${N(q(-t * 2, 2))}.`, `${N(-b)} < ${N(q(-t * 2, 2))} < ${N(-a)}`], [[-a, `It has to be less than ${N(-a)}, not equal to it.`], [t, 'Check the sign.']]);
    }, r => {
      const d = -r.int(30, 50), s = d - 2 * r.int(5, 12);
      return Qn(`A diver is at ${N(d)} feet and a shark is at ${N(s)} feet. A turtle is exactly halfway between them. What is the turtle’s height? Write a signed number.`, num(q(d + s, 2), { unit: 'feet' }), ['How far apart are the diver and the shark?', 'Go half of that distance from the diver, down.'], [`They are ${d - s} feet apart. Half of that is ${(d - s) / 2}.`, `${(d - s) / 2} feet below ${N(d)} is ${N((d + s) / 2)}.`], [[-(d + s) / 2, 'It is below sea level, so the number is negative.'], [(d - s) / 2, 'That is half the distance between them. Where is the turtle?']]);
    }]
  },
  absolute: {
    1: [r => {
      const a = r.int(3, 19), b = r.int(2, 12);
      return Qn(`Find |${N(-a)}|.`, num(a), ['Absolute value is the distance from 0.'], [`${N(-a)} is ${a} away from 0.`], [[-a, 'A distance is never negative.']]);
    }, r => {
      const a = r.int(2, 12);
      return Qn(`Which numbers have an absolute value of ${a}? Type both.`, list([-a, a], { set: true }), ['Which two places on the number line are this far from 0?'], [`${a} and ${N(-a)} are both ${a} away from 0.`]);
    }],
    2: [r => {
      const a = r.int(6, 15), b = r.int(2, 5);
      return Qn(`Find |${N(-a)}| − |${r.next() < .5 ? b : N(-b)}|.`, num(a - b), ['Find each absolute value first.'], [`|${N(-a)}| = ${a}, and the other is ${b}.`, `${a} − ${b} = ${a - b}`], [[a + b, 'You added. Read the sign between them.'], [-a - b, 'Find the distances from 0 first.']]);
    }, r => {
      const a = r.int(6, 15), b = r.int(1, 5), abs = r.next() < .5;
      return Qn(abs ? `Which symbol makes this true?\n|${N(-a)}|  ?  |${b}|` : `Which symbol makes this true?\n${N(-a)}  ?  ${b}`, choice(r, abs ? '>' : '<', [abs ? '<' : '>', '='], { keep: ['<', '>', '='] }), [abs ? 'Compare the distances from 0.' : 'Compare the places on the number line.'], [abs ? `|${N(-a)}| = ${a} and |${b}| = ${b}, so the first is greater.` : `${N(-a)} is to the left of ${b}, so it is less.`]);
    }],
    3: [r => {
      const g = r.int(18, 35), d = -r.int(36, 48), s = d - r.int(8, 25);
      return Qn('The table shows heights compared with sea level. How far is the farthest one from sea level? How many feet apart are the gull and the diver?', [num(-s, { label: 'Farthest', unit: 'feet' }), num(g - d, { label: 'Gull to diver', unit: 'feet' })], ['Use absolute value for the distance from sea level.', 'The gull is above 0 and the diver is below 0. Add the two distances.'], [`|${N(s)}| = ${-s}, which is the greatest distance.`, `${g} + ${-d} = ${g - d} feet`], [[s, 'A distance is not negative.'], [-d - g, 'They are on opposite sides of sea level, so add the distances.', 1]], fig.table([['**Animal**', '**Height (ft)**'], ['Gull', g], ['Diver', N(d)], ['Shark', N(s)]], { head: 'row' }));
    }]
  },
  'signed-add': {
    1: [r => {
      const a = -r.int(2, 9), b = r.until(() => r.int(2, 12), b => b !== -a);
      return Qn(`Find ${N(a)} + ${b}.`, num(a + b), [`Start at ${N(a)} on the number line. Move ${b} to the right.`], [`Start at ${N(a)} and move ${b} to the right.`, `You land on ${N(a + b)}.`], [[a - b, 'You moved left. Adding a positive number moves right.'], [-a + b, `Start at ${N(a)}, not at ${-a}.`]], fig.numberLine(-10, 12, { step: 2, minor: 1, points: [{ at: a }] }));
    }, r => {
      const a = -r.int(2, 9), b = -r.int(2, 9);
      return Qn(`Find ${N(a)} + (${N(b)}).`, num(a + b), ['Start at the first number. Adding a negative number moves left.'], [`Start at ${N(a)} and move ${-b} to the left.`, `${N(a)} + (${N(b)}) = ${N(a + b)}`], [[-a - b, 'Both numbers are negative, so the answer is negative.'], [a - b, 'Move left, not right.']]);
    }],
    2: [r => {
      const a = r.pick([-1, 1]) * r.int(2, 12), b = -r.int(2, 9);
      return Qn(`Find ${N(a)} − (${N(b)}).`, num(a - b), ['Subtracting a number is the same as adding its opposite.', `${N(a)} + ${-b}`], [`${N(a)} − (${N(b)}) = ${N(a)} + ${-b} = ${N(a - b)}`], [[a + b, `Taking away a negative is like adding ${-b}.`]]);
    }, r => {
      const s = -r.int(12, 30), u = r.int(4, 10), d = r.int(5, 15);
      return Qn(`A diver at ${N(s)} feet swims up ${u} feet, then down ${d} feet. What is the diver’s height now?`, num(s + u - d, { unit: 'feet' }), ['Up means add. Down means subtract.'], [`${N(s)} + ${u} = ${N(s + u)}`, `${N(s + u)} − ${d} = ${N(s + u - d)} feet`], [[s - u + d, 'Up makes the number greater. Check the directions.'], [-(s + u - d), 'The diver is still below sea level.']]);
    }],
    3: [r => {
      const lo = -r.int(3, 12), hi = r.int(4, 15), up = hi - lo;
      return Qn(`At 6 a.m. it was ${N(lo)} degrees. By noon it was ${hi} degrees. By midnight it had dropped ${up + r.int(1, 1)} degrees from noon. How much did it rise in the morning? What was the temperature at midnight?`, [num(up, { label: 'Morning rise', unit: 'degrees' }), num(hi - up - 1, { label: 'At midnight', unit: 'degrees' })], ['The rise goes from below zero, through zero, to above zero.', `Start at ${hi} and go down ${up + 1}.`], [`${-lo} degrees to reach 0, then ${hi} more: ${up} degrees`, `${hi} − ${up + 1} = ${N(hi - up - 1)} degrees`], [[hi + lo, 'Add the two distances from zero.']]);
    }, r => {
      const n = r.int(4, 12), a = -r.int(2, 9), t = r.pick([-1, 1]) * r.int(1, 12);
      return Qn(`Solve *x* + (${N(a)}) = ${N(t)}.`, num(t - a, { label: 'x' }), [`Undo adding ${N(a)} by adding ${-a} to both sides.`], [`*x* = ${N(t)} + ${-a} = ${N(t - a)}`, `Check: ${N(t - a)} + (${N(a)}) = ${N(t)}`], [[t + a, `Adding ${N(a)} is undone by adding ${-a}.`]]);
    }]
  },
  'signed-mul': {
    1: [r => {
      const a = r.int(2, 12), b = r.int(2, 9), s = r.pick([[-1, 1], [1, -1]]);
      return Qn(`Find ${N(s[0] * a)} × ${P(s[1] * b)}.`, num(-a * b), [`Think of ${Math.min(a, b)} groups of a negative number.`], [`A negative times a positive is negative: ${N(-a * b)}`], [[a * b, 'One of the numbers is negative, so the product is negative.'], [s[0] * a + s[1] * b, 'You added. This is multiplication.']]);
    }],
    2: [r => {
      const a = r.int(2, 12), b = r.int(2, 9);
      return Qn(`Find ${N(-a)} × (${N(-b)}).`, num(a * b), [`${N(-a)} × ${b} is ${N(-a * b)}. What is the opposite of that?`], [`Two negatives make a positive: ${a * b}`], [[-a * b, `${N(-a)} × ${b} is negative. The other negative turns it around.`]]);
    }, r => {
      const b = r.int(2, 9), v = r.int(2, 12), s = r.pick([[-1, 1], [1, -1], [-1, -1]]);
      return Qn(`Find ${N(s[0] * b * v)} ÷ ${P(s[1] * b)}.`, num(s[0] * s[1] * v), ['Divide without the signs first.', 'Same signs give a positive. Different signs give a negative.'], [`${b * v} ÷ ${b} = ${v}`, `The answer is ${N(s[0] * s[1] * v)}.`], [[-s[0] * s[1] * v, 'Check the sign by multiplying back.']]);
    }],
    3: [r => {
      const a = r.int(2, 6), b = r.int(2, 5), c = r.int(3, 15);
      return Qn(`Find ${c} + (${N(-a)}) × ${b}^2.`, num(c - a * b * b), ['Exponent first, then multiply, then add.'], [`${b}^2 = ${b * b}`, `${N(-a)} × ${b * b} = ${N(-a * b * b)}`, `${c} + (${N(-a * b * b)}) = ${N(c - a * b * b)}`], [[(c - a) * b * b, 'You added before multiplying.'], [c + a * b * b, `${N(-a)} × ${b * b} is negative.`]]);
    }, r => {
      const p = r.int(2, 6), n = r.int(3, 8), s = r.int(5, 25);
      return Qn(`A game starts you at ${s} points. Each wrong answer changes your score by ${N(-p)} points. What is your score after ${n + 4} wrong answers?`, num(s - p * (n + 4), { unit: 'points' }), [`${n + 4} × (${N(-p)})`, 'Then combine that with the starting score.'], [`${n + 4} × (${N(-p)}) = ${N(-p * (n + 4))}`, `${s} + (${N(-p * (n + 4))}) = ${N(s - p * (n + 4))}`], [[-p * (n + 4), 'That is only the change. Include the starting score.']]);
    }]
  },
  plane: {
    1: [r => {
      const x = r.pick([-1, 1]) * r.int(1, 5), y = r.pick([-1, 1]) * r.until(() => r.int(1, 5), v => v !== Math.abs(x));
      return Qn('What are the coordinates of point *A*?', point(x, y), ['Go left or right from the center first. Then go up or down.', 'Left and down are negative.'], [`${Math.abs(x)} ${x < 0 ? 'left' : 'right'}, then ${Math.abs(y)} ${y < 0 ? 'down' : 'up'}: (${N(x)}, ${N(y)})`], [[[y, x], 'The left and right number comes first.'], [[-x, y], 'Check whether the point is left or right of the center.'], [[x, -y], 'Check whether the point is above or below the center.']], fig.plane({ points: [{ x, y, label: 'A' }] }));
    }],
    2: [r => {
      const o = r.pick([[1, 1, 'Quadrant I'], [-1, 1, 'Quadrant II'], [-1, -1, 'Quadrant III'], [1, -1, 'Quadrant IV']]), x = o[0] * r.int(2, 14), y = o[1] * r.int(2, 14);
      return Qn(`Where is the point (${N(x)}, ${N(y)})?`, choice(r, o[2], ['Quadrant I', 'Quadrant II', 'Quadrant III', 'Quadrant IV'].filter(v => v !== o[2]), { keep: ['Quadrant I', 'Quadrant II', 'Quadrant III', 'Quadrant IV'] }), ['Is it left or right? Up or down?', 'The quadrants go around from the top right: I, II, III, IV.'], [`${x < 0 ? 'Left' : 'Right'} and ${y < 0 ? 'down' : 'up'} is ${o[2]}.`]);
    }, r => {
      const a = r.pick([-1, 1]) * r.int(2, 9), onX = r.next() < .5;
      return Qn(`Where is the point (${onX ? N(a) : 0}, ${onX ? 0 : N(a)})?`, choice(r, onX ? 'On the *x*-axis' : 'On the *y*-axis', [[onX ? 'On the *y*-axis' : 'On the *x*-axis', onX ? 'It is 0 up or down, so it stays on the line that goes across.' : 'It is 0 left or right, so it stays on the line that goes up and down.'], 'In Quadrant I', 'In Quadrant II']), ['One of the moves is 0. Which line do you stay on?'], [onX ? 'You move across and then 0 up, so you stay on the *x*-axis.' : 'You move 0 across and then up or down, so you stay on the *y*-axis.', 'A point on an axis is not in any quadrant.']);
    }],
    3: [r => {
      const x1 = -r.int(1, 5), x2 = r.int(1, 5), y1 = r.int(1, 5), y2 = -r.int(1, 5);
      return Qn('*A*, *B* and *C* are three corners of a rectangle. What are the coordinates of the fourth corner?', point(x1, y2), ['The missing corner is straight below *A* and straight across from *C*.', 'So it shares an *x* with *A* and a *y* with *C*.'], [`It has the *x* of *A*, ${N(x1)}, and the *y* of *C*, ${N(y2)}.`, `(${N(x1)}, ${N(y2)})`], [[[y2, x1], 'The left and right number comes first.']], fig.plane({ points: [{ x: x1, y: y1, label: 'A' }, { x: x2, y: y1, label: 'B' }, { x: x2, y: y2, label: 'C' }] }));
    }]
  },
  reflect: {
    1: [r => {
      const x = r.pick([-1, 1]) * r.int(1, 9), y = r.pick([-1, 1]) * r.until(() => r.int(1, 9), v => v !== Math.abs(x)), ax = r.pick(['x', 'y']), a = ax === 'x' ? [x, -y] : [-x, y], b = ax === 'x' ? [-x, y] : [x, -y];
      return Qn(`Reflect (${N(x)}, ${N(y)}) across the *${ax}*-axis. Where does it land?`, point(...a), [`The *${ax}*-axis is the mirror. It goes ${ax === 'x' ? 'across' : 'up and down'}.`, ax === 'x' ? 'The point flips up or down, so only *y* changes sign.' : 'The point flips left or right, so only *x* changes sign.'], [ax === 'x' ? `*x* stays ${N(x)}. *y* changes from ${N(y)} to ${N(-y)}.` : `*y* stays ${N(y)}. *x* changes from ${N(x)} to ${N(-x)}.`, `(${N(a[0])}, ${N(a[1])})`], [[b, `That is a flip across the *${ax === 'x' ? 'y' : 'x'}*-axis.`], [[-x, -y], 'Only one of the numbers changes.']], fig.plane({ size: 10, points: [{ x, y, label: 'P' }] }));
    }],
    2: [r => {
      const x = r.pick([-1, 1]) * r.int(1, 9), y = r.pick([-1, 1]) * r.until(() => r.int(1, 9), v => v !== Math.abs(x)), ax = r.pick(['x', 'y']), a = ax === 'x' ? [x, -y] : [-x, y];
      return Qn(`(${N(x)}, ${N(y)}) was reflected and landed on (${N(a[0])}, ${N(a[1])}). Which axis was the mirror?`, choice(r, `The *${ax}*-axis`, [[`The *${ax === 'x' ? 'y' : 'x'}*-axis`, `Only the ${ax === 'x' ? '*y*' : '*x*'} number changed, so the point moved ${ax === 'x' ? 'up or down' : 'left or right'}.`]]), ['Which number changed its sign?'], [ax === 'x' ? 'The *y* changed, so the point flipped up and down over the *x*-axis.' : 'The *x* changed, so the point flipped left and right over the *y*-axis.']);
    }],
    3: [r => {
      const x = r.int(2, 9), y = r.int(2, 9), s = r.pick([[-1, 1], [1, -1], [-1, -1], [1, 1]]);
      return Qn(`Reflect (${N(s[0] * x)}, ${N(s[1] * y)}) across the *x*-axis. Then reflect that point across the *y*-axis. Where does it end up?`, point(-s[0] * x, -s[1] * y), ['Do one flip at a time.', `After the first flip it is at (${N(s[0] * x)}, ${N(-s[1] * y)}).`], [`Across the *x*-axis: (${N(s[0] * x)}, ${N(-s[1] * y)})`, `Across the *y*-axis: (${N(-s[0] * x)}, ${N(-s[1] * y)})`], [[[s[0] * x, -s[1] * y], 'That is after the first flip. There is one more.']]);
    }]
  },
  'plane-distance': {
    1: [r => {
      const a = -r.int(1, 8), b = r.int(1, 9), c = r.pick([-1, 1]) * r.int(1, 9), h = r.next() < .5;
      return Qn(`How far apart are (${h ? N(a) : N(c)}, ${h ? N(c) : N(a)}) and (${h ? b : N(c)}, ${h ? N(c) : b})?`, num(b - a, { unit: 'units' }), ['One number is the same in both points. Look at the other one.', 'They are on opposite sides of 0. Add the distances to 0.'], [`From ${N(a)} to 0 is ${-a}. From 0 to ${b} is ${b}.`, `${-a} + ${b} = ${b - a}`], [[Math.abs(b + a), 'The points are on opposite sides of an axis, so add the two distances.']]);
    }],
    2: [r => {
      const s = r.pick([-1, 1]), a = r.int(1, 4), b = r.int(6, 12), c = r.int(-6, 6);
      return Qn(`How far apart are (${N(s * a)}, ${N(c)}) and (${N(s * b)}, ${N(c)})?`, num(b - a, { unit: 'units' }), ['Are they on the same side of 0 or on opposite sides?', 'On the same side, subtract the distances to 0.'], [`Both are on the same side of 0. Their distances are ${b} and ${a}.`, `${b} − ${a} = ${b - a}`], [[a + b, 'Both points are on the same side of the axis, so subtract.']]);
    }, r => {
      const x = -r.int(1, 7), y = -r.int(1, 7), x2 = r.int(1, 8), y2 = r.int(1, 8);
      return Qn(`Start at (${N(x)}, ${N(y)}). Walk straight right to (${x2}, ${N(y)}). Then walk straight up to (${x2}, ${y2}). How many units do you walk in all?`, num(x2 - x + y2 - y, { unit: 'units' }), ['Find each part of the walk.', 'Each part crosses an axis, so add the distances to 0.'], [`Right: ${-x} + ${x2} = ${x2 - x}`, `Up: ${-y} + ${y2} = ${y2 - y}`, `${x2 - x} + ${y2 - y} = ${x2 - x + y2 - y} units`], [[Math.abs(x + x2) + Math.abs(y + y2), 'The points are on opposite sides of an axis, so add the two distances.'], [x2 - x, 'That is only the walk to the right.']]);
    }],
    3: [r => {
      const x1 = -r.int(2, 6), x2 = r.int(1, 6), y1 = r.int(1, 6), y2 = -r.int(1, 5), w = x2 - x1, h = y1 - y2;
      return Qn(`A rectangle has corners at (${N(x1)}, ${y1}), (${x2}, ${y1}), (${x2}, ${N(y2)}) and (${N(x1)}, ${N(y2)}). Find its perimeter and its area.`, [num(2 * (w + h), { label: 'Perimeter', unit: 'units' }), num(w * h, { label: 'Area', unit: 'square units' })], ['Find the length of the top side and of one upright side.', 'Each side crosses an axis, so add the distances to 0.'], [`Across: ${-x1} + ${x2} = ${w}`, `Up and down: ${y1} + ${-y2} = ${h}`, `Perimeter: 2 × (${w} + ${h}) = ${2 * (w + h)}`, `Area: ${w} × ${h} = ${w * h}`], [[w + h, 'That is only two of the sides.'], [2 * (w + h), 'That is the perimeter.', 1]]);
    }]
  }
};
