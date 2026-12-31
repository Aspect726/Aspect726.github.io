// Lets Claude, or anyone with this repository, read the weekly facts and write
// on the reports. Nothing it saves goes on `main`.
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
import { weeks, facts, forClaude, askClaude, writing, readReport, saveReport, saturday } from '../app/weekly.js';

const BRANCH = 'student-data', FILE = 'data/reports.json', args = process.argv.slice(2), dry = args.includes('--dry'), mi = args.indexOf('-m'), message = mi >= 0 ? args.splice(mi, 2)[1] : 'Write on a weekly report', [cmd, arg] = args.filter(a => a !== '--dry');
const git = (a, o = {}) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1e9, stdio: ['pipe', 'pipe', 'pipe'], ...o }).trim();
async function open() {
  git(['fetch', '-q', 'origin', BRANCH]); const head = git(['rev-parse', 'FETCH_HEAD']), store = await new Store(new MemoryDisk()).load();
  for (const f of git(['ls-tree', '--name-only', head, 'data/']).split('\n').filter(f => f.endsWith('.json'))) await store.merge(JSON.parse(git(['show', `${head}:${f}`])));
  return { head, store };
}
async function add(file) {
  const texts = JSON.parse(readFileSync(file, 'utf8')), list = [texts].flat();
  for (let tries = 0; ; tries++) {
    const { head, store } = await open(); for (const d of list) await saveReport(store, readReport(d));
    const text = pack(store.rowsAt(FILE)); if (dry) return console.log(new TextDecoder().decode(text));
    const index = join(tmpdir(), `report-index-${process.pid}`), env = { ...process.env, GIT_INDEX_FILE: index };
    git(['read-tree', head], { env }); const blob = git(['hash-object', '-w', '--stdin'], { input: text }); git(['update-index', '--add', '--cacheinfo', `100644,${blob},${FILE}`], { env });
    const tree = git(['write-tree'], { env }), commit = git(['commit-tree', tree, '-p', head, '-m', message]); rmSync(index, { force: true });
    // The website may have saved in between. Then the push is refused, and this starts over from the new work.
    try { git(['push', '-q', 'origin', `${commit}:refs/heads/${BRANCH}`]); return console.log(`Saved ${list.map(d => d.week).join(', ')} in ${commit.slice(0, 7)}.`); } catch (e) { if (tries > 3) throw e; }
  }
}
try {
  if (cmd === 'weeks') { const { store } = await open(); for (const w of weeks(store)) { const f = facts(store, w); console.log(w, f.empty ? 'no work' : `${f.count} online, ${f.paper.list.length} paper, ${f.test ? 'practice test, ' : ''}${writing(store, w).length} pieces of writing`); } }
  else if (cmd === 'facts' && arg) { const { store } = await open(); console.log(args.includes('--json') ? JSON.stringify(forClaude(facts(store, saturday(arg))), null, 1) : askClaude(store, saturday(arg))); }
  else if (cmd === 'add' && arg) await add(arg);
  else { console.log('Use: weeks | facts <date> | add <file.json> [--dry] [-m "message"]'); process.exitCode = 1; }
} catch (e) { console.error(e.stderr || e.message); process.exitCode = 1; }
