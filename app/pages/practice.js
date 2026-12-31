// The question screen, used for daily practice and for one skill at a time.
import { h, m, btn, icon, link, star } from '../ui.js';
import { make, grade, answersText } from '../math/questions.js';
import { plain } from '../math/core.js';
import { skillName } from '../content/skills.js';
import { settings, answersOn, dateOf, countPoints, skillStats, nextSkill, streak } from '../learn.js';
import { answerBoxes, scratch } from '../widgets.js';
import { buddy, starCount, WORLDS } from '../worlds.js';
import { sound, confetti, soundButton } from '../fx.js';
import { explorer } from '../explore.js';

export const steps = list => h('ol.work', list.map(t => h('li', m(t))));
const pick = list => list[Math.floor(Math.random() * list.length)];
const ASK = ['What is the question asking for?', 'Read it twice, then plan.', 'Try it on scratch paper first.', 'About how big should the answer be?'];
const YES = ['Correct!', 'Nice work!', 'You got it!', 'Exactly right!', 'Great thinking!'], RUN = { 3: '3 in a row!', 5: '5 in a row! You are on fire!', 10: '10 in a row! Amazing!', 15: '15 in a row! Unstoppable!', 20: '20 in a row! Legendary!' };
// Steps that open one at a time, so there is time to think about each.
function walk(list, answer) {
  const w = steps(list), li = [...w.children]; let k = 1; const end = h('p.answerline', 'Answer: ', h('b', m(answer))), more = btn('Next step', () => { k++; show(); sound.tap(); }, 'sm');
  const show = () => { li.forEach((e, i) => { e.hidden = i >= k; }); end.hidden = more.wasHidden = k < li.length; more.hidden = k >= li.length; }; show(); return h('div.stack.tight', w, end, h('div', more));
}

