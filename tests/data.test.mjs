import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeGitHub } from './fake-github.mjs';
import { github, setUp, signIn, changeLogin, changeToken, refreshToken, checkToken } from '../app/data/session.js';
import { importKey, sealBytes, openBytes, random, suggestPassword, passwordProblem } from '../app/data/crypto.js';
import { Store, MemoryDisk, pathOf } from '../app/data/store.js';
import { Sync, putFiles, getFile } from '../app/data/sync.js';

const people = { token: 'good-token', teacher: { username: 'Coach', password: 'river-maple-otter-kayak' }, student: { username: 'Learner', password: 'tiger-plum-canoe-badge' } };
const hub = f => (token = '') => github(token, { fetcher: f.fetcher });
async function device(f, username, password) {
  const { session } = await signIn(username, password, f.logins()), store = await new Store(new MemoryDisk()).load();
  const sync = new Sync({ store, github: hub(f)(session.token) }); return { session, store, sync };
}
const answer = (id, d = '2027-01-05', o = {}) => ({ id: `a:${id}`, d, skill: 'percent', ok: true, ...o });

test('encrypted files open only with the same key and fail when changed', async () => {
  const key = await importKey(random(32)), other = await importKey(random(32)), bytes = random(5000), box = await sealBytes(key, bytes);
  assert.deepEqual(await openBytes(key, box), bytes);
  await assert.rejects(openBytes(other, box));
  box[40] ^= 1; await assert.rejects(openBytes(key, box));
});
test('setup makes two logins and publishes nothing readable', async () => {
  const f = fakeGitHub(); await setUp(people, hub(f)('good-token'));
  const all = [...f.blobs.values()].map(b => Buffer.from(b).toString('latin1')).join('\n').toLowerCase();
  for (const secret of ['good-token', 'coach', 'learner', 'river', 'tiger']) assert.ok(!all.includes(secret), secret);
  assert.equal((await signIn(' coach ', people.teacher.password, f.logins())).session.role, 'teacher');
  assert.equal((await signIn('Learner', people.student.password, f.logins())).session.role, 'student');
  assert.ok((await signIn('Learner', people.teacher.password, f.logins())).problem);
  await assert.rejects(setUp(people, hub(f)('good-token')), /already set up/);
});
test('work on the student device reaches the teacher, and settings come back', async () => {
  const f = fakeGitHub(); await setUp(people, hub(f)('good-token'));
  const s = await device(f, 'Learner', people.student.password), t = await device(f, 'Coach', people.teacher.password);
  await s.store.put(answer(1), answer(2, '2027-02-01')); await s.sync.now(); await t.sync.now();
  assert.equal(t.store.list('a:').length, 2); assert.equal(s.store.dirty.size, 0);
  await t.store.set('settings', { goal: 15 }); await t.sync.now(); await s.sync.now();
  assert.equal(s.store.get('settings').goal, 15); assert.deepEqual([...f.files.keys()].filter(p => p.startsWith('data/')).sort(), ['data/answers-2027-01.json', 'data/answers-2027-02.json', 'data/main.json']);
});
test('saves from two devices at once keep both sets of answers', async () => {
  const f = fakeGitHub(); await setUp(people, hub(f)('good-token'));
  const a = await device(f, 'Learner', people.student.password), b = await device(f, 'Learner', people.student.password);
  await a.store.put(answer('x')); await b.store.put(answer('y'));
  assert.deepEqual(await Promise.all([a.sync.now(), b.sync.now()]), [true, true]);
  await a.sync.now(); await b.sync.now();
  assert.equal(a.store.list('a:').length, 2); assert.equal(b.store.list('a:').length, 2);
});
test('an answer given during a save is not lost', async () => {
  const f = fakeGitHub(); await setUp(people, hub(f)('good-token'));
  const a = await device(f, 'Learner', people.student.password); await a.store.put(answer('x'));
  let once = true; f.onWrite = () => { if (once) { once = false; a.store.put(answer('late')); } };
  await a.sync.now(); assert.equal(a.store.dirty.size, 1); await a.sync.now(); assert.equal(a.store.dirty.size, 0);
  const b = await device(f, 'Coach', people.teacher.password); await b.sync.now(); assert.equal(b.store.list('a:').length, 2);
});
test('offline work waits and an old key is reported', async () => {
  const f = fakeGitHub(); await setUp(people, hub(f)('good-token'));
  const a = await device(f, 'Learner', people.student.password); f.offline = true; await a.store.put(answer('x')); await a.sync.now();
  assert.equal(a.sync.state, 'offline'); assert.equal(a.store.dirty.size, 1);
  f.offline = false; f.token = 'new-token'; await a.sync.now(); assert.equal(a.sync.state, 'expired');
  await changeToken(a.session, 'new-token', hub(f)('new-token'));
  const fresh = await refreshToken(a.session, f.logins()); assert.equal(fresh.token, 'new-token');
  a.sync.github = hub(f)(fresh.token); assert.equal(await a.sync.now(), true); assert.equal(a.store.dirty.size, 0);
});
test('the teacher can give the student a new password', async () => {
  const f = fakeGitHub(); await setUp(people, hub(f)('good-token')); const t = await device(f, 'Coach', people.teacher.password);
  await changeLogin(t.session, 'student', 'Learner', 'brand-new-secret-words', hub(f)('good-token'));
  assert.ok((await signIn('Learner', people.student.password, f.logins())).problem);
  assert.equal((await signIn('Learner', 'brand-new-secret-words', f.logins())).session.key, t.session.key);
});
test('deleted rows stay deleted on other devices', async () => {
  const f = fakeGitHub(); await setUp(people, hub(f)('good-token'));
  const a = await device(f, 'Coach', people.teacher.password), b = await device(f, 'Learner', people.student.password);
  const id = a.store.add('prize', { name: 'Movie', cost: 5 }); await a.sync.now(); await b.sync.now(); assert.ok(b.store.get(id));
  a.store.remove(id); await a.sync.now(); await b.sync.now(); assert.equal(b.store.get(id), undefined);
});
test('scanned pictures are uploaded once and downloaded when needed', async () => {
  const f = fakeGitHub(); await setUp(people, hub(f)('good-token'));
  const a = await device(f, 'Coach', people.teacher.password), b = await device(f, 'Learner', people.student.password), pic = random(900);
  await putFiles(a.store, [['q1.png', pic]]); await a.sync.now(); await b.sync.now(); assert.deepEqual(await getFile(b.store, b.sync, 'q1.png'), pic);
  const n = f.writes; await a.sync.now(); assert.equal(f.writes, n);
});
test('passwords and keys are checked', async () => {
  for (let i = 0; i < 50; i++) assert.equal(passwordProblem(suggestPassword()), '');
  assert.ok(passwordProblem('short')); assert.ok(passwordProblem('password1234'));
  const f = fakeGitHub(); assert.ok((await checkToken('good-token', hub(f)('good-token'))).ok); assert.match((await checkToken('bad', hub(f)('bad'))).problem, /does not know/);
  assert.equal(pathOf({ id: 'a:1', d: '2027-03-02' }), 'data/answers-2027-03.json');
});
