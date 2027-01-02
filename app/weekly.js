// Weekly reports: what happened from Saturday to Friday, online and on paper,
// and the writing that Claude or the teacher added. No page code in here, so
// tools/report.mjs can use it too.
//   report:2027-02-06        {d, title, order: [ids], hide: [ids]}
//   say:2027-02-06:big-idea  {d, by, title, text, after, bars, table}
import { allAnswers, accuracy, daily, settings, scores, marks, fixList, levelFor, plan, dateOf, isKnown } from './learn.js';
import { addDays, WEEKS, byTag, weekLabel } from './content/course.js';
import { weekSummary } from './packets.js';
import { QUESTIONS, TEST_TOPICS, CAUSES } from './content/test.js';
import { skillName } from './content/skills.js';

export const SECTIONS = [['numbers', 'The week in numbers'], ['days', 'Online practice, day by day'], ['paper', 'Paper work and tests'], ['test', 'Practice test'], ['skills', 'Skills practiced online'], ['mistakes', 'Online questions to look at again'], ['next', 'Work on next']].map(([id, name]) => ({ id, name }));
const isSection = id => SECTIONS.some(s => s.id === id);
export const saturday = d => addDays(d, -((new Date(`${d}T12:00:00Z`).getUTCDay() + 1) % 7));
const markDate = (store, m) => m.d || settings(store).testDate;
const round = x => Math.round(x * 100) / 100;
// Questions from the old site lost the bar in their fractions, "2 5 ÷ 6 5", and used British spelling.
const us = x => String(x ?? '').replace(/\b(centi|milli|kilo)?(met|lit)re(s?)\b/g, '$1$2er$3');
export const asked = a => a.src !== 'old' ? a.x : !a.skill.startsWith('frac') ? us(a.x) : us(a.x).replace(/(^|[^\d/.])(\d+) (\d+)(?=[ .,?]|$)/g, '$1$2/$3');

