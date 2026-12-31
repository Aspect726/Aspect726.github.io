// Keeps this device and the saved files on GitHub the same.
import { Offline } from './github.js';

// One row on each line, in order, so that every save is a small change.
export const pack = rows => new TextEncoder().encode(`[\n${rows.sort((a, b) => (a.id < b.id ? -1 : 1)).map(r => JSON.stringify(r)).join(',\n')}\n]\n`);
const unpack = bytes => JSON.parse(new TextDecoder().decode(bytes));

export class Sync {
  constructor({ store, github, wait = 15000, every = 120000 }) {
    Object.assign(this, { store, github, wait, every }); this.shas = {}; this.state = 'idle'; this.last = 0; this.watchers = new Set(); this.sentFiles = new Set();
  }
  watch(fn) { this.watchers.add(fn); return () => this.watchers.delete(fn); }
  say(state, detail = '') { this.state = state; this.detail = detail; for (const fn of this.watchers) fn(state); }
  async start() {
    this.shas = await this.store.disk.get('meta', 'shas') || {}; this.last = await this.store.disk.get('meta', 'last') || 0;
    this.off = this.store.watch(from => { if (from === 'here') this.soon(); });
    this.timer = setInterval(() => { if (!document.hidden) this.now(); }, this.every);
    this.onHide = () => { if (document.hidden ? this.store.dirty.size : Date.now() - this.last > 10000) this.now(); };
    this.onLine = () => this.now();
    document.addEventListener('visibilitychange', this.onHide); addEventListener('online', this.onLine); addEventListener('focus', this.onHide);
    return this.now();
  }
  stop() { this.off?.(); clearInterval(this.timer); clearTimeout(this.pending); document.removeEventListener('visibilitychange', this.onHide); removeEventListener('online', this.onLine); removeEventListener('focus', this.onHide); }
  soon(ms = this.wait) { clearTimeout(this.pending); this.pending = setTimeout(() => this.now(), ms); if (this.state !== 'syncing') this.say('waiting'); }
  // One run at a time. A call during a run asks for one more run after it.
  now() {
    if (this.running) { this.again = true; return this.running; }
    clearTimeout(this.pending);
    this.running = this.run().finally(() => { this.running = null; if (this.again) { this.again = false; this.now(); } });
    return this.running;
  }
  async run() {
    this.say('syncing');
    try {
      for (let tries = 0; ; tries++) {
        try { await this.once(); break; } catch (e) {
          if (![409, 422].includes(e.status) || tries > 4) throw e;
          await new Promise(ok => setTimeout(ok, 300 * 2 ** tries * (.5 + Math.random())));
        }
      }
      this.last = Date.now(); await this.store.disk.put('meta', 'last', this.last);
      this.say(this.store.dirty.size ? 'waiting' : 'saved');
      return true;
    } catch (e) {
      if (e instanceof Offline) this.say('offline');
      else if (e.status === 401) this.say('expired');
      else { this.say('error', e.status === 403 ? 'GitHub refused the request. The key may not allow changes, or GitHub is busy.' : e.message); }
      return false;
    }
  }
  async once() {
    const { store, github } = this, files = await github.files(); this.files = files;
    for (const [path, sha] of files) if (path.startsWith('data/') && this.shas[path] !== sha) {
      await store.merge(unpack(await github.read(sha))); this.shas[path] = sha;
    }
    for (const [path, count] of [...store.dirty]) {
      this.shas[path] = await github.write(path, pack(store.rowsAt(path)), files.get(path));
      files.set(path, this.shas[path]);
      if (store.dirty.get(path) === count) store.dirty.delete(path);
      await store.saveDirty(); await store.disk.put('meta', 'shas', this.shas);
    }
    await store.disk.put('meta', 'shas', this.shas);
    for (const name of await store.disk.get('meta', 'unsent') || []) {
      const path = `files/${name}`, bytes = await store.disk.get('files', name);
      if (bytes && !files.has(path)) await github.write(path, bytes);
      await store.disk.put('meta', 'unsent', (await store.disk.get('meta', 'unsent')).filter(n => n !== name));
    }
  }
}
// Pictures of scanned work. They download only when someone looks at them.
export async function putFiles(store, list) {
  await store.disk.putMany('files', list); const old = await store.disk.get('meta', 'unsent') || [];
  await store.disk.put('meta', 'unsent', [...new Set([...old, ...list.map(([n]) => n)])]);
}
export async function getFile(store, sync, name) {
  const here = await store.disk.get('files', name); if (here) return here;
  if (!sync) return null;
  const sha = (sync.files || await sync.github.files()).get(`files/${name}`); if (!sha) return null;
  const bytes = await sync.github.read(sha); await store.disk.put('files', name, bytes); return bytes;
}
