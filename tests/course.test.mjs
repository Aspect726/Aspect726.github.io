import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { WEEKS, EARLIER, UNITS, NEXT, READY_BY, LAST, schedule, week, weekSkills, dayTopic, taughtBy, byTag, today } from '../app/content/course.js';
import { idOf } from '../app/math/questions.js';
import { sheet, fixPage, GENERATED } from '../app/content/sheets.js';
import { SKILLS } from '../app/content/skills.js';
import { QUESTIONS, TOTAL, PARTS, partPoints } from '../app/content/test.js';
import { Store, MemoryDisk } from '../app/data/store.js';
import * as L from '../app/learn.js';
import { importText, exportAll, readImport } from '../app/data/transfer.js';
const ids = new Set(SKILLS.map(s => s.id)), store = () => new Store(new MemoryDisk()).load();
const answer = (n, skill, ok, d = '2027-01-10', o = {}) => ({ id: `a:${n}`, at: n, d, skill, ok, level: 1, ...o });

test('the course teaches every skill and every section of IMT1, and ends before the test', () => {
  const taught = new Set(taughtBy(LAST)), covered = new Set(WEEKS.flatMap(w => [...w.lessons, w.wed, w.thu].flatMap(l => l.im)));
  for (const s of ids) assert.ok(taught.has(s) || WEEKS.some(w => w.five === s), s);
  for (const u of UNITS) for (const p of u.parts) assert.ok(covered.has(p.id), `${p.id} ${p.name}`);
  for (const u of NEXT) assert.ok(covered.has(u.id), u.id);
  for (const c of covered) assert.ok(NEXT.some(u => u.id === c) || UNITS.some(u => u.parts.some(p => p.id === c)), c);
  const inUnits = [...UNITS, ...NEXT].flatMap(u => u.skills); assert.deepEqual([...inUnits].sort(), [...ids].sort());
  const all = WEEKS.flatMap(w => [...w.recap, w.five, ...(w.retest || '').split(' '), ...[w.mon, w.tue, w.wed, w.thu, w.fri].filter(Boolean).flatMap(l => l.skills), ...(w.questions || []).flat().map(q => q.skill)]).filter(Boolean); for (const k of all) assert.ok(ids.has(k), k);
  assert.ok(schedule()[11].last < '2027-03-20'); assert.equal(schedule()[LAST].first, '2027-03-27'); assert.ok(schedule()[LAST].first < READY_BY);
});
test('old skills keep coming back', () => {
  const seen = k => WEEKS.filter(w => w.recap.includes(k) || w.five === k || [...w.lessons, w.wed, w.thu, w.mon, w.tue, w.fri].some(l => l?.skills.includes(k))).length; for (const k of ids) assert.ok(seen(k) >= 2, k);
});
test('weeks run from Saturday to Friday, and a week off moves the later ones', () => {
  const p = schedule({ begin: '2027-01-02', off: ['2027-01-16'] }); assert.equal(p[2].first, '2027-01-09'); assert.equal(p[3].first, '2027-01-23'); assert.equal(p[13].last, '2027-04-09');
  assert.deepEqual(today(p, '2027-01-10'), { week: 2, day: 1 }); assert.equal(today(p, '2027-01-18'), null);
  assert.equal(new Set([...WEEKS, ...EARLIER].map(w => w.tag)).size, WEEKS.length + 2); assert.equal(byTag('w3').n, 3); assert.equal(dayTopic(week(1), 2).title, week(1).lessons[0].title);
});
// These are the sheets that are already printed. If this test fails, put the original files back.
test('the printed sheets for weeks 1 to 3 have not changed', () => {
  const want = JSON.parse(readFileSync(new URL('./printed-sheets.json', import.meta.url))), dir = new URL('../sheets/', import.meta.url);
  assert.deepEqual(Object.fromEntries(readdirSync(dir).sort().map(f => [f, createHash('sha256').update(readFileSync(new URL(f, dir))).digest('hex')])), want);
});
test('every packet and test is complete, repeatable and free of repeats', () => {
  const POINTS = { 7: 30, 12: 20, 13: 22 };
  for (const w of GENERATED) for (let d = 0; d < 7; d++) for (const v of [1, 2]) {
    const s = sheet(w, d, v, ['frac-mul', 'rates']), items = s.sections.flatMap(x => x.items), at = `${w} ${d} ${v}`; assert.deepEqual(s, sheet(w, d, v, ['frac-mul', 'rates']));
    for (const i of items) { assert.ok(i.key && !/undefined|NaN/.test(i.key + i.text), `${at} ${i.n}`); assert.ok(!/\bType\b/.test(i.text)); }
    if (d === week(w).test) assert.equal(s.points, POINTS[w] || 20, at); else if (w === 12 && d < 2) assert.deepEqual([s.points, items.length], [50, 25]);
    else { assert.equal(items.length, 13, at); assert.ok(s.sections.some(x => x.title === 'You already know this'), at); assert.ok(s.remember.length, at); if (d > 1) assert.ok(s.sections.find(x => x.title === 'Fix-up').items.every(i => taughtBy(w).includes(i.skill)), at); }
    const seen = items.filter(i => i.q).map(i => idOf(i.q)); assert.equal(new Set(seen).size, seen.length, at);
  }
  assert.notDeepEqual(sheet(4, 0, 1), sheet(4, 0, 2)); assert.equal(fixPage().count, 10);
});
test('week 1 has its PDFs, and no answer key is in the repository', () => {
  const dir = new URL('../packets/', import.meta.url), files = readdirSync(dir).sort(); assert.deepEqual(files, ['start-packet.pdf', ...[1, 2, 3, 4, 5, 6, 7].map(i => `week-1-day-${i}.pdf`)]);
  assert.deepEqual(WEEKS[0].questions.map(d => d.length), [13, 14, 13, 13, 14, 12, 10]); assert.equal(WEEKS[0].questions[6].reduce((t, q) => t + q.pts, 0), 20);
});
test('the practice test map matches the paper', () => {
  assert.equal(QUESTIONS.length, 82); assert.equal(TOTAL, 340); assert.deepEqual(PARTS.map(p => partPoints(p.n)), [50, 44, 56, 50, 100, 40]);
  for (const q of QUESTIONS) for (const s of q.skills) assert.ok(ids.has(s), s);
});
test('levels go up after three right in a row and down after two wrong', () => {
  const run = s => L.levelFor([...s].reduce((l, c) => [...l, { ok: c === '1', level: L.levelFor(l) }], []));
  assert.equal(run('111'), 2); assert.equal(run('111111'), 3); assert.equal(run('11100'), 1); assert.equal(run('1101'), 1);
});
test('test marks build the fix-up list, and good practice clears it', async () => {
  const s = await store(); await s.put({ id: 'mark:18', score: 3, causes: [{ cause: 'teach', points: 1 }] }, { id: 'mark:19', score: 4 }); await s.set('settings', { testDate: '2027-01-01' });
  assert.deepEqual(L.fixList(s).map(f => f.skill), ['rates']); assert.equal(L.testReport(s).got, 7);
  await s.put(...[1, 1, 1, 0, 1, 1].map((k, i) => answer(i, 'rates', Boolean(k)))); assert.equal(L.fixList(s)[0].fixed, true);
});
test('daily practice leans on missed skills before the course and on the week during it', async () => {
  const s = await store(); await s.put({ id: 'mark:18', score: 0 }); const count = (date, of) => { let n = 0; for (let i = 0; i < 400; i++) if (of.includes(L.nextSkill(s, { date }))) n++; return n / 400; };
  assert.ok(count('2026-12-30', ['rates']) > .4); assert.ok(count('2027-02-14', weekSkills(7)) > .4);
  for (const d of ['2026-12-30', '2027-01-02', '2027-01-16', '2027-03-01', '2027-03-20', '2027-03-27', '2027-06-01']) assert.ok(ids.has(L.nextSkill(await store(), { date: d })));
});
test('a question missed on paper goes into the next packets until online practice is right', async () => {
  const s = await store(); await s.put({ id: 'score:j1d2', d: '2027-01-04', score: 11, max: 13, missed: [5, 11], skills: ['frac-mul', 'dec-mul'] }); assert.deepEqual(L.paperMisses(s, '2027-01-09').map(x => x.skill).sort(), ['dec-mul', 'frac-mul']);
  await s.put(...[1, 2, 3].map(i => answer(i, 'dec-mul', true, '2027-01-05'))); assert.deepEqual(L.paperMisses(s, '2027-01-09').map(x => x.skill), ['frac-mul']); assert.equal(L.paperMisses(s, '2027-03-01').length, 0);
});
test('readiness uses practice first and the test marks when there is little practice', async () => {
  const s = await store(), at = (u, k) => L.readiness(s).find(x => x.id === u).skills.find(x => x.id === k).state; assert.equal(at('6.3', 'rates'), 'unknown');
  await s.put({ id: 'mark:18', score: 0 }); assert.equal(at('6.3', 'rates'), 'work'); await s.put(...Array.from({ length: 8 }, (_, i) => answer(i, 'rates', true, '2027-01-10', { level: 2 }))); assert.equal(at('6.3', 'rates'), 'ready');
});
test('points follow the rule and are not counted twice', async () => {
  const s = await store(); assert.deepEqual([34, 35, 44, 45, 55].map(n => L.earned(n, L.DEFAULTS)), [0, 1, 1, 2, 3]);
  await s.put(...Array.from({ length: 36 }, (_, i) => answer(i, 'percent', true))); assert.equal(L.countPoints(s, '2027-01-10'), 1); assert.equal(L.countPoints(s, '2027-01-10'), 0); assert.equal(L.pointsFor(s).balance, 1);
});
test('imports check their contents and a backup restores everything once', async () => {
  const s = await store(); await importText(s, JSON.stringify({ type: 'marks', date: '2027-01-02', marks: [{ q: 1, score: 2, causes: [{ cause: 'slip', points: 1, note: 'x' }], image: 'data:image/png;base64,AAAA' }] }));
  assert.equal(s.get('mark:1').score, 2); assert.equal(s.get('settings').testDate, '2027-01-02'); assert.ok(await s.disk.get('files', 'test-q1.png'));
  await importText(s, JSON.stringify({ type: 'scores', scores: [{ title: 'Quiz', date: '2027-01-03', score: 8, max: 10 }] }));
  const t = await store(); await t.set('settings', { goal: 15 }); await importText(t, exportAll(s)); assert.equal(t.list('score:').length, 1); assert.equal(t.get('settings').goal, 15); assert.equal(t.get('settings').testDate, '2027-01-02');
  assert.match((await importText(t, exportAll(s))).say, /already here/);
  for (const bad of ['hello', '{}', '{"type":"marks","marks":[{"q":99,"score":1}]}', '{"type":"marks","marks":[{"q":1,"score":9}]}', '{"type":"scores","scores":[{"title":"x"}]}']) assert.throws(() => readImport(bad));
});

test('every skill has something to play with, and every world can be drawn', async () => {
  const { hasToy } = await import('../app/explore.js'), { WORLDS, BUDDIES, sceneSvg, buddySvg } = await import('../app/worlds.js');
  for (const s of SKILLS) assert.ok(hasToy(s.id), s.id);
  assert.ok(WORLDS.some(w => w.need === 0));
  for (const svg of [...WORLDS.map(sceneSvg), ...BUDDIES.flatMap(b => ['idle', 'happy', 'think', 'oops'].map(m => buddySvg(b.id, m)))]) assert.doesNotMatch(svg, /NaN|undefined/);
});
