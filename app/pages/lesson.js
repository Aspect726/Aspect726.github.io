// A lesson page for one skill.
import { h, m, btn, icon, link, head, pips } from '../ui.js';
import { LESSONS } from '../content/lessons.js';
import { skill, topicOf } from '../content/skills.js';
import { make, answersText } from '../math/questions.js';
import { skillStats, STATES } from '../learn.js';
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
  const go = teacher ? [link('Make a sheet', `#/print/${id}`, '', { icon: 'print' })] : [link('Practice this', `#/practice/${id}`, 'go')];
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
