// Starts the site: who is signed in, which page to show, and the frame around it.
import { h, icon, logo, btn, toast, link, confirm, seg } from './ui.js';
import { BrowserDisk, MemoryDisk, Store } from './data/store.js';
import { Sync } from './data/sync.js';
import { saved, remember, forget, github, refreshToken, readLogins } from './data/session.js';
import { settings, phase } from './learn.js';
import { skill } from './content/skills.js';
import { gate, setup } from './pages/gate.js';
import { dailyPractice, skillPractice } from './pages/practice.js';
import { skillPage } from './pages/lesson.js';
import { progressPage } from './pages/progress.js';
import { weekSheet, weekPrint, printPage, customPage } from './pages/sheetview.js';
import { byTag } from './content/course.js';
import { readyPage } from './pages/ready.js';
import { profilePage } from './pages/profile.js';
import { reportsPage, reportPage, allReports } from './pages/weekly.js';
import * as S from './pages/student.js';
import * as T from './pages/teacher.js';
import { look, setLook, paint } from './worlds.js';

const root = document.getElementById('app'); let ctx = null;
// Everyone starts in light mode. The student's choice is saved with their work; the teacher's stays on the device.
const dark = matchMedia('(prefers-color-scheme:dark)');
const theme = () => { let t = 'light'; if (ctx?.role === 'student') t = look(ctx.store).theme; else if (ctx) { try { t = localStorage.getItem('theme') || t; } catch { /* private mode */ } } document.documentElement.dataset.theme = t === 'auto' ? (dark.matches ? 'dark' : 'light') : t; };
theme(); dark.addEventListener('change', theme);
const go = hash => { if (location.hash === hash) show(); else location.hash = hash; };
const SAY = { idle: 'Starting', syncing: 'Saving…', waiting: 'Saving soon', saved: 'All work is saved', offline: 'Offline. Saved on this device', expired: 'The GitHub key stopped working', error: 'Not saved to GitHub yet' };

