import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { WEEKS, schedule, weekSkills, today } from '../app/content/course.js';
import { sheet } from '../app/content/sheets.js';
import { SKILLS } from '../app/content/skills.js';
import { QUESTIONS, TOTAL, PARTS, partPoints } from '../app/content/test.js';
import { Store, MemoryDisk } from '../app/data/store.js';
import * as L from '../app/learn.js';
import { importText, exportAll, readImport } from '../app/data/transfer.js';
const ids = new Set(SKILLS.map(s => s.id)), store = () => new Store(new MemoryDisk()).load();
const answer = (n, skill, ok, d = '2027-01-10', o = {}) => ({ id: `a:${n}`, at: n, d, skill, ok, level: 1, ...o });

test('every skill is taught once and every week is dated from Saturday to Friday', () => {
  assert.deepEqual(new Set(WEEKS.flatMap(w => weekSkills(w.n))).size, WEEKS.flatMap(w => weekSkills(w.n)).length);
  const taught = new Set(WEEKS.flatMap(w => [...weekSkills(w.n), ...(w.mix || [])])); for (const s of ids) assert.ok(taught.has(s), s);
  const p = schedule({ start: '2027-02-06', from: 3, breaks: ['2027-02-20'] }); assert.equal(p[4].first, '2027-02-13'); assert.equal(p[5].first, '2027-02-27');
  assert.deepEqual(today(p, '2027-02-14'), { week: 4, day: 1 }); assert.equal(today(p, '2027-02-21'), null);
});
// These are the sheets that are already printed. If this test fails, put the original files back.
test('the printed sheets for weeks 1 to 3 have not changed', () => {
  const want = JSON.parse(readFileSync(new URL('./printed-sheets.json', import.meta.url))), dir = new URL('../sheets/', import.meta.url);
  assert.deepEqual(Object.fromEntries(readdirSync(dir).sort().map(f => [f, createHash('sha256').update(readFileSync(new URL(f, dir))).digest('hex')])), want);
});
test('sheets for weeks 4 to 12 are complete, repeatable and free of repeats', () => {
  for (let w = 4; w <= 12; w++) for (let d = 0; d < 7; d++) {
    const s = sheet(w, d, 1, ['frac-mul']), items = s.sections.flatMap(x => x.items); assert.deepEqual(s, sheet(w, d, 1, ['frac-mul']));
    for (const i of items) { assert.ok(i.key, `${w} ${d} ${i.n}`); assert.ok(!/\bType\b/.test(i.text)); }
    if (d === 6) assert.equal(items.length, 21);
    const seen = items.filter(i => i.q).map(i => i.text + i.fig); assert.ok(new Set(seen).size >= seen.length - 1, `${w} ${d}`);
  }
  assert.notDeepEqual(sheet(4, 0, 1), sheet(4, 0, 2));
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
  assert.ok(count('2027-01-05', ['rates']) > .4); assert.ok(count('2027-02-14', weekSkills(4)) > .6);
  for (const d of ['2027-01-05', '2027-03-01', '2027-06-01']) assert.ok(ids.has(L.nextSkill(await store(), { date: d })));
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
