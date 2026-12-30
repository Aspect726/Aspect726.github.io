// The few GitHub calls the site needs: read a branch, read a file, write a file.
import { API } from '../config.js';
import { toB64 } from './crypto.js';
export class GitHubError extends Error { constructor(status, message) { super(message); this.status = status; } }
export class Offline extends Error {}

export class GitHub {
  constructor({ token = '', repo, branch, fetcher = (...a) => fetch(...a) }) { Object.assign(this, { token, repo, branch, fetcher }); }
  async call(path, { method = 'GET', body, raw = false, auth = true } = {}) {
    let res;
    try {
      res = await this.fetcher(`${API}${path}`, { method, cache: 'no-store', headers: {
        Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
        ...(auth && this.token ? { Authorization: `Bearer ${this.token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {})
      }, body: body && JSON.stringify(body) });
    } catch { throw new Offline('There is no connection to GitHub right now.'); }
    if (!res.ok) { let m = ''; try { m = (await res.json()).message; } catch { /* no body */ } throw new GitHubError(res.status, m || `GitHub answered ${res.status}`); }
    if (raw) return new Uint8Array(await res.arrayBuffer());
    return res.status === 204 ? null : res.json();
  }
  async check() {
    const repo = await this.call(`/repos/${this.repo}`);
    return { private: Boolean(repo.private), write: Boolean(repo.permissions?.push) };
  }
  async ensureBranch() {
    try { await this.call(`/repos/${this.repo}/git/ref/heads/${this.branch}`); return false; } catch (e) { if (e.status !== 404) throw e; }
    const content = 'This branch is written by the website. It holds saved work and scores. GitHub Pages does not publish it.\n';
    const tree = await this.call(`/repos/${this.repo}/git/trees`, { method: 'POST', body: { tree: [{ path: 'README.md', mode: '100644', type: 'blob', content }] } });
    const commit = await this.call(`/repos/${this.repo}/git/commits`, { method: 'POST', body: { message: 'Start saved work', tree: tree.sha, parents: [] } });
    await this.call(`/repos/${this.repo}/git/refs`, { method: 'POST', body: { ref: `refs/heads/${this.branch}`, sha: commit.sha } });
    return true;
  }
  async files(branch = this.branch) {
    const { tree } = await this.call(`/repos/${this.repo}/git/trees/${branch}?recursive=1`);
    return new Map(tree.filter(x => x.type === 'blob').map(x => [x.path, x.sha]));
  }
  read(sha) { return this.call(`/repos/${this.repo}/git/blobs/${sha}`, { raw: true }); }
  async write(path, bytes, sha, { branch = this.branch, message = 'Save work' } = {}) {
    const res = await this.call(`/repos/${this.repo}/contents/${path}`, { method: 'PUT', body: { message, branch, content: toB64(bytes), ...(sha ? { sha } : {}) } });
    return res.content.sha;
  }
}
