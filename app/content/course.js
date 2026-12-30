// The twelve-week course. Weeks run from Saturday to Friday: a lesson on
// Saturday, a lesson on Sunday, a sheet each weekday and a check on Friday.
// Weeks 1 to 3 use the printed sheets in /sheets exactly as they are.
const W = (n, title, goal, sat, sun, o = {}) => ({
  n, title, goal, lessons: [{ title: sat[0], skills: sat[1] }, { title: sun[0], skills: sun[1] }], printed: n <= 3, ...o
});
export const WEEKS = [
  W(1, 'Decimals', 'Regroup across zeros, divide past the decimal point, and find a whole from a part.',
    ['Subtracting across zeros and long division', ['dec-add-sub', 'long-div']], ['Dividing by a decimal and finding the whole', ['dec-div', 'frac-whole']]),
  W(2, 'Exponents and the distributive property', 'Read exponents, follow the order of operations, and rewrite expressions.',
    ['Exponents count equal factors', ['exponents', 'order']], ['The distributive property', ['evaluate', 'distribute', 'factor-expr', 'like-terms']]),
  W(3, 'Equations and relationships', 'Solve one-step equations and connect a rule, a table and a graph.',
    ['Solving equations with tape diagrams', ['one-step', 'equation-stories', 'perimeter']], ['Inputs and outputs: rules, tables and graphs', ['rules', 'graphs']]),
  W(4, 'Ratios and rates', 'Keep ratios equal, find both unit rates, and convert units.',
    ['Ratios and tape diagrams', ['ratios']], ['Unit rates, both ways', ['rates', 'units']], { fresh: true, mix: ['dec-mul', 'factors', 'frac-mul'] }),
  W(5, 'Percents', 'Move between fractions, decimals and percents, and use percents with money.',
    ['Percent of a number, and finding the whole', ['fdp', 'percent']], ['Discount, tax and markup', ['percent-change']], { fresh: true, mix: ['frac-mul', 'frac-compare', 'dec-mul'] }),
  W(6, 'Area, surface area and volume', 'Find area by cutting and moving, then cover and fill solids.',
    ['Parallelograms, triangles and other shapes', ['parallelograms', 'triangles', 'composite']], ['Nets, surface area and volume', ['surface', 'volume']], { mix: ['frac-mul', 'frac-div'] }),
  W(7, 'Negative numbers and the coordinate plane', 'Order numbers below zero, use absolute value, and work in four quadrants.',
    ['Below zero, absolute value and inequalities', ['opposites', 'absolute', 'inequalities']], ['Four quadrants', ['plane', 'reflect', 'plane-distance']], { mix: ['frac-compare'] }),
  W(8, 'Statistics: the center', 'Ask statistical questions, read displays, and choose the mean or the median.',
    ['Displays and the mean', ['stat-questions', 'displays', 'mean']], ['The median and outliers', ['median', 'outliers']], { mix: ['frac-add-sub'] }),
  W(9, 'Statistics: the spread', 'Describe how spread out data is with the IQR, box plots and the MAD.',
    ['Quartiles and box plots', ['quartiles', 'box-plots']], ['Mean absolute deviation', ['mad']], { mix: ['dec-add-sub'] }),
  W(10, 'Proportional relationships and scale', 'Find the constant, write *y* = *kx*, and use scale factors.',
    ['Proportional relationships', ['proportional']], ['Scaled copies, maps and floor plans', ['scale-copies', 'maps']]),
  W(11, 'Circles', 'Use π to find the distance around a circle and the area inside it.',
    ['Circumference', ['circumference']], ['Area of a circle', ['circle-area']]),
  W(12, 'Bridge to Grade 7, and the final check', 'Compute with negative numbers, solve two-step equations, and review everything.',
    ['Operations with negative numbers', ['signed-add', 'signed-mul']], ['Two-step equations', ['two-step']])
];
export const DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const week = n => WEEKS[n - 1];
export const weekSkills = n => WEEKS[n - 1].lessons.flatMap(l => l.skills);
export const earlierSkills = n => [...new Set([...WEEKS.slice(0, n - 1).flatMap(w => w.lessons.flatMap(l => l.skills)), ...(WEEKS[n - 1].mix || [])])];
export const weekOf = skill => WEEKS.find(w => w.lessons.some(l => l.skills.includes(skill)))?.n;

// Dates are plain 'YYYY-MM-DD' strings.
export const addDays = (date, n) => { const d = new Date(`${date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);
export const DEFAULT_START = '2027-02-06';
// The course starts again at `from` on `start`. Skipped weeks push later ones back.
export function schedule({ start = DEFAULT_START, from = 3, breaks = [] } = {}) {
  const out = {}; let at = start;
  for (let n = from; n <= WEEKS.length; n++) {
    while (breaks.includes(at)) at = addDays(at, 7);
    out[n] = { first: at, last: addDays(at, 6) }; at = addDays(at, 7);
  }
  return out;
}
export function today(plan, date) {
  for (const [n, w] of Object.entries(plan)) if (date >= w.first && date <= w.last) return { week: +n, day: daysBetween(w.first, date) };
  return null;
}