const nav = () => {
  const s = settings(ctx.store);
  return ctx.role === 'teacher'
    ? [['', 'Weeks', 'book', T.openAsks(ctx.store).length], ['progress', 'Progress', 'progress'], ['practice', 'Lessons', 'practice'], ['settings', 'Settings', 'settings']]
    : [['', 'Home', 'today'], phase(s) === 'course' ? ['weeks', 'Lessons', 'book'] : ['test', 'Test', 'test'], ['practice', 'Practice', 'practice'], ['progress', 'Progress', 'progress'], ['rewards', 'Rewards', 'rewards'], ...(phase(s) === 'course' ? [['test', 'Test', 'test']] : [])];
};
const belongs = { skill: 'practice', daily: '', work: 'progress' }, teacherBelongs = { ...belongs, course: '', profile: 'progress', tests: 'progress', reports: 'progress', print: 'practice' };
// The teacher's two bigger sections have tabs, so the menu stays short.
const TABS = [[['progress', 'Graphs'], ['profile', 'Profile'], ['tests', 'Tests and scores'], ['reports', 'Weekly reports'], ['ready', 'Ready for April']], [['practice', 'Lessons'], ['print', 'Make a sheet']]];
const withTabs = (id, el) => { const t = TABS.find(l => l.some(x => x[0] === id)); if (t && el.classList.contains('page')) el.prepend(h('nav.tabs.noprint', { 'aria-label': 'Section' }, t.map(([k, name]) => h('a', { href: `#/${k}`, 'aria-current': k === id ? 'page' : null }, name)))); return el; };
function page(p) {
  const [a = '', b, c, d] = p, t = ctx.role === 'teacher';
  if (a === 'skill' && skill(b)) return skillPage(ctx, b);
  if (a === 'practice' && skill(b) && !t) return skillPractice(ctx, b, c);
  if (a === 'practice') return S.practicePage(ctx);
  if (a === 'progress') return progressPage(ctx);
  if (a === 'print' && b === 'week' && byTag(c)) { if (t && d === 'all' && !byTag(c).printed && !byTag(c).files) return weekPrint(ctx, c); if (/^[0-6]$/.test(d) || (d === '7' && c === 'w3')) return weekSheet(ctx, c, +d); }
  if ((a === 'course' && t || a === 'weeks' && !t) && b === 'ready') return readyPage(ctx);
  if (t && a === 'ready') return readyPage(ctx);
  if (t && a === 'profile') return profilePage(ctx);
  if (t && a === 'reports') return b === 'all' ? allReports(ctx) : /^\d{4}-\d\d-\d\d$/.test(b || '') ? reportPage(ctx, b) : reportsPage(ctx);
  if (t) return a === '' ? T.weekPage(ctx) : a === 'tests' ? T.testsPage(ctx, b) : a === 'course' ? T.coursePage(ctx, b || 'all') : a === 'work' ? T.workPage(ctx, b) : a === 'settings' ? T.settingsPage(ctx) : a === 'print' ? (b === 'sheet' ? customPage(ctx) : printPage(ctx, b)) : lost();
  return a === '' ? S.todayPage(ctx) : a === 'daily' ? dailyPractice(ctx) : a === 'test' ? S.testPage(ctx, b) : a === 'rewards' ? S.rewardsPage(ctx) : a === 'weeks' ? S.weeksPage(ctx) : lost();
}
const lightSwitch = () => { const night = look(ctx.store).theme === 'dark'; return btn(night ? 'Light mode' : 'Dark mode', () => { setLook(ctx.store, { theme: night ? 'light' : 'dark' }); ctx.sync?.now(); ctx.redraw(); }, 'quiet sm', { icon: night ? 'sun' : 'moon' }); };
const lost = () => h('div.page', h('h1', 'That page does not exist'), h('div', link('Go to the start', '#/', 'go')));
function syncLine() {
  const b = h('button.syncline', { type: 'button', title: 'Save and check for changes now', onclick: () => ctx.sync ? ctx.sync.now() : toast('This is made-up data. Nothing is saved.') }, h('i'), h('span'));
  const draw = () => { const st = ctx.sync?.state || 'demo'; b.dataset.s = st; b.lastChild.textContent = ctx.sync ? SAY[st] : 'Made-up data'; }; draw(); if (ctx.sync) { ctx.lines.add(draw); } return b;
}
function show() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'demo') return demo(parts[1]);
  document.documentElement.dataset.side = ctx?.role || 'gate'; theme(); if (ctx?.role !== 'teacher') paint(ctx?.store);
  if (!ctx) { root.replaceChildren(parts[0] === 'setup' ? setup({ enter }) : gate({ enter, note: show.note })); show.note = ''; document.title = 'donteventry.me'; return; }
  ctx.lines.clear(); let body; try { body = page(parts); if (ctx.role === 'teacher') body = withTabs(parts.length > 1 ? parts[0] === 'tests' || (parts[0] === 'print' && parts[1] !== 'week') ? parts[0] : parts[1] === 'ready' ? 'ready' : '' : parts[0], body); } catch (e) { console.error(e); body = h('div.page', h('h1', 'This page ran into a problem'), h('p.soft', 'Your work is safe. Go back to the start and try again.'), h('div', link('Go to the start', '#/', 'go'))); }
  ctx.quiet = parts[0] === 'daily' || (parts[0] === 'practice' && parts[1] && ctx.role === 'student');
  if (body.classList.contains('play')) { root.replaceChildren(body); document.title = `${body.querySelector('h1').textContent} | donteventry.me`; scrollTo(0, 0); show.last = location.hash; return; }
  if (body.classList.contains('sheetview')) { root.replaceChildren(body); document.title = body.dataset.title || 'Print'; if (body.dataset.title) document.documentElement.dataset.theme = 'light'; if (show.last !== location.hash) scrollTo(0, 0); show.last = location.hash; return; }
  const at = (ctx.role === 'teacher' ? { ...teacherBelongs, ready: 'progress', ...(parts[1] === 'ready' ? { course: 'progress' } : {}) } : belongs)[parts[0]] ?? parts[0] ?? '', items = nav(), a = ([id, name, ic, count]) => h('a.nav', { href: `#/${id}`, 'aria-current': id === at ? 'page' : null }, icon(ic), h('span', name), count ? h('span.count', { 'aria-label': `${count} waiting` }, String(count)) : '');
  const small = items.length > 5, out = btn(ctx.demo ? 'Leave the demo' : 'Sign out', signOut, 'quiet sm', { icon: 'out' });
  const side = h('nav.side', { 'aria-label': 'Main' }, h('a.brand', { href: '#/' }, logo(), 'donteventry.me'), items.map((x, i) => { const e = a(x); if (small && i > 3) e.classList.add('wide-only'); return e; }), small && h('button.nav.more', { type: 'button', style: 'border:0;background:none', onclick: moreMenu }, icon('more'), h('span', 'More')), h('div.foot', ctx.demo && h('div', { style: 'padding:0 10px 8px' }, seg([['student', 'Student'], ['teacher', 'Teacher']], ctx.role, v => go(`#/demo/${v}`), 'View as')), ctx.role === 'student' && h('div', lightSwitch()), syncLine(), h('div', out)));
  const warn = ctx.sync && ['expired', 'error'].includes(ctx.sync.state) && !ctx.quiet ? h('div.banner.bad', { role: 'alert', style: 'max-width:1020px;margin:0 auto 22px' }, h('span', ctx.sync.state === 'expired' ? (ctx.role === 'teacher' ? 'The GitHub key stopped working, so new work is only on each device.' : 'Your work is saved on this device, but not online yet. Tell your tutor.') : `Work is on this device but not on GitHub yet. ${ctx.sync.detail || ''}`), ctx.role === 'teacher' && ctx.sync.state === 'expired' ? btn('Add a new key', () => T.tokenForm(ctx), 'sm') : btn('Try again', () => ctx.sync.now(), 'sm')) : null;
  root.replaceChildren(h('div.app', side, h('div', h('header.top', h('a.brand', { href: '#/' }, logo(), 'donteventry.me'), syncLine()), h('main.main', { id: 'main', tabindex: '-1', style: 'outline:none' }, warn, body))));
  document.title = `${body.querySelector('h1')?.textContent || 'Math'} | donteventry.me`; if (show.last !== location.hash) { scrollTo(0, 0); show.last = location.hash; }
  function moreMenu() { const d = h('dialog', h('div.stack.tight', items.slice(4).map(([id, name, ic]) => h('a.item', { href: `#/${id}`, onclick: () => d.close() }, icon(ic), h('span.grow', h('b', name)))), h('div', out))); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); d.showModal(); }
}
const shell = o => ({ go, redraw: () => { const y = scrollY; show(); scrollTo(0, y); }, theme, signOut, lines: new Set(), ...o });
async function enter(session, fresh = true) {
  remember(session); let disk; try { disk = await BrowserDisk.open(); } catch { disk = new MemoryDisk(); }
  const store = await new Store(disk).load(), sync = new Sync({ store, github: github(session.token) }); let tried = '';
  ctx = shell({ role: session.role, session, store, sync }); if (/^#\/(setup|demo)/.test(location.hash)) history.replaceState(null, '', '#/');
  let was = ''; sync.watch(async state => {
    for (const f of ctx?.lines || []) f();
    if (state === 'expired' && tried !== ctx.session.token) { tried = ctx.session.token; try { const next = await refreshToken(ctx.session, await readLogins()); if (next.token !== ctx.session.token) { ctx.session = next; remember(next); sync.github.token = next.token; return sync.now(); } } catch { /* stays expired */ } }
    if (['expired', 'error'].includes(state) !== ['expired', 'error'].includes(was) && ['saved', 'expired', 'error'].includes(state)) { was = state; if (!ctx.quiet && !document.querySelector('dialog,.show')) ctx.redraw(); }
  });
  // New work from another device redraws the page, but never in the middle of a question or a form.
  store.watch(from => { if (from === 'elsewhere' && ctx && !ctx.quiet && !document.querySelector('dialog,.show') && !document.activeElement?.matches('input,textarea,select')) ctx.redraw(); });
  show(); await sync.start(); if (fresh) show(); navigator.storage?.persist?.().catch(() => {});
}
async function signOut() {
  if (ctx.demo) { ctx = null; history.replaceState(null, '', '#/'); start(); return; }
  await ctx.sync.now(); if (ctx.store.dirty.size && !await confirm('Some work is not online yet', 'If you sign out now, the newest answers on this device are lost.', 'Sign out anyway', 'bad')) return;
  ctx.sync.stop(); await ctx.store.disk.clear(); forget(); ctx = null; go('#/'); show();
}
async function demo(role = 'student') {
  if (ctx && !ctx.demo) return go('#/'); let store = ctx?.store;
  if (!store) { store = await new Store(new MemoryDisk()).load(); const { fillDemo } = await import('./data/demo.js'); await fillDemo(store); }
  ctx = shell({ role: role === 'teacher' ? 'teacher' : 'student', store, sync: null, session: null, demo: true }); go('#/');
}
async function start() { const s = saved(); if (s?.token && s?.key) await enter(s, false); else show(); }
addEventListener('hashchange', show); start();
