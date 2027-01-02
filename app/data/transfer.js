// Files going in and out: marks from a graded test, scores, and full backups.
//   marks   {"type":"marks","marks":[{"q":1,"score":2,"said":"…","right":"…","causes":[{"cause":"slip","points":1,"note":"…"}],"image":"data:image/png;base64,…"}]}
//   scores  {"type":"scores","scores":[{"title":"…","date":"2027-01-05","score":18,"max":20,"kind":"Quiz","note":"…"}]}
//   report  {"type":"report","week":"2027-02-06","write":[{"id":"summary","title":"…","text":"…"}]}
//   profile {"type":"profile","date":"2027-01-05","headline":"…","areas":[…],"gaps":[…]}
//   week    {"type":"week","week":"j1","slides":"https://…","keys":{"2":["1. …","2. …"]}}   0 is Saturday and 6 is Friday
//   backup  {"type":"backup","rows":[…],"files":{"name.png":"base64"}}
import { QUESTIONS, CAUSES, PARTS } from '../content/test.js';
import { skill } from '../content/skills.js';
import { byTag } from '../content/course.js';
import { fromB64 } from './crypto.js';
import { putFiles } from './sync.js';
import { readReport, saveReport } from '../weekly.js';
import { readProfile } from '../profile.js';
const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));
const PREFIX = /^(a|mark|score|week|sheet|key|packet|prize|ledger|pt|ask|note|report|say|profile):|^settings$/;
export function readImport(text) {
  let d; try { d = JSON.parse(text); } catch { throw new Error('This is not a JSON file. Export it again, or ask for a new one.'); }
  const rows = [], files = [];
  if (d.type === 'backup') {
    if (!Array.isArray(d.rows)) throw new Error('This backup has no rows.');
    for (const r of d.rows) if (r && typeof r.id === 'string' && PREFIX.test(r.id) && (!r.id.startsWith('a:') || isDate(r.d))) rows.push(r);
    for (const [name, b] of Object.entries(d.files || {})) if (/^[\w.-]+$/.test(name)) files.push([name, fromB64(b)]);
    return { rows, files, keep: true, say: `Added ${rows.length.toLocaleString('en-US')} records.` };
  }
  if (d.type === 'marks') {
    for (const k of d.marks || []) {
      const q = QUESTIONS[k.q - 1]; if (!q) throw new Error(`There is no question ${k.q} on this test.`);
      if (typeof k.score !== 'number' || k.score < 0 || k.score > q.points) throw new Error(`Question ${k.q} is worth ${q.points} points, but the file says ${k.score}.`);
      const row = { id: `mark:${k.q}`, score: k.score, said: String(k.said || ''), right: String(k.right || ''), note: String(k.note || ''), causes: (k.causes || []).filter(c => CAUSES.some(x => x.id === c.cause)).map(c => ({ cause: c.cause, points: +c.points || 0, note: String(c.note || '') })), checked: Boolean(k.checked), ...(Array.isArray(k.skills) ? { skills: k.skills.filter(x => skill(x)) } : {}) };
      const pic = /^data:image\/(png|jpeg);base64,(.+)$/.exec(k.image || ''); if (pic) { row.img = `test-q${k.q}.${pic[1] === 'png' ? 'png' : 'jpg'}`; files.push([row.img, fromB64(pic[2])]); }
      rows.push(row);
    }
    if (!rows.length) throw new Error('This marks file is empty.');
    return { rows, files, date: isDate(d.date) ? d.date : null, say: `Added marks for ${rows.length} question${rows.length > 1 ? 's' : ''}.` };
  }
  if (d.type === 'scores') {
    for (const x of d.scores || []) { if (!x.title || !isDate(x.date) || !(x.max > 0) || !(x.score >= 0 && x.score <= x.max)) throw new Error('Each score needs a title, a date, a score and a total.'); rows.push({ id: `score:${x.date}-${String(x.title).toLowerCase().replace(/\W+/g, '-').slice(0, 50)}`, title: x.title, d: x.date, score: x.score, max: x.max, kind: x.kind || 'Test', note: x.note || '', ...(Array.isArray(x.skills) ? { skills: x.skills.filter(k => skill(k)) } : {}) }); }
    if (!rows.length) throw new Error('This file has no scores in it.');
    return { rows, files, say: `Added ${rows.length} score${rows.length > 1 ? 's' : ''}.` };
  }
  if (d.type === 'week') {
    const w = byTag(d.week); if (!w) throw new Error(`There is no week called “${d.week}”. New weeks are j1 to j13, and week 3 is w3.`);
    if (d.slides) { if (!/^https:\/\//.test(d.slides)) throw new Error('The link to the slides should start with https://.'); if (d.sunday && !(Number.isInteger(d.sunday) && d.sunday > 1)) throw new Error('“sunday” is the number of the slide where Sunday’s lesson starts.'); rows.push({ id: `week:${w.tag}`, slides: String(d.slides), sunday: d.sunday || null }); }
    for (const [day, items] of Object.entries(d.keys || {})) { if (!/^[0-7]$/.test(day) || !Array.isArray(items) || !items.length) throw new Error('Each key needs a day from 0 to 6 and a list of answers.'); rows.push({ id: `key:${w.tag}d${day}`, items: items.map(String) }); }
    if (!rows.length) throw new Error('This week file has no slides and no keys.');
    return { rows, files, say: `Added ${[d.slides && 'the slides', d.keys && 'the answer keys'].filter(Boolean).join(' and ')} for ${w.title}.` };
  }
  if (d.type === 'report') return { ...readReport(d), files, report: true, say: 'Added the writing to the weekly report.' };
  if (d.type === 'profile') return { rows: [readProfile(d)], files, say: 'Added the profile.' };
  throw new Error('The site does not know this kind of file. It takes a marks file, a scores file, a week file, a report file, a profile or a backup.');
}
export async function importText(store, text) {
  const r = readImport(text); if (r.report) { await saveReport(store, r); return r; }
  if (r.files.length) await putFiles(store, r.files);
  // Settings fill in what is missing here. They never replace a choice already made on this device.
  const own = store.get('settings'), theirs = r.keep && own && r.rows.find(x => x.id === 'settings');
  if (theirs) { const { t, ...rest } = theirs; r.rows = r.rows.filter(x => x !== theirs); await store.put({ ...rest, ...own }); }
  if (r.keep) { const count = await store.merge(r.rows, { mark: true }); store.changed('here'); return { say: count ? `Added ${count.toLocaleString('en-US')} records.` : 'Everything in this file is already here.' }; }
  await store.put(...r.rows.map(x => ({ ...(store.get(x.id) || {}), ...x })));
  if (r.date) {
    // Each mark keeps the day of its own part of the test, so it lands in the right weekly report.
    const was = store.get('settings')?.testDate, now = new Set(r.rows.map(x => x.id));
    await store.put(...r.rows.map(x => ({ ...store.get(x.id), d: r.date })), ...(was ? store.list('mark:').filter(x => !x.d && !now.has(x.id)).map(x => ({ ...x, d: was })) : []));
    await store.set('settings', { testDate: r.date });
  }
  // A part with every question marked is finished.
  const parts = r.rows.some(x => x.id.startsWith('mark:')) ? PARTS.filter(p => QUESTIONS.every(q => q.part !== p.n || store.get(`mark:${q.n}`))).map(p => p.n) : [], had = store.get('settings')?.partsDone || [];
  if (parts.some(n => !had.includes(n))) await store.set('settings', { partsDone: [...new Set([...had, ...parts])].sort() });
  return r;
}
export const exportAll = store => JSON.stringify({ type: 'backup', made: new Date().toISOString(), rows: [...store.rows.values()] });
