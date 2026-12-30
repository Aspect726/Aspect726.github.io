// A lesson page for one skill, and the full-screen version for teaching.
import { h, m, btn, icon, link, head, pips, dialog } from '../ui.js';
import { LESSONS } from '../content/lessons.js';
import { skill, topicOf } from '../content/skills.js';
import { make, answersText } from '../math/questions.js';
import { skillStats, STATES, pct } from '../learn.js';
import { steps } from './practice.js';
import { explorer } from '../explore.js';
import { buddy } from '../worlds.js';
import { sound } from '../fx.js';

const figure = f => f && h('div', { svg: f });
export const stateTag = st => h('span', { class: `tag ${{ strong: 'good', growing: 'blue', needs: 'gold' }[st] || ''}` }, STATES[st]);
export function example(ex) {
  let k = 0; const list = steps(ex.steps), next = btn('Show the first step', () => { sound.tap(); show(++k); }, 'go'), all = btn('Show all', () => show(k = ex.steps.length), 'quiet');
  const show = n => { [...list.children].forEach((li, i) => { li.hidden = i >= n; }); const end = n >= ex.steps.length; next.hidden = all.hidden = end; next.lastChild.textContent = 'Next step'; };
  [...list.children].forEach(li => { li.hidden = true; });
  return h('section.card', h('h2', 'Example'), h('p', { math: ex.q, style: 'font-size:20px' }), h('div', { style: 'margin:14px 0' }, list), h('div.row', next, all));
}
export function skillPage(ctx, id) {
  const l = LESSONS[id], k = skill(id), st = skillStats(ctx.store, id), teacher = ctx.role === 'teacher';
  const go = teacher ? [btn('Present', () => present(id), 'go', { icon: 'show' }), link('Make a sheet', `#/print/${id}`, '', { icon: 'print' })] : [link('Practice this', `#/practice/${id}`, 'go')];
  return h('div.page.free',
    head(k.name, h('span.row', topicOf(id).name, stateTag(st.state), st.count ? h('span.small', `${st.right} of ${st.count} right`) : ''), go, ['All skills', '#/practice']),
    h('section.card', h('div', { class: `two ${l.fig ? '' : 'solo'}` }, h('div.stack', h('p.idea', m(l.idea)), h('p.why', m(l.why))), figure(l.fig))),
      h('section.card', h('h2', 'Play with it'), explorer(id)),
      example(l.ex),
      h('section.card', h('h2', 'Watch out'), h('div.watch', h('div', h('h3.wrong-t', icon('cross'), 'A common mistake'), h('p', m(l.watch.wrong))), h('div', h('h3.right-t', icon('check'), 'What to do'), h('p', m(l.watch.fix))))),
      h('section.card.askcard', { style: 'display:flex' }, buddy(teacher ? null : ctx.store, 'think'), h('div', h('h2', 'Talk about it'), h('p', m(l.ask)))),
      !teacher && h('section.card', h('h2', 'Practice'), h('p.soft', st.level < 3 ? `You are on level ${st.level}. Three right in a row moves you up.` : 'You are on level 3, the top level!'), h('div.row', link(st.count ? 'Keep practicing' : 'Start practicing', `#/practice/${id}`, 'go big', { icon: 'play' }), [1, 2, 3].map(v => link(`Level ${v}`, `#/practice/${id}/${v}`)))),
      teacher && h('section.stack', h('h2', 'Sample questions'), h('div.cols', [1, 2, 3].map(v => { const box = h('section.panel'); const draw = () => { const q = make(id, v, Math.random()); box.replaceChildren(h('div.row.between', h('span.row.soft.small', `Level ${v}`, pips(v)), btn('Another', draw, 'quiet sm')), h('p', { math: q.text, style: 'margin:8px 0' }), figure(q.fig) || '', h('details', h('summary', 'Answer'), h('p', h('b', m(answersText(q)))), steps(q.steps))); }; draw(); return box; })))
    );
}
// Slides for teaching from a big screen. Arrow keys or a tap move forward.
export function present(ids, title) {
  ids = [].concat(ids); const slides = [];
  for (const id of ids) {
    const l = LESSONS[id], name = skill(id).name;
    if (ids.length > 1) slides.push({ n: name, el: () => h('p.big', name), k: 0 });
    slides.push({ n: name, t: 'The big idea', k: l.fig ? 1 : 0, el: () => h('div.stack', h('p.big', m(l.idea)), l.fig && h('div', { svg: l.fig, 'data-k': '1' })) });
    slides.push({ n: name, t: 'Play with it', k: 0, toy: true, el: () => explorer(id) });
    slides.push({ n: name, t: 'Why it works', k: 0, el: () => h('p.big', { math: l.why, style: 'font-size:clamp(23px,2.900vw,42px);max-width:34ch' }) });
    slides.push({ n: name, t: 'Example', k: l.ex.steps.length, el: () => { const w = steps(l.ex.steps); [...w.children].forEach((li, i) => li.setAttribute('data-k', i + 1)); return h('div.stack', { style: 'gap:3vh' }, h('p', { math: l.ex.q, style: 'font-weight:650' }), w); } });
    slides.push({ n: name, t: 'What went wrong here?', k: 1, el: () => h('div.stack', { style: 'gap:4vh' }, h('p.big', m(l.watch.wrong)), h('p', { math: l.watch.fix, 'data-k': '1' })) });
    for (const v of [1, 2, 3]) { const q = make(id, v, Math.random()); slides.push({ n: name, t: v < 3 ? 'Try it' : 'Challenge', k: 1, el: () => h('div.stack', { style: 'gap:3vh' }, h('p', { math: q.text, style: 'font-weight:600' }), q.fig && h('div', { svg: q.fig }), h('div', { 'data-k': '1' }, h('p', h('b', m(answersText(q)))), h('div.small', steps(q.steps)))) }); }
    slides.push({ n: name, t: 'Talk about it', k: 0, el: () => h('p.big', m(l.ask)) });
  }
  let i = 0, k = 0; const stage = h('div.slide'), where = h('span.soft.num'), name = h('h2');
  const draw = () => { const x = slides[i]; name.textContent = [x.n, x.t].filter(Boolean).join(': '); stage.replaceChildren(x.el()); step(); where.textContent = `${i + 1} of ${slides.length}`; };
  const step = () => stage.querySelectorAll('[data-k]').forEach(e => e.classList.toggle('wait', +e.dataset.k > k));
  const fwd = () => { if (k < slides[i].k) { k++; step(); } else if (i < slides.length - 1) { i++; k = 0; draw(); } }, back = () => { if (k) { k--; step(); } else if (i) { i--; k = slides[i].k; draw(); } };
  const close = () => { removeEventListener('keydown', key); if (document.fullscreenElement) document.exitFullscreen(); box.remove(); document.body.style.overflow = ''; };
  const key = e => { if (e.target.closest?.('.toy') && e.key !== 'Escape') return; if (['ArrowRight', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.preventDefault(); fwd(); } else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); back(); } else if (e.key === 'Escape') close(); };
  const box = h('div.show', { role: 'dialog', 'aria-label': title || 'Lesson' }, h('header', name, btn('Close', close, 'sm', { icon: 'cross' })), stage, h('footer', btn('Back', back, '', { icon: 'left' }), where, btn('Next', fwd, 'go')));
  stage.addEventListener('click', e => { if (!slides[i].toy) fwd(); }); addEventListener('keydown', key); document.body.append(box); document.body.style.overflow = 'hidden'; box.requestFullscreen?.().catch(() => {}); draw();
}
