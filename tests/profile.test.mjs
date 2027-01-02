import test from 'node:test';
import assert from 'node:assert/strict';
import { Store, MemoryDisk, pathOf } from '../app/data/store.js';
import { importText } from '../app/data/transfer.js';
import { readProfile, profiles, areas, gaps } from '../app/profile.js';

const file = { type: 'profile', date: '2027-01-05', headline: 'H', areas: [{ name: 'Words', questions: [12, 13] }, { name: 'Later', questions: [50] }], strengths: ['One', { text: 'Two', questions: [11] }], gaps: [{ name: 'Left over', questions: [13], skills: ['frac-mul', 'nope'], level: 2, practice: [['{1/2} of 4', '2']] }] };
test('a profile keeps its words and works out its numbers from live marks', async () => {
  const s = await new Store(new MemoryDisk()).load(); await importText(s, JSON.stringify(file)); const p = profiles(s)[0];
  assert.equal(pathOf(p), 'data/reports.json'); assert.deepEqual(areas(s, p), []); assert.deepEqual(p.gaps[0].skills, ['frac-mul']);
  await s.put({ id: 'mark:12', score: 0, causes: [{ cause: 'teach', points: 4 }] }, { id: 'mark:13', score: 1 }); let a = areas(s, p);
  assert.equal(a.length, 1); assert.deepEqual([a[0].got, a[0].of, a[0].level, a[0].lost.teach], [1, 9, 'notyet', 4]);
  await s.set('mark:12', { score: 4 }); await s.set('mark:13', { score: 5 }); a = areas(s, p); assert.equal(a[0].level, 'secure');
  await importText(s, JSON.stringify({ type: 'marks', date: '2027-01-05', marks: Array.from({ length: 13 }, (_, i) => ({ q: i + 1, score: 1 })) })); assert.deepEqual(s.get('settings').partsDone, [1]);
});
test('a gap closes only with enough right answers, hard enough and after the test', async () => {
  const s = await new Store(new MemoryDisk()).load(); await importText(s, JSON.stringify(file)); await s.put({ id: 'settings', testDate: '2027-01-01' }); const p = profiles(s)[0];
  const say = (i, o) => s.put({ id: `a:${i}`, at: i, d: '2027-01-06', skill: 'frac-mul', level: 2, ok: true, ...o });
  await say(1, { d: '2026-12-01' }); await say(2, { level: 1 }); assert.equal(gaps(s, p)[0].tried, 0);
  for (let i = 3; i < 7; i++) await say(i); assert.deepEqual([gaps(s, p)[0].good, gaps(s, p)[0].closed], [4, false]);
  await say(7, { ok: false }); await say(8); assert.ok(gaps(s, p)[0].closed);
});
test('a broken profile is refused', () => { for (const bad of [{}, { date: '2027-01-05' }, { ...file, areas: [{ name: 'X', questions: [99] }] }, { ...file, gaps: [{ questions: [1] }] }]) assert.throws(() => readProfile(bad)); });
