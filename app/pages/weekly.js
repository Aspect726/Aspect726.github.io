// The weekly reports: the list, and one report on paper with its editor.
import { h, m, icon, btn, link, head, stat, table, empty, day, fullDay, weekday, n, time, points, field, input, select, dialog, confirm, toast, pips } from '../ui.js';
import { columns, bars } from '../charts.js';
import { pct, settings } from '../learn.js';
import { buddySvg } from '../worlds.js';
import { SECTIONS, weeks, facts, layout, writing, askClaude, fromPaste, saveReport, saturday } from '../weekly.js';
import { addDays } from '../content/course.js';

export const weekName = first => { const last = addDays(first, 6); return first.slice(0, 7) === last.slice(0, 7) ? `${day(first)} to ${+last.slice(8)}` : `${day(first)} to ${day(last)}`; };
const longName = first => `${fullDay(first).replace(/,.*/, '')} to ${fullDay(addDays(first, 6))}`;
const editing = { on: false };

export function reportsPage(ctx) {
  const { store } = ctx, list = weeks(store).map(w => facts(store, w)), used = list.filter(f => !f.empty);
  return h('div.page', head('Weekly reports', 'One for every week, Saturday to Friday, with online and paper work together. Print them or save them as PDFs.', used.length > 1 ? link('Print every week', '#/reports/all', '', { icon: 'print' }) : null),
    used.length ? h('ul.list', list.map(f => { const say = writing(store, f.first), claude = say.some(w => w.by === 'Claude'), bits = [f.count && `${n(f.count, 'question')} online, ${pct(f.accuracy)} right`, f.paper.of ? `${n(f.paper.list.length, 'paper score')}, ${pct(f.paper.got / f.paper.of)}` : f.paper.list.length && 'paper work missing', f.test && `practice test, ${points(f.test.got)} of ${f.test.of}`].filter(Boolean);
      const inner = [h('span.grow', h('b', weekName(f.first), f.course && `, ${f.course.label.toLowerCase().replace('november', 'November')}`), h('span.soft', bits.join('. ') || (f.current ? 'Nothing yet this week.' : 'No work recorded.'))), f.current && h('span.tag', 'This week'), say.length ? h('span.tag.blue', claude ? 'Claude wrote on it' : 'Has your notes') : ''];
      return h('li', f.empty ? h('div.item', inner) : h('a.item', { href: `#/reports/${f.first}` }, inner, icon('right'))); })) : empty('The first report appears after the first question or score.'),
    h('section.panel', h('h2', 'How Claude writes on a report'), h('p', 'Ask in your Claude project, for example: “Write this week’s report, and focus on fractions.” The writing shows up here by itself.'), h('p.soft', { style: 'margin-top:8px' }, 'For any other chat, open a report and press “Ask Claude”. It copies the week for you to paste, and gives you a place to paste the answer.')));
}