// opts: {title, back, pick(history) → {skill, level}, daily}
export function practice(ctx, opts) {
  const { store } = ctx, page = h('div.play'), recent = []; let right = 0, done = 0, run = 0, best = 0, tool = '', keys = null, earned = 0; const startStars = starCount(store);
  const s = settings(store), count = () => answersOn(store, dateOf()).length;
  const trail = h('div.trail'), flame = h('span.combo', { hidden: true }), top = h('header.playtop', h('a.orb', { href: opts.back, 'aria-label': 'Stop practicing', title: 'Stop' }, icon('cross')), trail, flame, soundButton()), body = h('main.stage', { id: 'main', tabindex: '-1' }), foot = h('footer.playfoot');
  page.append(h('h1.sr', opts.title), top, body, foot);
  addEventListener('keydown', function on(e) { if (page.isConnected) keys?.(e); else removeEventListener('keydown', on); });
  function drawTop(mood = 'idle') {
    const c = count(), goal = s.goal, x = Math.min(1, c / goal);
    trail.replaceChildren(h('div.track', { role: 'img', 'aria-label': `${c} of ${goal} questions today` }, h('i', { style: `width:${x * 100}%` }), [.25, .5, .75, 1].map(v => h('b', { class: x >= v ? 'on' : '', style: `left:${v * 100}%` }, star(x >= v))), h('span.rider', { style: `left:${x * 100}%` }, buddy(store, mood))), h('span.num.trailcount', c > goal ? `${c} today` : `${c} of ${goal}`));
    flame.hidden = run < 2; flame.replaceChildren(icon('flame'), String(run)); flame.title = `${run} in a row`;
  }
  function next() {
    const p = opts.pick(recent), q = make(p.skill, p.level, `${Date.now()}-${Math.random()}`); recent.push(p.skill);
    let hints = 0, saved = false, tries = 0, finished = false; const began = Date.now(), hintBox = h('div.hints', { 'aria-live': 'polite' }), side = h('div.toolbox');
    const parts = q.fields.length, helper = h('span.buddy'), mood = v => helper.replaceChildren(...buddy(store, v).childNodes), tip = h('p.tip', parts > 1 ? `This one needs ${parts} answers.` : pick(q.fields[0].type === 'num' ? ASK : ASK.slice(0, 2))); mood('idle');
    const say = h('div.asker', helper, h('div.talk', tip, hintBox)), boxes = answerBoxes(q, () => finished ? next() : check()); keys = boxes.keys;
    const save = ok => { if (saved) return null; saved = true; done++; if (ok) { right++; run++; best = Math.max(best, run); } else run = 0;
      const at = Date.now(), d = dateOf(at), before = count(); store.put({ id: `a:${at.toString(36)}${Math.random().toString(36).slice(2, 6)}`, at, d, skill: q.skill, level: q.level, x: plain(q.text), g: boxes.given(), r: plain(answersText(q)), ok, sec: Math.min(1800, Math.round((at - began) / 1000)), ...(hints ? { hint: hints } : {}), src: opts.daily ? 'daily' : 'skill', ...(q.fig ? { seed: q.seed, which: q.which } : {}) });
      const c = count(), got = countPoints(store, d); earned += got; drawTop(ok ? 'happy' : 'oops');
      return { points: got, goal: before < s.goal && c >= s.goal, quarter: [.25, .5, .75].some(v => before < s.goal * v && c >= s.goal * v) }; };
    // The bar at the bottom: what happened, and what to do next.
    const bar = (kind, mood0, title, detail, ...acts) => { mood(mood0); tip.hidden = true; foot.className = `playfoot ${kind}`; foot.replaceChildren(h('div.footin', { role: 'status' }, buddy(store, mood0, 'big'), h('div.say', h('h2', title), detail), h('div.row.acts', acts))); };
    const idle = () => { mood(hints ? 'think' : 'idle'); foot.className = 'playfoot'; foot.replaceChildren(h('div.footin', h('div.row.tools', hints < q.hints.length && btn(hints ? 'Another hint' : 'Hint', () => { tip.hidden = true; hintBox.append(h('div.bubble', h('p', m(q.hints[hints++])))); hintBox.lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); sound.tap(); idle(); }, '', { icon: 'hint' }), toolButton('Scratch paper', 'paper', 'pencil'), toolButton('Play with it', 'toy', 'toy')), btn('Check', check, 'go big'))); };
    const toolButton = (name, id, ic) => { const b = btn(h('span.lbl', name), () => { tool = tool === id ? '' : id; showTool(); idle(); }, tool === id ? 'on' : '', { icon: ic, 'aria-pressed': String(tool === id) }); b.setAttribute('aria-label', name); return b; };
    const showTool = () => { side.replaceChildren(...(tool === 'paper' ? [scratch()] : tool === 'toy' ? [explorer(q.skill, store)] : [])); card.classList.toggle('open', Boolean(tool)); if (tool) side.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    const finish = () => { finished = true; boxes.lock(true); };
    const nextBtn = () => btn('Next', next, 'go big'), lesson = () => h('a', { href: `#/skill/${q.skill}` }, 'See the lesson');
    const focus = () => foot.querySelector('.go')?.focus({ preventScroll: true });
    function teach(title, say) { finish(); drawTop('think'); bar('teach', 'think', title, h('div.stack.tight', say && h('p', m(say)), walk(q.steps, answersText(q)), h('p.small', lesson())), nextBtn()); focus(); }
    function check() {
      const res = grade(q, boxes.read());
      if (res.retry) { if (!res.fields.some(f => f.state === 'unreadable')) boxes.mark(res); hintBox.querySelector('.retry')?.remove(); tip.hidden = true; mood('think'); hintBox.append(h('div.bubble.retry', h('p', m(res.say)))); hintBox.lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
      hintBox.querySelector('.retry')?.remove(); boxes.mark(res); tries++; const first = !saved, news = save(res.ok);
      if (res.ok) { finish(); card.classList.add('won'); sound.right(first ? run : 1);
        const extra = [news?.goal && 'You met today’s goal!', news?.quarter && 'Checkpoint reached!', news?.points && (news.points === 1 ? 'You earned a point!' : `You earned ${news.points} points!`)].filter(Boolean);
        if (extra.length || RUN[run]) { confetti(news?.goal ? 160 : 70); if (extra.length) sound.win(); }
        bar('good', 'happy', first ? RUN[run] || pick(YES) : 'You fixed it!', h('div.stack.tight', extra.map(t => h('p', h('b', t))), h('details', h('summary', 'See the steps'), steps(q.steps))), nextBtn()); focus(); return; }
      sound.wrong(); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
      if (tries > 1) return teach('Let’s work it out together', '');
      bar('no', 'oops', 'Not quite. Try once more!', h('p', m(res.say || q.hints[0] || 'Check each step once more.')), btn('Show me how', () => teach('Here is how it works', '')), btn('Try again', () => { idle(); drawTop(); boxes.focus(); }, 'go big')); focus();
    }
    const split = q.fields.some(f => f.type !== 'choice') || q.fig, card = h('section.qcard', { class: split ? 'split' : '' }, h('div.qleft', h('div.row.between.qmeta', h('a.tag.blue', { href: `#/skill/${q.skill}` }, skillName(q.skill)), h('span.lvl', { role: 'img', 'aria-label': `Level ${q.level} of 3` }, [1, 2, 3].map(i => h('i', { class: i <= q.level ? 'on' : '' })))), h('div.q', { math: q.text }), q.fig && q.skill !== 'reflect' && h('div.qfig', { svg: q.fig }), say), boxes.el, side);
    body.replaceChildren(card); idle(); drawTop(); if (tool) showTool(); body.scrollTo?.(0, 0); scrollTo(0, 0); if (matchMedia('(hover:hover)').matches) boxes.focus(); page.current = q;
    link2stop();
  }
  // Leaving after some work shows how it went first.
  function link2stop() { const x = top.firstChild; x.onclick = e => { if (done) { e.preventDefault(); stop(); } }; }
  function stop() {
    ctx.sync?.now(); keys = null; const c = count(), left = Math.max(0, s.goal - c), stars = starCount(store), opened = WORLDS.filter(w => w.need > startStars && w.need <= stars), soon = WORLDS.find(w => w.need > stars);
    top.firstChild.onclick = null; foot.className = 'playfoot'; foot.replaceChildren(h('div.footin.end', link('Done', opts.back, 'big'), btn('Keep going', next, 'go big')));
    body.replaceChildren(h('section.qcard.finish', buddy(store, 'happy', 'huge'), h('h2', left ? 'Good work!' : 'You did it! Goal met!'), h('p.soft', left ? `${left} more to reach today’s goal.` : `You answered ${c} questions today.`),
      h('div.tally', h('div', h('b', `${right} of ${done}`), 'right this time'), h('div', h('b', `+${right}`), 'stars'), h('div', h('b', String(best)), 'best run'), h('div', h('b', String(streak(store))), streak(store) === 1 ? 'day in a row' : 'days in a row')),
      earned ? h('p', h('b', `You earned ${earned === 1 ? 'a point' : `${earned} points`} for prizes.`)) : '', opened.map(w => h('p.unlock', star(), `New world unlocked: ${w.name}! `, h('a', { href: '#/rewards' }, 'Go there'))), !opened.length && soon ? h('p.soft', `${soon.need - stars} more stars unlock ${soon.name}.`) : ''));
    drawTop('happy'); if (!left || opened.length) { confetti(160); sound.win(); }
  }
  next(); return page;
}
export const dailyPractice = ctx => practice(ctx, { title: 'Daily practice', back: '#/', daily: true, pick: recent => { const skill = nextSkill(ctx.store, { recent }); return { skill, level: skillStats(ctx.store, skill).level }; } });
export const skillPractice = (ctx, skill, level) => practice(ctx, { title: skillName(skill), back: `#/skill/${skill}`, pick: () => ({ skill, level: +level || skillStats(ctx.store, skill).level }) });
