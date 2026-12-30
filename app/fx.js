// Sounds and confetti. Sounds are made on the spot, so there are no audio files.
import { h, icon } from './ui.js';
let audio = null;
export const muted = () => { try { return localStorage.getItem('mute') === '1'; } catch { return false; } };
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function notes(list, type = 'triangle', gain = .09) {
  if (muted()) return; try { audio ||= new AudioContext(); if (audio.state === 'suspended') audio.resume(); } catch { return; }
  for (const [f, at, len = .13] of list) { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len + .02); }
}
export const sound = {
  tap: () => notes([[520, 0, .05]], 'sine', .04), // the pitch climbs with the streak
  right: (run = 1) => { const k = 2 ** (Math.min(run - 1, 9) / 12); notes([[523 * k, 0], [659 * k, .08], [784 * k, .16, .24]]); },
  wrong: () => notes([[262, 0, .16], [220, .12, .24]], 'sine', .08),
  win: () => notes([[523, 0], [659, .1], [784, .2], [1047, .3, .5], [784, .42, .16], [1047, .54, .6]])
};
export function soundButton() {
  const b = h('button.orb', { type: 'button', onclick: () => { try { localStorage.setItem('mute', muted() ? '0' : '1'); } catch { /* private mode */ } draw(); sound.tap(); } });
  const draw = () => { b.replaceChildren(icon(muted() ? 'mute' : 'sound')); b.setAttribute('aria-label', muted() ? 'Turn sounds on' : 'Turn sounds off'); b.title = b.getAttribute('aria-label'); }; draw(); return b;
}
export function confetti(n = 90) {
  if (still()) return; const c = h('canvas', { class: 'confetti', 'aria-hidden': 'true' }); document.body.append(c); const k = Math.min(2, devicePixelRatio || 1), w = c.width = innerWidth * k, hh = c.height = innerHeight * k, g = c.getContext('2d');
  const colors = ['#ffc933', '#ff5a6e', '#6b3df5', '#2ec48d', '#ff8f3f', '#4be0d4', '#ff6fb1'], bits = Array.from({ length: n }, (_, i) => ({ x: w * (.5 + (Math.random() - .5) * .3), y: hh * .55, vx: (Math.random() - .5) * w * .022, vy: -hh * (.012 + Math.random() * .018), r: Math.random() * 6, s: (5 + Math.random() * 8) * k, c: colors[i % 7], o: i % 3 }));
  const start = performance.now(); let was = start;
  requestAnimationFrame(function step(now) { const dt = Math.min(3, (now - was) / 16.7); was = now; g.clearRect(0, 0, w, hh);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += hh * .0006 * dt; b.vx *= .985 ** dt; b.r += .12 * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.globalAlpha = Math.max(0, 1 - (now - start) / 2300); if (b.o === 0) { g.beginPath(); g.arc(0, 0, b.s / 2, 0, 7); g.fill(); } else g.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); g.restore(); }
    if (now - start < 2300) requestAnimationFrame(step); else c.remove(); });
}
