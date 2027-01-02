// Keeps track of the paper packets: what is due, what is finished, what he owes,
// and what happens after a miss.
//   packet:j1d2  {done: date he finished, checked: date the teacher checked it, miss: true, away: true}
//   score:j1d2   the score, when there is one
// A packet is due by the end of its day. The teacher confirms every miss, so a
// late check never costs points by mistake.
import { WEEKS, DAYS, dayTopic, addDays } from './content/course.js';
import { plan, settings, dateOf } from './learn.js';

export const isPacket = (w, d) => d > 1 && d !== w.test;
export function packets(store, date = dateOf()) {
  const dates = plan(settings(store));
  return WEEKS.flatMap(w => DAYS.map((name, d) => ({ w, d, name })).filter(x => isPacket(x.w, x.d)).map(({ w, d, name }) => {
    const id = `${w.tag}d${d}`, due = addDays(dates[w.n].first, d), row = store.get(`packet:${id}`) || {}, sc = store.get(`score:${id}`), score = sc && !sc.missing ? sc : null;
    const finished = row.done || row.checked || score?.d || null, checked = Boolean(row.checked || score);
    const state = row.away && !finished ? 'away' : checked ? 'checked' : finished ? 'done' : due > date ? 'later' : due === date ? 'today' : 'owed';
    return { id, week: w.n, tag: w.tag, d, name, due, title: dayTopic(w, d).title, state, miss: Boolean(row.miss), away: Boolean(row.away), late: Boolean(finished && finished > due), finished, score, asked: row.miss != null || row.away };
  }));
}
export const SAY = { away: 'Excused', checked: 'Checked', done: 'Finished', later: 'Coming up', today: 'Due today', owed: 'Still owed' };
// Owed packets come first, oldest at the top. He never does more than two in one day.
export const owed = list => list.filter(p => p.state === 'owed');
export const dueToday = (list, date = dateOf()) => list.find(p => p.due === date);
// Days that passed without a finished packet, or with a late one, that the teacher has not decided about.
export const undecided = list => list.filter(p => !p.asked && (p.state === 'owed' || p.late));
const ledger = id => `ledger:miss-${id}`;
export async function setMiss(store, p, miss) {
  const cost = settings(store).missCost; await store.set(`packet:${p.id}`, { miss, away: false });
  if (miss && cost > 0) await store.put({ id: ledger(p.id), points: -cost, why: `Missed packet: ${p.name}, week ${p.week}`, d: dateOf() }); else if (store.get(ledger(p.id))) await store.remove(ledger(p.id));
}
// Sick or away: no points lost, and it no longer counts as owed.
export async function setAway(store, p) { await store.set(`packet:${p.id}`, { miss: false, away: true }); if (store.get(ledger(p.id))) await store.remove(ledger(p.id)); }
export async function clearPacket(store, p) { await store.remove(`packet:${p.id}`); if (store.get(ledger(p.id))) await store.remove(ledger(p.id)); }
export const finish = (store, p, date = dateOf()) => store.set(`packet:${p.id}`, { done: date });
// Weeks with enough misses for a note home that has not been sent yet.
export function notesToSend(store, list) {
  const after = settings(store).momAfter; if (!after) return [];
  return WEEKS.filter(w => { const n = list.filter(p => p.week === w.n && p.miss).length; return n >= after && (store.get(`week:${w.tag}`)?.toldAt || 0) < n; });
}
const join = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;
// The note says what he owes and when he will finish. It never names him, so it is safe to keep.
export function note(list, w, date = dateOf()) {
  const mine = list.filter(p => p.week === w.n && p.miss), open = owed(list), by = addDays(date, Math.max(1, open.length)), dayName = new Date(`${by}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
  return `Hi! A quick note about math. He missed ${mine.length} packets this week: ${join(mine.map(p => p.name))}.\n\n${open.length ? `He still owes ${open.length === 1 ? 'one packet' : `${open.length} packets`}: ${join(open.map(p => `${p.name} (${p.title})`))}. He will do one of them each day, before that day’s packet, and be caught up by ${dayName}.` : 'He has finished all of them now, so he is caught up.'}\n\nEach packet takes about 30 minutes. It would help a lot if it is done before any screen time. Thank you!`;
}
// One week in a sentence, for the weekly report.
export function weekSummary(store, n, date = dateOf()) {
  const l = packets(store, date).filter(p => p.week === n && p.due <= date); if (!l.length) return null;
  const names = f => l.filter(f).map(p => p.name);
  return { of: l.length, onTime: l.filter(p => p.finished && !p.miss && (!p.late || p.asked)).length, missed: names(p => p.miss), away: names(p => p.state === 'away'), owed: names(p => p.state === 'owed') };
}
