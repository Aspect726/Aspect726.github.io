import { q, N, F, M, sum } from './core.js';
import { num, frac, near, list, choice, yesNo, Qn } from './make.js';
import * as fig from './figures.js';
const total = L => L.reduce((a, b) => a + b, 0), sorted = L => [...L].sort((a, b) => a - b);
const med = L => { const s = sorted(L), n = s.length; return n % 2 ? q(s[(n - 1) / 2]) : q(s[n / 2 - 1] + s[n / 2], 2); };
const quart = L => { const s = sorted(L), h = Math.floor(s.length / 2); return [s[0], med(s.slice(0, h)), med(s), med(s.slice(-h)), s[s.length - 1]]; };
const mad = L => { const m = q(total(L), L.length); return sum(L.map(v => q(v).sub(m).abs())).div(L.length); };
const show = L => L.join(',  ');
// Data with a whole-number mean.
const evenMean = (r, n, lo, hi) => r.until(() => Array.from({ length: n }, () => r.int(lo, hi)), L => total(L) % n === 0 && new Set(L).size > n / 2);
const midText = L => L.length % 2 ? `The middle number is ${N(med(L))}.` : `The two middle numbers are ${sorted(L)[L.length / 2 - 1]} and ${sorted(L)[L.length / 2]}. Halfway between them is ${N(med(L))}.`;

