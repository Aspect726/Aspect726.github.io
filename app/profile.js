// The student profile: what the graded tests and online practice say together.
// The words come from a profile file (see the README). Every number is worked
// out from the newest marks and answers, so the page stays true as they change.
//   profile:2026-12-31  {d, title, headline, placement, findings, areas, sessions, strengths, habits, gaps}
import { answers, testReport, allStats, settings } from './learn.js';
import { QUESTIONS } from './content/test.js';
import { SKILLS, skill } from './content/skills.js';

const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)), text = (x, max = 600) => String(x ?? '').trim().slice(0, max), list = x => Array.isArray(x) ? x : [];
const qs = (x, where) => list(x).map(n => { if (!QUESTIONS[n - 1]) throw new Error(`${where} names question ${n}, which is not on the test.`); return n; });
export function readProfile(d) {
  if (!isDate(d.date)) throw new Error('The profile needs a date, like 2027-01-05.');
  const name = (x, what) => { const t = text(x.name, 120); if (!t) throw new Error(`Every ${what} in the profile needs a name.`); return t; };
  const row = { id: `profile:${d.date}`, d: d.date, title: text(d.title, 160), headline: text(d.headline, 1200),
    areas: list(d.areas).map(a => ({ name: name(a, 'area'), questions: qs(a.questions, name(a, 'area')) })),
    strengths: list(d.strengths).map(s => typeof s === 'string' ? { text: text(s), questions: [] } : { text: text(s.text), questions: qs(s.questions, 'A strength') }), habits: list(d.habits).map(h => typeof h === 'string' ? { text: text(h), tip: '' } : { text: text(h.text), tip: text(h.tip) }),
    findings: list(d.findings).map(f => ({ title: text(f.title, 160), text: text(f.text, 900) })), sessions: list(d.sessions).map(s => ({ name: name(s, 'session'), questions: qs(s.questions, name(s, 'session')), practice: list(s.practice).map(p => [text(p[0]), text(p[1])]) })),
    gaps: list(d.gaps).map(g => ({ name: name(g, 'gap'), questions: qs(g.questions, name(g, 'gap')), evidence: text(g.evidence), teach: text(g.teach), skills: list(g.skills).filter(k => skill(k)), level: [1, 2, 3].includes(g.level) ? g.level : 1, practice: list(g.practice).map(p => [text(p[0]), text(p[1])]) })) };
  const p = d.placement; if (p) row.placement = { name: text(p.name, 120), d: isDate(p.date) ? p.date : d.date, mastered: +p.mastered || 0, learned: +p.learned || 0, remaining: +p.remaining || 0 };
  if (!row.headline && !row.areas.length && !row.gaps.length) throw new Error('This profile file has nothing in it.');
  return row;
}
export const profiles = store => store.list('profile:').sort((a, b) => a.d < b.d ? 1 : -1);
export const LEVELS = { secure: 'Secure', developing: 'Developing', notyet: 'Not yet' };
const levelOf = x => x >= .85 ? 'secure' : x >= .6 ? 'developing' : 'notyet';
// An area counts only the questions that are graded.
export function areas(store, p) {
  const { marks } = testReport(store);
  return p.areas.map(a => {
    const done = a.questions.filter(n => marks.has(n)), got = done.reduce((t, n) => t + marks.get(n).score, 0), of = done.reduce((t, n) => t + QUESTIONS[n - 1].points, 0), lost = {};
    for (const n of done) for (const c of marks.get(n).causes || []) lost[c.cause] = (lost[c.cause] || 0) + c.points;
    return { ...a, got, of, share: of ? got / of : null, level: of ? levelOf(got / of) : null, lost };
  }).filter(a => a.of);
}
// A gap closes after five right answers in the last six, on its skills, at its level or harder, since the test.
export function gaps(store, p) {
  const since = settings(store).testDate || p.d, all = answers(store);
  return p.gaps.map(g => { const l = all.filter(a => a.d >= since && g.skills.includes(a.skill) && (a.level || 1) >= g.level), good = l.slice(-6).filter(a => a.ok).length; return { ...g, tried: l.length, right: l.filter(a => a.ok).length, good: Math.min(5, good), closed: good >= 5 }; });
}
export function online(store) {
  const all = allStats(store), pick = s => SKILLS.map(k => ({ ...all.get(k.id), name: k.name })).filter(k => k.state === s);
  return { strong: pick('strong').sort((a, b) => b.strength - a.strength), growing: pick('growing').sort((a, b) => b.strength - a.strength), needs: pick('needs').sort((a, b) => a.strength - b.strength) };
}
