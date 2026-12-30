import test from 'node:test';
import assert from 'node:assert/strict';
import { make, templates, grade, answerText, hasSkill } from '../app/math/questions.js';
import { plain, html, label } from '../app/math/core.js';
import { SKILLS } from '../app/content/skills.js';
import { LESSONS } from '../app/content/lessons.js';
const typed = f => f.type === 'choice' ? String(f.answer) : plain(answerText({ ...f, unit: undefined })).replace(/^\s+/, '').replace(/×/g, '*');

test('every skill has a lesson and three levels of questions', () => {
  for (const { id } of SKILLS) { assert.ok(hasSkill(id), id); for (const k of ['idea', 'why', 'ask']) assert.ok(LESSONS[id][k], `${id} ${k}`); assert.ok(LESSONS[id].ex.steps.length > 1, id); for (const l of [1, 2, 3]) assert.ok(templates(id, l) > 0, `${id} ${l}`); }
});
test('the answer key is graded as right for every kind of question', () => {
  let n = 0;
  for (const { id } of SKILLS) for (const level of [1, 2, 3]) for (let w = 0; w < templates(id, level); w++) for (let s = 0; s < 40; s++) {
    const q = make(id, level, s, w), r = grade(q, q.fields.map(typed)); n++;
    assert.ok(r.ok, `${id} ${level} ${s} ${w}: ${q.text} => ${q.fields.map(typed)} ${JSON.stringify(r)}`);
    assert.ok(q.hints.length && q.steps.length, id); assert.ok(!/undefined|NaN|\[object/.test(q.text + q.steps + q.hints + q.fig), `${id} ${q.text}`);
    for (const t of q.traps) if (q.fields[t.field].type === 'num') { const input = q.fields.map(typed); input[t.field] = String(t.value.v ?? t.value); if (/^-?[\d.]+$/.test(input[t.field])) assert.ok(!grade(q, input).ok, `${id} trap is graded as right`); }
  }
  assert.ok(n > 5000);
});
test('the same seed always gives the same question, also when the template is named', () => {
  for (const { id } of SKILLS) { const a = make(id, 2, 'x'); assert.equal(make(id, 2, 'x', a.which).text, a.text); }
});
const num = (answer, o = {}) => ({ fields: [{ type: 'num', answer, ...o }], traps: [] });
test('typed answers are read the way a student writes them', () => {
  for (const t of ['3.5', '7/2', '3 1/2', ' 3.50 ', '$3.50', '3.5 cm', '+3.5']) assert.ok(grade(num(3.5), [t]).ok, t);
  assert.equal(grade(num(.5, { simplest: true }), ['2/4']).retry, true);
  assert.equal(grade(num(5), ['five']).retry, true); assert.equal(grade(num(5), ['']).retry, true); assert.equal(grade(num(5), ['6']).ok, false);
  const e = { fields: [{ type: 'expr', answer: [4, 12], letter: 'x', form: 'sum' }], traps: [] };
  assert.ok(grade(e, ['12 + 4x']).ok); assert.equal(grade(e, ['4(x+3)']).retry, true); assert.equal(grade(e, ['4x+3']).ok, false);
});
test('markup is safe and fractions can be read aloud', () => {
  assert.equal(html('<b>'), '&lt;b&gt;'); assert.match(html('{3/4}'), /aria-label="3 over 4"/); assert.match(html('{*n*/12}'), /aria-label="n over 12"/); assert.equal(label('n'), '*n*'); assert.equal(label('Decimal'), 'Decimal');
});
