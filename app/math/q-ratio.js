import { q, N, F, M, $, gcd, lcm, clock, plural } from './core.js';
import { num, frac, near, list, choice, yesNo, minutes, at, rule, Qn } from './make.js';
import * as fig from './figures.js';
const coprime = (r, lo, hi) => r.until(() => [r.int(lo, hi), r.int(lo, hi)], ([a, b]) => a !== b && gcd(a, b) === 1);
const PAIRS = [['blue paint', 'white paint', 'cups'], ['juice', 'water', 'cups'], ['flour', 'milk', 'cups'], ['sand', 'gravel', 'buckets']];
const KINDS = [['fifth graders', 'fourth graders', 'students', 'club'], ['red marbles', 'blue marbles', 'marbles', 'jar'], ['fiction books', 'nonfiction books', 'books', 'cart'], ['cats', 'dogs', 'animals', 'shelter']];

export default {
  ratios: {
    1: [r => {
      const [a, b] = coprime(r, 2, 9), k = r.int(3, 9), [x, y, u] = r.pick(PAIRS);
      return Qn(`A mix uses ${a} ${u} of ${x} for every ${b} ${u} of ${y}. How many ${u} of ${y} go with ${a * k} ${u} of ${x}?`, num(b * k, { unit: u }), [`${a * k} is how many times ${a}?`, 'Multiply both amounts by the same number.'], [`${a} × ${k} = ${a * k}`, `${b} × ${k} = ${b * k} ${u} of ${y}`], [[a * k + b - a, 'You added the same amount to both. Equivalent ratios are made by multiplying.']]);
    }, r => {
      const [a, b] = coprime(r, 1, 7), k = r.int(2, 9), [x, y] = r.pick(KINDS);
      return Qn(`There are ${a * k} ${x} and ${b * k} ${y}. What is the ratio of ${x} to ${y} in simplest form? Type the two numbers with a comma, in order.`, list([a, b], { label: 'Ratio', ratio: true }), [`Divide both numbers by their greatest common factor.`, `Keep ${x} first.`], [`The greatest common factor of ${a * k} and ${b * k} is ${k}.`, `${a * k} : ${b * k} = ${a} : ${b}`], [[[b, a], `The order matters. ${x[0].toUpperCase() + x.slice(1)} come first.`], [[a * k, b * k], 'That ratio is right. Now divide both numbers by their greatest common factor.']]);
    }],
    2: [r => {
      const [a, b] = r.until(() => coprime(r, 2, 8), ([a, b]) => a > b), k = r.int(3, 9), [x, y, z, w] = r.pick(KINDS);
      return Qn(`In a ${w}, the ratio of ${x} to ${y} is ${a} : ${b}. There are ${(a - b) * k} more ${x} than ${y}. How many ${z} are there in all?`, num((a + b) * k, { unit: z }), [`Draw ${a} boxes for ${x} and ${b} boxes for ${y}. How many extra boxes?`, `${a - b} extra box${a - b > 1 ? 'es are' : ' is'} worth ${(a - b) * k}.`], [`Extra boxes: ${a} − ${b} = ${a - b}`, `1 box = ${(a - b) * k} ÷ ${a - b} = ${k}`, `All ${a + b} boxes: ${a + b} × ${k} = ${(a + b) * k}`], [[a * k, `That is only the ${x}.`], [(a - b) * k * (a + b), 'Find what 1 box is worth first.']], fig.tape([{ name: x, boxes: Array(a).fill('') }, { name: y, boxes: Array(b).fill('') }], { box: 34 }));
    }, r => {
      const [a, b] = coprime(r, 2, 7), k = r.int(4, 12), T = (a + b) * k, [x, y, z, w] = r.pick(KINDS);
      return Qn(`A ${w} has ${T} ${z}. The ratio of ${x} to ${y} is ${a} : ${b}. How many are ${x}?`, num(a * k, { unit: x }), [`How many equal parts are there altogether?`, `${a} + ${b} = ${a + b} parts make ${T}.`], [`${a} + ${b} = ${a + b} parts`, `1 part = ${T} ÷ ${a + b} = ${k}`, `${x}: ${a} × ${k} = ${a * k}`], [[b * k, `That is the number of ${y}.`], [q(T, b), 'Divide by the total number of parts.']]);
    }, r => {
      const [a, b] = coprime(r, 2, 6), d = r.int(1, 4), k = r.int(2, 4), match = r.next() < .5, A = match ? a * k : a + d, B = match ? b * k : b + d;
      return Qn(`Green paint is made with ${a} cups of blue and ${b} cups of yellow. Will ${A} cups of blue and ${B} cups of yellow make the same green?`, choice(r, match ? 'Yes, both amounts were multiplied by the same number' : 'No, the amounts were not multiplied by the same number', [match ? 'No, the amounts were not multiplied by the same number' : 'Yes, the same amount was added to both']), ['What did each number get multiplied by?', `${A} ÷ ${a} and ${B} ÷ ${b}: are they the same?`], match ? [`${a} × ${k} = ${A} and ${b} × ${k} = ${B}.`, 'Both were multiplied by the same number, so the color is the same.'] : [`${A} ÷ ${a} and ${B} ÷ ${b} are different.`, `Adding ${d} to both changes the ratio, so the color is different.`]);
    }],
    3: [r => {
      const [p, s, t, k, add] = r.pick([[2, 5, [3, 5], 9, 9], [1, 2, [3, 4], 10, 5], [2, 3, [5, 6], 12, 6], [1, 3, [1, 2], 12, 6], [3, 4, [5, 4], 8, 16]]), red = p * k, blue = s * k;
      const extra = blue * t[0] / t[1] - red;
      return Qn(`A jar has red and blue marbles in the ratio ${p} : ${s}. After ${extra} red marbles are added, the ratio of red to blue is ${t[0]} : ${t[1]}. How many marbles were in the jar at the start?`, num(red + blue), ['The number of blue marbles never changes. Make the blue part the same in both ratios.', `Use ${lcm(s, t[1])} parts for blue in both ratios.`], (() => { const L = lcm(s, t[1]), p1 = p * L / s, p2 = t[0] * L / t[1]; return [`Before: ${p} : ${s} = ${p1} : ${L}. After: ${t[0]} : ${t[1]} = ${p2} : ${L}.`, `The red went up by ${p2 - p1} part${p2 - p1 > 1 ? 's' : ''}, and that is ${extra} marbles. 1 part = ${extra / (p2 - p1)}.`, `Start: ${p1 + L} parts = ${red + blue} marbles`]; })(), [[red + blue + extra, 'That is how many there are after adding the red ones.']]);
    }, r => {
      const [a, b] = r.pick([[2, 7], [1, 4], [2, 3], [3, 5], [1, 5]]), L = r.pick([5, 9, 12, 15, 18].filter(v => q(v, a + b).terminates)), v = q(L, a + b).mul(a), cup = q(1, 4);
      return Qn(`Lemonade is made with juice and water in the ratio ${a} : ${b}. A cooler holds ${L} liters of lemonade. How many liters of juice does it need, and how many cups of 0.25 liter does the cooler fill?`, [num(v, { label: 'Juice', unit: 'liters' }), num(q(L).div(cup), { label: 'Cups' })], [`${a} + ${b} = ${a + b} parts make ${L} liters.`, `Dividing by 0.25 is the same as multiplying by 4.`], [`1 part: ${L} ÷ ${a + b} = ${N(q(L, a + b))} liters`, `Juice: ${a} × ${N(q(L, a + b))} = ${N(v)} liters`, `Cups: ${L} ÷ 0.25 = ${L * 4}`], [[q(L, b).terminates ? q(L, b).mul(a) : 0, `Juice and water together are ${a + b} parts.`]]);
    }]
  },
  rates: {
    1: [r => {
      const n = r.int(3, 9), c = q(r.int(25, 95) * 5, 100), [it] = r.pick([['notebooks'], ['tickets'], ['avocados'], ['water bottles'], ['markers']]);
      return Qn(`${n} ${it} cost ${$(c.mul(n))}. What is the price of one?`, num(c, { pre: '$' }), [`Share ${$(c.mul(n))} equally among ${n}.`], [`${$(c.mul(n))} ÷ ${n} = ${$(c)}`]);
    }, r => {
      const h = r.int(3, 6), s = r.int(44, 62), h2 = r.until(() => r.int(2, 8), x => x !== h);
      return Qn(`A car goes ${s * h} miles in ${h} hours. At the same speed, how far does it go in ${h2} hours?`, num(s * h2, { unit: 'miles' }), ['Find how far it goes in 1 hour.'], [`${s * h} ÷ ${h} = ${s} miles per hour`, `${s} × ${h2} = ${s * h2} miles`], [[s, 'That is the distance in 1 hour.']]);
    }],
    2: [r => {
      const [a, b] = r.pick([[12, 18], [18, 24], [16, 20], [10, 24], [15, 32]]), pa = r.int(20, 34), pb = pa + r.pick([-3, -2, -1, 1, 2, 3]), [th] = r.pick([['cereal'], ['rice'], ['pretzels'], ['oatmeal']]), best = pa < pb ? a : b;
      return Qn(`A ${a}-ounce box of ${th} costs ${$(q(a * pa, 100))}. A ${b}-ounce box costs ${$(q(b * pb, 100))}. Which box costs less per ounce, and how many cents per ounce is that?`, [choice(r, `${best} ounces`, [`${best === a ? b : a} ounces`], { label: 'Better buy' }), num(Math.min(pa, pb), { label: 'Unit price', unit: 'cents per ounce' })], ['Find the price of 1 ounce for each box.', `${$(q(a * pa, 100))} is ${a * pa} cents.`], [`${a * pa} ÷ ${a} = ${pa} cents per ounce`, `${N(b * pb)} ÷ ${b} = ${pb} cents per ounce`, `The ${best}-ounce box is the better buy.`], [[q(Math.min(pa, pb), 100), 'That is in dollars. Write it in cents.', 1]]);
    }, r => {
      const [pages, min] = r.pick([[150, 4], [240, 5], [180, 8], [300, 8], [120, 5], [75, 2], [200, 8]]), s = q(min * 60, pages), pm = q(pages, min), [who, v, one] = r.pick([['A printer prints', 'pages', 'page'], ['A machine fills', 'bottles', 'bottle'], ['A factory packs', 'boxes', 'box']]);
      return Qn(`${who} ${pages} ${v} in ${min} minutes. How many ${v} is that per minute? How many **seconds** does one ${one} take?`, [num(pm, { label: `${v[0].toUpperCase() + v.slice(1)} per minute` }), num(s, { label: `Seconds per ${one}` })], [`Write the units first. ${v} per minute means ${v} ÷ minutes.`, `Seconds per ${one} means seconds ÷ ${v}. ${min} minutes is ${min * 60} seconds.`], [`${pages} ÷ ${min} = ${N(pm)} ${v} per minute`, `${min} minutes = ${min * 60} seconds`, `${min * 60} ÷ ${pages} = ${N(s)} seconds per ${one}`], [[q(pages, min * 60), `That is ${v} per second. The question asks for seconds per ${one}, so divide the other way.`, 1], [q(min, pages), 'That is in minutes. Change it to seconds.', 1]]);
    }, r => {
      const s = r.pick([48, 52, 56, 60, 64]), h = r.int(2, 4), t = r.pick([150, 165, 210, 225, 270, 195]), d = s * t / 60, stop = r.pick([20, 25, 35, 40]), t0 = r.pick([500, 520, 535, 550, 575]);
      return Qn(`A family drives ${s * h} miles in ${h} hours. They keep the same speed for a trip of ${d} miles. They leave at ${clock(t0)} and stop once for ${stop} minutes. What time do they arrive?`, at(t0 + t + stop), ['Find the speed first.', `Then find the driving time for ${d} miles. Add the stop.`], [`Speed: ${s * h} ÷ ${h} = ${s} miles per hour`, `Driving time: ${d} ÷ ${s} = ${N(q(t, 60))} hours, or ${Math.floor(t / 60)} hours ${t % 60} minutes`, `With the ${stop}-minute stop, they arrive at ${clock(t0 + t + stop)}`], [[t0 + t, `Do not forget the ${stop}-minute stop.`]]);
    }],
    3: [r => {
      const [p, m, bk, pg] = r.pick([[150, 4, 40, 45], [120, 5, 30, 40], [90, 2, 25, 54], [160, 5, 24, 60], [75, 2, 30, 50]]), T = q(bk * pg * m, p);
      return Qn(`A printer prints ${p} pages in ${m} minutes. A teacher needs ${bk} booklets with ${pg} pages each. How many minutes will the printer take?`, num(T, { unit: 'minutes' }), ['How many pages are needed in all?', 'How many pages does it print per minute?'], [`Pages: ${bk} × ${pg} = ${N(bk * pg)}`, `Rate: ${p} ÷ ${m} = ${N(q(p, m))} pages per minute`, `${N(bk * pg)} ÷ ${N(q(p, m))} = ${N(T)} minutes`]);
    }, r => {
      const [x, y] = r.names(2), [a, b, d] = r.pick([[4, 6, 30], [5, 7, 36], [3, 6, 27], [8, 12, 40], [10, 14, 48]]);
      return Qn(`${x} and ${y} start ${d} miles apart and ride toward each other at the same time. ${x} rides ${a} miles per hour and ${y} rides ${b} miles per hour. How long until they meet?`, minutes(d * 60 / (a + b), { label: 'Time' }), ['How much closer do they get in 1 hour?', `Together they cover ${a} + ${b} miles each hour.`], [`Each hour they get ${a + b} miles closer.`, `${d} ÷ ${a + b} = ${N(q(d, a + b))} hours`, `That is ${Math.floor(d / (a + b))} hours${d * 60 / (a + b) % 60 ? ` ${d * 60 / (a + b) % 60} minutes` : ''}.`]);
    }]
  },
  units: {
    1: [r => {
      const [big, small, k, bigs] = r.pick([['feet', 'inches', 12], ['yards', 'feet', 3], ['pounds', 'ounces', 16], ['hours', 'minutes', 60], ['gallons', 'quarts', 4], ['meters', 'centimeters', 100], ['kilograms', 'grams', 1000], ['kilometers', 'meters', 1000], ['liters', 'milliliters', 1000]]), n = r.pick(k > 60 ? ['2.4', '3.75', '0.6', '5.2', '0.85'] : ['2.5', '4', '7', '3.5', '1.5'])
      return Qn(`How many ${small} are in ${n} ${big}?`, num(q(n).mul(k), { unit: small }), [`1 ${big === 'feet' ? 'foot' : big.slice(0, -1)} is ${N(k)} ${small}.`, 'You are changing to a smaller unit, so you need more of them.'], [`${n} × ${N(k)} = ${N(q(n).mul(k))} ${small}`], [[q(n).div(k).terminates ? q(n).div(k) : q('0.00001'), 'You divided. Smaller units means a bigger number.']]);
    }],
    2: [r => {
      const inch = r.pick([4, 5, 8, 10, 12, 15, 20, 30]);
      return Qn(`One inch is 2.54 centimeters. How many centimeters are in ${inch} inches?`, num(q('2.54').mul(inch), { unit: 'cm' }), [`Multiply 2.54 by ${inch}.`], [`${inch} × 2.54 = ${N(q('2.54').mul(inch))} cm`], [], fig.doubleLine(['0', '1', '2', '…', String(inch)], ['0', '2.54', '5.08', '…', '?'], 'inches', 'cm'));
    }, r => {
      const [t, k, small, big] = r.pick([[90, 60, 'minutes', 'hours'], [150, 60, 'minutes', 'hours'], [30, 12, 'inches', 'feet'], [54, 12, 'inches', 'feet'], [40, 16, 'ounces', 'pounds'], [56, 16, 'ounces', 'pounds'], [2250, 1000, 'grams', 'kilograms'], [640, 1000, 'meters', 'kilometers'], [375, 100, 'centimeters', 'meters']]);
      return Qn(`How many ${big} is ${N(t)} ${small}? Write a decimal or a fraction.`, num(q(t, k), { unit: big }), [`${N(k)} ${small} make 1 ${big === 'feet' ? 'foot' : big.slice(0, -1)}.`, 'Changing to a bigger unit gives a smaller number, so divide.'], [`${N(t)} ÷ ${N(k)} = ${N(q(t, k))} ${big}`], [[t * k, 'You multiplied. Bigger units means a smaller number.']]);
    }],
    3: [r => {
      const w = r.pick([14, 15, 18, 20]), h = w + r.pick([4, 5, 6]), W = Math.ceil(w * 2.54) + r.int(1, 2), fits = r.next() < .5, H = fits ? Math.ceil(h * 2.54) + 1 : Math.floor(h * 2.54) - r.int(0, 1);
      return Qn(`A poster is ${w} inches wide and ${h} inches tall. A frame is ${W} cm wide and ${H} cm tall. One inch is 2.54 cm. How tall is the poster in centimeters? Does it fit without folding?`, [num(q('2.54').mul(h), { label: 'Height', unit: 'cm' }), yesNo(r, fits, { label: 'Fits?' })], ['Change both poster sides to centimeters.', 'Both the width and the height have to fit.'], [`Width: ${w} × 2.54 = ${N(q('2.54').mul(w))} cm. The frame is ${W} cm, so the width fits.`, `Height: ${h} × 2.54 = ${N(q('2.54').mul(h))} cm. The frame is ${H} cm.`, fits ? 'It fits.' : 'It is too tall, so it does not fit.']);
    }, r => {
      const mph = r.pick([15, 30, 45, 60, 75]), v = q(mph * 5280, 3600);
      return Qn(`A car travels ${mph} miles per hour. One mile is 5,280 feet. How many feet does it travel in one **second**?`, num(v, { unit: 'feet' }), ['How many feet does it go in one hour?', 'An hour has 60 × 60 = 3,600 seconds.'], [`${mph} × 5,280 = ${N(mph * 5280)} feet per hour`, `${N(mph * 5280)} ÷ 3,600 = ${N(v)} feet per second`], [[v.mul(60), 'That is feet per minute. Divide by 60 once more.']]);
    }]
  },
  fdp: {
    1: [r => {
      const p = r.pick([5, 8, 12, 15, 35, 45, 60, 72, 85, 4, 120, 130, 125]);
      return Qn(`Write ${p}% as a decimal and as a fraction in simplest form.`, [num(q(p, 100), { label: 'Decimal' }), frac(q(p, 100), { label: 'Fraction' })], ['Percent means out of 100.', `Start with {${p}/100}, then simplify.`], [`${p}% = {${p}/100} = ${N(q(p, 100))}`, `In simplest form that is ${F(q(p, 100))}.`], [[q(p, 10), 'Divide by 100, not by 10.']]);
    }, r => {
      const d = r.pick(['0.08', '0.4', '0.65', '0.07', '1.25', '0.9', '1.4', '0.36', '2.5', '0.125']);
      return Qn(`Write ${d} as a percent.`, num(q(d).mul(100), { unit: '%' }), ['Percent means how many out of 100.', 'Multiply by 100.'], [`${d} × 100 = ${N(q(d).mul(100))}, so it is ${N(q(d).mul(100))}%.`], [[q(d).mul(10), 'Multiply by 100, not by 10.'], [q(d), 'Percent counts hundredths. Multiply by 100.']]);
    }],
    2: [r => {
      const f = r.pick([q(3, 8), q(5, 8), q(7, 8), q(1, 8), q(7, 20), q(9, 25), q(4, 5), q(3, 5), q(13, 20), q(3, 40)]);
      return Qn(`Write ${F(f)} as a decimal and as a percent.`, [num(f, { label: 'Decimal' }), num(f.mul(100), { label: 'Percent', unit: '%' })], [`The bar means divide: ${f.n} ÷ ${f.d}.`, 'Then multiply the decimal by 100.'], [`${f.n} ÷ ${f.d} = ${N(f)}`, `${N(f)} × 100 = ${N(f.mul(100))}%`], [[q(`${f.n}.${f.d}`), 'The bar means divide.']]);
    }, r => {
      const p = r.pick([[q(3, 8), 40, '0.38'], [q(5, 8), 60, '0.61'], [q(4, 5), 78, '0.79'], [q(1, 3), 35, '0.34'], [q(2, 3), 65, '0.66']]), shown = [[F(p[0]), p[0].v], [`${p[1]}%`, p[1] / 100], [p[2], +p[2]]], best = [...shown].sort((a, b) => b[1] - a[1]);
      return Qn(`Which is the greatest?`, choice(r, best[0][0], [best[1][0], best[2][0]]), ['Write all three as decimals.'], [shown.map(([t, v]) => `${t} ≈ ${v.toFixed(3)}`).join(', '), `The greatest is ${best[0][0]}.`]);
    }],
    3: [r => {
      const T = r.pick([20, 25, 40, 50, 80]), k = r.until(() => r.int(3, T - 3), k => q(k * 100, T).whole), [who] = r.names(1);
      return Qn(`${who} made ${k} of ${T} free throws. What percent did ${who} miss?`, num(q((T - k) * 100, T), { unit: '%' }), ['How many were missed?', `Write the misses out of ${T}, then out of 100.`], [`Missed: ${T} − ${k} = ${T - k}`, `{${T - k}/${T}} = ${N(q((T - k) * 100, T))}%`], (k * 2 === T ? [] : [[q(k * 100, T), 'That is the percent made. The question asks about misses.']]));
    }, r => {
      const [a, b, c] = r.pick([[35, 25, 22], [40, 18, 15], [36, 28, 12], [45, 20, 14]]), d = 100 - a - b - c, T = r.pick([200, 300, 400, 500, 600]), names = ['Soccer', 'Swimming', 'Tennis', 'Running'];
      return Qn(`The circle graph shows the favorite sports of ${T} students. What percent chose running? How many more students chose soccer than running?`, [num(d, { label: 'Running', unit: '%' }), num(q(T * (a - d), 100), { label: 'How many more', unit: 'students' })], ['The whole circle is 100%.', `Find the difference in percents, then take that percent of ${T}.`], [`100 − ${a} − ${b} − ${c} = ${d}%`, `Difference: ${a}% − ${d}% = ${a - d}%`, `${a - d}% of ${T} = ${N(q(T * (a - d), 100))}`], [[a - d, 'That is the difference in percent. How many students is it?', 1]], fig.circleGraph([a, b, c, d].map((p, i) => ({ name: names[i], pct: p, show: i === 3 ? '?' : p + '%' }))));
    }]
  },
  percent: {
    1: [r => {
      const p = r.pick([10, 15, 20, 25, 30, 35, 40, 60, 75, 5]), n = r.pick([20, 40, 60, 80, 120, 160, 200, 240, 300]), v = q(p * n, 100);
      return Qn(`Find ${p}% of ${n}.`, num(v), [`10% of ${n} is ${N(q(n, 10))}. Build ${p}% from easy pieces.`], [`10% of ${n} = ${N(q(n, 10))}`, `${p}% = ${N(q(p, 10))} × 10%`, `${p}% of ${n} = ${N(v)}`], [[q(n * 100, p).terminates ? q(n * 100, p) : 0, `${p}% is part of ${n}, so the answer should be smaller than ${n}.`]]);
    }],
    2: [r => {
      const p = r.pick([5, 15, 20, 25, 30, 40, 60, 75, 35]), W = r.pick([20, 40, 60, 80, 120, 160, 200, 300]), part = q(p * W, 100);
      return Qn(`${N(part)} is ${p}% of what number?`, num(W), [`Go to an easy percent first. If ${p}% is ${N(part)}, what is ${gcd(p, 100)}%?`, 'Then build up to 100%.'], [gcd(p, 100) === p ? `${p}% is ${N(part)}.` : `${gcd(p, 100)}% is ${N(part)} ÷ ${p / gcd(p, 100)} = ${N(part.div(p / gcd(p, 100)))}`, `100% is ${100 / gcd(p, 100)} × ${N(part.div(p / gcd(p, 100)))} = ${W}`], [[part.mul(p).div(100), `You found ${p}% of ${N(part)}. Here ${N(part)} is the part, so the whole is bigger.`]]);
    }, r => {
      const W = r.pick([20, 25, 40, 50, 60, 80, 120]), p = r.pick([15, 20, 30, 35, 45, 55, 65, 70, 85].filter(p => p * W % 100 === 0)), part = p * W / 100, [c, u] = r.pick([[`A class of ${W} students voted. ${part} chose the zoo.`, 'What percent chose the zoo?'], [`A test had ${W} points. Jonah earned ${part}.`, 'What percent is that?'], [`A shelf holds ${W} plants. ${part} are ferns.`, 'What percent are ferns?']]);
      return Qn(`${c} ${u}`, num(p, { unit: '%' }), [`Write {${part}/${W}}. Then find how many out of 100.`], [`${part} ÷ ${W} = ${N(q(part, W))}`, `${N(q(part, W))} = ${p}%`], [[100 - p, 'That is the percent of the rest.']]);
    }],
    3: [r => {
      const p = r.pick([30, 35, 40, 45, 60, 70]), W = r.pick([40, 60, 80, 120, 140, 160].filter(w => w * p % 100 === 0)), part = p * W / 100;
      return Qn(`${part} students in a grade walk to school. That is ${p}% of the grade. How many students do **not** walk?`, num(W - part, { unit: 'students' }), ['Find the whole grade first.', `Or find ${100 - p}% directly.`], [`10% is ${part} ÷ ${N(q(p, 10))} = ${W / 10}`, `100% is ${W} students`, `${W} − ${part} = ${W - part} do not walk`], [[W, 'That is the whole grade.']]);
    }, r => {
      const A = r.pick([200, 300, 400, 500]), p = r.pick([40, 60, 30, 70]), s = r.pick([25, 50, 20, 10]), v = q(A * p * s, 10000);
      return Qn(`${p}% of the ${A} people at a fair are children. ${s}% of the children have their faces painted. How many children is that? What percent of all the people is that?`, [num(v, { label: 'Children with painted faces' }), num(q(p * s, 100), { label: 'Percent of all people', unit: '%' })], [`Find ${p}% of ${A} first.`, `Then find ${s}% of that number.`], [`Children: ${p}% of ${A} = ${A * p / 100}`, `${s}% of ${A * p / 100} = ${N(v)}`, `{${N(v)}/${A}} = ${N(q(p * s, 100))}%`], [[Math.abs(p - s), 'Percents of different wholes cannot be added or subtracted.', 1], [p + s, 'Percents of different wholes cannot be added.', 1]]);
    }]
  },
  'percent-change': {
    1: [r => {
      const P = r.pick([20, 30, 40, 48, 60, 80, 90, 120]), p = r.pick([10, 15, 20, 25, 30, 40, 50]), v = q(P * (100 - p), 100), [it] = r.pick([['backpack'], ['jacket'], ['scooter'], ['lamp'], ['game']]);
      return Qn(`A ${it} costs $${P}. It is on sale for ${p}% off. What is the sale price?`, num(v, { pre: '$' }), [`Find ${p}% of $${P}. That is the discount.`, 'Subtract it from the price.'], [`${p}% of $${P} = ${$(q(P * p, 100))}`, `$${P} − ${$(q(P * p, 100))} = ${$(v)}`], p === 50 ? [] : [[q(P * p, 100), 'That is the discount. Take it away from the price.'], [q(P * (100 + p), 100), 'A discount makes the price go down.']]);
    }, r => {
      const [a, p] = r.pick([[20, 50], [40, 25], [50, 20], [60, 50], [80, 15], [25, 40], [120, 25], [40, 35], [50, 14]]), up = r.next() < .5, b = q(a * (100 + (up ? p : -p)), 100);
      return Qn(`A plant shop had ${a} plants. Now it has ${N(b)}. What is the percent ${up ? 'increase' : 'decrease'}?`, num(p, { unit: '%' }), [`How much did the number change?`, `Compare the change with the **starting** number, ${a}.`], [`Change: ${N(b.sub(a).abs())}`, `${N(b.sub(a).abs())} ÷ ${a} = ${N(q(p, 100))} = ${p}%`], b.sub(a).abs().mul(100).eq(p) || b.sub(a).abs().eq(p) ? [] : [[b.sub(a).abs(), 'That is the change in plants. Write it as a percent of the starting number.']]);
    }],
    2: [r => {
      const P = r.pick([20, 40, 60, 80, 48, 120]), p = r.pick([20, 25, 30, 50]), s = r.pick([5, 10]), sale = q(P * (100 - p), 100), v = sale.mul(100 + s).div(100);
      return Qn(`A pair of shoes costs $${P}. It is ${p}% off. Then ${s}% sales tax is added to the sale price. What is the final cost?`, num(v, { pre: '$' }), ['Find the sale price first.', `The tax is ${s}% of the **sale** price.`], [`Sale price: $${P} − ${$(q(P * p, 100))} = ${$(sale)}`, `Tax: ${s}% of ${$(sale)} = ${$(sale.mul(s).div(100))}`, `Total: ${$(v)}`], [[q(P * (100 - p + s), 100), `You used ${p - s}% off. The tax is on the smaller sale price, not on $${P}.`], [sale, 'That is the sale price. Add the tax.']]);
    }, r => {
      const C = r.pick([15, 20, 30, 40, 50, 60]), m = r.pick([20, 25, 30, 40, 50, 60]), v = q(C * (100 + m), 100);
      return Qn(`A store pays $${C} for a lamp and marks it up ${m}%. What price does the store charge?`, num(v, { pre: '$' }), [`The markup is ${m}% of $${C}.`, 'Add it to what the store paid.'], [`${m}% of $${C} = ${$(q(C * m, 100))}`, `$${C} + ${$(q(C * m, 100))} = ${$(v)}`], [[q(C * m, 100), 'That is only the markup.'], [C + m, 'The markup is a percent, not a number of dollars.']]);
    }],
    3: [r => {
      const C = r.pick([20, 25, 45, 40, 50, 60, 80]), m = r.pick([20, 25, 40, 50, 60]), S = q(C * (100 + m), 100);
      return Qn(`After a ${m}% markup, a board game sells for ${$(S)}. What did the store pay for it?`, num(C, { pre: '$' }), [`The selling price is ${100 + m}% of what the store paid.`, `If ${100 + m}% is ${$(S)}, find 100%.`], [`${100 + m}% of the cost = ${$(S)}`, `${N(S)} ÷ ${N(q(100 + m, 100))} = ${C}`, `Check: $${C} + ${m}% of $${C} = ${$(S)}`], [[S.mul(100 - m).div(100), `You took ${m}% off the selling price. The ${m}% was of the smaller cost.`]]);
    }, r => {
      const [P, up, down] = r.pick([[40, 25, 20], [200, 25, 20], [50, 100, 50], [60, 25, 20]]), hi = P * (100 + up) / 100;
      return Qn(`A jacket costs $${P}. The price goes up ${up}%. Later it goes back down to $${P}. By what percent did the higher price go down?`, num(down, { unit: '%' }), [`What is the higher price?`, 'Compare the drop with the higher price.'], [`Higher price: $${hi}`, `Drop: $${hi} − $${P} = $${hi - P}`, `${hi - P} ÷ ${hi} = ${N(q(hi - P, hi))} = ${down}%`], [[up, `The drop is the same number of dollars, but it is compared with $${hi}, not $${P}.`]]);
    }, r => {
      const a = r.pick([10, 20, 30, 50]), b = r.pick([10, 20, 25, 50]), v = q((100 - a) * (100 - b), 100);
      return Qn(`A coat is ${a}% off. A coupon takes another ${b}% off the sale price. What percent of the original price do you pay?`, num(v, { unit: '%' }), ['Pretend the coat costs $100.', `After the first discount it costs $${100 - a}. Take ${b}% off that.`], [`Start with $100. After ${a}% off: $${100 - a}`, `${b}% of $${100 - a} = ${$(q((100 - a) * b, 100))}`, `You pay ${$(v)} out of $100, which is ${N(v)}%`], [[100 - a - b, 'You added the discounts. The second one is taken from a smaller price.'], [q(100).sub(v), 'That is the percent you save.']].filter(t => !q(t[0]).eq(v)));
    }]
  },
  proportional: {
    1: [r => {
      const k = q(r.pick([3, 5, 7, 9, 11, 4, 6, 13, 8]), 2), xs = r.pick([[2, 4, 7], [2, 5, 8], [1, 3, 6], [3, 4, 10], [2, 6, 12]]);
      return Qn('This table shows a proportional relationship, *y* = *kx*. Find *k*.', num(k, { label: 'k' }), ['In every column, *y* ÷ *x* is the same number.', `${N(k.mul(xs[0]))} ÷ ${xs[0]}`], [`${xs.map(x => `${N(k.mul(x))} ÷ ${x}`).join(', ')} all equal ${N(k)}.`], [[q(1).div(k).terminates ? q(1).div(k) : 0, 'You divided *x* by *y*. Find how much *y* there is for each 1 of *x*.'], [k.mul(xs[0]).sub(xs[0]), 'You subtracted. *k* is what you multiply *x* by.']], fig.table([['*x*', ...xs], ['*y*', ...xs.map(x => N(k.mul(x)))]]));
    }, r => {
      const p = q(r.int(5, 18), 2), [it, v] = r.pick([['strawberries', 'p'], ['trail mix', 'p'], ['potatoes', 'p']]);
      return Qn(`${it[0].toUpperCase() + it.slice(1)} cost${it.endsWith('s') ? '' : 's'} ${$(p)} per pound. Write an equation for the cost *c* of *p* pounds.`, rule(p, 0, ['c', 'p']), ['What do you do to the number of pounds to get the cost?'], [`Each pound adds ${$(p)}, so *c* = ${N(p)}*p*.`]);
    }],
    2: [r => {
      const k = r.int(2, 6), b = r.pick([0, 0, 1, 2, 3]), xs = [2, 4, 6], ys = xs.map(x => k * x + b);
      return Qn('Is this table proportional?', choice(r, b ? 'No, *y* ÷ *x* changes' : 'Yes, *y* ÷ *x* is always the same', [b ? ['Yes, *y* goes up by the same amount each time', 'Going up by the same amount is not enough. Check *y* ÷ *x* in each column.'] : 'No, *y* ÷ *x* changes']), ['Divide *y* by *x* in each column.'], [`${xs.map((x, i) => `${ys[i]} ÷ ${x} = ${q(ys[i], x).terminates ? N(q(ys[i], x)) : 'about ' + (ys[i] / x).toFixed(2)}`).join(', ')}`, b ? 'They are different, so it is not proportional.' : `They are all ${k}, so it is proportional and *y* = ${k}*x*.`], [], fig.table([['*x*', ...xs], ['*y*', ...ys]]));
    }, r => {
      const k = r.pick([q(2), q(3), q(5, 2), q(3, 2), q(4)]), X = r.pick([2, 4]), xs = [0, 1, 2, 3, 4, 5, 6], step = k.v > 2 ? 4 : 2, top = Math.ceil(k.v * 6 / step) * step, goal = k.mul(r.pick([8, 10, 12]));
      return Qn(`The graph shows the cost of rice at a market. What is the cost per pound? How many pounds can you buy with ${$(goal)}?`, [num(k, { label: 'Cost per pound', pre: '$' }), num(goal.div(k), { label: 'Pounds' })], ['Use the marked point. Divide the cost by the pounds.', 'Then divide the money by the cost of 1 pound.'], [`The point shows ${X} pounds for ${$(k.mul(X))}.`, `${$(k.mul(X))} ÷ ${X} = ${$(k)} per pound`, `${$(goal)} ÷ ${$(k)} = ${N(goal.div(k))} pounds`], [], fig.graph({ xs, ys: Array.from({ length: top / step + 1 }, (_, i) => i * step), points: [[X, k.v * X]], line: [[0, 0], [6, k.v * 6]], xLabel: 'Rice (pounds)', yLabel: 'Cost ($)', name: 'Cost of rice' }));
    }],
    3: [r => {
      const [a, b] = r.pick([[14, 5], [9, 4], [7, 2], [15, 8], [6, 5]]), F2 = b * r.pick([6, 8, 10]);
      return Qn(`It takes ${a} tiles to cover ${b} square feet. Write an equation for the number of tiles *t* needed for *a* square feet. Then find how many tiles cover ${F2} square feet.`, [rule(q(a, b), 0, ['t', 'a'], { label: 'Equation' }), num(q(a * F2, b), { label: 'Tiles' })], ['How many tiles cover 1 square foot?', `${a} ÷ ${b}`], [`${a} ÷ ${b} = ${N(q(a, b))} tiles for each square foot`, `*t* = ${N(q(a, b))}*a*`, `${N(q(a, b))} × ${F2} = ${N(q(a * F2, b))} tiles`], [[[q(b, a), 0], 'That tells how many square feet one tile covers. You need tiles for each square foot.']]);
    }, r => {
      const s = r.int(2, 5), m = r.int(2, 4);
      return Qn(`A taxi charges $${s} to get in, plus $${m} for each mile. Is the total cost proportional to the number of miles?`, choice(r, 'No, because the cost is not $0 at 0 miles', [['Yes, because each mile costs the same', 'Each mile does cost the same, but the starting charge means doubling the miles does not double the cost.'], 'Yes, because the graph is a straight line']), ['What does it cost to go 0 miles?', 'Does going twice as far cost twice as much?'], [`2 miles cost $${s + 2 * m}. 4 miles cost $${s + 4 * m}, which is not double.`, `The graph starts at (0, ${s}), not at (0, 0), so it is not proportional.`]);
    }]
  },
  rules: {
    1: [r => {
      const k = r.int(2, 8), add = r.next() < .5, xs = [1, 2, 3, 5], c = r.int(3, 11);
      return Qn('Write a rule for *y* using *x*.', rule(add ? 1 : k, add ? c : 0), ['What do you do to each *x* to get its *y*? Try adding, then multiplying.', 'The rule must work for every column.'], [add ? `Each *y* is ${c} more than *x*.` : `Each *y* is ${k} times *x*.`, add ? `*y* = *x* + ${c}` : `*y* = ${k}*x*`], [[add ? [1 + c, 0] : [1, k - 1], 'That works for the first column only. Check the others.']], fig.table([['*x*', ...xs], ['*y*', ...xs.map(x => add ? x + c : k * x)]]));
    }, r => {
      const k = r.int(3, 9), x = r.int(4, 12);
      return Qn(`The rule is *y* = ${k}*x*. Find *x* when *y* = ${k * x}.`, num(x, { label: 'x' }), ['You know the output. Work backward.'], [`${k}*x* = ${k * x}`, `*x* = ${k * x} ÷ ${k} = ${x}`], [[k * k * x, 'You multiplied again. *y* is already the result, so undo the multiplying.']]);
    }],
    2: [r => {
      const m = r.int(2, 8), b = r.int(5, 30), t = r.int(4, 12), [c, v, u] = r.pick([[`A tank starts with ${b} gallons and gains ${m} gallons every minute.`, 'm', 'minutes'], [`A plant is ${b} cm tall and grows ${m} cm each week.`, 'w', 'weeks'], [`A savings jar has $${b}, and $${m} is added every week.`, 'w', 'weeks']]);
      return Qn(`${c} Write a rule for the amount *y* after *${v}* ${u}. Then find *y* after ${t} ${u}.`, [rule(m, b, ['y', v], { label: 'Rule' }), num(m * t + b, { label: `After ${t} ${u}` })], ['What is the amount at the start? What changes each time?', `Every ${u.slice(0, -1)} adds ${m}.`], [`*y* = ${m}*${v}* + ${b}`, `${m} × ${t} + ${b} = ${m * t + b}`], [[[b, m], 'You switched the starting amount and the amount added each time.']]);
    }, r => {
      const [a, b, c] = r.until(() => [r.int(3, 6), r.int(2, 5), r.int(8, 24)], ([a, b, c]) => a > b && c % (a - b) === 0), t = c / (a - b);
      return Qn(`Tank A starts empty and gains ${a} gallons a minute. Tank B starts with ${c} gallons and gains ${b} gallons a minute. After how many minutes do they hold the same amount?`, num(t, { unit: 'minutes' }), [`Tank A starts ${c} gallons behind. How much does it catch up each minute?`, 'A table helps too.'], [`Each minute A catches up ${a} − ${b} = ${plural(a - b, "gallon")}.`, `${c} ÷ ${a - b} = ${t} minutes`, `Check: A has ${a * t} gallons, and B has ${c} + ${b * t} = ${c + b * t}.`]);
    }],
    3: [r => {
      const h = r.int(3, 4), t = r.pick([1, 3]), n = r.pick([20, 25, 30, 40]);
      return Qn(`The tile pattern keeps growing the same way. Write a rule for the number of tiles *t* in Figure *n*. How many tiles are in Figure ${n}?`, [rule(h, t, ['t', 'n'], { label: 'Rule' }), num(h * n + t, { label: `Figure ${n}` })], ['What is added from one figure to the next?', 'What stays the same in every figure?'], [`Each figure adds a column of ${h} tiles, and ${t} tiles stay the same.`, `*t* = ${h}*n* + ${t}`, `${h} × ${n} + ${t} = ${h * n + t}`], [[[h, 0], `Check Figure 1. It has ${h + t} tiles.`]], fig.tilePattern(h, t));
    }, r => {
      const h = r.int(3, 7), t = r.int(1, 6), n = r.int(14, 40);
      return Qn(`A pattern uses *t* = ${h}*n* + ${t} tiles in Figure *n*. Which figure uses exactly ${h * n + t} tiles?`, num(n, { label: 'n' }), ['Work backward from the number of tiles.', `First take away the ${t}.`], [`${h * n + t} − ${t} = ${h * n}`, `${h * n} ÷ ${h} = ${n}`], [[h * (h * n + t) + t, 'You used the number of tiles as the figure number. Work backward.']]);
    }]
  },
  graphs: {
    1: [r => {
      const k = r.int(1, 2), b = r.int(0, 4), x = r.int(1, 4);
      return Qn(`The rule is *y* = ${k === 1 ? '' : k}*x*${b ? ` + ${b}` : ''}. Which point is on its graph?`, choice(r, `(${x}, ${k * x + b})`, [[`(${k * x + b}, ${x})`, 'The *x* comes first in an ordered pair.'], `(${x}, ${k * x + b + 1})`, `(${x + 1}, ${k * x + b})`].filter(w => (w[0].length > 1 ? w[0] : w) !== `(${x}, ${k * x + b})`)), ['Put the first number in for *x*. Do you get the second number?'], [`When *x* = ${x}, *y* = ${k === 1 ? '' : `${k} × `}${x}${b ? ` + ${b}` : ''} = ${k * x + b}.`]);
    }, r => {
      const k = r.pick([2, 3, 4, 5]), X = r.int(2, 5), ys = Array.from({ length: 7 }, (_, i) => i * k);
      return Qn(`The graph shows how far a snail crawls. How many inches does it crawl each minute?`, num(k, { unit: 'inches' }), ['Read the marked point: minutes across, inches up.', 'Divide inches by minutes.'], [`At ${X} minutes the snail has gone ${k * X} inches.`, `${k * X} ÷ ${X} = ${k} inches each minute`], [[k * X, `That is the distance after ${X} minutes.`]], fig.graph({ xs: [0, 1, 2, 3, 4, 5, 6], ys, points: [[X, k * X]], line: [[0, 0], [6, 6 * k]], xLabel: 'Time (minutes)', yLabel: 'Distance (inches)' }));
    }],
    2: [r => {
      const m = r.pick([5, 10]), b = r.pick([10, 20]), xs = [0, 1, 2, 3, 4, 5, 6], ys = Array.from({ length: (b + 6 * m) / 10 + 1 }, (_, i) => i * 10);
      return Qn('The graph shows the money in a jar. How much was in the jar at the start? How much is added each week?', [num(b, { label: 'Start', pre: '$' }), num(m, { label: 'Each week', pre: '$' })], ['The start is where the time is 0.', 'How much does the line rise from week 0 to week 2?'], [`At week 0 the line is at $${b}.`, `By week 2 it is at $${b + 2 * m}. It went up $${2 * m} in 2 weeks, so $${m} each week.`], [[b + m, 'That is the amount after 1 week. The start is at week 0.'], [b, 'That is the starting amount.', 1]], fig.graph({ xs, ys, points: [[0, b], [2, b + 2 * m]], line: [[0, b], [6, b + 6 * m]], xLabel: 'Weeks', yLabel: 'Money ($)' }));
    }, r => {
      const k = r.int(3, 9), [ind, dep] = r.pick([['hours worked', 'money earned'], ['tickets bought', 'total cost'], ['minutes run', 'laps finished']]);
      return Qn(`A graph shows ${ind} and ${dep}. Which one is the **independent** variable, and where does it go?`, choice(r, `${ind[0].toUpperCase() + ind.slice(1)}, on the horizontal axis`, [[`${dep[0].toUpperCase() + dep.slice(1)}, on the vertical axis`, `${dep[0].toUpperCase() + dep.slice(1)} depends on ${ind}.`], `${ind[0].toUpperCase() + ind.slice(1)}, on the vertical axis`, `${dep[0].toUpperCase() + dep.slice(1)}, on the horizontal axis`]), ['Which one decides the other?', 'The one that depends goes up the side.'], [`The ${dep} depends on the ${ind}.`, `So ${ind} is independent and goes on the horizontal axis.`]);
    }],
    3: [r => {
      const [a, s, b] = r.pick([[10, 20, 6], [8, 12, 5], [12, 30, 6], [9, 20, 5]]), t = s / (a - b);
      return Qn(`Gym A charges $${a} a visit. Gym B charges a $${s} fee and then $${b} a visit. On a graph, where do the two lines cross? Give the point as (visits, cost).`, { type: 'point', answer: [q(t), q(a * t)] }, ['They cross where the costs are equal.', `Gym B starts $${s} higher, but each visit saves $${a - b}.`], [`$${s} ÷ $${a - b} = ${t} visits`, `Cost: ${a} × ${t} = $${a * t}`, `They cross at (${t}, ${a * t}).`], [[[a * t, t], 'The number of visits comes first.']]);
    }]
  },
  'scale-copies': {
    1: [r => {
      const [a, b] = r.until(() => [r.int(3, 9), r.int(4, 12)], ([a, b]) => a < b), k = r.pick([2, 3, 4, q(1, 2), q(5, 2)]);
      return Qn(`A ${a} cm by ${b} cm rectangle is copied with a scale factor of ${F(k)}. What are the new side lengths? Type the shorter one first.`, list([q(k).mul(a), q(k).mul(b)], { label: 'Sides (cm)' }), [`Multiply **both** sides by ${F(k)}.`], [`${a} × ${F(k)} = ${N(q(k).mul(a))} cm`, `${b} × ${F(k)} = ${N(q(k).mul(b))} cm`], [[[q(a).add(k), q(b).add(k)], 'You added. A scale factor is what you multiply by.']]);
    }, r => {
      const s = r.int(3, 12), k = r.pick([q(1, 4), q(1, 2), q(3), q(5, 2), q(3, 2), q(4)]), a = s * 4, b = k.mul(a);
      return Qn(`One side of a shape is ${a} cm. In a scaled copy, that side is ${N(b)} cm. What is the scale factor?`, num(k), ['Scale factor = copy ÷ original.'], [`${N(b)} ÷ ${a} = ${F(k)}`], [[q(1).div(k), 'You divided original by copy. Do it the other way: copy ÷ original.'], [b.sub(a).abs(), 'You subtracted. The scale factor is what you multiply by.']]);
    }],
    2: [r => {
      const A = r.pick([6, 8, 10, 12, 15, 20]), k = r.pick([2, 3, 4, 5]);
      return Qn(`A shape has an area of ${A} cm^2. A scaled copy has a scale factor of ${k}. What is the area of the copy?`, num(A * k * k, { unit: 'cm²' }), ['Both the length and the width are multiplied.', `The area is multiplied by ${k} × ${k}.`], [`${k} × ${k} = ${k * k}`, `${A} × ${k * k} = ${A * k * k} cm^2`], [[A * k, `Only one direction was multiplied. Area grows by ${k} × ${k}.`]]);
    }, r => {
      const [a, b, c] = r.pick([[7, 24, 25], [5, 12, 13], [9, 12, 15], [8, 15, 17]]), k = r.pick([q(5, 2), q(3), q(3, 2), q(2)]);
      return Qn(`A right triangle has sides ${a} cm, ${b} cm and ${c} cm. In a scaled copy, the longest side is ${N(k.mul(c))} cm. How long is the shortest side of the copy?`, num(k.mul(a), { unit: 'cm' }), ['Match the longest side with the longest side. What is the scale factor?', `${N(k.mul(c))} ÷ ${c}`], [`Scale factor: ${N(k.mul(c))} ÷ ${c} = ${N(k)}`, `Shortest side: ${a} × ${N(k)} = ${N(k.mul(a))} cm`], [[k.mul(c).sub(c).add(a), 'You added the same amount to each side. Multiply by the scale factor.']]);
    }],
    3: [r => {
      const A = r.pick([4, 5, 6, 10, 12]), k = r.pick([3, 4, 5, 6]);
      return Qn(`A shape has an area of ${A} cm^2. A scaled copy has an area of ${A * k * k} cm^2. What is the scale factor?`, num(k), [`How many times as large is the area?`, 'What number times itself gives that?'], [`${A * k * k} ÷ ${A} = ${k * k}`, `${k} × ${k} = ${k * k}, so the scale factor is ${k}`], [[k * k, 'That is how many times as large the area is. The scale factor is for lengths.']]);
    }, r => {
      const [l, w, h] = r.pick([[2, 4, 5], [1, 2, 3], [2, 2, 5], [1, 3, 5]]), k = r.pick([2, 3]);
      return Qn(`A box is ${l} cm by ${w} cm by ${h} cm. Every edge is made ${k} times as long. How many times as large is the surface area? How many times as large is the volume?`, [num(k * k, { label: 'Surface area', unit: 'times' }), num(k ** 3, { label: 'Volume', unit: 'times' })], ['Surface area is made of areas. Each one has two directions.', 'Volume has three directions.'], [`Surface area: ${k} × ${k} = ${k * k} times`, `Volume: ${k} × ${k} × ${k} = ${k ** 3} times`], [[k, 'Each face grows in two directions.'], [k, 'Volume grows in three directions.', 1], [k * k, 'That is for area. Volume has one more direction.', 1]]);
    }]
  },
  maps: {
    1: [r => {
      const s = r.pick([5, 10, 15, 20, 25, 40, 50]), d = q(r.int(5, 19), 2);
      return Qn(`On a map, 1 cm stands for ${s} km. Two towns are ${N(d)} cm apart on the map. How far apart are they really?`, num(d.mul(s), { unit: 'km' }), [`Each centimeter is ${s} km.`], [`${N(d)} × ${s} = ${N(d.mul(s))} km`], [[d.div(s).terminates ? d.div(s) : 0, 'You divided. Real distances are larger than map distances.']]);
    }, r => {
      const s = r.pick([4, 5, 8, 20, 50]), d = q(r.int(3, 17), 2);
      return Qn(`On a map, 1 inch stands for ${s} miles. A lake is ${N(d.mul(s))} miles from camp. How far apart are they on the map?`, num(d, { unit: 'inches' }), ['You are going from real life back to the map. Multiply or divide?'], [`${N(d.mul(s))} ÷ ${s} = ${N(d)} inches`], [[d.mul(s).mul(s), 'You multiplied. Map distances are smaller, so divide.']]);
    }],
    2: [r => {
      const s = q(r.pick([5, 4, 3, 6]), 2), a = r.pick([4, 6, 8]), b = q(r.pick([5, 7, 9, 11]), 2), A = s.mul(a), B = s.mul(b), c = r.pick([2, 3, 4, 5]);
      return Qn(`On a floor plan, 1 cm stands for ${N(s)} feet. A bedroom is ${a} cm by ${N(b)} cm on the plan. What is the real area of the bedroom?`, num(A.mul(B), { unit: 'ft²' }), ['Change both lengths to feet first.', 'Then multiply to get the area.'], [`${a} × ${N(s)} = ${N(A)} feet`, `${N(b)} × ${N(s)} = ${N(B)} feet`, `${N(A)} × ${N(B)} = ${N(A.mul(B))} square feet`], [[q(a).mul(b).mul(s), 'You multiplied the plan area by the scale once. Change each length first, then find the area.'], [q(a).mul(b), 'That is the area on the plan.']]);
    }],
    3: [r => {
      const [a, b, d] = r.pick([[200, 500, q(15, 2)], [100, 250, q(5)], [50, 200, q(12)], [250, 1000, q(8)], [300, 400, q(6)]]);
      return Qn(`Map A uses 1 cm for ${N(a)} m. Map B uses 1 cm for ${N(b)} m. A path is ${N(d)} cm long on Map A. How long is it on Map B?`, num(d.mul(a).div(b), { unit: 'cm' }), ['Find the real length first.', `Then divide by ${N(b)}.`], [`Real length: ${N(d)} × ${N(a)} = ${N(d.mul(a))} m`, `On Map B: ${N(d.mul(a))} ÷ ${N(b)} = ${N(d.mul(a).div(b))} cm`], [[d.mul(b).div(a), 'Map B shrinks everything more, so the path should be shorter there.']]);
    }, r => {
      const [m, sp] = r.pick([[q(11, 4), '2.2'], [q(5, 2), '4'], [q(9, 4), '3'], [q(7, 2), '2.8'], [q(15, 4), '2.5']]), s = 4, D = m.mul(s), t = D.div(q(sp));
      return Qn(`On a trail map, 1 inch stands for ${s} miles. A trail is ${M(m)} inches long on the map. Nora hikes it at ${sp} miles per hour. How many hours does it take?`, num(t, { unit: 'hours' }), ['How long is the real trail?', 'Time = distance ÷ speed.'], [`${M(m)} × ${s} = ${N(D)} miles`, `${N(D)} ÷ ${sp} = ${N(t)} hours`], [[D, 'That is the length of the trail in miles.']]);
    }]
  }
};
