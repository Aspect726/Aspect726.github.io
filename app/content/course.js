// The course, from January to the start of April 2027. Weeks run from Saturday
// to Friday: a lesson on Saturday, a lesson on Sunday, a packet each weekday and
// a short test on Friday.
//
// It follows Imagine Learning Illustrative Mathematics, Grade 6, and the three
// Grade 7 units that Bellevue's IMT1 adds. `im` names the sections each lesson
// covers, so the site can show that every unit is taught, and `skills` in a unit
// names what is practiced for it.
export const UNITS = [
  ['6.1', 'Area and surface area', 'parallelograms triangles composite surface', { A: 'Reasoning to find area', B: 'Parallelograms', C: 'Triangles and other polygons', D: 'Surface area', E: 'Squares and cubes', F: 'Put it to work' }],
  ['6.2', 'Introducing ratios', 'ratios ratio-puzzles', { A: 'What are ratios?', B: 'Equivalent ratios', C: 'Representing equivalent ratios', D: 'Solving ratio and rate problems', E: 'Part-part-whole ratios', F: 'Put it to work' }],
  ['6.3', 'Unit rates and percentages', 'units rates fdp percent', { A: 'Units of measurement and conversion', B: 'Rates', C: 'Percentages', D: 'Put it to work' }],
  ['6.4', 'Dividing fractions', 'frac-mul frac-div frac-whole frac-left frac-add-sub frac-compare volume', { A: 'Making sense of division', B: 'Meanings of fraction division', C: 'An algorithm for fraction division', D: 'Fractions in lengths, areas and volumes', E: 'Put it to work' }],
  ['6.5', 'Arithmetic in base ten', 'dec-add-sub dec-mul dec-div long-div money-steps', { A: 'Adding and subtracting decimals', B: 'Multiplying decimals', C: 'Dividing whole numbers and decimals', D: 'Put it to work' }],
  ['6.6', 'Expressions and equations', 'one-step equation-stories perimeter exponents order evaluate distribute factor-expr like-terms rules graphs rules-match', { A: 'Equations in one variable', B: 'Equal and equivalent', C: 'Expressions with exponents', D: 'Relationships between quantities' }],
  ['6.7', 'Rational numbers', 'opposites absolute inequalities plane reflect plane-distance factors', { A: 'Negative numbers and absolute value', B: 'Inequalities', C: 'The coordinate plane', D: 'Common factors and common multiples' }],
  ['6.8', 'Data sets and distributions', 'stat-questions displays mean mad median outliers quartiles box-plots', { A: 'Data and statistical questions', B: 'Dot plots and histograms', C: 'Mean and MAD', D: 'Median and IQR', E: 'Put it to work' }],
  ['7.1', 'Scale drawings', 'scale-copies maps', { A: 'Scaled copies', B: 'Scale drawings', C: 'Put it to work' }],
  ['7.2', 'Proportional relationships', 'proportional', { A: 'With tables', B: 'With equations', C: 'Comparing proportional and not proportional', D: 'With graphs', E: 'Put it to work' }],
  ['7.3', 'Measuring circles', 'circumference circle-area', { A: 'Circumference', B: 'Area of a circle', C: 'Put it to work' }]
].map(([id, name, skills, parts]) => ({ id, name, skills: skills.split(' '), parts: Object.entries(parts).map(([k, v]) => ({ id: id + k, name: v })) }));
// Where the next course, IMT2, starts.
export const NEXT = [['7.4', 'Proportions and percentages', 'percent-change'], ['7.5', 'Operations with negative numbers', 'signed-add signed-mul'], ['7.6', 'Expressions, equations and inequalities', 'two-step']].map(([id, name, skills]) => ({ id, name, skills: skills.split(' '), next: true }));