// Paragraphs, lists, bold and fractions.
function prose(text) {
  const out = []; let list = null;
  for (const line of text.split('\n')) { const li = /^\s*[-•]\s+(.*)/.exec(line); if (li) { if (!list) out.push(list = h('ul')); list.append(m(li[1], 'li')); } else { list = null; if (line.trim()) out.push(m(line.replace(/^#+\s*/, ''), 'p')); } }
  return out;
}
const section = (name, ...kids) => h('section.rsec', name && h('h2', name), kids);
const draws = {
  numbers: f => h('div.stats', f.count ? [stat('Online questions', String(f.count), `${n(f.active, 'day')}${f.met ? `, goal met ${f.met === 1 ? 'once' : `${f.met} times`}` : ''}`), stat('Right online', pct(f.accuracy), f.prev ? `${pct(f.prev.accuracy)} the week of ${day(f.prev.first)}` : 'on the first try'), stat('Time online', time(f.sec), `${time(f.sec / f.count)} a question`)] : '', f.paper.of ? stat('Paper work', pct(f.paper.got / f.paper.of), `${points(f.paper.got)} of ${points(f.paper.of)} points${f.paper.missing ? `, ${f.paper.missing} missing` : ''}`) : '', f.test ? stat('Practice test', `${points(f.test.got)} of ${f.test.of}`, `${pct(f.test.got / f.test.of)} on ${f.test.questions} questions`) : ''),
  days: f => columns(f.days, { goal: f.goal, label: d => `${weekday(d.d)} ${+d.d.slice(8)}` }),
  paper: f => [f.packets && h('p', packetLine(f.packets)), f.paper.list.length ? table(['Date', 'What', { t: 'Score', n: 1 }, { t: 'Percent', n: 1 }], f.paper.list.map(x => [day(x.d), x.title, x.missing ? 'Missing' : `${points(x.score)} of ${points(x.max)}`, x.missing ? '' : pct(x.score / x.max)])) : ''],
  test: f => [h('p', h('b', `${points(f.test.got)} of ${f.test.of} points`), ` on ${n(f.test.questions, 'question')}.`, f.test.unchecked ? ` ${n(f.test.unchecked, 'score is', 'scores are')} not final yet.` : ''), bars(f.test.topics.map(t => ({ name: t.name, x: t.got / t.of, value: pct(t.got / t.of), note: `${points(t.got)} of ${t.of}` }))), f.test.causes.length ? h('p', 'Where points were lost: ', f.test.causes.map(c => `${c.name.toLowerCase()} (${points(c.points)})`).join(', '), '.') : ''],
  skills: f => table(['Skill', { t: 'Right', n: 1 }, { t: 'This week', n: 1 }, { t: 'Before', n: 1 }, 'Level'], f.skills.map(k => [k.name, `${k.right} of ${k.count}`, pct(k.right / k.count), k.before ? pct(k.before.right / k.before.count) : 'New', pips(k.level)])),
  mistakes: f => [h('ol.redo', f.wrong.slice(0, 8).map(w => h('li', h('p', w.question), h('p.soft', 'Answered ', h('b', w.answered), '. Correct answer: ', h('b', w.right), '.')))), f.wrong.length > 8 ? h('p.soft', `And ${f.wrong.length - 8} more on the website.`) : ''],
  next: f => h('ul.nexts', f.next.map(k => h('li', h('b', k.name), h('span.soft', k.why))))
};
const names = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;
const packetLine = p => [`${p.onTime} of ${n(p.of, 'packet')} finished on time.`, p.missed.length && `Missed: ${names(p.missed)}.`, p.owed.length && `Still to finish: ${names(p.owed)}.`, p.away.length && `Excused: ${names(p.away)}.`].filter(Boolean).join(' ');
const said = w => section(w.title, prose(w.text), w.bars && bars(w.bars.map(b => ({ name: b.name, x: b.value / 100, value: b.label || `${points(b.value)}%` }))), w.table && table(w.table.cols, w.table.rows.map(r => r.map(c => m(c)))), h('p.byline', w.by === 'Claude' ? `Written by Claude${w.edited ? ', edited by the teacher' : ''}` : `Written by ${w.by === 'Teacher' ? 'the teacher' : w.by}`));

function sheet(ctx, f, tools) {
  const { store } = ctx, { title, items } = layout(store, f), name = settings(store).name;
  return h('article.report', h('header.rtop', h('span.buddy', { svg: buddySvg('quad') }), h('div', h('p', `Weekly math report${name ? ` for ${name}` : ''}`), h('h1', title || (f.course ? `${f.course.label}: ${f.course.title}` : 'What happened this week')), h('p', longName(f.first), f.current ? ', so far' : ''))),
    f.empty && !items.length ? h('p', 'No work was recorded in this week.') : '',
    items.filter(x => tools || !x.hidden).map((x, i, l) => { const el = x.say ? said(x.say) : section(x.name, draws[x.id](f)); if (x.say) el.classList.add('said'); if (x.hidden) el.classList.add('off'); if (tools) el.prepend(tools(x, i, l.map(y => y.id))); return el; }),
    h('footer.rfoot', h('span', 'donteventry.me'), h('span', `Made ${fullDay(new Date().toLocaleDateString('en-CA'))}`)));
}
const frame = (title, bar, pages) => h('div.sheetview', { 'data-title': title }, h('div.sheetbar.noprint', bar), pages);
const printBtn = () => btn('Print or save as PDF', () => print(), 'go sm', { icon: 'print' });

export function allReports(ctx) {
  const list = weeks(ctx.store).map(w => facts(ctx.store, w)).filter(f => !f.empty).reverse();
  return frame('Weekly math reports', [h('a.btn.sm', { href: '#/reports' }, icon('left'), 'Back'), h('b', `${list.length} reports`), h('span.push'), printBtn()], list.map(f => sheet(ctx, f)));
}
export function reportPage(ctx, week) {
  const { store } = ctx, first = saturday(week), f = facts(store, first), id = `report:${first}`, list = weeks(store).filter(w => w === first || !facts(store, w).empty), at = list.indexOf(first), older = list[at + 1], newer = at > 0 ? list[at - 1] : null;
  const box = h('div'), page = patch => store.set(id, { d: first, ...patch }).then(draw);
  const tools = (x, i, ids) => h('div.rtools.noprint', h('b', x.say ? `${x.say.by === 'Claude' ? 'Claude’s writing' : 'Your writing'}` : x.name), x.hidden && h('span.tag', 'Hidden'), h('span.push'),
    btn('Up', () => move(ids, i, -1), 'sm', { disabled: !i }), btn('Down', () => move(ids, i, 1), 'sm', { disabled: i === ids.length - 1 }), x.say && btn('Edit', () => write(x.say), 'sm'), x.say && btn('Delete', async () => { if (await confirm('Delete this writing?', x.say.title || 'It cannot be brought back.', 'Delete', 'bad')) { await store.remove(x.id); draw(); } }, 'sm'),
    btn(x.hidden ? 'Show' : 'Hide', () => { const hide = store.get(id)?.hide || []; page({ hide: x.hidden ? hide.filter(k => k !== x.id) : [...hide, x.id] }); }, 'sm'));
  const move = (ids, i, by) => { const next = [...ids]; [next[i], next[i + by]] = [next[i + by], next[i]]; page({ order: next }); };
  const bar = h('div.sheetbar.noprint');
  function draw() {
    const y = scrollY;
    bar.replaceChildren(...[h('a.btn.sm', { href: '#/reports' }, icon('left'), 'Reports'), older && link('Week before', `#/reports/${older}`, 'quiet sm'), newer && link('Week after', `#/reports/${newer}`, 'quiet sm'), h('span.push'),
      editing.on && btn('Change the title', headline, 'sm'), editing.on && btn('Add writing', () => write(), 'sm', { icon: 'practice' }), btn(editing.on ? 'Done' : 'Edit', () => { editing.on = !editing.on; draw(); }, 'sm', { 'aria-pressed': String(editing.on) }), btn('Ask Claude', ask, 'sm'), printBtn()].filter(Boolean));
    box.replaceChildren(sheet(ctx, f, editing.on ? tools : null)); scrollTo(0, y);
  }
  function headline() {
    const t = input({ value: layout(store, f).title, maxlength: '160', placeholder: f.course ? `${f.course.label}: ${f.course.title}` : 'What happened this week' });
    dialog('Change the title', field('Title', t), close => [btn('Save', () => { page({ title: t.value.trim() }); close(); }, 'go'), btn('Cancel', close)]);
  }
  function write(w) {
    const t = input({ value: w?.title || '', maxlength: '120', placeholder: 'What went well' }), x = h('textarea', { rows: '9', maxlength: '6000', required: true }), where = select([['top', 'At the top'], ...SECTIONS.map(s => [s.id, `After “${s.name}”`])], 'top'); x.value = w?.text || '';
    dialog(w ? 'Edit writing' : 'Add writing', h('div.stack', field('Title', t), field('Text', x, 'Start a line with - for a list. Put ** on both sides of a word to make it bold. Write a fraction as {3/4}.'), !w && field('Where it goes', where)), close => [btn('Save', async () => {
      if (!x.value.trim()) { toast('Write something first.'); return; }
      await store.put(w ? { ...w, title: t.value.trim(), text: x.value.trim(), ...(w.by === 'Claude' ? { edited: true } : {}) } : { id: `say:${first}:t${Date.now().toString(36)}`, d: first, at: Date.now(), by: 'Teacher', title: t.value.trim(), text: x.value.trim(), after: where.value }); close(); draw();
    }, 'go'), btn('Cancel', close)]);
  }
  function ask() {
    const wish = h('textarea', { rows: '3', placeholder: 'Write a summary, what is going well, and what to work on next' }), back = h('textarea', { rows: '6', placeholder: 'Paste Claude’s answer here' });
    dialog('Ask Claude to write', h('div.stack', field('1. What should Claude write?', wish), h('div.row', btn('2. Copy this week for Claude', async () => { const text = askClaude(store, first, wish.value); try { await navigator.clipboard.writeText(text); toast('Copied. Paste it into a chat with Claude.'); } catch { back.value = text; back.select(); toast('Copying is blocked here, so the text is in the box below. Copy it from there.'); } }, ''), link('Open Claude', 'https://claude.ai/new', 'quiet', { target: '_blank', rel: 'noopener' })), field('3. Paste the answer', back, 'It is added to this report. You can edit, move or delete it after.')), close => [btn('Add to the report', async () => {
      try { await saveReport(store, fromPaste(back.value, first)); close(); toast('Claude’s writing is on the report.'); draw(); } catch (e) { toast(e.message); }
    }, 'go'), btn('Cancel', close)]);
  }
  draw(); const v = h('div.sheetview', { 'data-title': `Math report ${first} to ${f.last}` }, bar, box); return v;
}