export const writing = (store, week) => store.list(`say:${week}:`).sort((a, b) => (a.at || 0) - (b.at || 0) || (a.id < b.id ? -1 : 1));
// Every week from the first work to today, newest first.
export function weeks(store, today = dateOf()) {
  const dates = [allAnswers(store)[0]?.d, ...scores(store, true).map(x => x.d)].filter(Boolean).sort(), now = saturday(today), out = [];
  for (let w = dates.length ? saturday(dates[0]) : now; w <= now; w = addDays(w, 7)) out.unshift(w);
  return out;
}
export function facts(store, first, today = dateOf()) {
  const last = addDays(first, 6), set = settings(store), all = allAnswers(store), list = all.filter(a => a.d >= first && a.d <= last), before = all.filter(a => a.d < first);
  const prevWeek = before.length ? saturday(before.at(-1).d) : null, prev = before.filter(a => a.d >= prevWeek), days = daily(store, first, last, all);
  const paper = scores(store, true).filter(x => x.id !== 'test' && x.d >= first && x.d <= last), counted = paper.filter(x => !x.missing);
  const skills = [...new Set(list.map(a => a.skill))].filter(isKnown).map(id => { const l = list.filter(a => a.skill === id), old = before.filter(a => a.skill === id); return { id, name: skillName(id), count: l.length, right: l.filter(a => a.ok).length, before: old.length ? { count: old.length, right: old.filter(a => a.ok).length } : null, level: levelFor([...old, ...l]) }; }).sort((a, b) => b.count - a.count);
  const done = [...marks(store)].filter(([, m]) => { const d = markDate(store, m); return d >= first && d <= last; }), qs = done.map(([n, m]) => ({ q: QUESTIONS[n - 1], m }));
  const total = l => ({ got: round(l.reduce((t, x) => t + x.m.score, 0)), of: l.reduce((t, x) => t + x.q.points, 0) }), causes = {};
  for (const { m } of qs) for (const c of m.causes || []) causes[c.cause] = round((causes[c.cause] || 0) + c.points);
  const test = qs.length ? { ...total(qs), questions: qs.length, unchecked: qs.filter(x => !x.m.checked).length, topics: TEST_TOPICS.map(t => ({ name: t.name, ...total(qs.filter(x => x.q.topic === t.id)) })).filter(t => t.of), causes: CAUSES.filter(c => causes[c.id]).map(c => ({ name: c.name, points: causes[c.id] })), missed: qs.filter(x => x.m.score < x.q.points).map(({ q, m }) => ({ question: q.n, score: m.score, of: q.points, wrote: m.said, right: m.right, notes: (m.causes || []).map(c => c.note).filter(Boolean) })) } : null;
  const here = new Set(done.map(([n]) => n)), next = [
    ...(test ? fixList(store).filter(f => f.from.some(n => here.has(n))).slice(0, 5).map(f => ({ id: f.skill, name: skillName(f.skill), why: `Lost points on test question${f.from.length > 1 ? 's' : ''} ${f.from.join(', ')}` })) : []),
    ...skills.filter(k => k.count - k.right > 0 && k.right / k.count < .75).sort((a, b) => a.right / a.count - b.right / b.count).slice(0, 5).map(k => ({ id: k.id, name: k.name, why: `${k.right} of ${k.count} right online` })),
    ...[...new Set(paper.flatMap(x => x.skills || []))].filter(isKnown).map(id => ({ id, name: skillName(id), why: `Missed on ${paper.find(x => x.skills?.includes(id)).title}` }))
  ].filter((k, i, l) => l.findIndex(x => x.id === k.id) === i).slice(0, 6);
  const course = paper.map(x => byTag(/^score:([a-z]\d+)d/.exec(x.id)?.[1])).find(Boolean) || WEEKS.find(w => plan(set)[w.n].first === first), packets = course && !course.earlier ? weekSummary(store, course.n, today) : null;
  return { first, last, current: today >= first && today <= last, course: course ? { n: course.n, label: weekLabel(course), title: course.title } : null, packets, goal: set.goal,
    count: list.length, right: list.filter(a => a.ok).length, accuracy: accuracy(list), sec: days.reduce((t, d) => t + d.sec, 0), active: days.filter(d => d.count).length, met: days.filter(d => d.count >= set.goal).length, days,
    prev: prev.length ? { first: prevWeek, count: prev.length, accuracy: accuracy(prev) } : null,
    paper: { list: paper, got: round(counted.reduce((t, x) => t + x.score, 0)), of: counted.reduce((t, x) => t + x.max, 0), missing: paper.length - counted.length }, test, skills,
    wrong: list.filter(a => !a.ok).map(a => ({ d: a.d, skill: skillName(a.skill), question: asked(a), answered: us(a.g) || 'nothing', right: us(a.r) })), next, empty: !list.length && !paper.length && !test && !packets?.onTime && !packets?.missed.length };
}
const full = { numbers: f => !f.empty, days: f => f.count, paper: f => f.paper.list.length || f.packets, test: f => f.test, skills: f => f.skills.length, mistakes: f => f.wrong.length, next: f => f.next.length };
// What the report shows, in order. Writing sits after the section it names, or at the top.
export function layout(store, f) {
  const row = store.get(`report:${f.first}`) || {}, say = writing(store, f.first), known = new Set([...SECTIONS.map(s => s.id), ...say.map(w => w.id)]), order = (row.order || []).filter(id => known.has(id));
  for (const [i, s] of SECTIONS.entries()) if (!order.includes(s.id)) { let at = i ? order.indexOf(SECTIONS[i - 1].id) + 1 : 0; while (order[at]?.startsWith('say:')) at++; order.splice(at, 0, s.id); }
  const tail = {}; for (const w of say) if (!order.includes(w.id)) { const key = isSection(w.after) ? w.after : 'top', at = tail[key] || (key === 'top' ? 0 : order.indexOf(key) + 1); order.splice(at, 0, w.id); for (const k in tail) if (tail[k] >= at) tail[k]++; tail[key] = at + 1; }
  const hide = new Set(row.hide || []);
  return { title: row.title || '', items: order.map(id => ({ id, say: say.find(w => w.id === id), name: SECTIONS.find(s => s.id === id)?.name, hidden: hide.has(id) })).filter(x => x.say || full[x.id](f)) };
}