const l = (title, skills, im = []) => ({ title, skills: skills.split(' ').filter(Boolean), im: im.length ? im.split(' ') : [] });
// W(number, title, goal, Saturday, Sunday, Wednesday, Thursday, recap skills, other facts)
// Monday practices Saturday's lesson and Tuesday practices Sunday's.
const W = (n, title, goal, sat, sun, wed, thu, recap, o = {}) => ({ n, tag: `j${n}`, title, goal, lessons: [sat, sun], wed, thu, recap: recap.split(' '), test: 6, ...o });
// Week 1 uses finished PDFs. This is the skill of each question on them, with its points on the test.
const MAP1 = [
  'frac-left frac-left frac-left frac-left frac-left frac-left frac-left frac-left percent signed-add frac-mul circumference rates',
  'frac-whole frac-whole frac-left frac-left frac-left frac-whole frac-left frac-div frac-whole frac-left dec-add-sub one-step frac-compare rates',
  'rates percent one-step frac-div frac-mul frac-left frac-left frac-left frac-left frac-left dec-mul frac-add-sub frac-left',
  'percent-change fdp like-terms factors frac-whole frac-whole frac-left frac-left frac-left frac-left dec-mul factors frac-whole',
  'signed-add reflect opposites frac-div frac-whole frac-div frac-div frac-div frac-left frac-whole rates order frac-mul frac-div',
  'volume mean circle-area dec-mul dec-mul dec-div money-steps money-steps money-steps frac-left factors percent',
  'frac-mul:1 frac-left:2 frac-left:3 frac-left:3 frac-div:1 frac-div:3 dec-mul:2 percent-change:2 two-step:1 frac-left:2'
].map(d => d.split(' ').map(x => { const [skill, pts] = x.split(':'); return { skill, pts: +pts || 0 }; }));
export const WEEKS = [
  W(1, 'Fractions of what is left', 'Find a fraction of the part that is left, and work back to the whole.',
    l('A fraction of what is left', 'frac-left frac-mul', ''), l('Working back to the whole', 'frac-whole', '6.4A'),
    l('Two kinds of division with fractions', 'frac-div', '6.4B'), l('Long problems with money', 'money-steps dec-mul', '6.5D'),
    'percent one-step circumference signed-add fdp rates factors frac-add-sub', { files: true, questions: MAP1, five: 'frac-compare' }),
  W(2, 'Area and box plots', 'Find the area of slanted shapes, and find the middle and the quarters of a data set.',
    l('Parallelograms and triangles', 'parallelograms triangles', '6.1A 6.1B 6.1C'), l('Median, quartiles and box plots', 'median quartiles box-plots', '6.8D'),
    l('Heights outside the shape, and missing sides', 'triangles parallelograms', '6.1C'), l('Reading and comparing box plots', 'box-plots quartiles median', '6.8D'),
    'distribute rates percent-change plane order units long-div', { five: 'plane' }),
  W(3, 'Equations and relationships', 'Solve one-step equations and connect a rule, a table and a graph.',
    l('Solving equations with tape diagrams', 'one-step equation-stories perimeter', '6.6A'), l('Inputs and outputs: rules, tables and graphs', 'rules graphs', '6.6D'),
    l('Mixed review and a puzzle', ''), l('Word problems and finding mistakes', ''),
    'dec-add-sub exponents like-terms dec-div', { tag: 'w3', printed: true }),
  W(4, 'Decimals, factors and expressions', 'Keep every place value in line, plan money problems, and rewrite expressions.',
    l('Place value, decimals and money', 'dec-mul dec-div dec-add-sub long-div', '6.5A 6.5B 6.5C 6.5D'), l('Factors, multiples and equal expressions', 'factors distribute factor-expr like-terms evaluate', '6.7D 6.6B'),
    l('Exponents and order of operations', 'exponents order', '6.6C 6.1E'), l('Long problems with money', 'money-steps factors', '6.5D'),
    'plane-distance percent circle-area opposites reflect rates perimeter', { five: 'long-div', retest: 'frac-left frac-left parallelograms parallelograms triangles box-plots' }),
  W(5, 'Ratios and rates', 'Keep ratios equal, find both unit rates, and check every tape diagram.',
    l('Ratios and tape diagrams', 'ratios', '6.2A 6.2B 6.2C 6.2E'), l('Unit rates, both ways', 'rates units', '6.3A 6.3B 6.2D'),
    l('Working together, and ratios that change', 'ratio-puzzles', '6.2D'), l('Long ratio and rate problems', 'ratios rates ratio-puzzles', '6.2F 6.3D'),
    'signed-add one-step volume circumference frac-div two-step evaluate', { five: 'units' }),
  W(6, 'Dividing fractions, surface area and volume', 'Divide fractions in real problems, then cover and fill solids.',
    l('Dividing fractions in real problems', 'frac-div frac-add-sub', '6.4A 6.4B 6.4C 6.4E'), l('Cutting shapes, nets and surface area', 'composite surface', '6.1C 6.1D'),
    l('Volume with fraction edges', 'volume', '6.4D'), l('Long problems with boxes and tanks', 'volume surface money-steps', '6.1F 6.4E'),
    'maps proportional percent distribute absolute dec-div equation-stories', { five: 'volume' }),
  W(7, 'Equations, inequalities and percents', 'Solve fraction equations, choose the right inequality sign, and use one bar for every percent.',
    l('Fraction equations and inequalities', 'one-step inequalities', '6.6A 6.7B'), l('Percents with one bar', 'fdp percent percent-change', '6.3C 7.4'),
    l('When two rules match', 'rules-match', '6.6D'), l('Long percent problems', 'percent-change percent money-steps', '6.3D 7.4'),
    'plane circle-area units signed-add scale-copies factors factor-expr rules', { five: 'order', name: 'Halfway test', halfway: true }),
  W(8, 'Data', 'Use the mean forward and backward, read displays, and describe the spread.',
    l('The mean, forward and backward', 'mean stat-questions displays', '6.8A 6.8B 6.8C'), l('How spread out is it?', 'mad outliers', '6.8C 6.8E'),
    l('Which center, and which spread?', 'outliers median box-plots mad', '6.8D 6.8E'), l('Mean puzzles and long data problems', 'mean mad', '6.8C 6.8E'),
    'rates like-terms parallelograms frac-mul ratios surface', { five: 'displays', retest: 'inequalities mean percent-change ratios ratio-puzzles rules-match' }),
  W(9, 'Negative numbers and proportional relationships', 'Work below zero and in four quadrants, then find the constant and write *y* = *kx*.',
    l('Below zero and four quadrants', 'opposites absolute plane reflect plane-distance', '6.7A 6.7C'), l('Proportional relationships', 'proportional', '7.2A 7.2B 7.2D'),
    l('Is it proportional?', 'proportional graphs rules', '7.2C 7.2E'), l('Long problems: compare two plans', 'rules-match proportional rates', '7.2D 7.2E'),
    'quartiles percent-change volume inequalities dec-mul frac-whole', { five: 'dec-add-sub' }),
  W(10, 'Scale and circles', 'Use scale with lengths and with areas, then measure around and inside a circle.',
    l('Scale drawings, maps and area', 'scale-copies maps', '7.1A 7.1B 7.1C'), l('Circles: around and inside', 'circumference circle-area', '7.3A 7.3B'),
    l('Shaded areas', 'circle-area composite', '7.3B 7.3C'), l('Long problems with maps and wheels', 'maps circumference scale-copies', '7.1B 7.3C'),
    'mean triangles ratios absolute box-plots frac-left displays', { five: 'perimeter' }),
  W(11, 'A head start on the next course', 'Compute with negative numbers and solve two-step equations and inequalities.',
    l('Operations with negative numbers', 'signed-add signed-mul', '7.5'), l('Two-step equations and inequalities', 'two-step', '7.6'),
    l('Equations with negatives and parentheses', 'two-step signed-mul distribute', '7.5 7.6'), l('Puzzles from every unit', 'ratio-puzzles frac-left money-steps', ''),
    'parallelograms quartiles maps mad proportional fdp outliers stat-questions', { five: 'frac-add-sub' }),
  W(12, 'The full practice test', 'Take a full test over the weekend, then win back every missed point.',
    l('Full practice test, part A', ''), l('Full practice test, part B', ''),
    l('Win back: shapes and data', 'parallelograms triangles composite surface volume mean median quartiles box-plots mad'), l('Win back: long problems', 'money-steps ratio-puzzles frac-left frac-whole rules-match'),
    'frac-left percent ratios signed-mul circle-area two-step', { exam: true, mon: l('Win back: numbers and fractions', 'dec-mul factors frac-left frac-whole frac-div order'), tue: l('Win back: ratios, percents and equations', 'ratios rates percent-change inequalities one-step proportional'), five: 'frac-mul' }),
  W(13, 'Repair and the final check', 'Fix the last two weak spots, then show that every unit is solid.',
    l('Repair lesson 1', ''), l('Repair lesson 2', ''),
    l('Final check', ''), l('Fix the last misses', 'frac-left box-plots parallelograms ratio-puzzles money-steps mean'),
    'percent frac-mul volume proportional signed-add circumference', { exam: true, test: 4, name: 'Final check', mon: l('The hardest problems', 'ratio-puzzles money-steps rules-match mean surface scale-copies'), tue: l('A little of everything', 'frac-left rates inequalities quartiles maps two-step'), fri: l('Keep it warm', 'percent triangles ratios signed-add circle-area distribute'), five: 'frac-compare' })
];
// Two weeks from November 2026. They are finished, and their printed sheets and scores stay.
export const EARLIER = [
  { n: 1, tag: 'w1', title: 'Decimals', goal: 'Regroup across zeros, divide past the decimal point, and find a whole from a part.', lessons: [l('Subtracting across zeros and long division', 'dec-add-sub long-div'), l('Dividing by a decimal and finding the whole', 'dec-div frac-whole')] },
  { n: 2, tag: 'w2', title: 'Exponents and the distributive property', goal: 'Read exponents, follow the order of operations, and rewrite expressions.', lessons: [l('Exponents count equal factors', 'exponents order'), l('The distributive property', 'evaluate distribute factor-expr like-terms')] }
].map(w => ({ ...w, printed: true, earlier: true }));
export const DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const LAST = WEEKS.length;
export const week = n => WEEKS[n - 1];
export const byTag = tag => [...WEEKS, ...EARLIER].find(w => w.tag === tag);
export const weekLabel = w => w.earlier ? `November week ${w.n}` : `Week ${w.n}`;
export const weekSkills = n => WEEKS[n - 1].lessons.flatMap(x => x.skills);
// The topic of one day's packet.
export function dayTopic(w, day) {
  if (day < 2) return w.lessons[day];
  if (w.earlier) return day < 4 ? w.lessons[day - 2] : { title: ['Mixed review and a puzzle', 'Word problems and finding mistakes', 'Weekly check'][day - 4], skills: [] };
  if (day === w.test) return { title: w.name || `Week ${w.n} test`, skills: [] };
  if (day === 6) return w.fri;
  const own = [w.mon, w.tue, w.wed, w.thu][day - 2]; return own || w.lessons[day - 2];
}
export const taughtBy = n => [...new Set([...EARLIER.flatMap(w => w.lessons.flatMap(x => x.skills)), ...WEEKS.slice(0, n).flatMap(w => [...w.lessons, w.wed, w.thu].flatMap(x => x.skills))])];
export const weekOf = skill => WEEKS.find(w => w.lessons.some(x => x.skills.includes(skill)))?.n;

// Dates are plain 'YYYY-MM-DD' strings.
export const addDays = (date, n) => { const d = new Date(`${date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);
export const DEFAULT_BEGIN = '2027-01-02';
// Everything should be learned before this day. The placement test is in April.
export const READY_BY = '2027-04-01';
// Skipped weeks push later ones back.
export function schedule({ begin = DEFAULT_BEGIN, off = [] } = {}) {
  const out = {}; let at = begin;
  for (const w of WEEKS) { while (off.includes(at)) at = addDays(at, 7); out[w.n] = { first: at, last: addDays(at, 6) }; at = addDays(at, 7); }
  return out;
}
export function today(plan, date) {
  for (const [n, w] of Object.entries(plan)) if (date >= w.first && date <= w.last) return { week: +n, day: daysBetween(w.first, date) };
  return null;
}
