// The data on this device. Every record is a row {id, t, ...}: `t` is when it
// last changed, and when two devices disagree the newer row wins.
const DB = 'donteventry', STORES = ['rows', 'meta', 'files'];
const ask = req => new Promise((ok, no) => { req.onsuccess = () => ok(req.result); req.onerror = () => no(req.error); });

export class MemoryDisk {
  constructor() { this.s = Object.fromEntries(STORES.map(n => [n, new Map()])); }
  async all(n) { return [...this.s[n].values()]; }
  async get(n, k) { return this.s[n].get(k); }
  async put(n, k, v) { this.s[n].set(k, v); }
  async putMany(n, list) { for (const [k, v] of list) this.s[n].set(k, v); }
  async clear() { for (const m of Object.values(this.s)) m.clear(); }
}
export class BrowserDisk {
  static async open() {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => STORES.forEach(n => req.result.createObjectStore(n));
    const d = new BrowserDisk(); d.db = await ask(req); return d;
  }
  tx(n, mode = 'readonly') { return this.db.transaction(n, mode).objectStore(n); }
  all(n) { return ask(this.tx(n).getAll()); }
  get(n, k) { return ask(this.tx(n).get(k)); }
  put(n, k, v) { return ask(this.tx(n, 'readwrite').put(v, k)); }
  putMany(n, list) { return new Promise((ok, no) => { const t = this.db.transaction(n, 'readwrite'), s = t.objectStore(n); for (const [k, v] of list) s.put(v, k); t.oncomplete = () => ok(); t.onerror = () => no(t.error); }); }
  async clear() { for (const n of STORES) await ask(this.tx(n, 'readwrite').clear()); }
}

// Answers are split by month so that a save stays small.
// Reports and profiles have a file of their own, so writing them never collides with new answers.
export const pathOf = row => /^(report|say|profile):/.test(row.id) ? 'data/reports.json' : row.id.startsWith('a:') ? `data/answers-${row.d.slice(0, 7)}.json` : 'data/main.json';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export class Store {
  constructor(disk) { this.disk = disk; this.rows = new Map(); this.dirty = new Map(); this.watchers = new Set(); this.version = 0; }
  async load() {
    for (const r of await this.disk.all('rows')) this.rows.set(r.id, r);
    for (const p of await this.disk.get('meta', 'dirty') || []) this.dirty.set(p, 1);
    return this;
  }
  watch(fn) { this.watchers.add(fn); return () => this.watchers.delete(fn); }
  changed(from) { this.version++; for (const fn of this.watchers) fn(from); }
  get(id) { const r = this.rows.get(id); return r && !r.del ? r : undefined; }
  list(prefix) { return [...this.rows.values()].filter(r => !r.del && r.id.startsWith(prefix)); }
  async put(...rows) {
    const now = Date.now(), saved = [];
    for (const r of rows) {
      const old = this.rows.get(r.id), row = { ...r, t: Math.max(now, (old?.t || 0) + 1) };
      this.rows.set(row.id, row); saved.push([row.id, row]);
      this.dirty.set(pathOf(row), (this.dirty.get(pathOf(row)) || 0) + 1);
    }
    this.changed('here');
    await this.disk.putMany('rows', saved); await this.saveDirty();
  }
  set(id, patch) { return this.put({ ...(this.get(id) || {}), ...patch, id }); }
  add(kind, row) { const id = `${kind}:${uid()}`; this.put({ ...row, id }); return id; }
  remove(id) { const r = this.rows.get(id); return r ? this.put({ id, d: r.d, del: true }) : null; }
  saveDirty() { return this.disk.put('meta', 'dirty', [...this.dirty.keys()]); }
  // Takes rows from another device or a backup. Keeps their times.
  async merge(rows, { mark = false } = {}) {
    const saved = [];
    for (const row of rows) {
      if (!row?.id || (this.rows.get(row.id)?.t || 0) >= (row.t || 1)) continue;
      const clean = { t: 1, ...row }; this.rows.set(clean.id, clean); saved.push([clean.id, clean]);
      if (mark) this.dirty.set(pathOf(clean), (this.dirty.get(pathOf(clean)) || 0) + 1);
    }
    if (saved.length) { await this.disk.putMany('rows', saved); if (mark) await this.saveDirty(); this.changed('elsewhere'); }
    return saved.length;
  }
  rowsAt(path) { return [...this.rows.values()].filter(r => pathOf(r) === path); }
}
