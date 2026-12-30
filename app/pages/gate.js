// The login screen and the one-time setup.
import { h, s, logo, field, input, btn, toast, icon } from '../ui.js';
import { signIn, readLogins, setUp, checkToken } from '../data/session.js';
import { REPO } from '../config.js';
import { passwordFields } from './teacher.js';

export const TOKEN_URL = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({ name: 'Math site', description: 'Lets the math site save work', contents: 'write' });
export const tokenSteps = () => h('ol.howto', h('li', h('a', { href: TOKEN_URL, target: '_blank', rel: 'noopener' }, 'Open the new key page on GitHub'), '.'), h('li', 'Expiration: pick the longest one GitHub offers.'), h('li', 'Repository access: choose “Only select repositories”, then ', h('b', REPO.split('/')[1]), '.'), h('li', 'Permissions: make sure “Contents” says “Read and write”.'), h('li', 'Press “Generate token”, copy the key, and paste it below.'));
// A page of graph paper with one line on it.
function art() {
  const g = s('svg', { viewBox: '0 0 600 800', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }); let d = '';
  for (let x = 0; x <= 600; x += 40) d += `M${x} 0V800`; for (let y = 0; y <= 800; y += 40) d += `M0 ${y}H600`;
  let c = ''; for (let x = -7; x <= 7; x += .1) c += `${c ? 'L' : 'M'}${(280 + x * 40).toFixed(1)} ${(560 - (x * x * .55 - 1) * 40).toFixed(1)}`;
  g.innerHTML = `<path d="${d}" stroke="#fff" stroke-opacity=".13" fill="none"/><path d="M280 0V800M0 560H600" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none"/><path d="${c}" stroke="#ffd166" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 700 600 100" stroke="#fff" stroke-width="3.500" fill="none"/>${[[-3.05, 0], [4.87, 0]].map(() => '').join('')}`;
  return h('div.art', g);
}
export function gate({ enter, demo, note }) {
  const user = input({ autocomplete: 'username', autocapitalize: 'off', spellcheck: 'false', required: true }), pass = input({ type: 'password', autocomplete: 'current-password', required: true }), say = h('p.wrong-t', { role: 'alert' }, note || ''), go = h('button.btn.go.big', { type: 'submit' }, 'Sign in'), extra = h('div.stack.tight');
  let logins; const first = readLogins().then(l => { logins = l; if (!l) extra.prepend(h('p', 'No logins exist yet. ', h('a', { href: '#/setup' }, 'Set up the site'))); }).catch(() => {});
  const form = h('form.stack', { onsubmit: async e => { e.preventDefault(); go.disabled = true; go.textContent = 'Signing in…'; say.textContent = ''; try { await first; logins = await readLogins(); const r = await signIn(user.value, pass.value, logins); if (r.session) return enter(r.session); say.textContent = r.problem; } catch (err) { say.textContent = err.message; } go.disabled = false; go.textContent = 'Sign in'; } }, h('h1', 'Sign in'), field('Username', user), field('Password', pass), say, go);
  return h('div.gate', h('div.form', h('div.stack', { style: 'gap:34px' }, h('a.brand', { href: '#/', style: 'padding:0' }, logo(), 'donteventry.me'), form, extra, h('p.soft.small', h('a', { href: '#/demo' }, 'Look around with made-up data')))), art());
}
export function setup({ enter }) {
  const token = input({ type: 'password', placeholder: 'github_pat_…', autocomplete: 'off' }), me = passwordFields('teacher'), kid = passwordFields('student'), say = h('p.wrong-t', { role: 'alert' }), state = h('p.small.soft');
  token.addEventListener('change', async () => { state.textContent = 'Checking the key…'; const r = await checkToken(token.value.trim()); state.className = `small ${r.problem ? 'wrong-t' : 'right-t'}`; state.textContent = r.problem || (r.private ? 'The key works.' : 'The key works. Your repository is still public, so anyone could read the saved work. Make it private first if you want to keep it to yourself.'); });
  const go = btn('Finish setup', async () => { const p = me.problem() || kid.problem() || (me.user.value.trim().toLowerCase() === kid.user.value.trim().toLowerCase() ? 'Use two different usernames.' : ''); if (p) { say.textContent = p; return; } go.disabled = true; say.textContent = ''; go.textContent = 'Setting up…';
    try { const r = await checkToken(token.value.trim()); if (r.problem) throw new Error(r.problem); await enter(await setUp({ token: token.value.trim(), teacher: { username: me.user.value, password: me.pass.value }, student: { username: kid.user.value, password: kid.pass.value } })); } catch (e) { say.textContent = e.message; go.disabled = false; go.textContent = 'Finish setup'; } }, 'go big');
  return h('div.gate.wide', h('div.form', { style: 'align-content:start' }, h('div.stack', { style: 'gap:30px' }, h('a.brand', { href: '#/', style: 'padding:0' }, logo(), 'donteventry.me'), h('div', h('h1', 'Set up the site'), h('p.soft', 'You do this once. It takes about three minutes.')),
    h('ol.setup', h('li', h('div.stack', h('h2', 'Make a GitHub key'), h('p.soft', 'The site uses it to save work in your repository.'), tokenSteps(), field('Your key', token), state)), h('li', h('div.stack', h('h2', 'Your login'), me.el, h('div', me.suggest))), h('li', h('div.stack', h('h2', 'The student’s login'), kid.el, h('div', kid.suggest), h('p.soft.small', 'Write both passwords down. The locked logins are on a public page, so a long password matters.')))), say, h('div.row', go))));
}
