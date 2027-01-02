import test from 'node:test';
import assert from 'node:assert/strict';
import { Store, MemoryDisk } from '../app/data/store.js';
import { importText } from '../app/data/transfer.js';
import { pointsFor, weekRow } from '../app/learn.js';
import * as L from '../app/learn.js';
import { byTag } from '../app/content/course.js';
import { facts } from '../app/weekly.js';
import * as P from '../app/packets.js';
const make = () => new Store(new MemoryDisk()).load(), at = (s, date, id) => P.packets(s, date).find(p => p.id === id);

test('a packet is due on its day and owed the day after', async () => {
  const s = await make(); assert.deepEqual(['2027-01-03', '2027-01-04', '2027-01-05'].map(d => at(s, d, 'j1d2').state), ['later', 'today', 'owed']);
  assert.ok(!at(s, '2027-01-04', 'j1d6'), 'the test is not a packet'); assert.ok(at(s, '2027-01-04', 'j13d6'), 'week 13 has its test on Wednesday'); assert.ok(!at(s, '2027-01-04', 'j13d4'));
  await P.finish(s, { id: 'j1d2' }, '2027-01-04'); assert.equal(at(s, '2027-01-05', 'j1d2').state, 'done'); assert.equal(P.undecided(P.packets(s, '2027-01-05')).length, 0);
  await s.put({ id: 'score:j1d3', d: '2027-01-05', score: 10, max: 13 }); assert.equal(at(s, '2027-01-06', 'j1d3').state, 'checked');
});
test('a miss costs points once, stays owed until it is finished, and can be taken back', async () => {
  const s = await make(), p = at(s, '2027-01-05', 'j1d2'); await s.put({ id: 'ledger:x', points: 3, d: '2027-01-01' });
  assert.deepEqual(P.undecided(P.packets(s, '2027-01-05')).map(x => x.id), ['j1d2']);
  await P.setMiss(s, p, true); await P.setMiss(s, p, true); assert.equal(pointsFor(s).balance, 2); assert.equal(at(s, '2027-01-05', 'j1d2').state, 'owed'); assert.equal(P.undecided(P.packets(s, '2027-01-05')).length, 0);
  await P.finish(s, p, '2027-01-06'); const late = at(s, '2027-01-06', 'j1d2'); assert.ok(late.late && late.miss); assert.equal(late.state, 'done'); assert.equal(pointsFor(s).balance, 2, 'finishing late does not give the point back');
  await P.setAway(s, p); assert.equal(pointsFor(s).balance, 3); await P.setMiss(s, p, true); assert.equal(pointsFor(s).balance, 2); await P.clearPacket(s, p); assert.equal(pointsFor(s).balance, 3);
  await s.set('settings', { missCost: 0 }); await P.setMiss(s, p, true); assert.equal(pointsFor(s).balance, 3);
});
test('two misses in one week make a note for home, once', async () => {
  const s = await make(), d = '2027-01-07', list = () => P.packets(s, d); await P.setMiss(s, at(s, d, 'j1d2'), true); assert.equal(P.notesToSend(s, list()).length, 0);
  await P.setMiss(s, at(s, d, 'j1d4'), true); assert.deepEqual(P.notesToSend(s, list()).map(w => w.n), [1]);
  const t = P.note(list(), byTag('j1'), d); assert.match(t, /missed 2 packets this week: Monday and Wednesday/); assert.match(t, /owes 3 packets/); assert.match(t, /Sunday/); assert.doesNotMatch(t, /undefined|NaN/);
  await s.set('week:j1', { toldAt: 2 }); assert.equal(P.notesToSend(s, list()).length, 0); await P.setMiss(s, at(s, d, 'j1d3'), true); assert.equal(P.notesToSend(s, list()).length, 1);
});
test('a fresh start hides earlier work but keeps it for the profile and the reports', async () => {
  const s = await make(), a = (i, d) => ({ id: `a:${i}`, d, at: i, skill: 'rates', level: 1, ok: true });
  await s.put(a(1, '2026-11-20'), a(2, '2027-01-03'), { id: 'ledger:x', points: 2, d: '2026-11-21' }, { id: 'pt:2027-01-03', points: 1, d: '2027-01-03' }, { id: 'score:old', title: 'Old', d: '2026-11-20', score: 5, max: 10 });
  assert.equal(L.answers(s).length, 2); assert.equal(pointsFor(s).balance, 3);
  await s.set('settings', { fresh: '2027-01-01' }); assert.equal(L.answers(s).length, 1); assert.equal(L.allAnswers(s).length, 2); assert.equal(pointsFor(s).balance, 1);
  assert.equal(L.scores(s).length, 0); assert.equal(L.scores(s, true).length, 1); const f = facts(s, '2026-11-14', '2027-01-03'); assert.equal(f.count, 1); assert.equal(f.paper.list.length, 1);
  await s.set('settings', { fresh: '' }); assert.equal(L.answers(s).length, 2); assert.equal(pointsFor(s).balance, 3);
});
test('the weekly report says how the packets went', async () => {
  const s = await make(); await P.finish(s, { id: 'j1d2' }, '2027-01-04'); await P.setMiss(s, at(s, '2027-01-08', 'j1d3'), true); await P.setAway(s, at(s, '2027-01-08', 'j1d4')); await P.finish(s, { id: 'j1d5' }, '2027-01-07');
  const f = facts(s, '2027-01-02', '2027-01-08'); assert.deepEqual(f.packets, { of: 4, onTime: 2, missed: ['Tuesday'], away: ['Wednesday'], owed: ['Tuesday'] }); assert.equal(f.course.label, 'Week 1'); assert.ok(!f.empty);
});
test('slides and keys for a week can be added, and old notes stay with the old weeks', async () => {
  const s = await make(); await s.put({ id: 'week:1', note: 'old', slides: 'https://old' }); await importText(s, JSON.stringify({ type: 'week', week: 'j1', slides: 'https://new', sunday: 30, keys: { 2: ['1. {1/2}', '2. 5'] } }));
  assert.equal(weekRow(s, byTag('j1')).slides, 'https://new'); assert.equal(weekRow(s, byTag('j1')).sunday, 30); assert.equal(weekRow(s, byTag('j1')).note, undefined); assert.equal(weekRow(s, byTag('w1')).note, 'old'); assert.equal(s.get('key:j1d2').items.length, 2);
  for (const bad of [{ week: 'x1', slides: 'https://a' }, { week: 'j1' }, { week: 'j1', slides: 'javascript:1' }, { week: 'j1', slides: 'https://a', sunday: 'x' }, { week: 'j1', keys: { 9: ['a'] } }]) await assert.rejects(importText(s, JSON.stringify({ type: 'week', ...bad })));
});
