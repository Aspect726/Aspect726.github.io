// Exact numbers, a seeded random source, and the small markup used in prompts.

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => a / gcd(a, b) * b;

// An exact fraction n/d in lowest terms.
export class Q {
  constructor(n, d = 1) {
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) throw new Error(`Bad fraction ${n}/${d}`);
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    this.n = n / g || 0; this.d = d / g;
  }
  add(b) { b = q(b); return new Q(this.n * b.d + b.n * this.d, this.d * b.d); }
  sub(b) { b = q(b); return new Q(this.n * b.d - b.n * this.d, this.d * b.d); }
  mul(b) { b = q(b); return new Q(this.n * b.n, this.d * b.d); }
  div(b) { b = q(b); return new Q(this.n * b.d, this.d * b.n); }
  pow(k) { let out = new Q(1); for (let i = 0; i < k; i++) out = out.mul(this); return out; }
  neg() { return new Q(-this.n, this.d); }
  abs() { return new Q(Math.abs(this.n), this.d); }
  eq(b) { b = q(b); return this.n === b.n && this.d === b.d; }
  lt(b) { b = q(b); return this.n * b.d < b.n * this.d; }
  get v() { return this.n / this.d; }
  get whole() { return this.d === 1; }
  get terminates() { let d = this.d; for (const p of [2, 5]) while (d % p === 0) d /= p; return d === 1; }
}

// q(3), q('3.25'), q(3, 4) all give exact values.
export function q(a, b) {
  if (b !== undefined) return q(a).div(q(b));
  if (a instanceof Q) return a;
  if (typeof a === 'number' && Number.isInteger(a)) return new Q(a);
  const text = String(a);
  const m = text.match(/^(-?)(\d*)\.?(\d*)$/);
  if (!m || (!m[2] && !m[3])) throw new Error(`Bad number ${text}`);
  const value = new Q(Number(m[2] + m[3]), 10 ** m[3].length);
  return m[1] ? value.neg() : value;
}

const commas = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// Decimal text such as 1,260 or 3.75. Uses a real minus sign.
export function N(a, places) {
  a = q(a);
  let text;
  if (places !== undefined) text = Math.abs(a.v).toFixed(places);
  else {
    if (!a.terminates) return F(a);
    let k = 0; while (10 ** k % a.d) k++;
    const scaled = String(Math.abs(a.n) * (10 ** k / a.d)).padStart(k + 1, '0');
    text = k ? `${scaled.slice(0, -k)}.${scaled.slice(-k)}` : scaled;
  }
  const [w, f] = text.split('.');
  return (a.n < 0 ? '−' : '') + commas(w) + (f ? '.' + f : '');
}
export const $ = a => { a = q(a); return (a.n < 0 ? '−' : '') + '$' + (a.whole ? N(a.abs()) : N(a.abs(), 2)); };
// Improper or proper fraction markup, {n/d}.
export const F = a => { a = q(a); return a.whole ? N(a) : `${a.n < 0 ? '−' : ''}{${Math.abs(a.n)}/${a.d}}`; };
// Mixed-number markup.
export const M = a => {
  a = q(a);
  if (a.whole || Math.abs(a.n) < a.d) return F(a);
  const n = Math.abs(a.n), w = Math.floor(n / a.d);
  return `${a.n < 0 ? '−' : ''}${w}{${n % a.d}/${a.d}}`;
};
// Wrap negatives in parentheses when they follow an operation.
export const P = a => { const t = N(a); return t.startsWith('−') ? `(${t})` : t; };

export function rng(seed) {
  let a = 2166136261;
  for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  const next = () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  for (let i = 0; i < 5; i++) next();
  const r = {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: list => list[Math.floor(next() * list.length)],
    shuffle(list) {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
      return out;
    },
    some: (list, k) => r.shuffle(list).slice(0, k),
    // Keep drawing until the test passes. Throws rather than looping forever.
    until(make, ok) { for (let i = 0; i < 4000; i++) { const v = make(); if (ok(v)) return v; } throw new Error('No draw passed'); },
    names: k => r.some(['Ava', 'Ben', 'Carlos', 'Dina', 'Eli', 'Farah', 'Grace', 'Hugo', 'Ines', 'Jonah', 'Kai', 'Leila', 'Mateo', 'Nora', 'Omar', 'Priya', 'Quinn', 'Rosa', 'Sofia', 'Theo', 'Uma', 'Victor', 'Wren', 'Yusuf', 'Zoe'], k),
    name: () => r.names(1)[0],
    // A proper fraction in lowest terms with a denominator from the list.
    frac(dens) { const d = r.pick(dens); return new Q(r.until(() => r.int(1, d - 1), n => gcd(n, d) === 1), d); }
  };
  return r;
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Prompt markup to HTML. {3/4} is a stacked fraction, x^{2} or x^2 is a power,
// *x* is an italic letter, **word** is bold.
const bare = t => t.trim().replace(/\*/g, '');
// Field labels are plain text, so letters that stand for numbers get their italics here.
export const label = t => t.includes('*') ? t : t.replace(/(?<![A-Za-z{/’'])([b-hj-z])(?![A-Za-z])/g, '*$1*');
export function html(text) {
  return esc(text)
    .replace(/\{([^{}/]+)\/([^{}/]+)\}/g, (_, a, b) => `<span class="fr" role="img" aria-label="${bare(a)} over ${bare(b)}"><span aria-hidden="true">${a.trim()}</span><span aria-hidden="true">${b.trim()}</span></span>`)
    .replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>')
    .replace(/\^(\d+|[a-z])/g, '<sup>$1</sup>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\*([a-zA-Z]{1,2})\*/g, '<i class="v">$1</i>')
    .replace(/\n/g, '<br>');
}
export const plain = text => String(text).replace(/\{([^{}/]+)\/([^{}/]+)\}/g, ' $1/$2').replace(/\*+/g, '').replace(/\^\{([^}]+)\}/g, '^$1');
export { gcd, lcm, esc };
export const sum = list => list.reduce((a, b) => q(a).add(b), q(0));
export const plural = (n, one, many = one + 's') => `${typeof n === 'number' ? N(n) : N(n)} ${q(n).eq(1) ? one : many}`;
export const factors = n => { const out = []; for (let i = 1; i <= n; i++) if (n % i === 0) out.push(i); return out; };
export const primes = n => { const out = []; for (let p = 2; n > 1; p++) while (n % p === 0) { out.push(p); n /= p; } return out; };
export const isPrime = n => n > 1 && primes(n).length === 1;
// 7:05 style clock text from minutes after midnight.
export const clock = t => { t = ((t % 1440) + 1440) % 1440; const h = Math.floor(t / 60), m = t % 60; return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`; };
