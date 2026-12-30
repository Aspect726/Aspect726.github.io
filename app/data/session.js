// Who is signed in on this device, and how the logins are made and changed.
import { REPO, BRANCH, SITE_BRANCH } from '../config.js';
import { GitHub, Offline, GitHubError } from './github.js';
import { newKey, importKey, toB64, fromB64, seal, open, makeLogin, tryLogin } from './crypto.js';
const KEY = 'donteventry.session', FILE = 'logins.json', enc = new TextEncoder(), dec = new TextDecoder();
export const github = (token, o = {}) => new GitHub({ token, repo: REPO, branch: BRANCH, ...o });
export const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
export const remember = s => localStorage.setItem(KEY, JSON.stringify(s));
export const forget = () => localStorage.removeItem(KEY);

// The locked logins are a published file, so any device can read them.
export async function readLogins(fetcher = (...a) => fetch(...a)) {
  let res; try { res = await fetcher(`/${FILE}?${Date.now()}`, { cache: 'no-store' }); } catch { throw new Offline('There is no internet connection right now.'); }
  if (res.status === 404) return null;
  if (!res.ok) throw new GitHubError(res.status, 'The site did not answer. Try again in a minute.');
  return res.json();
}
export async function signIn(username, password, logins) {
  if (!logins) return { problem: 'The logins are not ready yet. If you just set them up, wait two minutes and try again.' };
  const found = await tryLogin(logins, username, password); if (!found) return { problem: 'That username and password do not match. Check both and try again.' };
  return { session: { role: found.role, key: found.key, token: await open(await importKey(fromB64(found.key)), fromB64(logins.token)) } };
}
async function writeLogins(gh, change) {
  for (let i = 0; ; i++) {
    const sha = (await gh.files(SITE_BRANCH)).get(FILE), old = sha ? JSON.parse(dec.decode(await gh.read(sha))) : null, next = await change(old);
    try { await gh.write(FILE, enc.encode(JSON.stringify(next, null, 1) + '\n'), sha, { branch: SITE_BRANCH, message: 'Update logins' }); return next; } catch (e) { if (![409, 422].includes(e.status) || i > 3) throw e; }
  }
}
export async function checkToken(token, gh = github(token)) {
  try { const r = await gh.check(); return r.write ? { ok: true, private: r.private } : { problem: 'This key can read the repository but cannot save to it. Set “Contents” to “Read and write”.' }; } catch (e) {
    return { problem: e.status === 401 ? 'GitHub does not know this key. Copy it again.' : e.status === 404 ? 'This key cannot see the website’s repository. Choose the repository in the list when you make the key.' : e.message };
  }
}
export async function setUp({ token, teacher, student }, gh = github(token)) {
  const raw = newKey(), key = await importKey(raw);
  await gh.ensureBranch();
  await writeLogins(gh, async old => {
    if (old) throw new Error('This site is already set up. Sign in instead.');
    return { version: 1, users: [await makeLogin('teacher', teacher.username, teacher.password, raw), await makeLogin('student', student.username, student.password, raw)], token: toB64(await seal(key, token)) };
  });
  return { role: 'teacher', key: toB64(raw), token };
}
export async function changeLogin(session, role, username, password, gh = github(session.token)) {
  const entry = await makeLogin(role, username, password, fromB64(session.key));
  return writeLogins(gh, old => ({ ...old, users: [...old.users.filter(u => u.role !== role), entry] }));
}
export async function changeToken(session, token, gh = github(token)) {
  const box = toB64(await seal(await importKey(fromB64(session.key)), token));
  await writeLogins(gh, old => ({ ...old, token: box })); return { ...session, token };
}
// After a new key is saved on one device, the other devices pick it up here.
export async function refreshToken(session, logins) {
  return logins ? { ...session, token: await open(await importKey(fromB64(session.key)), fromB64(logins.token)) } : session;
}
