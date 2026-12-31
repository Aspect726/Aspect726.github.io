import test from 'node:test';
import assert from 'node:assert/strict';
import { Store, MemoryDisk, pathOf } from '../app/data/store.js';
import { importText } from '../app/data/transfer.js';
import { facts, weeks, layout, readReport, saveReport, fromPaste, askClaude, asked, writing, saturday } from '../app/weekly.js';

const make = async () => { const s = await new Store(new MemoryDisk()).load(); await s.put(
  ...[['1', '2027-02-05', true], ['2', '2027-02-06', true], ['3', '2027-02-08', false], ['4', '2027-02-12', true], ['5', '2027-02-13', true]].map(([id, d, ok]) => ({ id: `a:${id}`, d, at: Date.parse(d), skill: 'percent', ok, sec: 60, x: 'Q', g: '1', r: '2' })),
  { id: 'score:w3d0', d: '2027-02-06', title: 'Week 3, Saturday sheet', score: 20, max: 30 }, { id: 'score:w3d1', d: '2027-02-07', title: 'Week 3, Sunday sheet', score: 0, max: 30, missing: true }); return s; };
const W = '2027-02-06', ids = (s, day = W) => layout(s, facts(s, day)).items.filter(x => !x.hidden).map(x => x.id);

test('a week runs from Saturday to Friday and joins online and paper work', async () => {
  const s = await make(), f = facts(s, W, '2027-02-20');
  assert.equal(saturday('2027-02-12'), W); assert.deepEqual([f.count, f.right, f.last], [3, 2, '2027-02-12']);
  assert.deepEqual([f.paper.got, f.paper.of, f.paper.missing, f.course.n], [20, 30, 1, 3]);
  assert.deepEqual([f.prev.count, f.skills[0].before.count], [1, 1]); assert.equal(f.wrong.length, 1);
  assert.deepEqual(weeks(s, '2027-02-20'), ['2027-02-20', '2027-02-13', W, '2027-01-30']); assert.ok(facts(s, '2027-02-20').empty);
});
test('Claude can add, move, hide, replace and remove writing without touching the teacher’s', async () => {
  const s = await make(); await s.put({ id: `say:${W}:mine`, d: W, at: 1, by: 'Teacher', title: 'Mine', text: 'Hello', after: 'paper' });
  await saveReport(s, readReport({ week: W, title: 'Good week', write: [{ id: 'summary', text: 'One' }, { id: 'more', text: 'Two' }, { id: 'graph', bars: [{ name: 'A', value: 50 }], after: 'paper' }], hide: ['days'] }));
  assert.deepEqual(ids(s), [`say:${W}:summary`, `say:${W}:more`, 'numbers', 'paper', `say:${W}:mine`, `say:${W}:graph`, 'skills', 'mistakes', 'next']);
  await saveReport(s, readReport({ week: W, write: [{ id: 'summary', text: 'New' }], order: ['numbers', 'summary'], remove: ['more'] }));
  assert.deepEqual(ids(s).slice(0, 2), ['numbers', `say:${W}:summary`]); assert.equal(s.get(`say:${W}:summary`).text, 'New'); assert.ok(!s.get(`say:${W}:more`)); assert.equal(s.get(`say:${W}:mine`).text, 'Hello'); assert.equal(s.get(`report:${W}`).title, 'Good week');
  assert.equal(pathOf(s.get(`report:${W}`)), 'data/reports.json');
});
test('a pasted answer works with or without the file around it, and mistakes are caught', async () => {
  const good = 'Here it is:\n```json\n{\n "type":"report","week":"2027-02-06","write":[{"title":"A","text":"B"}]\n}\n```\nEnjoy!';
  assert.equal(fromPaste(good, W).rows[0].id, `say:${W}:a`); assert.equal(fromPaste('He did well with {3/4}.', W).rows[0].text, 'He did well with {3/4}.');
  assert.throws(() => fromPaste(good, '2027-02-13'), /different week/); assert.throws(() => fromPaste(good.replace('}]', ''), W), /missing/); assert.throws(() => fromPaste(' ', W));
  for (const bad of [{ week: '2027-02-07' }, { week: W }, { week: W, write: [{ title: 'x' }] }, { week: W, write: [{ id: 'a', text: '1' }, { id: 'a', text: '2' }] }, { week: W, write: [{ id: 'a', bars: [{ name: 'x', value: 300 }] }] }]) assert.throws(() => readReport(bad));
});
test('the text for Claude leaves out the name and private notes', async () => {
  const s = await make(); await s.put({ id: 'settings', name: 'Zebediah' }, { ...s.get('score:w3d0'), note: 'private words' }, { id: 'week:3', note: 'private words' });
  const t = askClaude(s, W, 'Write about percents'); assert.ok(!/Zebediah|private words/.test(t)); assert.ok(t.includes('Write about percents') && t.includes('"outOf":30'));
});
test('test parts graded on different days stay in their own weeks', async () => {
  const s = await make(), part = (date, q) => importText(s, JSON.stringify({ type: 'marks', date, marks: [{ q, score: 1 }] }));
  await s.put({ id: 'mark:1', score: 2 }, { id: 'settings', testDate: '2026-12-29' }); await part('2027-02-09', 25);
  assert.equal(facts(s, '2026-12-26').test.questions, 1); assert.deepEqual([facts(s, W).test.questions, facts(s, W).test.got], [1, 1]);
  await importText(s, JSON.stringify({ type: 'report', week: W, write: [{ text: 'x', title: 'T' }] })); assert.equal(writing(s, W).length, 1);
});
test('fractions from the old site read as fractions', () => {
  const o = (x, skill = 'frac-div') => asked({ x, skill, src: 'old' });
  assert.equal(o('2 5 ÷ 6 5 = □.'), '2/5 ÷ 6/5 = □.'); assert.equal(o('6 9 of a number is 102.'), '6/9 of a number is 102.'); assert.equal(o('Has 8 metres.'), 'Has 8 meters.'); assert.equal(o('Calculate 103 ÷ 8.', 'long-div'), 'Calculate 103 ÷ 8.');
});