export default {
  'stat-questions': {
    1: [r => {
      const yes = ['How many minutes do students at my school read each night?', 'How many pets do families on my street have?', 'How tall are the plants in the garden?', 'How long do sixth graders sleep?', 'How many texts do my cousins send in a day?'], no = ['How tall is the Space Needle?', 'How many days are in April?', 'How many students are in my class today?', 'What time does the library open on Monday?', 'How many inches are in a yard?'];
      const y = r.next() < .5, right = r.pick(y ? yes : no), wrong = r.some(y ? no : yes, 2);
      return Qn(`Which one is ${y ? '' : '**not** '}a statistical question?`, choice(r, right, wrong), ['A statistical question expects different answers from different people or things.'], [y ? 'It expects many different answers, so you would collect data.' : 'It has just one answer, so there is no data to collect.']);
    }],
    2: [r => {
      const o = r.pick([['How old is my teacher?', 'How old are the teachers at my school?', 'How old was my teacher last year?'], ['How many books did Ava read in May?', 'How many books did each student read in May?', 'How many days are in May?'], ['How far is it from my house to school?', 'How far do students live from school?', 'Is my house far from school?']]);
      return Qn(`“${o[0]}” is not a statistical question. Which change makes it one?`, choice(r, o[1], [o[2], [o[0], 'That is the same question. It has one answer.']]), ['Ask about a whole group, so the answers can be different.'], ['Asking about a group gives many different answers.']);
    }],
    3: [r => {
      const o = r.pick([['how long students at a school sleep', 'Ask 40 students picked at random from every grade', 'Ask 40 students on the swim team, who wake up early', 'Ask one student from each grade'], ['which lunch students like best', 'Ask every tenth student on a list of the whole school', 'Ask the first 20 people in the pizza line', 'Ask your three best friends']]);
      return Qn(`You want to know ${o[0]}. Which group should you ask?`, choice(r, o[1], [[o[2], 'That group is probably different from the rest of the school.'], [o[3], 'That is too few people to trust.']]), ['The group should be like the whole school, and big enough.'], ['Picking at random from everyone gives every kind of student a fair chance.']);
    }]
  },
  displays: {
    1: [r => {
      const L = Array.from({ length: r.int(9, 13) }, () => r.int(0, 6)), k = r.int(2, 4), n = L.filter(v => v >= k).length;
      return Qn(`Each dot is one student. How many students read ${k} or more books?`, num(n, { unit: 'students' }), [`Count the dots at ${k} and everything to the right.`], [`Counting the dots from ${k} up gives ${n}.`], [[L.filter(v => v > k).length, `Include the dots above ${k}.`], [L.length, 'That is everyone.']], fig.dotPlot(L, 0, 6, 'Books read'));
    }, r => {
      const L = Array.from({ length: r.int(8, 12) }, () => r.int(0, 6));
      return Qn('Each dot is one student. How many students are there in all, and what is the total number of books they read?', [num(L.length, { label: 'Students' }), num(total(L), { label: 'Books' })], ['Count the dots for the students.', 'Three dots above 2 means 2 + 2 + 2 books.'], [`There are ${L.length} dots.`, `Add each dot’s number: ${sorted(L).join(' + ')} = ${total(L)}`], [[21, 'You added the numbers on the line. Add one number for each dot.', 1]], fig.dotPlot(L, 0, 6, 'Books read'));
    }],
    2: [r => {
      const c = r.until(() => Array.from({ length: 5 }, () => r.int(1, 8)), c => [20, 25].includes(total(c)) && c[3] + c[4] > 1), T = total(c), k = r.pick([2, 3]), n = total(c.slice(k));
      return Qn(`The histogram shows the weights of dogs at a shelter. Each bar includes its left number but not its right number. How many dogs are there? What percent weigh ${k * 10} pounds or more?`, [num(T, { label: 'Dogs' }), num(q(n * 100, T), { label: 'Percent', unit: '%' })], ['Add the heights of the bars.', `Add only the bars from ${k * 10} on. Compare that with the total.`], [`${c.join(' + ')} = ${T} dogs`, `${n} dogs weigh ${k * 10} pounds or more.`, `{${n}/${T}} = ${N(q(n * 100, T))}%`], [[n, 'That is how many dogs. What percent of all of them is it?', 1]], fig.histogram([0, 10, 20, 30, 40, 50], c, 'Weight (pounds)', 'Number of dogs'));
    }],
    3: [r => {
      const c = r.until(() => Array.from({ length: 5 }, () => r.int(1, 7)), c => total(c) % 2 === 1 && total(c) > 12), T = total(c), m = (T + 1) / 2; let s = 0, i = 0; while (s + c[i] < m) s += c[i++];
      const nm = j => `${j * 10} to ${j * 10 + 10}`;
      return Qn('The histogram shows the ages of people at a concert. Which bar holds the median age?', choice(r, nm(i), [0, 1, 2, 3, 4].filter(j => j !== i).slice(0, 3).map(nm), { keep: [0, 1, 2, 3, 4].map(nm) }), [`There are ${T} people. The median is person number ${m}.`, 'Count up from the left until you reach that person.'], [`${T} people, so the median is number ${m} in order.`, `Adding bars from the left, number ${m} is in the ${nm(i)} bar.`, 'You cannot tell the exact age from a histogram.'], [], fig.histogram([0, 10, 20, 30, 40, 50], c, 'Age (years)', 'People'));
    }]
  },
  mean: {
    1: [r => {
      const L = evenMean(r, r.int(4, 6), 2, 16), m = total(L) / L.length;
      return Qn(`Find the mean.\n${show(L)}`, num(m), ['Share everything equally. Add, then divide by how many there are.'], [`${L.join(' + ')} = ${total(L)}`, `${total(L)} ÷ ${L.length} = ${m}`], [[total(L), 'That is the total. Now share it equally.'], [med(L), 'That is the median. The mean uses the total.']]);
    }],
    2: [r => {
      const n = r.int(4, 5), L = Array.from({ length: n - 1 }, () => r.int(72, 98)), m = r.until(() => r.int(80, 92), m => { const x = m * n - total(L); return x >= 65 && x <= 100; }), x = m * n - total(L);
      const [who] = r.names(1);
      return Qn(`${who}’s first ${n - 1} quiz scores are ${L.join(', ')}. What must ${who} score on the next quiz to have a mean of exactly ${m}?`, num(x), [`What total do ${n} quizzes need for a mean of ${m}?`, `${n} × ${m} = ${n * m}`], [`Total needed: ${n} × ${m} = ${n * m}`, `Total so far: ${total(L)}`, `${n * m} − ${total(L)} = ${x}`], [[m, 'That works only if the scores so far already average that.']]);
    }, r => {
      const L = r.until(() => Array.from({ length: r.pick([5, 8, 10]) }, () => r.int(0, 6)), L => new Set(L).size > 3), v = q(total(L), L.length);
      return Qn('Each dot is one student. What is the mean number of pets?', num(v, { unit: 'pets' }), ['Count one number for each dot, including any zeros.', 'Divide the total by the number of dots.'], [`Total: ${sorted(L).join(' + ')} = ${total(L)}`, `${total(L)} ÷ ${L.length} = ${N(v)}`], [[3, 'You averaged the numbers on the line. Use one number for each dot.'], ...(L.includes(0) ? [[q(total(L), L.filter(Boolean).length).terminates ? q(total(L), L.filter(Boolean).length) : 99, 'Students with 0 pets still count.']] : [])], fig.dotPlot(L, 0, 6, 'Pets'));
    }],
    3: [r => {
      const n = r.int(5, 7), m = r.int(12, 20), m2 = m - r.int(1, 3), out = m * n - m2 * (n - 1);
      return Qn(`${['', '', '', '', '', 'Five', 'Six', 'Seven'][n]} numbers have a mean of ${m}. One number is taken away, and the mean of the rest is ${m2}. What number was taken away?`, num(out), ['A mean and a count give you a total.', `Before: ${n} × ${m}. After: ${n - 1} × ${m2}.`], [`${n} × ${m} = ${n * m}`, `${n - 1} × ${m2} = ${(n - 1) * m2}`, `${n * m} − ${(n - 1) * m2} = ${out}`], [[m - m2, 'That is how much the mean changed. Compare the totals instead.']]);
    }, r => {
      const a = r.pick([10, 20]), b = r.pick([30, 15].filter(v => v !== a)), x = r.pick([70, 75, 80]), y = x + r.pick([5, 10]), v = q(a * x + b * y, a + b);
      return Qn(`Class A has ${a} students with a mean score of ${x}. Class B has ${b} students with a mean score of ${y}. What is the mean score of all ${a + b} students? Round to the nearest tenth if you need to.`, { ...num(v), within: .05 }, ['Is it just halfway between? Which class has more students?', 'Find the total points of each class.'], [`Class A: ${a} × ${x} = ${N(a * x)} points`, `Class B: ${b} × ${y} = ${N(b * y)} points`, `${N(a * x + b * y)} ÷ ${a + b} ≈ ${N(v, 1)}`], [[q(x + y, 2), 'The classes are different sizes, so the bigger class counts more.']]);
    }]
  },
  median: {
    1: [r => {
      const L = Array.from({ length: r.pick([5, 6, 7]) }, () => r.int(2, 20));
      return Qn(`Find the median and the range.\n${show(L)}`, [num(med(L), { label: 'Median' }), num(Math.max(...L) - Math.min(...L), { label: 'Range' })], ['Put the numbers in order first.', 'Range is greatest minus least.'], [`In order: ${show(sorted(L))}`, midText(L), `Range: ${Math.max(...L)} − ${Math.min(...L)} = ${Math.max(...L) - Math.min(...L)}`], [L.length % 2 ? [L[(L.length - 1) / 2], 'You took the middle of the list as it was written. Put it in order first.'] : [q(L[L.length / 2] + L[L.length / 2 - 1], 2), 'You took the middle of the list as it was written. Put it in order first.']]);
    }],
    2: [r => {
      const L = sorted(r.until(() => Array.from({ length: r.pick([9, 10, 11]) }, () => r.int(60, 98)), L => new Set(L.map(v => Math.floor(v / 10))).size === 4));
      return Qn('The stem-and-leaf plot shows quiz scores. Find the median and the range.', [num(med(L), { label: 'Median' }), num(L[L.length - 1] - L[0], { label: 'Range' })], [`There are ${L.length} scores. Which one is in the middle?`, 'Join each stem and leaf to read a score.'], [`Scores: ${show(L)}`, midText(L), `Range: ${L[L.length - 1]} − ${L[0]} = ${L[L.length - 1] - L[0]}`], [], fig.stemLeaf(L));
    }, r => {
      const L = r.until(() => Array.from({ length: r.pick([10, 11, 12]) }, () => r.int(1, 7)), L => new Set(L).size > 4);
      return Qn('Each dot is one student. What is the median number of movies?', num(med(L), { unit: 'movies' }), [`There are ${L.length} dots. Count in from both ends to the middle.`], [`In order: ${show(sorted(L))}`, midText(L)], [[4, 'You found the middle of the number line. Find the middle dot.']], fig.dotPlot(L, 1, 7, 'Movies watched'));
    }],
    3: [r => {
      const [nums, mean, median, mode, range] = r.pick([[[4, 4, 7, 10, 15], 8, 7, 4, 11], [[3, 3, 6, 8, 10], 6, 6, 3, 7], [[6, 6, 9, 10, 14], 9, 9, 6, 8]]);
      return Qn(`Five whole numbers have a mean of ${mean}, a median of ${median}, one mode, ${mode}, and a range of ${range}. What are the five numbers? Type them from least to greatest.`, list(nums, { wide: true }), [`The middle number is ${median}. The two below it must both be ${mode}.`, `The greatest is ${mode} + ${range}. The total is 5 × ${mean}.`], [`Two ${mode}s come before ${median}, because ${mode} is the mode.`, `Greatest: ${mode} + ${range} = ${mode + range}`, `Total: 5 × ${mean} = ${5 * mean}. The missing number is ${5 * mean} − ${mode} − ${mode} − ${median} − ${mode + range} = ${nums[3]}.`]);
    }]
  },
  outliers: {
    1: [r => {
      const b = Array.from({ length: 6 }, () => r.int(2, 8)), o = r.int(24, 40), L = r.shuffle([...b, o]);
      return Qn(`Which value is an outlier?\n${show(L)}`, num(o), ['Look for a number that is far from all the others.'], [`The others are between ${Math.min(...b)} and ${Math.max(...b)}. ${o} is far away.`]);
    }],
    2: [r => {
      const L = r.pick([[2, 3, 3, 4, 4, 5, 6, 6, 21], [1, 2, 2, 3, 3, 4, 27], [4, 5, 5, 6, 7, 8, 28], [3, 3, 4, 5, 5, 6, 30]]), m = q(total(L), L.length);
      return Qn(`Families were asked how many books they borrowed.\n${show(r.shuffle(L))}\nFind the mean and the median. Which describes a typical family better?`, [num(m, { label: 'Mean' }), num(med(L), { label: 'Median' }), choice(r, 'The median', [['The mean', `The mean is ${N(m)}, which is more than almost every family borrowed.`]], { label: 'Better', keep: ['The mean', 'The median'] })], ['Put them in order for the median.', `Is one number pulling the mean up?`], [`Mean: ${total(L)} ÷ ${L.length} = ${N(m)}`, `In order: ${show(L)}. The median is ${N(med(L))}.`, `The ${L[L.length - 1]} pulls the mean up, so the median is a better typical value.`]);
    }, r => {
      const L = r.pick([[20, 22, 23, 24, 25, 26, 70], [8, 9, 10, 10, 11, 12, 45], [31, 33, 34, 35, 36, 38, 3]]), o = L[6], rest = L.slice(0, 6), m2 = q(total(rest), 6);
      return Qn(`Seven scores are ${r.shuffle(L).join(', ')}. One score was typed wrong, so it is taken out. It is the outlier. What is the mean of the other six scores? Round to the nearest tenth if you need to.`, near(m2, .05), ['Which score is far from the rest?', 'Add the other six. Divide by 6.'], [`The outlier is ${o}.`, `${rest.join(' + ')} = ${total(rest)}`, `${total(rest)} ÷ 6 ${m2.terminates ? '=' : 'is about'} ${m2.terminates ? N(m2) : N(m2, 1)}`], [[q(total(rest), 7), 'There are six scores now, so divide by 6.']]);
    }],
    3: [r => {
      const L = r.pick([[6, 8, 9, 10, 12], [10, 12, 13, 15, 20], [5, 7, 8, 9, 11]]), k = r.pick([10, 20, 25, 30]);
      return Qn(`The five numbers are ${L.join(', ')}. The greatest number goes up by ${k}. How much does the mean go up? How much does the median go up?`, [num(q(k, 5), { label: 'Mean goes up' }), num(0, { label: 'Median goes up' })], [`The total goes up by ${k}. That is shared by 5 numbers.`, 'Does the middle number change?'], [`${k} ÷ 5 = ${k / 5}, so the mean goes up ${k / 5}.`, `The middle number is still ${L[2]}, so the median does not change.`], [[k, 'The extra is shared by all 5 numbers.'], [q(k, 5), 'Look at the middle number. Did it move?', 1]]);
    }]
  },
  quartiles: {
    1: [r => {
      const L = r.until(() => Array.from({ length: 7 }, () => r.int(2, 30)), L => new Set(L).size === 7), f = quart(L), s = sorted(L);
      return Qn(`Find the lower quartile (Q1), the upper quartile (Q3) and the interquartile range (IQR).\n${show(s)}`, [num(f[1], { label: 'Q1' }), num(f[3], { label: 'Q3' }), num(f[3].sub(f[1]), { label: 'IQR' })], [`The median is ${N(f[2])}. Leave it out of both halves.`, 'Q1 is the median of the lower half. Q3 is the median of the upper half.'], [`Median: ${N(f[2])}`, `Lower half: ${show(s.slice(0, 3))}, so Q1 = ${N(f[1])}`, `Upper half: ${show(s.slice(4))}, so Q3 = ${N(f[3])}`, `IQR = ${N(f[3])} − ${N(f[1])} = ${N(f[3].sub(f[1]))}`], [[s[6] - s[0], 'That is the range. The IQR uses only the quartiles.', 2]]);
    }, r => {
      const L = r.until(() => Array.from({ length: 8 }, () => r.int(3, 30)), L => new Set(L).size === 8), f = quart(L), s = sorted(L);
      return Qn(`Find the lower quartile (Q1) and the upper quartile (Q3).\n${show(s)}`, [num(f[1], { label: 'Q1' }), num(f[3], { label: 'Q3' })], ['There are 8 numbers, so each half has 4.', 'Q1 is halfway between the two middle numbers of the lower half.'], [`Lower half: ${show(s.slice(0, 4))}. Halfway between ${s[1]} and ${s[2]} is ${N(f[1])}.`, `Upper half: ${show(s.slice(4))}. Halfway between ${s[5]} and ${s[6]} is ${N(f[3])}.`], [[s[1], 'A half with 4 numbers has two middle numbers. Go halfway between them.'], [s[5], 'A half with 4 numbers has two middle numbers. Go halfway between them.', 1]]);
    }],
    2: [r => {
      const n = r.pick([8, 10, 11]), L = r.until(() => Array.from({ length: n }, () => r.int(8, 44)), L => new Set(L).size > n - 3), f = quart(L), s = sorted(L), h = Math.floor(n / 2);
      return Qn(`These are minutes of piano practice.\n${show(L)}\nFind the median and the interquartile range (IQR).`, [num(f[2], { label: 'Median' }), num(f[3].sub(f[1]), { label: 'IQR' })], ['Put the numbers in order first.', 'Split them into two halves and find the middle of each half.'], [`In order: ${show(s)}`, `Median: ${N(f[2])}`, `Q1 = ${N(f[1])} and Q3 = ${N(f[3])}`, `IQR = ${N(f[3].sub(f[1]))}`], [[s[n - 1] - s[0], 'That is the range. The IQR uses only the quartiles.', 1]]);
    }, r => {
      const a = r.int(8, 20), iqr = r.int(5, 14), n = r.pick([24, 32, 40, 60]), what = r.pick([['between the two quartiles', 2], ['above the upper quartile', 1], ['above the lower quartile', 3]]);
      return Qn(`${n} runners finish a race. The lower quartile of their times is ${a} minutes, and the interquartile range (IQR) is ${iqr} minutes. What is the upper quartile? About how many runners have a time ${what[0]}?`, [num(a + iqr, { label: 'Upper quartile', unit: 'minutes' }), num(n * what[1] / 4, { label: 'Runners' })], ['The IQR is the upper quartile minus the lower quartile.', 'The quartiles cut the runners into four equal groups.'], [`Upper quartile: ${a} + ${iqr} = ${a + iqr} minutes`, `${what[1]} of the 4 groups: {${what[1]}/4} × ${n} = ${n * what[1] / 4} runners`], [[a - iqr < 0 ? iqr : a - iqr, 'The upper quartile is more than the lower one, so add.'], [n / 4 === n * what[1] / 4 ? n / 2 : n / 4, 'How many of the four groups are included?', 1]]);
    }],
    3: [r => {
      const L = r.pick([[12, 14, 15, 18, 20, 22, 25], [30, 34, 35, 40, 41, 46, 50], [5, 8, 9, 11, 14, 15, 19]]), f = quart(L), k = r.pick([10, 15, 20]);
      return Qn(`The data are ${L.join(', ')}. The greatest value was typed wrong and should be ${L[6] + k}. How much does the range change? How much does the IQR change?`, [num(k, { label: 'Range changes by' }), num(0, { label: 'IQR changes by' })], ['Which numbers does the range use? Which does the IQR use?'], [`The range uses the greatest value, so it grows by ${k}.`, `Q1 is still ${N(f[1])} and Q3 is still ${N(f[3])}, so the IQR does not change.`], [[k, 'Find Q1 and Q3 again. Did they move?', 1]]);
    }]
  },
  'box-plots': {
    1: [r => {
      const a = r.int(2, 8), five = [a, a + r.int(3, 6)]; five.push(five[1] + r.int(3, 7)); five.push(five[2] + r.int(3, 7)); five.push(five[3] + r.int(3, 7));
      const w = r.pick([['median', 2], ['lower quartile (Q1)', 1], ['upper quartile (Q3)', 3]]);
      return Qn(`Read the box plot. What is the ${w[0]}? What is the interquartile range (IQR)?`, [num(five[w[1]], { label: w[0][0].toUpperCase() + w[0].slice(1) }), num(five[3] - five[1], { label: 'IQR' })], ['The box starts at Q1 and ends at Q3. The line inside is the median.', 'The IQR is the length of the box.'], [`The ${w[0]} is ${five[w[1]]}.`, `IQR = ${five[3]} − ${five[1]} = ${five[3] - five[1]}`], [[five[4] - five[0], 'That is the range, from end to end. The IQR is just the box.', 1]], fig.boxPlots([{ five }], 0, 40, 5, 'Minutes'));
    }],
    2: [r => {
      const a = r.int(4, 10), five = [a, a + r.int(4, 6)]; five.push(five[1] + r.int(3, 6)); five.push(five[2] + r.int(3, 6)); five.push(five[3] + r.int(4, 7));
      const o = r.pick([[`${five[1]} minutes or more`, 75], [`${five[2]} minutes or more`, 50], [`${five[3]} minutes or more`, 25], [`between ${five[1]} and ${five[3]} minutes`, 50]]);
      return Qn(`The box plot shows how long 40 students took on a puzzle. About how many took ${o[0]}?`, num(o[1] * 40 / 100, { unit: 'students' }), ['The four sections each hold about one fourth of the data.', 'How many sections are included?'], [`Each section holds about 25% of the students, or 10.`, `${o[1] / 25} section${o[1] > 25 ? 's' : ''}: ${o[1] / 25} × 10 = ${o[1] * 40 / 100} students`], [[o[1], 'That is the percent. How many of the 40 students is it?']], fig.boxPlots([{ five }], 0, 40, 5, 'Minutes'));
    }, r => {
      const L = r.until(() => Array.from({ length: r.pick([8, 10, 11]) }, () => r.int(4, 38)), L => new Set(L).size === L.length), f = quart(L), s = sorted(L);
      return Qn(`You want to draw a box plot for these data.\n${show(L)}\nWrite the five numbers you need, from least to greatest: minimum, Q1, median, Q3, maximum.`, list(f.map(v => q(v)), { wide: true }), ['Put the data in order first.', 'Find the median. Then find the middle of each half.'], [`In order: ${show(s)}`, `Median: ${N(f[2])}. Q1: ${N(f[1])}. Q3: ${N(f[3])}`, `The five numbers are ${f.map(v => N(q(v))).join(', ')}.`]);
    }],
    3: [r => {
      const m = r.int(16, 20), A = [m - r.int(8, 10), m - r.int(2, 4), m, m + r.int(2, 4), m + r.int(8, 11)], m2 = m + r.pick([3, 4, 5]), B = [m2 - r.int(12, 14), m2 - r.int(6, 8), m2, m2 + r.int(5, 7), m2 + r.int(9, 13)];
      return Qn('The box plots show points scored by two teams. Which team usually scores more? Which team is more consistent?', [choice(r, 'Team B', [['Team A', 'Compare the medians, the lines inside the boxes.']], { label: 'Usually scores more', keep: ['Team A', 'Team B'] }), choice(r, 'Team A', [['Team B', 'A longer box means the scores are more spread out.']], { label: 'More consistent', keep: ['Team A', 'Team B'] })], ['Compare the medians to see who usually scores more.', 'Compare the lengths of the boxes to see who is more consistent.'], [`Medians: A is ${m}, B is ${m2}. Team B usually scores more.`, `IQRs: A is ${A[3] - A[1]}, B is ${B[3] - B[1]}. Team A has the shorter box, so it is more consistent.`], [], fig.boxPlots([{ name: 'Team A', five: A }, { name: 'Team B', five: B }], 0, 40, 5, 'Points'));
    }, r => {
      const a = r.int(6, 9), B = [a, a + 4, a + 9, a + 14, a + 19], up = r.next() < .5, A = up ? [a - 2, a + 2, a + 5, a + 9, a + 15] : [a + 3, a + 9, a + 13, a + 17, a + 22], n = r.pick([20, 24, 28, 32, 40]), want = up ? n / 4 : 3 * n / 4;
      return Qn(`The box plots show minutes of reading for two classes. Class A has ${n} students. About how many students in Class A read longer than the **median** of Class B?`, num(want, { unit: 'students' }), ['Find the median of Class B. Where does that number fall on Class A?', 'Each section of a box plot holds about one fourth of the students.'], [`The median of Class B is ${B[2]}. That is the ${up ? 'upper' : 'lower'} quartile of Class A.`, `About {${up ? 1 : 3}/4} of Class A is above it.`, `{${up ? 1 : 3}/4} × ${n} = ${want} students`], [[n / 2, 'Half of Class A is above its own median, not above the median of Class B.'], [n - want, 'That is how many read less.']], fig.boxPlots([{ name: 'Class A', five: A }, { name: 'Class B', five: B }], 0, 40, 5, 'Minutes'));
    }]
  },
  mad: {
    1: [r => {
      const L = r.until(() => evenMean(r, 4, 2, 16), L => mad(L).terminates && mad(L).v > 0), m = total(L) / 4, d = L.map(v => Math.abs(v - m));
      return Qn(`Find the mean. Then find the mean absolute deviation (MAD).\n${show(L)}`, [num(m, { label: 'Mean' }), num(mad(L), { label: 'MAD' })], ['Find how far each number is from the mean.', 'The MAD is the mean of those distances.'], [`Mean: ${total(L)} ÷ 4 = ${m}`, `Distances: ${d.join(', ')}`, `MAD: ${total(d)} ÷ 4 = ${N(mad(L))}`], [[total(d), 'That is the total of the distances. Divide by how many there are.', 1], [0, 'Distances are never negative. Count how far away each number is.', 1]]);
    }, r => {
      const d = r.until(() => [0, 0, 0, 0, 0].map(() => r.int(0, 8)), d => total(d) % 5 === 0 && total(d) > 0), v = total(d) / 5;
      return Qn(`Five numbers are these distances from their mean: ${d.join(', ')}. What is the mean absolute deviation (MAD)?`, num(v), ['The MAD is the mean of the distances.'], [`${d.join(' + ')} = ${total(d)}`, `${total(d)} ÷ 5 = ${v}`], [[total(d), 'That is the total. Divide by how many there are.']]);
    }],
    2: [r => {
      const [who, other] = r.names(2), m = r.int(9, 14), k = r.pick([2, 3, 4]), what = r.pick(['points in five games', 'laps on five days', 'minutes of reading on five nights']), A = [m - 2, m - 1, m, m + 1, m + 2], B = [m - 2 * k, m - k, m, m + k, m + 2 * k], a = r.shuffle(A), b = r.shuffle(B);
      return Qn(`${who}’s ${what}: ${show(a)}\n${other}’s ${what}: ${show(b)}\nBoth have a mean of ${m}. Find each MAD. Who is more consistent?`, [num(mad(A), { label: `${who}’s MAD` }), num(mad(B), { label: `${other}’s MAD` }), choice(r, who, [[other, 'A larger MAD means the numbers are farther from the mean.']], { label: 'More consistent', keep: [who, other] })], [`Find each distance from ${m}.`, 'A small MAD means the numbers stay close together.'], [`${who}: the distances add to 6. MAD = 6 ÷ 5 = 1.2`, `${other}: the distances add to ${6 * k}. MAD = ${6 * k} ÷ 5 = ${N(mad(B))}`, `${who} has the smaller MAD, so ${who} is more consistent.`]);
    }, r => {
      const L = r.until(() => evenMean(r, 5, 1, 9), L => mad(L).v > 0), m = total(L) / 5, d = L.map(v => Math.abs(v - m)), who = r.name();
      return Qn(`Each dot is one day. The numbers show how many pages ${who} drew. Find the mean and the mean absolute deviation (MAD).`, [num(m, { label: 'Mean' }), num(mad(L), { label: 'MAD' })], ['Read one number for each dot.', 'Then find how far each dot is from the mean.'], [`Numbers: ${show([...L].sort((x, y) => x - y))}`, `Mean: ${total(L)} ÷ 5 = ${m}`, `The distances add to ${total(d)}. MAD = ${total(d)} ÷ 5 = ${N(mad(L))}`], [[total(d), 'That is the total of the distances. Divide by how many dots there are.', 1]], fig.dotPlot(L, 0, 10, 'Pages'));
    }, r => {
      const d = [r.int(1, 6), r.int(1, 6), r.int(1, 6)], x = r.until(() => r.int(1, 9), x => (total(d) + x) % 4 === 0), M4 = (total(d) + x) / 4;
      return Qn(`Four numbers have a MAD of ${M4}. Three of them are ${d.join(', ')} away from the mean. How far from the mean is the fourth number?`, num(x), ['The MAD is the mean of the four distances.', `What must the four distances add to?`], [`The distances add to 4 × ${M4} = ${4 * M4}.`, `${4 * M4} − ${total(d)} = ${x}`], x === M4 ? [] : [[M4, 'That is the average distance. The four distances must add to 4 times as much.']]);
    }],
    3: [r => {
      const L = r.pick([[4, 6, 8, 10], [3, 5, 9, 11], [2, 6, 8, 12]]), k = r.int(3, 9), md = mad(L), times = r.next() < .5;
      return Qn(`A set of numbers has a mean of 7 and a MAD of ${N(md)}. Every number is ${times ? 'multiplied by 3' : `increased by ${k}`}. What are the new mean and the new MAD?`, [num(times ? 21 : 7 + k, { label: 'New mean' }), num(times ? md.mul(3) : md, { label: 'New MAD' })], [times ? 'Every distance from the mean is multiplied too.' : 'All the numbers slide over together. Do they get farther from their mean?', `Try it with ${L.join(', ')}.`], times ? ['The mean is multiplied by 3: 21', `Every distance is 3 times as long: 3 × ${N(md)} = ${N(md.mul(3))}`] : [`The mean goes up by ${k}: ${7 + k}`, `The distances stay the same, so the MAD is still ${N(md)}.`], times ? [[md, 'The numbers spread out when they are multiplied.', 1]] : [[md.add(k), 'Sliding all the numbers over does not spread them out.', 1]]);
    }]
  }
};