const isWeek = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && saturday(d) === d, text = (x, max) => String(x ?? '').trim().slice(0, max);
export const slug = x => text(x, 40).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Reads a report file into rows. See "Weekly reports" in the README for the format.
export function readReport(d, now = Date.now()) {
  if (!isWeek(d.week)) throw new Error('The report needs a week: the date of its Saturday, like 2027-02-06.');
  const rows = [], known = id => isSection(id) ? id : `say:${d.week}:${slug(id)}`;
  (Array.isArray(d.write) ? d.write : []).forEach((w, i) => {
    const id = slug(w.id || w.title) || `note-${i + 1}`, row = { id: `say:${d.week}:${id}`, d: d.week, at: now + i, by: text(w.by, 40) || 'Claude', title: text(w.title, 120), text: text(w.text, 6000), after: isSection(w.after) ? w.after : 'top' };
    if (Array.isArray(w.bars)) row.bars = w.bars.slice(0, 20).map(b => { if (!(b.value >= 0 && b.value <= 100)) throw new Error(`“${row.title}” has a bar that is not between 0 and 100.`); return { name: text(b.name, 80), value: b.value, ...(b.label != null ? { label: text(b.label, 20) } : {}) }; });
    if (w.table) { if (!Array.isArray(w.table.cols) || !Array.isArray(w.table.rows)) throw new Error(`The table in “${row.title}” needs cols and rows.`); row.table = { cols: w.table.cols.slice(0, 8).map(c => text(c, 80)), rows: w.table.rows.slice(0, 40).map(r => w.table.cols.slice(0, 8).map((_, k) => text(r[k], 400))) }; }
    if (!row.text && !row.bars && !row.table) throw new Error(`“${row.title || id}” is empty.`);
    if (rows.some(r => r.id === row.id)) throw new Error(`Two pieces of writing are both called “${id}”.`); rows.push(row);
  });
  const page = {}; if (d.title != null) page.title = text(d.title, 160); if (Array.isArray(d.hide)) page.hide = d.hide.map(known); if (Array.isArray(d.order)) page.order = d.order.map(known);
  if (Object.keys(page).length) rows.push({ id: `report:${d.week}`, d: d.week, ...page });
  const remove = (Array.isArray(d.remove) ? d.remove : []).map(id => `say:${d.week}:${slug(id)}`);
  if (!rows.length && !remove.length) throw new Error('This report file has nothing in it.');
  return { rows, remove };
}
// Pulls the report out of a pasted answer. Plain writing becomes one piece.
export function fromPaste(pasted, week) {
  const a = pasted.indexOf('{\n') >= 0 ? pasted.indexOf('{\n') : pasted.indexOf('{"'), b = pasted.lastIndexOf('}');
  if (a >= 0 && b > a) { let d; try { d = JSON.parse(pasted.slice(a, b + 1)); } catch { /* not a file */ }
    if (d) { if (d.week && d.week !== week) throw new Error('This writing is for a different week. Open that week and paste it there.'); return readReport({ ...d, week }); }
    if (/"(write|week)"\s*:/.test(pasted)) throw new Error('Part of the answer is missing or was changed. Copy all of it and paste again.'); }
  if (!pasted.trim()) throw new Error('Paste the answer first.');
  return readReport({ week, write: [{ id: `claude-${Date.now().toString(36)}`, title: 'From Claude', text: pasted }] });
}
export async function saveReport(store, { rows, remove }) {
  await store.put(...rows.map(r => r.id.startsWith('say:') ? r : { ...(store.get(r.id) || {}), ...r })); for (const id of remove) await store.remove(id);
}
// The week and the rules, ready to paste into any chat with Claude.
export function askClaude(store, first, wish = '') {
  const f = facts(store, first), { items, title } = layout(store, f);
  return `Write parts of a weekly math report for a young student's family. They read it on paper.

What to do: ${wish.trim() || 'Write a short summary for the top, what is going well, and what to work on next with one thing to try at home.'}

Rules:
- Use only the facts below. Do not guess at reasons, feelings or work that is not there.
- Plain, warm, specific words. Short sentences. Do not use a name. Say "he" for the student only if the teacher does; otherwise write "the student" or "they".
- Check every number you use against the facts.
- Text can use **bold**, lines that start with "- " for a list, and fractions like {3/4}.
- "after" puts writing below a section: top, ${SECTIONS.map(s => s.id).join(', ')}.
- "bars" (values 0 to 100) and "table" are optional. "title", "hide" and "order" change the page itself.
- Reusing an id replaces that writing. "remove" takes a list of ids to delete.

Answer with only this JSON:
{
  "type": "report",
  "week": "${first}",
  "title": "A headline for the week",
  "write": [
    { "id": "summary", "title": "Summary", "text": "…", "after": "top" },
    { "id": "example", "title": "…", "text": "…", "after": "skills", "bars": [{ "name": "…", "value": 80 }], "table": { "cols": ["…"], "rows": [["…"]] } }
  ],
  "hide": []
}

The report now: ${JSON.stringify({ title, shown: items.filter(x => !x.hidden).map(x => x.say ? { id: x.id.split(':')[2], by: x.say.by, title: x.say.title, text: x.say.text } : x.id) })}

Facts: ${JSON.stringify(forClaude(f))}`;
}
export const forClaude = f => ({ ...f, accuracy: f.accuracy == null ? null : round(f.accuracy), minutes: Math.round(f.sec / 60), sec: undefined, days: f.days.map(d => ({ date: d.d, answered: d.count, right: d.right, minutes: Math.round(d.sec / 60) })), prev: f.prev && { ...f.prev, accuracy: round(f.prev.accuracy) }, paper: { ...f.paper, list: f.paper.list.map(x => ({ title: x.title, date: x.d, ...(x.skills?.length ? { missedSkills: x.skills.map(skillName) } : {}), ...(x.missing ? { missing: true } : { score: x.score, outOf: x.max }) })) } });
