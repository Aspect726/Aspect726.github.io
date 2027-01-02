// Lets Claude, or anyone with this repository, read the weekly facts and save
// reports, profiles, marks and scores. Nothing it saves goes on `main`.
//   node tools/report.mjs weeks                 every week, with what is in it
//   node tools/report.mjs facts 2027-02-06      one week, ready to write about
//   node tools/report.mjs add report.json       checks the file and saves it
// Add --dry to see what `add` would save, and -m "text" for the commit message.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Store, MemoryDisk } from '../app/data/store.js';
import { pack } from '../app/data/sync.js';
import { importText } from '../app/data/transfer.js';
import { weeks, facts, forClaude, askClaude, writing, saturday } from '../app/weekly.js';

const BRANCH = 'student-data', args = process.argv.slice(2), dry = args.includes('--dry'), mi = args.indexOf('-m'), message = mi >= 0 ? args.splice(mi, 2)[1] : 'Write on a weekly report', [cmd, arg] = args.filter(a => a !== '--dry');
const git = (a, o = {}) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1e9, stdio: ['pipe', 'pipe', 'pipe'], ...o }).trim();
async function open() {
  git(['fetch', '-q', 'origin', BRANCH]); const head = git(['rev-parse', 'FETCH_HEAD']), store = await new Store(new MemoryDisk()).load();
  for (const f of git(['ls-tree', '--name-only', head, 'data/']).split('\n').filter(f => f.endsWith('.json'))) await store.merge(JSON.parse(git(['show', `${head}:${f}`])));
  return { head, store };
}
// The rows that would change, for --dry.
const same = r => JSON.stringify(Object.entries(r).sort(([a], [b]) => a < b ? -1 : 1));
function changed(head, p, bytes) {
  let old = []; try { old = JSON.parse(git(['show', `${head}:${p}`])); } catch { /* a new file */ }
  const had = new Set(old.map(same)); return JSON.parse(new TextDecoder().decode(bytes)).filter(r => !had.has(same(r))).map(r => JSON.stringify(r)).join('\n');
}
async function add(file) {
  const list = [JSON.parse(readFileSync(file, 'utf8'))].flat();
  for (let tries = 0; ; tries++) {
    const { head, store } = await open(), said = []; for (const d of list) said.push((await importText(store, JSON.stringify(d))).say);
    const out = [...store.dirty.keys()].map(p => [p, pack(store.rowsAt(p))]); for (const name of await store.disk.get('meta', 'unsent') || []) out.push([`files/${name}`, await store.disk.get('files', name)]);
    if (dry) { for (const [p, bytes] of out) console.log(`${p}\n${p.startsWith('data/') ? changed(head, p, bytes) : `${bytes.length} bytes`}`); return console.log(said.join('\n'), 'Nothing was saved.'); }
    const index = join(tmpdir(), `report-index-${process.pid}`), env = { ...process.env, GIT_INDEX_FILE: index };
    git(['read-tree', head], { env }); for (const [p, bytes] of out) git(['update-index', '--add', '--cacheinfo', `100644,${git(['hash-object', '-w', '--stdin'], { input: bytes })},${p}`], { env });
    const tree = git(['write-tree'], { env }), commit = git(['commit-tree', tree, '-p', head, '-m', message]); rmSync(index, { force: true });
    // The website may have saved in between. Then the push is refused, and this starts over from the new work.
    try { git(['push', '-q', 'origin', `${commit}:refs/heads/${BRANCH}`]); return console.log(said.join('\n'), `Saved as ${commit.slice(0, 7)}.`); } catch (e) { if (tries > 3) throw e; }
  }
}
try {
  if (cmd === 'weeks') { const { store } = await open(); for (const w of weeks(store)) { const f = facts(store, w); console.log(w, f.empty ? 'no work' : `${f.count} online, ${f.paper.list.length} paper, ${f.test ? 'practice test, ' : ''}${writing(store, w).length} pieces of writing`); } }
  else if (cmd === 'facts' && arg) { const { store } = await open(); console.log(args.includes('--json') ? JSON.stringify(forClaude(facts(store, saturday(arg))), null, 1) : askClaude(store, saturday(arg))); }
  else if (cmd === 'add' && arg) await add(arg);
  else { console.log('Use: weeks | facts <date> | add <file.json> [--dry] [-m "message"]'); process.exitCode = 1; }
} catch (e) { console.error(e.stderr || e.message); process.exitCode = 1; }
