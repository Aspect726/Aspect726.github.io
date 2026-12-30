// A small in-memory stand-in for the GitHub calls in app/data/github.js.
import { createHash } from 'node:crypto';
export function fakeGitHub() {
  const state = { files: null, site: new Map(), blobs: new Map(), token: 'good-token', offline: false, writes: 0, log: [] };
  const sha = b => createHash('sha1').update(b).digest('hex');
  const json = (status, body) => new Response(JSON.stringify(body), { status });
  const put = (path, b, files = state.files) => { const s = sha(Buffer.concat([Buffer.from(path), Buffer.from(b)])); state.blobs.set(s, b); files.set(path, s); return s; };
  state.put = put;
  state.fetcher = async (url, { method = 'GET', headers = {}, body } = {}) => {
    if (state.offline) throw new TypeError('offline');
    const u = new URL(url), p = u.pathname, auth = headers.Authorization, data = body && JSON.parse(body); state.log.push(`${method} ${p}`);
    if (auth && auth !== `Bearer ${state.token}`) return json(401, { message: 'Bad credentials' });
    if (method !== 'GET' && !auth) return json(401, { message: 'Requires authentication' });
    let m;
    if (/^\/repos\/[^/]+\/[^/]+$/.test(p)) return json(200, { permissions: { push: Boolean(auth) } });
    if (p.includes('/git/ref/heads/')) return state.files ? json(200, {}) : json(404, { message: 'Not Found' });
    if (p.endsWith('/git/trees') && method === 'POST') { state.next = data.tree; return json(201, { sha: 'tree' }); }
    if (p.endsWith('/git/commits')) return json(201, { sha: 'commit' });
    if (p.endsWith('/git/refs')) { state.files = new Map(); for (const f of state.next) put(f.path, Buffer.from(f.content)); return json(201, {}); }
    if (p.endsWith('/git/trees/main')) return json(200, { tree: [...state.site].map(([path, s]) => ({ path, sha: s, type: 'blob' })) });
    if (p.includes('/git/trees/')) return state.files ? json(200, { tree: [...state.files].map(([path, s]) => ({ path, sha: s, type: 'blob' })) }) : json(404, { message: 'Not Found' });
    if (m = p.match(/\/git\/blobs\/(\w+)$/)) return new Response(state.blobs.get(m[1]));
    if (m = p.match(/\/contents\/(.+)$/)) {
      const files = data.branch === 'main' ? state.site : state.files; if (state.onWrite) state.onWrite(m[1]);
      if ((files.get(m[1]) || undefined) !== data.sha) return json(409, { message: 'sha does not match' });
      state.writes++; return json(200, { content: { sha: put(m[1], Buffer.from(data.content, 'base64'), files) } });
    }
    return json(500, { message: `No route ${p}` });
  };
  state.logins = () => { const s = state.site.get('logins.json'); return s ? JSON.parse(Buffer.from(state.blobs.get(s)).toString()) : null; };
  return state;
}
