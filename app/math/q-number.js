import { Q, q, N, F, M, $, gcd, lcm, factors, primes, isPrime, sum, clock } from './core.js';
import { num, frac, near, list, choice, yesNo, at, Qn } from './make.js';
import * as fig from './figures.js';
const rep = (b, k) => Array(k).fill(b).join(' × ');

export default {
  factors: {
    1: [r => {
      const n = r.pick([24, 28, 30, 36, 40, 42, 45, 48, 54, 56, 60]), fs = factors(n), pairs = fs.filter(f => f * f <= n).map(f => `${f} × ${n / f}`);
      return Qn(`List all the factors of ${n}.`, list(fs, { set: true, wide: true }), ['Work in pairs. Start with 1 and the number itself, then try 2, 3, 4 and so on.', `There are ${fs.length} factors.`], [`Pairs that multiply to ${n}: ${pairs.join(', ')}.`, `The factors are ${fs.join(', ')}.`], [[fs.slice(1), 'You left out 1. Every number has 1 as a factor.'], [fs.slice(0, -1), `You left out ${n}. Every number is a factor of itself.`]]);
    }, r => {
      const g = r.pick([4, 6, 8, 9, 12, 15]), [a, b] = r.until(() => [r.int(2, 7), r.int(2, 7)], ([a, b]) => a < b && gcd(a, b) === 1), A = a * g, B = b * g;
      return Qn(`Find the greatest common factor of ${A} and ${B}.`, num(g), [`List the factors of ${A}. Which of them also divide ${B}?`, 'Check that you have the largest one, not just any common factor.'], [`Factors of ${A}: ${factors(A).join(', ')}.`, `Factors of ${B}: ${factors(B).join(', ')}.`, `The largest number on both lists is ${g}.`], [[lcm(A, B), 'That is the least common multiple. A factor divides the number, so it cannot be bigger than it.'], ...(g % 2 ? [] : [[g / 2, 'That is a common factor, but a larger one works too.']])]);
    }, r => {
      const [a, b] = r.until(() => [r.int(4, 12), r.int(4, 15)], ([a, b]) => a < b && gcd(a, b) > 1 && b % a), L = lcm(a, b);
      return Qn(`Find the least common multiple of ${a} and ${b}.`, num(L), [`List multiples of ${b}: ${b}, ${2 * b}, ${3 * b}, …`, `Stop at the first one that ${a} divides.`], [`Multiples of ${b}: ${Array.from({ length: L / b }, (_, i) => b * (i + 1)).join(', ')}.`, `${L} is the first one that is also a multiple of ${a}.`], [[a * b, `${a * b} is a common multiple, but there is a smaller one.`], [gcd(a, b), 'That is the greatest common factor. A multiple is at least as big as the number.']]);
    }],
    2: [r => {
      const [item, what, g, a, b] = r.until(() => [...r.pick([['pencils', 'erasers'], ['oranges', 'granola bars'], ['red beads', 'blue beads'], ['stickers', 'bookmarks']]), r.pick([6, 8, 12, 16]), r.int(2, 5), r.int(3, 7)], v => v[3] < v[4] && gcd(v[3], v[4]) === 1), A = a * g, B = b * g;
      return Qn(`A teacher has ${A} ${item} and ${B} ${what}. The teacher makes identical bags and uses everything. What is the greatest number of bags possible, and how many ${what} go in each bag?`, [num(g, { label: 'Bags' }), num(b, { label: `${what[0].toUpperCase() + what.slice(1)} in each bag` })], ['The number of bags has to divide both amounts evenly.', `So find the greatest common factor of ${A} and ${B}.`], [`The greatest common factor of ${A} and ${B} is ${g}, so there are ${g} bags.`, `${B} ÷ ${g} = ${b} ${what} in each bag.`], [[a, 'That is how many of the first item go in each bag.', 1]]);
    }, r => {
      const [a, b] = r.pick([[12, 18], [15, 20], [18, 24], [20, 30], [16, 24], [10, 25], [14, 21]]), L = lcm(a, b), t0 = r.pick([480, 495, 510, 540, 555]), [x, y] = r.pick([['The red bus', 'The blue bus'], ['The north ferry', 'The south ferry'], ['Train A', 'Train B']]);
      return Qn(`${x} leaves every ${a} minutes. ${y} leaves every ${b} minutes. They leave together at ${clock(t0)} When is the next time they leave together?`, at(t0 + L), ['They leave together after a number of minutes that is a multiple of both.', `Find the least common multiple of ${a} and ${b}.`], [`The least common multiple of ${a} and ${b} is ${L}.`, `${L} minutes after ${clock(t0)} is ${clock(t0 + L)}`], [[t0 + a * b, 'You multiplied the two times. There is an earlier time that works.'], [t0 + a + b, 'Adding the two times does not give a time when both leave.']]);
    }, r => {
      const n = r.pick([60, 72, 84, 90, 96, 108, 120, 126, 132, 140, 150]), ps = primes(n);
      return Qn(`Write ${n} as a product of prime numbers. Type the primes with commas between them, and repeat a prime if you need it more than once.`, list(ps, { set: true, wide: true }), ['Start with any two factors. Split each one until every piece is prime.', `Try ${n} = 2 × ${n / 2}.`], [`Keep splitting until nothing can be split: ${n} = ${ps.join(' × ')}.`, 'Every number in the product is prime.'], [[[...new Set(ps)], 'Those are the right primes, but some of them are used more than once. Multiply yours together to check.']]);
    }, r => {
      const opts = r.pick([[1, 2, 9, 11, 15, 23], [1, 3, 13, 21, 27, 31], [1, 5, 17, 25, 33, 41], [2, 1, 19, 39, 49, 29]]), yes = opts.filter(isPrime);
      return Qn(`Which of these are prime? Type all of them.\n${r.shuffle(opts).join(', ')}`, list(yes, { set: true, wide: true }), ['A prime number has exactly two factors: 1 and itself.', 'How many factors does 1 have?'], ['1 has only one factor, so it is not prime.', `The numbers with exactly two factors are ${yes.join(', ')}.`], [[[1, ...yes].sort((a, b) => a - b), '1 is not prime. A prime has exactly two different factors, and 1 has only one.']]);
    }],
    3: [r => {
      const [g, other, s] = r.pick([[15, 45, 12], [8, 40, 7], [14, 42, 11], [18, 54, 9], [6, 36, 12]]);
      const ok = []; for (let n = 10; n < 100; n++) if (gcd(n, other) === g && Math.floor(n / 10) + n % 10 === s) ok.push(n);
      if (ok.length !== 1) return Qn('I am a two-digit number. My greatest common factor with 40 is 20. My digits add up to 6. What number am I?', num(60), 'List the two-digit multiples of 20 first.', ['Multiples of 20: 20, 40, 60, 80.', '40 and 80 share 40 with 40, so they do not work.', 'From 20 and 60, only 60 has digits that add to 6.'], [[40, 'The greatest common factor of 40 and 40 is 40, not 20.']]);
      return Qn(`I am a two-digit number. My greatest common factor with ${other} is ${g}. My digits add up to ${s}. What number am I?`, num(ok[0]), [`I must be a multiple of ${g}. List the two-digit ones.`, `Cross out any that share a bigger factor with ${other}.`], [`Two-digit multiples of ${g}: ${Array.from({ length: Math.floor(99 / g) }, (_, i) => g * (i + 1)).filter(n => n > 9).join(', ')}.`, `Only ${ok[0]} has digits that add to ${s} and a greatest common factor of ${g} with ${other}.`]);
    }, r => {
      const [g, a, b] = r.until(() => [r.pick([4, 5, 6, 8, 9]), r.int(2, 5), r.int(3, 9)], ([, a, b]) => a < b && gcd(a, b) === 1), A = g * a, B = g * b, L = g * a * b;
      return Qn(`Two numbers have a greatest common factor of ${g} and a least common multiple of ${L}. One of the numbers is ${A}. What is the other?`, num(B), ['The product of two numbers equals their GCF times their LCM.', `So ${A} × ? = ${g} × ${L}.`], [`${g} × ${L} = ${N(g * L)}.`, `${N(g * L)} ÷ ${A} = ${B}.`, `Check: the GCF of ${A} and ${B} is ${g}.`], [[L / A, `${A} × ${L / A} = ${L}, but the product should be ${g} × ${L}.`]]);
    }, r => {
      const [a, b, c] = r.pick([[4, 6, 9], [6, 8, 12], [6, 10, 15], [8, 12, 20], [9, 12, 15]]), L = lcm(lcm(a, b), c), k = r.int(1, 3);
      return Qn(`Some students can line up in rows of ${a}, rows of ${b} or rows of ${c}. Each way, ${k === 1 ? '1 student is' : `${k} students are`} left over. What is the smallest number of students there could be, if there are more than ${c}?`, num(L + k), [`Take away the ${k} left over. What kind of number is left?`, `It is a multiple of ${a}, ${b} and ${c}.`], [`The least common multiple of ${a}, ${b} and ${c} is ${L}.`, `Add back the ${k} left over: ${L} + ${k} = ${L + k}.`], [[L, `With ${L} students nobody would be left over.`], [L - k, `Check by dividing by ${a}. The remainder should be ${k}.`]]);
    }]
  },
  exponents: {
    1: [r => {
      const [b, k] = r.pick([[2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3], [6, 3], [10, 4], [10, 5], [2, 7]]), v = q(b).pow(k);
      return Qn(`Find the value of ${b}^${k}.`, num(v), [`The exponent ${k} says how many ${b}s to multiply.`, `Write it out: ${rep(b, k)}.`], [`${b}^${k} = ${rep(b, k)} = ${N(v)}.`], [[b * k, `That is ${b} × ${k}. An exponent means repeated multiplying: ${rep(b, k)}.`]]);
    }, r => {
      const f = r.frac([3, 4, 5, 7, 8]), v = f.pow(2);
      return Qn(`Find (${F(f)})^2. Write a fraction in simplest form.`, frac(v), ['The whole fraction is multiplied by itself.', `${F(f)} × ${F(f)}`], [`(${F(f)})^2 = ${F(f)} × ${F(f)} = ${F(v)}.`], [[q(f.n * f.n, f.d), 'You squared only the top number.'], [q(f.n * f.n, 2 * f.d), 'The bottom number must be multiplied by itself, not doubled.'], [q(2 * f.n, f.d), 'You doubled. Squaring means multiplying the fraction by itself.']]);
    }, r => {
      const d = r.pick(['0.2', '0.3', '0.5', '0.6', '0.7', '0.9', '1.1', '1.2']), v = q(d).pow(2);
      return Qn(`Find (${d})^2.`, num(v), [`Multiply ${d} by itself.`, 'Count the decimal places in both numbers.'], [`${d} × ${d} = ${N(v)}.`], [[q(d).mul(2), 'You doubled. Squaring means multiplying the number by itself.'], [v.mul(10), 'Check the decimal places. Tenths times tenths gives hundredths.']]);
    }],
    2: [r => {
      const b = r.int(2, 6), k = r.int(3, b > 4 ? 3 : 4), v = b ** k;
      return Qn(`Find *x*.\n*x*^${k} = ${v}`, num(b, { label: 'x' }), [`Which number, used as a factor ${k} times, makes ${v}?`, 'Try small whole numbers.'], [`${rep(b, k)} = ${v}, so *x* = ${b}.`], [[q(v, k), `You divided by ${k}. The exponent counts factors, so find a number where ${Array(k).fill('x').join(' × ')} = ${v}.`]]);
    }, r => {
      const c = r.int(2, 5), n = r.int(3, 9), v = c * n * n;
      return Qn(`Find *n*, a positive number.\n${c}*n*^2 = ${v}`, num(n, { label: 'n' }), ['The exponent touches only *n*. First undo the multiplying.', `${v} ÷ ${c} = ${n * n}. What number times itself is ${n * n}?`], [`Divide by ${c}: *n*^2 = ${n * n}.`, `${n} × ${n} = ${n * n}, so *n* = ${n}.`], [[n * n, 'You found *n*^2. One more step: what number times itself gives that?']]);
    }, r => {
      const [who] = r.names(1), k = r.int(3, 5), b = r.pick([2, 3]), tot = Array.from({ length: k }, (_, i) => b ** (i + 1)).reduce((a, c) => a + c);
      return Qn(`${who} sends a message to ${b} people. Each of them sends it to ${b} new people, and so on. How many new people get it in round ${k}? How many people have received it after ${k} rounds in all?`, [num(b ** k, { label: `New people in round ${k}` }), num(tot, { label: 'Total people' })], [`Round 1 is ${b}. Round 2 is ${b} × ${b}.`, `Round ${k} is ${b}^${k}. For the total, add every round.`], [`Round ${k}: ${b}^${k} = ${b ** k}.`, `Total: ${Array.from({ length: k }, (_, i) => b ** (i + 1)).join(' + ')} = ${tot}.`], [[b * k, `Each round multiplies by ${b}. It does not add ${b}.`]]);
    }],
    3: [r => {
      const f = r.pick([q(1, 2), q(1, 3), q(2, 3), q(3, 4), q(3, 2), q(5, 4)]), up = f.v > 1;
      return Qn(`Without finding exact values, which is greater: (${F(f)})^2 or (${F(f)})^3?`, choice(r, up ? `(${F(f)})^3` : `(${F(f)})^2`, [[up ? `(${F(f)})^2` : `(${F(f)})^3`, up ? 'This number is more than 1, so multiplying by it again makes it bigger.' : 'This number is less than 1, so multiplying by it again makes it smaller.'], 'They are equal']), [`The third power is the second power times ${F(f)} once more.`, `Is ${F(f)} more or less than 1?`], [`(${F(f)})^3 = (${F(f)})^2 × ${F(f)}.`, up ? `${F(f)} is greater than 1, so the third power is greater.` : `${F(f)} is less than 1, so taking that part of (${F(f)})^2 makes it smaller. The second power is greater.`]);
    }, r => {
      const s = r.pick([3, 4, 5, 6]), k = r.pick([2, 3]), a = s ** 3, b = (s * k) ** 3;
      return Qn(`A cube has edges of ${s} cm. A second cube has edges ${k === 2 ? 'twice' : `${k} times`} as long. How many of the small cubes would fill the large cube?`, num(k ** 3), ['How many small cubes fit along one edge of the large cube?', 'Think of length, width and height.'], [`${k} small cubes fit along each edge.`, `${k} × ${k} × ${k} = ${k ** 3} small cubes.`, `Check with volumes: ${N(b)} ÷ ${a} = ${k ** 3}.`], [[k, 'That is how many fit along one edge. A cube has three directions.'], [k * k, 'That covers one layer. How many layers are there?']]);
    }, r => {
      const k = r.int(3, 5), a = r.int(2, 4), n = k + a;
      return Qn(`Find *n*.\n2^{*n*} = ${2 ** k} × ${2 ** a}`, num(n, { label: 'n' }), ['Write each number on the right as a power of 2.', 'Count all of the 2s being multiplied.'], [`${2 ** k} = 2^${k} and ${2 ** a} = 2^${a}.`, `Together that is ${k} + ${a} = ${n} factors of 2, so *n* = ${n}.`], [[k * a, 'Count the 2s in both groups. You add the counts, because the factors are lined up in one long product.']]);
    }]
  },
  order: {
    1: [r => {
      const a = r.int(2, 15), b = r.int(2, 6), c = r.int(3, 5), v = a + b * c * c;
      return Qn(`Find the value of ${a} + ${b} × ${c}^2.`, num(v), ['Start with the exponent.', 'Multiply before you add.'], [`${c}^2 = ${c * c}`, `${b} × ${c * c} = ${b * c * c}`, `${a} + ${b * c * c} = ${v}`], [[(a + b) * c * c, 'You added first. Multiplication comes before addition.'], [a + (b * c) ** 2, `The exponent belongs only to the ${c}, not to the ${b}.`], [a + b * c * 2, `${c}^2 is ${c} × ${c}, not ${c} × 2.`]]);
    }, r => {
      const [a, b, c, d] = r.until(() => [r.int(20, 60), r.int(3, 9), r.int(1, 5), r.int(2, 4)], ([a, b, c, d]) => a > (b - c) * d + 2 && b > c + 1), v = a - (b - c) * d;
      return Qn(`Find the value of ${a} − (${b} − ${c}) × ${d}.`, num(v), ['Do the parentheses first.', 'Then multiply, then subtract.'], [`${b} − ${c} = ${b - c}`, `${b - c} × ${d} = ${(b - c) * d}`, `${a} − ${(b - c) * d} = ${v}`], [[(a - (b - c)) * d, 'You subtracted before multiplying. Multiplication comes first.']]);
    }],
    2: [r => {
      const c = r.pick([2, 3, 4, 5]), d = r.int(2, 5), a = c * r.int(2, 5), s = r.int(6, 9), v = s * s - a / c * d;
      return Qn(`Find the value of ${s}^2 − ${a} ÷ ${c} × ${d}.`, num(v), ['Exponent first.', 'Multiplication and division are done from left to right, so divide first here.'], [`${s}^2 = ${s * s}`, `${a} ÷ ${c} = ${a / c}, then ${a / c} × ${d} = ${a / c * d}`, `${s * s} − ${a / c * d} = ${v}`], [[q(s * s).sub(q(a, c * d)), 'You multiplied before dividing. Work from left to right through × and ÷.'], [(s * s - a / c) * d, 'Finish the multiplying before you subtract.']]);
    }, r => {
      const [a, b, c, e] = r.until(() => [r.int(2, 5), r.int(1, 6), r.int(1, 6), r.int(2, 30)], ([a, b, c, e]) => b + c < 10 && a * (b + c) ** 2 > e), v = a * (b + c) ** 2 - e;
      return Qn(`Find the value of ${a}(${b} + ${c})^2 − ${e}.`, num(v), ['Add inside the parentheses first.', 'Then the exponent, then multiply, then subtract.'], [`${b} + ${c} = ${b + c}`, `${b + c}^2 = ${(b + c) ** 2}`, `${a} × ${(b + c) ** 2} = ${a * (b + c) ** 2}`, `${N(a * (b + c) ** 2)} − ${e} = ${N(v)}`], [[(a * (b + c)) ** 2 - e, `The exponent belongs to the parentheses only. Square ${b + c} before you multiply by ${a}.`], [a * (b * b + c * c) - e, 'Add inside the parentheses before you square.']]);
    }, r => {
      const f = r.pick([q(1, 2), q(2, 3), q(3, 4), q(1, 3), q(3, 5)]), g = r.pick([q(1, 2), q(1, 4), q(2, 5), q(1, 3)]), h = r.pick([q(1, 2), q(3, 4), q(2, 3), q(5, 8)]), v = f.pow(2).add(g.mul(h));
      return Qn(`Find the value of (${F(f)})^2 + ${F(g)} × ${F(h)}. Write a fraction in simplest form.`, frac(v), ['Square the first fraction and multiply the other two.', 'Then find a common denominator and add.'], [`(${F(f)})^2 = ${F(f.pow(2))}`, `${F(g)} × ${F(h)} = ${F(g.mul(h))}`, `${F(f.pow(2))} + ${F(g.mul(h))} = ${F(v)}`], [[f.pow(2).add(g).mul(h), 'You added before multiplying.']]);
    }],
    3: [r => {
      const [a, b, c, d] = r.until(() => [r.int(2, 9), r.int(2, 9), r.int(2, 4), r.int(1, 9)], ([a, b, c, d]) => (a + b) * c * c - d !== a + b * c * c - d), v = (a + b) * c * c - d;
      const right = `(${a} + ${b}) × ${c}^2 − ${d}`;
      return Qn(`Where should one pair of parentheses go to make this true?\n${a} + ${b} × ${c}^2 − ${d} = ${v}`, choice(r, right, [`${a} + (${b} × ${c}^2) − ${d}`, `${a} + (${b} × ${c})^2 − ${d}`, `${a} + ${b} × (${c}^2 − ${d})`]), ['Find the value with no parentheses first. Do you need something bigger or smaller?', 'Try each choice.'], [`${right}`, `= ${a + b} × ${c * c} − ${d} = ${v}`]);
    }, r => {
      const [t, p, each, off] = [r.int(3, 6), r.int(2, 5), r.pick([4, 5, 6, 8]), r.pick([5, 8, 10])], v = t * (p * p + each) - off;
      return Qn(`A display has ${t} tables. Each table holds a square of ${p} rows with ${p} cups in each row, and ${each} more cups beside it. Then ${off} cups are removed. How many cups are left? Write one expression first.`, num(v), [`One table holds ${p}^2 + ${each} cups.`, `The expression is ${t} × (${p}^2 + ${each}) − ${off}.`], [`One table: ${p}^2 + ${each} = ${p * p + each} cups.`, `${t} tables: ${t} × ${p * p + each} = ${t * (p * p + each)} cups.`, `${t * (p * p + each)} − ${off} = ${v} cups.`], [[t * p * p + each - off, `The ${each} extra cups are on every table, so the parentheses are needed.`]]);
    }]
  },
  'dec-add-sub': {
    1: [r => {
      const a = r.int(5, 40), b = q(r.until(() => r.int(1001, a * 1000 - 500), n => n % 10), 1000), v = q(a).sub(b);
      return Qn(`Find ${a} − ${N(b)}.`, num(v), [`Write ${a} as ${a}.000 so both numbers have thousandths.`, 'Regroup across the zeros. Then add back to check.'], [`${a}.000 − ${N(b)} = ${N(v)}`, `Check: ${N(v)} + ${N(b)} = ${a}`], [[v.add(1), 'Your answer is exactly 1 too big. When you regroup, the ones digit goes down by 1.'], [q(a).sub(Math.floor(b.v)).add(b.sub(Math.floor(b.v))), 'The decimal part must be subtracted too, not just brought down.']]);
    }, r => {
      const a = q(r.int(400, 1500), 100), b = q(r.until(() => r.int(1001, 3999), n => n % 10), 1000), v = a.sub(b);
      return Qn(`Find ${N(a, 2)} − ${N(b)}.`, num(v), ['Line up the decimal points.', `Write ${N(a, 2)} with one more zero so it has thousandths.`], [`${N(a, 3)} − ${N(b)} = ${N(v)}`, `Check: ${N(v)} + ${N(b)} = ${N(a)}`], [[v.add(1), 'Exactly 1 too big. Look at how you regrouped the ones.']]);
    }, r => {
      const a = q(r.int(120, 990), 10), b = q(r.until(() => r.int(105, 999), n => n % 10), 100), v = a.add(b);
      return Qn(`Find ${N(a)} + ${N(b)}.`, num(v), ['Line up the decimal points, not the last digits.'], [`${N(a, 2)} + ${N(b)} = ${N(v)}`], [[a.add(b.div(10)), 'Check that tenths are under tenths.']]);
    }],
    2: [r => {
      const [who] = r.names(1), [x, y] = [q(r.int(415, 1199), 100), q(r.int(205, 799), 100)], paid = r.pick([20, 25, 30].filter(p => p > x.add(y).v)), v = q(paid).sub(x).sub(y), [i, j] = r.pick([['a notebook', 'a set of pens'], ['a sandwich', 'a juice'], ['a puzzle', 'a deck of cards'], ['a plant', 'a small pot']]);
      return Qn(`${who} buys ${i} for ${$(x)} and ${j} for ${$(y)}. ${who} pays with $${paid}. How much change does ${who} get?`, num(v, { pre: '$' }), ['Add the two prices first.', `Then subtract the total from $${paid}.00.`], [`${$(x)} + ${$(y)} = ${$(x.add(y))}`, `$${paid}.00 − ${$(x.add(y))} = ${$(v)}`], [[x.add(y), 'That is the total cost. The question asks for the change.'], [v.add(1), 'Exactly $1 too much. Check your regrouping.']]);
    }, r => {
      const a = q(r.int(6000, 12000), 1000), b = q(r.int(1200, 2900), 1000), c = q(r.int(120, 290), 100), v = a.sub(b).sub(c);
      return Qn(`A rope is ${N(a)} meters long. Pieces of ${N(b)} meters and ${N(c)} meters are cut off. How long is the rope that is left?`, num(v, { unit: 'meters' }), ['How much is cut off altogether?', 'Subtract that from the starting length.'], [`${N(b)} + ${N(c)} = ${N(b.add(c))} meters cut off`, `${N(a)} − ${N(b.add(c))} = ${N(v)} meters`], [[a.sub(b), 'You took off only the first piece.'], [b.add(c), 'That is how much was cut off.']]);
    }],
    3: [r => {
      const [who] = r.names(1), a = r.int(8, 18), b = q(r.until(() => r.int(2101, 6899), n => n % 10 && n % 1000 > 100), 1000), wrong = q(a).sub(b).add(1);
      return Qn(`${who} worked out ${a} − ${N(b)} and got ${N(wrong)}. Add back to check it. What should the answer be, and what went wrong?`, [num(q(a).sub(b), { label: 'Correct answer' }), choice(r, 'The ones were not lowered after regrouping', ['The decimal points were not lined up', 'The numbers were added'])], [`Add ${N(wrong)} + ${N(b)}. Is it ${a}?`, 'It is too big by exactly 1. Where could an extra 1 come from?'], [`${N(wrong)} + ${N(b)} = ${a + 1}, which is 1 too many.`, `When ${a} becomes ${a - 1} and ten tenths, the ones digit must be lowered.`, `${a} − ${N(b)} = ${N(q(a).sub(b))}`], [[wrong, 'That is the wrong answer from the problem. Add it back and see.']]);
    }, r => {
      const [a, b] = r.names(2), t = q(r.int(1200, 2400), 100), d = q(r.int(125, 475), 100), v = t.sub(d).div(2);
      if (!v.mul(100).whole) return Qn(`${a} and ${b} have $20 together. ${a} has $3.50 more than ${b}. How much does ${b} have?`, num('8.25', { pre: '$' }), ['Take away the extra $3.50. Then both would have the same amount.'], ['$20.00 − $3.50 = $16.50', '$16.50 ÷ 2 = $8.25'], [['11.75', `That is what ${a} has.`], ['6.5', `If ${b} had $6.50, then ${a} would have $10.00 and the total would be only $16.50.`]]);
      return Qn(`${a} and ${b} have ${$(t)} together. ${a} has ${$(d)} more than ${b}. How much does ${b} have?`, num(v, { pre: '$' }), [`Take away the extra ${$(d)}. Then both would have the same amount.`, 'Split what is left into two equal parts.'], [`${$(t)} − ${$(d)} = ${$(t.sub(d))}`, `${$(t.sub(d))} ÷ 2 = ${$(v)}`, `Check: ${$(v)} + ${$(v.add(d))} = ${$(t)}`], [[v.add(d), `That is what ${a} has.`], [t.div(2).sub(d), `Check the difference. It should be ${$(d)}, not twice that.`]]);
    }]
  },
  'dec-mul': {
    1: [r => {
      const a = q(r.until(() => r.int(12, 98), n => n % 10), 100), b = q(r.int(2, 9), 10), v = a.mul(b);
      return Qn(`Find ${N(a)} × ${N(b)}.`, num(v), ['Multiply as if there were no decimal points.', 'Then count the decimal places in both numbers.'], [`${Math.round(a.v * 100)} × ${Math.round(b.v * 10)} = ${Math.round(a.v * 100) * Math.round(b.v * 10)}`, `2 + 1 = 3 decimal places, so the answer is ${N(v)}.`], [[v.mul(10), 'Check the decimal places: hundredths times tenths gives thousandths.'], [v.div(10), 'Check the decimal places. There should be 3 before you drop any zeros.']]);
    }, r => {
      const a = q(r.until(() => r.int(204, 989), n => n % 10), 100), b = q(r.pick([15, 25, 35, 12, 24]), 10), v = a.mul(b);
      return Qn(`Find ${N(a)} × ${N(b)}. Estimate first.`, num(v), [`${N(b)} is ${Math.floor(b.v)} and ${N(b.sub(Math.floor(b.v)))} more. Multiply by each part.`, `Your answer should be close to ${Math.round(a.v)} × ${N(b)}.`], [`${N(a)} × ${Math.floor(b.v)} = ${N(a.mul(Math.floor(b.v)))}`, `${N(a)} × ${N(b.sub(Math.floor(b.v)))} = ${N(a.mul(b.sub(Math.floor(b.v))))}`, `Add them: ${N(v)}`], [[v.mul(10), 'Compare it with your estimate. The decimal point is one place off.'], [v.div(10), 'Compare it with your estimate. The decimal point is one place off.'], [a.mul(Math.floor(b.v)), `You multiplied by ${Math.floor(b.v)} only. There is still ${N(b.sub(Math.floor(b.v)))} of it to add.`]]);
    }],
    2: [r => {
      const p = q(r.int(16, 56) * 20 + 20 * r.pick([0, 1]), 100), w = q(r.pick([15, 25, 35, 45, 12, 24, 32]), 10), v = p.mul(w), it = r.pick(['almonds', 'grapes', 'cheese', 'trail mix', 'coffee beans']);
      return Qn(`${it[0].toUpperCase() + it.slice(1)} cost${it.endsWith('s') ? '' : 's'} ${$(p)} per pound. How much do ${N(w)} pounds cost?`, num(v, { pre: '$' }), [`Find the cost of ${Math.floor(w.v)} pounds first.`, `Then add the cost of ${N(w.sub(Math.floor(w.v)))} pound.`], [`${Math.floor(w.v)} pounds: ${$(p.mul(Math.floor(w.v)))}`, `${N(w.sub(Math.floor(w.v)))} pound: ${$(p.mul(w.sub(Math.floor(w.v))))}`, `Total: ${$(v)}`], [[p.mul(Math.floor(w.v)), 'You left out the part of a pound.'], [p.add(w), 'Each pound costs that much, so multiply.']]);
    }, r => {
      const l = q(r.int(51, 79), 10), w = q(r.int(12, 48), 10), c = r.pick([3, 4, 5, 6, 8]), v = l.mul(w).mul(c);
      return Qn(`A rug is ${N(l)} meters long and ${N(w)} meters wide. The material costs $${c} per square meter. What does the material cost?`, num(v, { pre: '$' }), ['Cost depends on area. Find the area first.', `Multiply the area by $${c}.`], [`Area: ${N(l)} × ${N(w)} = ${N(l.mul(w))} square meters`, `${N(l.mul(w))} × $${c} = ${$(v)}`], [[l.add(w).mul(2).mul(c), 'You used the perimeter. Material covers the area.'], [l.mul(w), 'That is the area. Now find the cost.']], fig.rectangle(l.v, w.v, `${N(l)} m`, `${N(w)} m`));
    }],
    3: [r => {
      const a = q(r.int(120, 480), 10), b = q(r.pick([6, 7, 8, 9, 4]), 10), [who] = r.names(1);
      return Qn(`${who} says, “${N(a)} × ${N(b)} must be more than ${N(a)}, because multiplying makes numbers bigger.” Is ${who} right? Then find the product.`, [yesNo(r, false, { label: `Is ${who} right?` }), num(a.mul(b), { label: 'Product' })], [`${N(b)} is less than one whole.`, `So ${N(a)} × ${N(b)} means part of ${N(a)}.`], [`${N(b)} is less than 1, so the product is less than ${N(a)}.`, `${N(a)} × ${N(b)} = ${N(a.mul(b))}`]);
    }, r => {
      const w = q(r.pick([15, 25, 35]), 1), cost = q(r.int(18, 32) * 20, 100), bag = q(r.pick([5, 2]), 10), sell = bag.mul(cost).add(q(r.int(4, 9) * 25, 100)); 
      const spend = w.mul(cost), bags = w.div(bag), take = bags.mul(sell), v = take.sub(spend);
      return Qn(`A shop buys ${N(w)} pounds of nuts at ${$(cost)} per pound. It packs them in bags that hold ${N(bag)} pound each and sells every bag for ${$(sell)}. How much more does the shop take in than it spends?`, num(v, { pre: '$' }), ['Find three things in order: the cost, the number of bags, and the money from sales.', `The number of bags is ${N(w)} ÷ ${N(bag)}.`], [`Cost: ${N(w)} × ${$(cost)} = ${$(spend)}`, `Bags: ${N(w)} ÷ ${N(bag)} = ${N(bags)}`, `Sales: ${N(bags)} × ${$(sell)} = ${$(take)}`, `Difference: ${$(take)} − ${$(spend)} = ${$(v)}`], [[take, 'That is the money from sales. Take away what the shop spent.']]);
    }]
  },
  'dec-div': {
    1: [r => {
      const d = q(r.pick([2, 3, 4, 5, 6, 8]), 10), n = r.int(3, 19), a = d.mul(n);
      return Qn(`Find ${N(a)} ÷ ${N(d)}.`, num(n), [`Make ${N(d)} a whole number by multiplying both numbers by 10.`, `It becomes ${N(a.mul(10))} ÷ ${N(d.mul(10))}.`], [`Multiply both by 10: ${N(a.mul(10))} ÷ ${N(d.mul(10))}`, `= ${n}`], [[q(n, 10), 'You multiplied only one of the numbers by 10. Do it to both.'], [n * 10, 'You multiplied only one of the numbers by 10. Do it to both.']]);
    }, r => {
      const [d, m] = r.pick([['0.25', 4], ['0.05', 20], ['0.04', 25], ['0.125', 8], ['0.02', 50]]), a = r.int(2, 9), v = a * m;
      return Qn(`Find ${a} ÷ ${d}.`, num(v), [`How many groups of ${d} fit in 1?`, `There are ${m} in each whole.`], [`${m} × ${d} = 1, so each whole holds ${m} groups.`, `${a} × ${m} = ${v}`], [[q(a).mul(d), 'You multiplied. Dividing by a number less than 1 gives a bigger answer.'], [q(v, 10), 'Check the place value with multiplication.']]);
    }],
    2: [r => {
      const d = q(r.pick([125, 75, 45, 65, 24, 36, 16, 32]), 100), n = q(r.pick([4, 6, 8, 12, 14, 16, 22, 24]), r.pick([1, 5, 2])), a = d.mul(n);
      return Qn(`Find ${N(a)} ÷ ${N(d)}.`, num(n), ['Multiply both numbers by 100 so you divide by a whole number.', `${N(a.mul(100))} ÷ ${N(d.mul(100))}`], [`Multiply both by 100: ${N(a.mul(100))} ÷ ${N(d.mul(100))} = ${N(n)}`, `Check: ${N(n)} × ${N(d)} = ${N(a)}`], [[n.mul(10), 'The decimal point is one place off. Check with multiplication.'], [n.div(10), 'The decimal point is one place off. Check with multiplication.']]);
    }, r => {
      const bag = q(r.pick([75, 45, 35, 60, 125]), 100), full = r.int(6, 18), left = q(r.pick([1, 2, 3].filter(k => k * 5 < bag.v * 100)) * 5, 100), tot = bag.mul(full).add(left), [th, u, one] = r.pick([['rice', 'pounds', 'bag'], ['paint', 'liters', 'jar'], ['clay', 'kilograms', 'box']]);
      return Qn(`There are ${N(tot)} ${u} of ${th}. Each ${one} holds ${N(bag)} ${u}. How many full ${one}${one === 'box' ? 'es' : 's'} can be made, and how much ${th} is left over?`, [num(full, { label: 'Full' }), num(left, { label: 'Left over', unit: u })], [`Divide ${N(tot)} by ${N(bag)}. Only whole ${one}s count.`, `Multiply ${full} × ${N(bag)} to see how much was used.`], [`${N(tot)} ÷ ${N(bag)} is between ${full} and ${full + 1}, so ${full} are full.`, `${full} × ${N(bag)} = ${N(bag.mul(full))}`, `${N(tot)} − ${N(bag.mul(full))} = ${N(left)} ${u} left over`], [[left.div(bag).terminates ? left.div(bag) : q('0.001'), `That is part of a ${one}. The question asks for ${u}, so multiply back and subtract.`, 1], [full + 1, 'The last one would not be full.']]);
    }, r => {
      const price = q(r.pick([35, 45, 55, 65, 75, 85]), 100), n = r.int(12, 40), tot = price.mul(n);
      return Qn(`A class sold cookies for ${$(price)} each and took in ${$(tot)}. How many cookies did they sell?`, num(n), [`Each cookie is ${$(price)}. How many of those fit in ${$(tot)}?`, `Divide ${N(tot.mul(100))} cents by ${N(price.mul(100))} cents.`], [`${$(tot)} ÷ ${$(price)} = ${N(tot.mul(100))} ÷ ${N(price.mul(100))} = ${n}`], [[q(n, 10), 'Check the place value. How much would that many cookies cost?']]);
    }],
    3: [r => {
      const d = q(r.pick([3, 4, 6, 7, 8]), 10), a = r.int(12, 48), [who] = r.names(1);
      return Qn(`Without dividing, decide: is ${a} ÷ ${N(d)} more than ${a} or less than ${a}?`, choice(r, `More than ${a}`, [[`Less than ${a}`, `${N(d)} is less than 1, so more than one group fits in every whole.`], `Equal to ${a}`]), [`${a} ÷ 1 is ${a}. The groups here are smaller than 1.`], [`Each group is only ${N(d)}, which is less than 1.`, `Smaller groups means more of them, so the answer is more than ${a}.`]);
    }, r => {
      const each = q(r.pick([125, 75, 25]), 1000).mul(2), n = r.int(6, 15) * 4, used = q(r.pick([1, 3]), 4), tot = each.mul(n), take = tot.mul(used);
      return Qn(`A cooler holds ${N(tot)} liters of juice. The juice is poured into cups of ${N(each)} liter. How many cups are filled when ${F(used)} of the juice has been poured?`, num(q(n).mul(used)), ['Find how many cups the whole cooler makes.', `Then take ${F(used)} of that.`], [`${N(tot)} ÷ ${N(each)} = ${n} cups in all`, `${F(used)} of ${n} = ${N(q(n).mul(used))} cups`], [[n, 'That is every cup. Only part of the juice has been poured.']]);
    }]
  },
  'long-div': {
    1: [r => {
      const d = r.int(3, 9), v = r.int(112, 480), a = d * v;
      return Qn(`Find ${N(a)} ÷ ${d}.`, num(v), ['Work from the largest place.', 'Multiply back to check.'], [`${N(a)} ÷ ${d} = ${v}`, `Check: ${v} × ${d} = ${N(a)}`]);
    }, r => {
      const d = r.pick([4, 5, 8]), a = r.until(() => r.int(13, 99), n => n % d), v = q(a, d);
      return Qn(`Find ${a} ÷ ${d}. Keep dividing until there is no remainder.`, num(v), [`${a} ÷ ${d} is ${Math.floor(a / d)} with ${a % d} left over. Write ${a} as ${a}.000.`, `Rename the ${a % d} as ${a % d * 10} tenths and keep going.`], [`${Math.floor(a / d)} × ${d} = ${Math.floor(a / d) * d}, with ${a % d} left over`, `${a % d} ones = ${a % d * 10} tenths. Continue dividing.`, `${a} ÷ ${d} = ${N(v)}`], [[q(Math.floor(a / d) * 10 + a % d, 10), `The remainder is ${a % d} out of ${d}, not ${a % d} tenths.`]]);
    }],
    2: [r => {
      const d = r.pick([12, 15, 16, 24, 25, 32, 40]), v = q(r.int(11, 59) * (r.next() < .5 ? 5 : 10) + r.pick([0, 5]), 10), a = v.mul(d);
      return Qn(`Find ${N(a)} ÷ ${d}.`, num(v), [`About how many ${d}s are in ${N(a)}? Estimate first.`, 'Put the decimal point in the answer right above the one in the problem.'], [`${N(a)} ÷ ${d} = ${N(v)}`, `Check: ${N(v)} × ${d} = ${N(a)}`], [[v.mul(10), 'Compare with your estimate. The decimal point is one place off.'], [v.div(10), 'Compare with your estimate. The decimal point is one place off.']]);
    }, r => {
      const n = r.pick([4, 5, 6, 8]), v = q(r.int(315, 1295), 100), tot = v.mul(n), [th] = r.pick([['a taxi ride'], ['a birthday gift'], ['a pizza order'], ['a museum tour']]);
      return Qn(`${n} friends share the cost of ${th} equally. The total is ${$(tot)}. How much does each friend pay?`, num(v, { pre: '$' }), [`Divide ${$(tot)} by ${n}.`, 'Work in dollars first, then rename what is left as dimes and pennies.'], [`${$(tot)} ÷ ${n} = ${$(v)}`, `Check: ${n} × ${$(v)} = ${$(tot)}`]);
    }],
    3: [r => {
      const per = r.pick([32, 44, 48, 36]), kids = r.until(() => r.int(90, 260), n => n % per && n % per < per - 2), n = Math.ceil(kids / per), cost = r.pick([228, 240, 265, 310]);
      return Qn(`${kids} people are going on a trip. Each bus holds ${per} people and costs $${cost}. How much do the buses cost?`, num(n * cost, { pre: '$' }), ['Can part of a bus be rented?', `${kids} ÷ ${per} is a little more than ${n - 1}.`], [`${kids} ÷ ${per} = ${n - 1} with ${kids - per * (n - 1)} people left over, so ${n} buses are needed.`, `${n} × $${cost} = ${$(n * cost)}`], [[(n - 1) * cost, 'The people left over still need a seat.'], [n, 'That is how many buses. Now find the cost.']]);
    }, r => {
      const d = r.pick([6, 7, 8, 9, 12]), k = r.until(() => r.int(2, d - 1), x => x * 2 !== d), n = r.int(14, 38), a = n * d + k;
      return Qn(`${a} tickets are shared equally among ${d} classes, and as many as possible are given out. How many does each class get? How many more tickets would let every class get one more?`, [num(n, { label: 'Tickets for each class' }), num(d - k, { label: 'More tickets needed' })], [`Divide to find the share and the remainder.`, `${k} tickets are left over. ${d} would be enough for one more each.`], [`${a} ÷ ${d} = ${n} remainder ${k}`, `${d} − ${k} = ${d - k} more tickets`], [[k, 'That is how many are left over. How many are missing?', 1]]);
    }]
  },
  'frac-add-sub': {
    1: [r => {
      const [a, b] = r.until(() => [r.frac([2, 3, 4, 5, 6, 8]), r.frac([3, 4, 5, 6, 8, 10])], ([a, b]) => a.d !== b.d && a.add(b).v < 2), L = lcm(a.d, b.d), v = a.add(b);
      return Qn(`Find ${F(a)} + ${F(b)}. Write the answer in simplest form.`, frac(v), [`Use ${L} as a common denominator.`, `${F(a)} = {${a.n * L / a.d}/${L}}`], [`{${a.n * L / a.d}/${L}} + {${b.n * L / b.d}/${L}} = {${a.n * L / a.d + b.n * L / b.d}/${L}}`, ...(v.v > 1 ? [`= ${v.d === L ? '' : `${F(v)} = `}${M(v)}`] : v.d === L ? [] : [`= ${F(v)}`])], [[q(a.n + b.n, a.d + b.d), 'You added the tops and the bottoms. The pieces must be the same size before you count them.']]);
    }, r => {
      const [a, b] = r.until(() => [r.frac([2, 3, 4, 5, 6, 8]), r.frac([3, 4, 5, 6, 8, 12])], ([a, b]) => a.d !== b.d && b.lt(a)), L = lcm(a.d, b.d), v = a.sub(b);
      return Qn(`Find ${F(a)} − ${F(b)}. Write the answer in simplest form.`, frac(v), [`Rename both with the denominator ${L}.`, 'Check the sign. Are you adding or subtracting?'], [`{${a.n * L / a.d}/${L}} − {${b.n * L / b.d}/${L}} = {${a.n * L / a.d - b.n * L / b.d}/${L}}`, ...(v.d === L ? [] : [`= ${F(v)}`])], [[a.add(b), 'You added. This is a subtraction problem.']]);
    }],
    2: [r => {
      const [a, b] = r.until(() => [r.frac([2, 3, 4, 6]), r.frac([3, 4, 6, 8])], ([a, b]) => a.d !== b.d && a.lt(b)), w = r.int(4, 8), x = r.int(1, w - 2), A = a.add(w), B = b.add(x), v = A.sub(B), L = lcm(a.d, b.d);
      return Qn(`Find ${M(A)} − ${M(B)}. Write a mixed number or a fraction in simplest form.`, frac(v), [`Rename with ${L} as the denominator. Can you take away the fraction part?`, `Trade 1 whole from the ${w} for {${L}/${L}}.`], [`${M(A)} = ${w}{${a.n * L / a.d}/${L}} = ${w - 1}{${a.n * L / a.d + L}/${L}}`, `${M(B)} = ${x}{${b.n * L / b.d}/${L}}`, `The difference is ${M(v)}.`], [[v.add(1), 'Exactly 1 too big. After trading a whole, there is one fewer.'], [q(w - x).add(b.sub(a)), 'You subtracted the smaller fraction from the larger one. Trade a whole instead.']]);
    }, r => {
      const [who] = r.names(1), a = r.frac([2, 3, 4]).add(r.int(1, 2)), b = r.frac([3, 4, 6]).add(r.int(1, 2)), goal = Math.ceil(a.add(b).v) + r.int(1, 2), v = q(goal).sub(a).sub(b);
      return Qn(`${who} wants to walk ${goal} miles this weekend. ${who} walks ${M(a)} miles on Saturday morning and ${M(b)} miles on Saturday evening. How many miles are left for Sunday?`, frac(v, { unit: 'miles' }), ['Add the two Saturday walks.', `Subtract that total from ${goal}.`], [`${M(a)} + ${M(b)} = ${M(a.add(b))}`, `${goal} − ${M(a.add(b))} = ${M(v)} miles`], a.add(b).eq(v) ? [] : [[a.add(b), 'That is how far they walked on Saturday.']]);
    }],
    3: [r => {
      const [x, y] = r.pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [3, 8]]), a = q(1, x), b = q(1, y), v = q(1).sub(a).sub(b), tot = lcm(x, y) * r.int(3, 8);
      return Qn(`Of the ${tot} books on a shelf, ${F(a)} are mysteries and ${F(b)} are about science. The rest are comics. How many are comics?`, num(v.mul(tot)), ['What fraction of the shelf is comics?', `${F(a)} + ${F(b)} = ${F(a.add(b))}. What is left?`], [`${F(a)} + ${F(b)} = ${F(a.add(b))}`, `1 − ${F(a.add(b))} = ${F(v)} are comics`, `${F(v)} of ${tot} = ${N(v.mul(tot))}`], [[a.add(b).mul(tot), 'That is how many are not comics.']]);
    }, r => {
      const [m, n] = r.pick([[3, 6], [6, 12], [10, 15], [4, 12], [12, 6]]), both = q(1, m).add(q(1, n)), t = q(1).div(both);
      return Qn(`One hose fills a pool in ${m} hours. Another hose fills it in ${n} hours. What fraction of the pool do both fill in 1 hour together? How many hours do they take to fill it?`, [frac(both, { label: 'In 1 hour', unit: 'of the pool' }), num(t, { label: 'Time to fill', unit: 'hours' })], [`In 1 hour the first hose fills ${F(q(1, m))} of the pool.`, 'Add the two parts. Then ask how many of those parts make 1 whole pool.'], [`${F(q(1, m))} + ${F(q(1, n))} = ${F(both)} of the pool in 1 hour`, `1 ÷ ${F(both)} = ${M(t)} hours`], [[q(m + n, 2), 'Two hoses together are faster than either one alone, so the time must be less than both.', 1], [m + n, 'Working together takes less time, not more.', 1]]);
    }]
  },
  'frac-mul': {
    1: [r => {
      const [a, b] = r.until(() => [r.frac([3, 4, 5, 6, 8]), r.frac([3, 4, 5, 7, 9, 10])], ([a, b]) => a.d !== b.d), v = a.mul(b);
      return Qn(`Find ${F(a)} × ${F(b)}. Write the answer in simplest form.`, frac(v), ['Multiply the tops and multiply the bottoms.', 'You can simplify before you multiply.'], [`${F(a)} × ${F(b)} = {${a.n * b.n}/${a.d * b.d}}`, ...(v.d === a.d * b.d ? [] : [`= ${F(v)}`])], [[a.div(b), 'You divided. Only flip the second fraction when you divide.']]);
    }, r => {
      const d = r.pick([3, 4, 5, 6]), n = r.until(() => r.int(1, d - 1), n => n > 0), e = r.pick([4, 5, 3].filter(x => x !== d)), m = r.int(1, e - 1), v = q(n, d).mul(q(m, e));
      return Qn('The picture shows a multiplication of two fractions. The part with both shading and stripes is the product. What is the product, in simplest form?', frac(v), ['How many equal parts are there in the whole rectangle?', 'How many of them have both shading and stripes?'], [`${n} of ${d} columns are shaded: {${n}/${d}}. ${m} of ${e} rows are striped: {${m}/${e}}.`, `{${n}/${d}} × {${m}/${e}} = {${n * m}/${d * e}}${v.d === d * e ? '' : ` = ${F(v)}`}`], [], fig.areaModel(n, d, m, e));
    }],
    2: [r => {
      const a = r.frac([2, 3, 4]).add(r.int(1, 3)), b = r.frac([2, 3, 5, 4]).add(r.int(1, 2)), v = a.mul(b);
      return Qn(`Find ${M(a)} × ${M(b)}. Write a mixed number or a fraction in simplest form.`, frac(v), ['Change both mixed numbers to fractions first.', `${M(a)} = ${F(a)}`], [`${M(a)} = ${F(a)} and ${M(b)} = ${F(b)}`, `${F(a)} × ${F(b)} = ${F(v)}${v.whole ? '' : ` = ${M(v)}`}`], [[q(Math.floor(a.v) * Math.floor(b.v)).add(a.sub(Math.floor(a.v)).mul(b.sub(Math.floor(b.v)))), 'You multiplied the wholes and the fractions separately, which leaves out two of the parts. Change to improper fractions first.']]);
    }, r => {
      const [a, b] = r.until(() => [r.frac([3, 4, 5]), r.frac([3, 4, 5, 8])], ([a, b]) => a.d !== b.d), rest = q(1).sub(a), v = b.mul(rest), [who] = r.names(1);
      return Qn(`${who} reads ${F(a)} of a book on Monday. On Tuesday ${who} reads ${F(b)} of what is **left**. What fraction of the whole book does ${who} read on Tuesday?`, frac(v), [`After Monday, ${F(rest)} of the book is left.`, `Find ${F(b)} **of** ${F(rest)}.`], [`Left after Monday: 1 − ${F(a)} = ${F(rest)}`, `${F(b)} × ${F(rest)} = ${F(v)}`], [[b, `That is ${F(b)} of the whole book. Tuesday is ${F(b)} of the part that was left.`], [a.mul(b), `You took ${F(b)} of what was already read. Use what was left.`]]);
    }],
    3: [r => {
      const flour = r.pick([q(35, 4), q(15, 2), q(25, 4), q(45, 4), q(10)]), a = q(2, 5), batch = q(r.pick([1, 3]), 4), rest = flour.mul(q(3, 5)), n = Math.floor(rest.div(batch).v + 1e-9), each = r.pick([6, 12, 8]);
      return Qn(`A baker has ${M(flour)} cups of flour and uses ${F(a)} of it for bread. The rest is for muffins. One batch needs ${F(batch)} cup and makes ${each} muffins. How many muffins can the baker make in full batches?`, num(n * each), ['What fraction of the flour is left for muffins?', `${F(q(3, 5))} of ${M(flour)} is ${M(rest)} cups. How many batches is that?`], [`Left: {3/5} × ${F(flour)} = ${M(rest)} cups`, `${M(rest)} ÷ ${F(batch)} = ${M(rest.div(batch))}, so ${n} full batches`, `${n} × ${each} = ${n * each} muffins`], [[Math.floor(flour.mul(a).div(batch).v) * each, 'You used the flour for the bread. Muffins get the rest.'], [n, 'That is the number of batches.']]);
    }, r => {
      const [a, b, k] = r.pick([[q(3, 8), q(2, 5), 90], [q(1, 4), q(2, 3), 45], [q(2, 5), q(1, 2), 54], [q(1, 3), q(3, 4), 30], [q(1, 5), q(3, 8), 80]]), left = q(1).sub(a).mul(q(1).sub(b)), whole = q(k).div(left);
      return Qn(`A hiker walks ${F(a)} of a trail before lunch and ${F(b)} of what is left after lunch. There are still ${k} minutes of walking to go at the same speed. How many minutes does the whole trail take?`, num(whole, { unit: 'minutes' }), ['Draw a bar for the whole trail. Mark the first part.', `After lunch, ${F(q(1).sub(b))} of the remaining ${F(q(1).sub(a))} is still to go.`], [`Left after the first part: ${F(q(1).sub(a))}`, `Still to go: ${F(q(1).sub(b))} × ${F(q(1).sub(a))} = ${F(left)} of the trail`, `${k} ÷ ${F(left)} = ${N(whole)} minutes`], [[q(k).div(q(1).sub(a).sub(b).n > 0 ? q(1).sub(a).sub(b) : 1), 'The second fraction is of what was left, not of the whole trail.']]);
    }]
  },
  'frac-div': {
    1: [r => {
      const n = r.int(2, 6), d = r.pick([3, 4, 5]), v = n * d;
      return Qn(`Find ${n} ÷ {1/${d}}.`, num(v), [`How many pieces of size {1/${d}} fit in 1 whole?`], [`Each whole holds ${d} pieces of size {1/${d}}.`, `${n} × ${d} = ${v}`], [[q(n, d), 'That is multiplication. Smaller pieces means more of them fit.']], fig.fractionBars(Array.from({ length: Math.min(n, 4) }, () => [1, d])));
    }, r => {
      const [a, b] = r.until(() => [r.frac([2, 3, 4, 5, 6]), r.frac([3, 4, 5, 6, 8])], ([a, b]) => !a.eq(b) && a.d !== b.d), v = a.div(b);
      return Qn(`Find ${F(a)} ÷ ${F(b)}. Write the answer in simplest form.`, frac(v), [`Dividing by ${F(b)} is the same as multiplying by {${b.d}/${b.n}}.`, 'Keep the first fraction as it is.'], [`${F(a)} × {${b.d}/${b.n}} = ${F(v)}${v.v > 1 && !v.whole ? ` = ${M(v)}` : ''}`], [[a.mul(b), 'You multiplied without flipping the second fraction.'], [b.div(a), 'You flipped the first fraction. Flip the one you divide by.']]);
    }],
    2: [r => {
      const b = r.frac([3, 4, 5]), k = r.int(2, 7), a = b.mul(k), [th, u, one] = r.pick([['ribbon', 'yards', 'bow'], ['oats', 'cups', 'batch'], ['wire', 'feet', 'bracelet'], ['soil', 'gallons', 'pot']]);
      return Qn(`There are ${M(a)} ${u} of ${th}. Each ${one} uses ${F(b)} ${u.slice(0, -1) === 'fee' ? 'foot' : u.slice(0, -1)}. How many ${one === 'batch' ? 'batche' : one}s can be made?`, num(k), [`How many groups of ${F(b)} fit in ${M(a)}?`, `Divide ${M(a)} by ${F(b)}.`], [`${M(a)} ÷ ${F(b)} = ${F(a)} × {${b.d}/${b.n}} = ${k}`], [[a.mul(b), 'You multiplied. Ask how many groups fit.']]);
    }, r => {
      const w = r.frac([2, 3, 4]).add(r.int(1, 3)), l = r.frac([2, 3, 4]).add(r.int(2, 4)), A = w.mul(l);
      return Qn(`A rectangle has an area of ${M(A)} square meters. It is ${M(w)} meters wide. How long is it?`, frac(l, { unit: 'meters' }), ['Area = length × width, so length = area ÷ width.', `Change ${M(A)} and ${M(w)} to improper fractions.`], [`${F(A)} ÷ ${F(w)} = ${F(A)} × {${w.d}/${w.n}} = ${M(l)} meters`, `Check: ${M(l)} × ${M(w)} = ${M(A)}`], A.sub(w).eq(l) ? [] : [[A.sub(w), 'Area is length times width, so divide.']], fig.rectangle(l.v, w.v, '?', 'width'));
    }],
    3: [r => {
      const b = r.pick([q(2, 3), q(3, 4), q(3, 5), q(2, 5)]), k = r.int(2, 5), part = r.pick([q(1, 2)]), a = b.mul(q(k).add(part)), [who] = r.names(1);
      return Qn(`${who} has ${M(a)} cups of milk. One loaf needs ${F(b)} cup. After ${who} bakes as many whole loaves as possible, how many cups of milk are left?`, frac(a.sub(b.mul(k)), { unit: 'cup' }), [`Divide to see how many loaves. It will not come out even.`, `${k} whole loaves use ${M(b.mul(k))} cups.`], [`${M(a)} ÷ ${F(b)} = ${M(q(k).add(part))}, so ${k} whole loaves`, `${k} × ${F(b)} = ${M(b.mul(k))} cups used`, `${M(a)} − ${M(b.mul(k))} = ${F(a.sub(b.mul(k)))} cup left`], [[part, `{1/2} means half of a loaf. The question asks for cups, so take {1/2} of ${F(b)}.`]]);
    }, r => {
      const speed = r.pick([q(5, 2), q(15, 4), q(9, 4), q(7, 2)]), t = r.pick([q(3, 4), q(2, 3), q(1, 2), q(5, 4)]), d = speed.mul(t);
      return Qn(`A person walks ${M(d)} miles in ${M(t)} hour${t.v > 1 ? 's' : ''}. How many miles is that per hour?`, frac(speed, { unit: 'miles per hour' }), ['Miles per hour means miles ÷ hours.', `${M(d)} ÷ ${M(t)}`], [`${F(d)} ÷ ${F(t)} = ${F(d)} × {${t.d}/${t.n}} = ${M(speed)} miles per hour`], [[d.mul(t), 'You multiplied. Divide the miles by the hours.'], [t.div(d), 'That is hours per mile. Put the miles first.']]);
    }]
  },
  'frac-compare': {
    1: [r => {
      const [a, b] = r.until(() => [r.frac([3, 4, 5, 6, 7, 8]), r.frac([4, 5, 6, 8, 9, 10])], ([a, b]) => a.d !== b.d && !a.eq(b) && Math.abs(a.v - b.v) < .16), big = a.lt(b) ? b : a, small = a.lt(b) ? a : b, L = lcm(a.d, b.d);
      return Qn(`Which is greater, ${F(a)} or ${F(b)}?`, choice(r, F(big), [F(small), 'They are equal'], { keep: [F(a), F(b), 'They are equal'] }), [`Rename both with the denominator ${L}.`], [`${F(a)} = {${a.n * L / a.d}/${L}} and ${F(b)} = {${b.n * L / b.d}/${L}}`, `${F(big)} is greater.`]);
    }, r => {
      const f = r.pick([q(3, 8), q(5, 8), q(3, 5), q(7, 20), q(9, 25), q(3, 4), q(7, 8), q(11, 20)]);
      return Qn(`Write ${F(f)} as a decimal.`, num(f), [`Divide ${f.n} by ${f.d}.`], [`${f.n} ÷ ${f.d} = ${N(f)}`], [[q(f.n * (f.d > 9 ? 100 : 10) + f.d, f.d > 9 ? 10000 : 100), 'You wrote the two numbers side by side. The bar means divide.'], [q(f.d, f.n).terminates ? q(f.d, f.n) : q('0.0001'), 'You divided the bottom by the top.']]);
    }],
    2: [r => {
      const set = r.pick([['0.65', q(5, 8), q(2, 3), '0.6', q(7, 10)], ['0.35', q(3, 8), q(1, 3), '0.4', q(9, 25)], ['0.8', q(3, 4), q(5, 6), '0.78', q(7, 8)], ['0.45', q(2, 5), q(4, 9), '0.5', q(3, 8)]]).map(v => q(v)), show = v => v.d === 10 || v.d === 100 || v.d === 20 && v.n === 7 || v.d === 20 ? N(v) : F(v);
      const four = r.some(set, 4), low = [...four].sort((a, b) => a.v - b.v);
      return Qn(`Order these from least to greatest. Which one is the **second** smallest?\n${four.map(show).join(',  ')}`, choice(r, show(low[1]), four.filter(v => v !== low[1]).map(show)), ['Change every number to a decimal with three places.', low.map(v => `${show(v)} ≈ ${v.v.toFixed(3)}`)[0]], [`As decimals: ${four.map(v => `${show(v)} ≈ ${v.v.toFixed(3)}`).join(', ')}`, `In order: ${low.map(show).join(', ')}`]);
    }, r => {
      const [a, b] = r.pick([[q(5, 8), q('0.65')], [q(3, 8), q('0.4')], [q(3, 4), q('0.77')], [q(1, 4), q('0.27')], [q(4, 5), q('0.83')]]), mid = a.add(b).div(2);
      return Qn(`Type any decimal that is between ${F(a)} and ${N(b)}.`, near(mid, b.sub(a).v / 2 - .0001), [`${F(a)} = ${N(a)}. Compare it with ${N(b)}.`, 'Add zeros so both have the same number of places.'], [`${F(a)} = ${N(a)}`, `One number between ${N(a)} and ${N(b)} is ${N(mid)}.`]);
    }],
    3: [r => {
      const [p, a, b] = r.pick([['pizza', q(3, 8), q(2, 5)], ['garden', q(5, 12), q(3, 8)], ['trail', q(7, 10), q(2, 3)], ['wall', q(5, 6), q(7, 9)]]), [x, y] = r.names(2), big = a.lt(b) ? y : x, d = a.sub(b).abs();
      return Qn(`${x} finished ${F(a)} of a ${p}. ${y} finished ${F(b)} of a ${p} of the same size. Who finished more, and by what fraction of the ${p}?`, [choice(r, big, [big === x ? y : x], { label: 'More' }), frac(d, { label: 'By' })], [`Use ${lcm(a.d, b.d)} as the denominator.`, 'Subtract the smaller from the larger.'], [`${F(a)} = {${a.n * lcm(a.d, b.d) / a.d}/${lcm(a.d, b.d)}} and ${F(b)} = {${b.n * lcm(a.d, b.d) / b.d}/${lcm(a.d, b.d)}}`, `${big} finished more, by ${F(d)}.`]);
    }, r => {
      const n = r.int(12, 60), d = n + r.int(1, 3);
      return Qn(`Which is greater, {${n}/${d}} or {${n + 1}/${d + 1}}? Think about how far each one is from 1.`, choice(r, `{${n + 1}/${d + 1}}`, [[`{${n}/${d}}`, `Compare the missing pieces: {${d - n}/${d}} and {${d - n}/${d + 1}}. Which is smaller?`], 'They are equal']), [`Each fraction is missing ${d - n} piece${d - n > 1 ? 's' : ''}. Which pieces are smaller?`], [`{${n}/${d}} is {${d - n}/${d}} less than 1.`, `{${n + 1}/${d + 1}} is {${d - n}/${d + 1}} less than 1, and that is a smaller gap.`, `So {${n + 1}/${d + 1}} is greater.`]);
    }]
  },
  'frac-whole': {
    1: [r => {
      const f = r.frac([3, 4, 5, 6, 8]), one = r.int(3, 12), part = f.n * one, W = f.d * one;
      return Qn(`${part} is ${F(f)} of what number?`, num(W), [`${part} is ${f.n} of the ${f.d} equal parts. How big is 1 part?`, `1 part is ${one}. The whole is ${f.d} parts.`], [f.n > 1 ? `${part} ÷ ${f.n} = ${one} for one part` : `${part} is one part`, `${f.d} × ${one} = ${W}`], [[f.mul(part), `You found ${F(f)} of ${part}. Here ${part} is the part, so the whole is bigger.`], [one, 'That is one part. The whole has more parts.']], fig.tape([{ boxes: Array(f.d).fill(''), shade: f.n }], { box: 40 }));
    }],
    2: [r => {
      const f = r.frac([3, 4, 5, 8]), one = r.int(4, 15), part = f.n * one, W = f.d * one, [c, ask, u] = r.pick([[`A jug is ${F(f)} full. It holds ${part} ounces now.`, 'How many ounces does it hold when it is full?', 'ounces'], [`${part} students walk to school. That is ${F(f)} of the grade.`, 'How many students are in the grade?', 'students'], [`A cyclist has gone ${part} miles, which is ${F(f)} of the ride.`, 'How long is the whole ride?', 'miles']]);
      return Qn(`${c} ${ask}`, num(W, { unit: u }), [`${part} is ${f.n} equal part${f.n > 1 ? 's' : ''} out of ${f.d}. Find 1 part.`, 'Then build the whole.'], [f.n > 1 ? `1 part: ${part} ÷ ${f.n} = ${one}` : `1 part is ${one}`, `Whole: ${f.d} × ${one} = ${W} ${u}`], [[f.mul(part), `You took ${F(f)} of ${part}. The ${part} is already the part.`]]);
    }, r => {
      const d = r.pick(['0.2', '0.4', '0.6', '0.8', '0.75', '0.3']), W = r.int(2, 9) * 20, part = q(d).mul(W);
      return Qn(`${N(part)} is ${d} of what number?`, num(W), [`${d} × ? = ${N(part)}`, `Divide ${N(part)} by ${d}.`], [`${N(part)} ÷ ${d} = ${W}`, `Check: ${d} × ${W} = ${N(part)}`], [[q(d).mul(part), `You multiplied. The whole must be more than ${N(part)}.`]]);
    }],
    3: [r => {
      const [who] = r.names(1), f = r.pick([q(3, 8), q(2, 5), q(1, 4), q(3, 7), q(2, 9)]), one = r.int(5, 14), left = (f.d - f.n) * one, W = f.d * one;
      return Qn(`${who} has used ${F(f)} of a roll of ribbon. There are ${left} inches left. How long was the whole roll?`, num(W, { unit: 'inches' }), [`${left} inches is not ${F(f)}. What fraction is left?`, `${left} inches is ${F(q(1).sub(f))} of the roll.`], [`Left: 1 − ${F(f)} = ${F(q(1).sub(f))}`, `1 part: ${left} ÷ ${f.d - f.n} = ${one} inches`, `Whole roll: ${f.d} × ${one} = ${W} inches`], [[q(left).div(f), `The ${left} inches is the part that is left, not the part that was used.`]], fig.tape([{ boxes: Array(f.d).fill(''), shade: f.n }], { box: 38 }));
    }, r => {
      const [a, b, k] = r.pick([[q(1, 3), q(1, 4), 7], [q(1, 2), q(1, 5), 7], [q(2, 5), q(1, 3), 11], [q(1, 4), q(3, 8), 5]]), m = r.int(3, 9), L = lcm(a.d, b.d), W = L * m, both = a.add(b).mul(W);
      return Qn(`In a club, ${F(a)} of the members play chess and ${F(b)} play checkers. Nobody plays both. Together that is ${N(both)} members. How many members are in the club?`, num(W), ['Add the two fractions first.', `${N(both)} members is ${F(a.add(b))} of the club.`], [`${F(a)} + ${F(b)} = ${F(a.add(b))}`, `1 part: ${N(both)} ÷ ${a.add(b).n} = ${N(both.div(a.add(b).n))}`, `Whole club: ${a.add(b).d} × ${N(both.div(a.add(b).n))} = ${W}`], [[both.mul(a.add(b)), 'The number you were given is part of the club, so the club is bigger.']]);
    }]
  }
};
