// The illustrated worlds behind the pages, and the buddies. All of it is drawn
// here in code, so there are no picture files to load.
import { h } from './ui.js';
import { rng } from './math/core.js';
import { answers } from './learn.js';

const W = 1600, H = 900;
const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const sky = (id, stops) => `<defs>${grad(id, stops)}</defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
// Rolling ground made of two waves.
function land(y, amp, len, shift, fill) { let d = `M0 ${H}`; for (let x = 0; x <= W; x += 20) d += `L${x} ${(y - amp * Math.sin((x + shift) / len) - amp * .45 * Math.sin((x + shift) / (len * .43))).toFixed(1)}`; return `<path d="${d}L${W} ${H}Z" fill="${fill}"/>`; }
const at = (x, y, k, body, cls = '') => `<g transform="translate(${x} ${y}) scale(${k})"><g class="${cls}">${body}</g></g>`;
function stars(n, seed, low = 560) { const r = rng(seed); let b = ''; for (let i = 0; i < n; i++) b += `<circle class="tw t${i % 4}" cx="${r.int(0, W)}" cy="${r.int(0, low)}" r="${(r.next() * 2 + .8).toFixed(1)}" fill="#fff"/>`; return b; }
const cloud = (f, o) => `<g fill="${f}" opacity="${o}"><ellipse rx="90" ry="26"/><circle cx="-34" cy="-18" r="30"/><circle cx="14" cy="-30" r="40"/><circle cx="52" cy="-12" r="26"/></g>`;

function space() {
  const planet = '<defs><clipPath id="sp-c"><circle r="120"/></clipPath></defs><circle r="120" fill="#ff9d5c"/><g clip-path="url(#sp-c)"><path d="M-130-50q130 40 260-10v34q-130 50-260 10zM-130 30q130 40 260-10v24q-130 50-260 14z" fill="#ff7a59"/><circle cx="60" cy="20" r="150" fill="none" stroke="#7a1f6b" stroke-opacity=".28" stroke-width="90"/></g><path d="M-112-40C-250 20-190 70 0 34S250-90 108-52" fill="none" stroke="#ffd98a" stroke-width="16" stroke-linecap="round"/>';
  const rocket = '<path class="flame" d="M-20 78q20 70 40 0z" fill="#ffd23f"/><path class="flame" d="M-11 78q11 40 22 0z" fill="#fff"/><path d="M-34 40l-28 42 34-8zM34 40l28 42-34-8z" fill="#ff5a6e"/><path d="M0-90C46-40 40 40 26 80h-52C-40 40-46-40 0-90z" fill="#fff"/><path d="M0-90c18 20 28 40 32 58h-64c4-18 14-38 32-58z" fill="#ff5a6e"/><circle cy="-4" r="18" fill="#4be0d4" stroke="#33205f" stroke-width="7"/><path d="M-27 74h54v10h-54z" fill="#33205f"/>';
  return sky('sp', [[0, '#1c0b4f'], [.45, '#4a1a9e'], [.8, '#a63bc4'], [1, '#ff7eb3']]) + stars(110, 'space', 700) + at(1290, 220, 1.15, planet, 'float') + `<circle cx="215" cy="560" r="62" fill="#7de3c8"/><circle cx="195" cy="545" r="13" fill="#54c2a5"/><circle cx="236" cy="578" r="18" fill="#54c2a5"/><circle cx="222" cy="530" r="7" fill="#54c2a5"/>` + at(1150, 600, .95, `<g transform="rotate(28)">${rocket}</g>`, 'float slow') + '<g class="shoot"><path d="M420 110l150-54" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>' + land(770, 34, 210, 0, '#5a2391') + land(835, 24, 150, 300, '#33135f') + '<g fill="#2a0f50"><ellipse cx="380" cy="862" rx="70" ry="13"/><ellipse cx="930" cy="872" rx="100" ry="14"/><ellipse cx="1390" cy="858" rx="60" ry="11"/></g>';
}
function jungle() {
  const palm = '<path d="M-9 0C-2-90 8-170 24-250l16 4C28-170 16-90 16 0z" fill="#6b3f22"/><g fill="#17803d"><path d="M32-250c-60-50-130-30-160 24 60-24 110-24 160-24zM32-250c-30-70-100-90-150-66 60 6 110 26 150 66zM32-250c40-64 110-70 156-36-60-4-116 10-156 36zM32-250c60-26 130 6 146 66-46-40-96-60-146-66z"/></g><g fill="#0f5f31"><path d="M32-250c-46-16-90 20-96 74 30-40 60-62 96-74zM32-250c36-4 66 40 60 92-14-42-34-72-60-92z"/></g>';
  const dino = '<path d="M-190 70C-250 60-310 20-350-24c40 86 90 134 170 140z" fill="#7cc142"/><path d="M-200 90C-200-20-90-60 0-50 60-46 90-90 96-170c4-60 40-90 92-84 46 6 62 40 50 62-12 20-50 20-74 16C150-70 130 60 60 110z" fill="#8fd64f"/><path d="M-120 100C-60 120 20 118 60 104 90 60 110 10 124-50 90 30 10 70-120 60z" fill="#c9f08a"/><path d="M-150 80h54v96h-54zM-10 90h54v86h-54z" fill="#7cc142"/><path d="M-100 84h48v96h-48zM40 80h46v96H40z" fill="#8fd64f"/><g fill="#5fa630"><circle cx="-110" cy="-10" r="13"/><circle cx="-60" cy="-26" r="10"/><circle cx="-20" cy="-8" r="14"/><circle cx="-150" cy="30" r="9"/></g><circle cx="186" cy="-222" r="8" fill="#21351a"/><circle cx="189" cy="-225" r="2.600" fill="#fff"/><path d="M196-190q20 8 36-6" stroke="#21351a" stroke-width="4" fill="none" stroke-linecap="round"/>';
  const fern = f => `<g fill="${f}"><path d="M0 0C-20-70-90-110-150-90-90-80-40-50 0 0zM0 0C-8-90-50-150-100-170-60-120-20-70 0 0zM0 0C0-100 20-160 50-200 50-130 30-60 0 0zM0 0C20-70 80-120 150-110 90-90 40-50 0 0z"/></g>`;
  return sky('ju', [[0, '#0c5a55'], [.4, '#1f9a74'], [.72, '#a9dd6a'], [1, '#fff0a0']]) + '<circle cx="1180" cy="330" r="96" fill="#fff3a6"/><circle cx="1180" cy="330" r="140" fill="#fff3a6" opacity=".25"/>' + '<path d="M300 660 500 330q30-20 60 0L790 660z" fill="#2f7f68"/><path d="M500 330q30-20 60 0l26 40q-24 22-42 0-20 26-40 2-14 12-26-4z" fill="#ff8a4c"/><path class="flame" d="M505 322q24-60 50 0-26-14-50 0z" fill="#ffc24b"/>' + at(520, 200, 1.1, cloud('#ffffff', .35), 'drift') + at(1010, 150, .8, cloud('#ffffff', .3), 'drift slow') + land(650, 40, 260, 200, '#3fa65b') + at(1190, 640, .82, dino, 'nod') + land(745, 30, 200, 700, '#23803f') + at(130, 800, 1.35, palm, 'sway') + at(1510, 800, 1.2, palm, 'sway') + land(825, 20, 170, 100, '#0f5b30') + at(330, 890, .8, fern('#0a4425'), 'sway') + at(1010, 895, .7, fern('#0a4425'), 'sway') + at(1400, 900, .9, fern('#0a4425'), 'sway');
}
function reef() {
  const fish = (a, b) => `<path d="M-46 0C-20-34 34-34 60 0 34 34-20 34-46 0z" fill="${a}"/><path d="M-40 0l-34-26v52z" fill="${b}"/><path d="M4-27q14 27 0 54h16q14-27 0-54z" fill="${b}"/><circle cx="40" cy="-6" r="6" fill="#fff"/><circle cx="42" cy="-6" r="3" fill="#123"/>`;
  const coral = f => `<g stroke="${f}" stroke-width="24" stroke-linecap="round" fill="none"><path d="M0 0v-120M0-50q-50-10-50-70M0-70q50-10 50-80M-50-90q-24-10-24-40M0-120q-22-20-20-50"/></g>`;
  const weed = f => `<path d="M0 0C-30-60 30-110 0-180-24-120-40-60-20 0z" fill="${f}"/><path d="M26 0C0-50 56-80 34-140 10-90 0-40 10 0z" fill="${f}"/>`;
  const jelly = '<path d="M-60 0C-60-80 60-80 60 0 40 12 20 0 0 10-20 0-40 12-60 0z" fill="#ffb3e6" opacity=".9"/><g stroke="#ffb3e6" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"><path d="M-36 8q-16 36 0 70t0 50M-10 10q16 36 0 74t0 60M16 8q-14 36 2 66t0 54M40 6q14 34 0 66"/></g><circle cx="-16" cy="-22" r="5" fill="#5b1c57"/><circle cx="16" cy="-22" r="5" fill="#5b1c57"/><path d="M-7-12q7 7 14 0" stroke="#5b1c57" stroke-width="3" fill="none"/>';
  let bub = ''; const r = rng('reef'); for (let i = 0; i < 26; i++) bub += `<circle class="rise t${i % 4}" cx="${r.int(40, 1560)}" cy="${r.int(250, 860)}" r="${r.int(4, 13)}" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
  return sky('re', [[0, '#12a3a8'], [.35, '#087c8c'], [.75, '#075a75'], [1, '#063d5a']]) + '<g fill="#d8fff4" opacity=".13"><path d="M180-20h150L120 900h-300zM560-20h90l-60 920h-240zM980-20h130l160 920h-260zM1330-20h90l320 920h-240z"/></g>' + at(330, 300, 1.2, jelly, 'float') + at(1330, 250, 1.1, fish('#ffd23f', '#ff8f3f'), 'swim') + at(1190, 380, .75, fish('#ff7b9c', '#fff'), 'swim slow') + at(1430, 420, .65, fish('#ff7b9c', '#fff'), 'swim') + at(700, 200, .7, fish('#b58cff', '#6b3df5'), 'swim slow') + land(735, 32, 230, 0, '#0b6a78') + at(180, 830, 1.2, coral('#ff6f91')) + at(1440, 840, 1.35, coral('#ff9f45')) + at(1240, 860, .8, coral('#c77dff')) + at(420, 860, .75, coral('#ffd23f')) + at(300, 850, 1, weed('#2ec48d'), 'sway') + at(1560, 860, 1.2, weed('#2ec48d'), 'sway') + at(1080, 870, .9, weed('#1fa87a'), 'sway') + land(838, 16, 180, 0, '#f1d59a') + bub;
}
function canyon() {
  const cactus = '<g stroke="#2f7a4d" stroke-width="30" stroke-linecap="round" fill="none"><path d="M0 0v-150M0-60h-46v-50M0-40h46v-60"/></g>';
  const mesa = (f, g) => `<path d="M-170 0-130-190H120L170 0z" fill="${f}"/><path d="M-138-150H128l6 26H-142zM-154-80H144l8 26H-160z" fill="${g}"/>`;
  return sky('ca', [[0, '#5c1549'], [.38, '#b8324f'], [.68, '#ff7d3b'], [1, '#ffd166']]) + stars(30, 'canyon', 200) + '<circle cx="1100" cy="470" r="150" fill="#ffe08a"/><circle cx="1100" cy="470" r="205" fill="#ffe08a" opacity=".22"/>' + at(360, 210, 1.3, cloud('#ffd6aa', .35), 'drift') + at(1330, 170, 1, cloud('#ffd6aa', .3), 'drift slow') + at(420, 690, 1.6, mesa('#a8364a', '#c2464d')) + at(1330, 690, 1.35, mesa('#a8364a', '#c2464d')) + land(690, 26, 260, 90, '#8a2946') + at(110, 750, 1.25, mesa('#7a2040', '#933049')) + at(1540, 760, 1.3, mesa('#7a2040', '#933049')) + land(765, 24, 190, 0, '#66183a') + '<path class="glow" d="M700 900c40-50-30-70 20-110s70-40 60-66c50 26 40 60 0 84s20 50 0 92z" fill="#ff9b2f"/><path class="glow" d="M722 900c26-46-20-66 18-98 40-30 40-40 44-54 20 26-4 48-26 64-26 20 14 50-4 88z" fill="#ffe08a"/>' + at(250, 860, 1, cactus) + at(1330, 865, .8, cactus) + land(858, 12, 150, 500, '#3f0f2b');
}
function city() {
  const r = rng('city'), block = (y, lo, hi, fill, lit, seed) => { let b = '', x = -10; while (x < W) { const w = r.int(70, 130), t = y - r.int(lo, hi); b += `<path d="M${x} ${t}h${w}V900h-${w}z" fill="${fill}"/>`; if (r.next() < .35) b += `<path d="M${x + w / 2 - 2} ${t - 46}h4v46h-4z" fill="${fill}"/><circle class="tw t${x % 4 < 0 ? 0 : x % 4}" cx="${x + w / 2}" cy="${t - 48}" r="5" fill="#ff5a8a"/>`; for (let yy = t + 18; yy < 880; yy += 30) for (let xx = x + 14; xx < x + w - 16; xx += 24) if (r.next() < .42) b += `<path d="M${xx} ${yy}h11v14h-11z" fill="${r.pick(lit)}"/>`; x += w + r.int(0, 10); } return b; };
  let sun = ''; for (let i = 0; i < 6; i++) sun += `<path d="M590 ${452 + i * 34}h420v${6 + i * 3}h-420z" fill="#c8329b"/>`;
  return sky('ci', [[0, '#17093f'], [.4, '#4c1390'], [.7, '#c8329b'], [1, '#ff9a5a']]) + stars(80, 'city', 420) + `<defs>${grad('ci-s', [[0, '#ffe66b'], [1, '#ff4f8b']])}<clipPath id="ci-c"><circle cx="800" cy="430" r="200"/></clipPath></defs><circle cx="800" cy="430" r="200" fill="url(#ci-s)"/><g clip-path="url(#ci-c)">${sun}</g>` + `<g opacity=".75">${block(720, 90, 300, '#4a1480', ['#ff8fd0', '#8a4fd0'])}</g>` + block(850, 60, 330, '#210a4a', ['#ffd86b', '#5ff0e0', '#ff7ac0']) + at(1240, 230, 1, '<path d="M-60 0h120l-20 22h-80z" fill="#d9c8ff"/><path d="M-30 0q30-46 60 0z" fill="#5ff0e0"/><g class="tw"><circle cx="-36" cy="10" r="5" fill="#ff5a8a"/><circle cy="10" r="5" fill="#ffd86b"/><circle cx="36" cy="10" r="5" fill="#ff5a8a"/></g>', 'float') + '<path d="M0 866h1600v34H0z" fill="#12052e"/><path d="M0 880h1600" stroke="#ffd86b" stroke-width="4" stroke-dasharray="50 36"/>';
}
function arctic() {
  const tree = '<path d="M0-190l52 74h-28l44 60H34l46 62H-80l46-62h-34l44-60h-28z" fill="#0f4a5c"/><path d="M0-190l26 37q-26 14-52 0zM-46-84q24 18 46 2 24 16 44-2l24 28q-60 24-136 0z" fill="#e8fbff"/>';
  const penguin = '<ellipse cy="-46" rx="38" ry="52" fill="#1d2548"/><ellipse cy="-38" rx="25" ry="40" fill="#fff"/><circle cx="-10" cy="-70" r="5" fill="#1d2548"/><circle cx="10" cy="-70" r="5" fill="#1d2548"/><path d="M-8-62h16l-8 11z" fill="#ffa62b"/><path d="M-24 2h20v7h-26zM4 2h20l6 7H4z" fill="#ffa62b"/><path d="M-34-26h68v12h-68z" fill="#ff5a6e"/><path d="M12-22h14v34H12z" fill="#ff5a6e"/>';
  return sky('ar', [[0, '#0a1440'], [.5, '#1a3f7a'], [.8, '#3fa0a8'], [1, '#c9f7ea']]) + stars(90, 'arctic', 480) + `<defs>${grad('ar-a', [[0, '#5cffc1', 0], [.5, '#5cffc1', .75], [1, '#5cffc1', 0]])}${grad('ar-b', [[0, '#c77dff', 0], [.5, '#c77dff', .7], [1, '#c77dff', 0]])}</defs><g class="aur"><path d="M-40 330C200 130 420 420 700 250s520-160 960-40v190C1300 260 1000 330 720 430S260 330-40 500z" fill="url(#ar-a)"/></g><g class="aur b"><path d="M-40 210C300 40 520 260 860 130s560-20 800-70v150C1300 210 1100 190 860 290S300 200-40 360z" fill="url(#ar-b)"/></g>` + '<path d="M120 700 380 400l90 90 130-150 330 360z" fill="#2b5b8c"/><path d="M380 400l90 90 130-150 90 100-60-14-50 54-44-50-50 70-40-50-52 20-40-4z" fill="#eafcff"/><path d="M900 700l250-270 100 100 90-90 270 260z" fill="#244f7e"/><path d="M1150 430l100 100 90-90 70 68-60-10-40 40-54-40-50 50-60-60-60 16z" fill="#eafcff"/>' + land(690, 26, 240, 60, '#bfe9f5') + at(170, 800, 1.1, tree) + at(330, 780, .8, tree) + at(1450, 800, 1.25, tree) + at(1290, 775, .75, tree) + land(785, 22, 210, 500, '#e6fbff') + at(1080, 850, 1.1, penguin, 'hop') + at(1170, 862, .8, penguin, 'hop slow') + land(866, 10, 160, 0, '#fff');
}
// A sunny day. It is the first world, bright and calm enough to work in front of.
function meadow() {
  const tree = (f, g) => `<path d="M-9 0h18l-4-70h-10z" fill="#a9795a"/><circle cx="-30" cy="-92" r="38" fill="${f}"/><circle cx="30" cy="-92" r="38" fill="${f}"/><circle cy="-128" r="46" fill="${f}"/><circle cx="-10" cy="-138" r="24" fill="${g}"/>`;
  const balloon = '<path d="M0-110c62 0 92 44 92 88 0 50-52 84-70 116h-44C-40 62-92 28-92-22c0-44 30-88 92-88z" fill="#ed927f"/><path d="M0-110c26 0 40 44 40 88 0 50-24 84-30 116h-20c-6-32-30-66-30-116 0-44 14-88 40-88z" fill="#faebc2"/><path d="M-20 94l6 34M20 94l-6 34" stroke="#8a6248" stroke-width="3"/><rect x="-19" y="126" width="38" height="28" rx="6" fill="#b98a63"/>';
  const flower = f => `<path d="M0 0v-26" stroke="#5fa86a" stroke-width="4"/><g fill="${f}"><circle cx="-7" cy="-33" r="7"/><circle cx="7" cy="-33" r="7"/><circle cy="-41" r="7"/><circle cy="-26" r="7"/></g><circle cy="-33" r="5" fill="#fff4cf"/>`;
  let bloom = ''; const r = rng('meadow'), hue = ['#b6a2df', '#ed927f', '#f3ce70', '#7399ec', '#fff']; for (let i = 0; i < 34; i++) bloom += at(r.int(10, 1590), r.int(840, 898), r.int(6, 11) / 10, flower(r.pick(hue)));
  return sky('me', [[0, '#a9d8f7'], [.55, '#dff1fb'], [.85, '#fdf6e0']]) + '<circle cx="1330" cy="170" r="150" fill="#ffe9a3" opacity=".45"/><circle cx="1330" cy="170" r="88" fill="#ffd86b"/>' + at(330, 190, 1.4, cloud('#ffffff', .95), 'drift') + at(860, 120, 1, cloud('#ffffff', .85), 'drift slow') + at(1180, 330, .8, cloud('#ffffff', .8), 'drift') + at(1450, 430, .85, balloon, 'float slow') + at(560, 360, .42, balloon, 'float') + land(660, 40, 280, 100, '#c6e6b4') + at(240, 670, .7, tree('#8ccb8f', '#a3d9a2')) + at(1120, 690, .6, tree('#8ccb8f', '#a3d9a2')) + land(735, 30, 220, 600, '#a5d79a') + at(90, 800, 1.3, tree('#6fbb7f', '#8bcd95'), 'sway') + at(1510, 800, 1.45, tree('#6fbb7f', '#8bcd95'), 'sway') + land(815, 20, 190, 250, '#86c787') + bloom;
}
// light: dark words are used on top of it.
// need: right answers to unlock. acc, deep, wash: the button color, its shadow and a pale tint.
export const WORLDS = [
  { id: 'meadow', name: 'Sunny Hills', need: 0, draw: meadow, light: true, acc: '#6b55a8', deep: '#4d3a86', wash: '#efeaf9', pop: '#f3ce70' },
  { id: 'space', name: 'Deep Space', need: 0, draw: space, acc: '#6d4cd6', deep: '#4c30a8', wash: '#efeaf9', pop: '#f3ce70' },
  { id: 'jungle', name: 'Dino Jungle', need: 0, draw: jungle, acc: '#167c3b', deep: '#0d5a29', wash: '#e2f6e2', pop: '#ffb020' },
  { id: 'reef', name: 'Coral Reef', need: 60, draw: reef, acc: '#0a7683', deep: '#06555f', wash: '#ddf6f4', pop: '#ff8f3f' },
  { id: 'canyon', name: 'Lava Canyon', need: 150, draw: canyon, acc: '#b5480c', deep: '#833105', wash: '#ffeede', pop: '#ffb020' },
  { id: 'city', name: 'Neon City', need: 300, draw: city, acc: '#ad2391', deep: '#7d1468', wash: '#fde6f7', pop: '#ffd23f' },
  { id: 'arctic', name: 'Northern Lights', need: 500, draw: arctic, acc: '#0c7468', deep: '#07544b', wash: '#dcf7f0', pop: '#ffb020' }
];
export const sceneSvg = w => `<svg class="sceneart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${w.draw()}</svg>`;

// The four shapes from the lesson slides. Each one can show every mood.
const K = '#243653', ln = (d, w = 5) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w}" stroke-linecap="round"/>`, dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/>`;
// y: middle of the eyes. k: face size. foot, arm: where the legs and arms start. w: half the width at the arms.
const SHAPES = {
  quad: { name: 'Quad', y: 76, k: 1, foot: 126, arm: 84, w: 44, body: `<rect x="34" y="32" width="92" height="92" rx="16" fill="#B6A2DF" stroke="${K}" stroke-width="5"/><path d="M80 36V120M38 78H122" stroke="#9A85D0" stroke-width="2.500"/>` },
  tess: { name: 'Tess', y: 90, k: .92, foot: 126, arm: 94, w: 33, body: `<path d="M80 22 134 124H26Z" fill="#ED927F" stroke="${K}" stroke-width="8" stroke-linejoin="round"/>` },
  pip: { name: 'Pip', y: 74, k: 1, foot: 118, arm: 84, w: 40, body: `<circle cx="80" cy="78" r="44" fill="#7399EC" stroke="${K}" stroke-width="5"/>` },
  dot: { name: 'Dot', y: 90, k: .74, foot: 120, arm: 96, w: 28, body: `<circle cx="80" cy="92" r="30" fill="#F3CE70" stroke="${K}" stroke-width="5"/>` }
};
export const BUDDIES = Object.entries(SHAPES).map(([id, s]) => ({ id, name: s.name }));
function face(mood, y, k) {
  const eye = (x, dy = 0) => `<g class="eye"><ellipse cx="${x}" cy="${dy}" rx="4.600" ry="5.800" fill="${K}"/><circle cx="${x + 1.6}" cy="${dy - 2.2}" r="1.700" fill="#fff"/></g>`, cheeks = '<ellipse cx="-22" cy="9" rx="5.500" ry="3.400" fill="#F7A8A0" opacity=".85"/><ellipse cx="22" cy="9" rx="5.500" ry="3.400" fill="#F7A8A0" opacity=".85"/>';
  const b = { idle: eye(-13) + eye(13) + ln('M-5.500 10Q0 15.500 5.500 10', 3), happy: ln('M-18.500 1Q-13-6-7.500 1M7.500 1Q13-6 18.500 1', 3.4) + `<path d="M-8 8Q0 21 8 8Z" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`, think: eye(-10, -2) + eye(16, -2) + `<ellipse cx="4" cy="11" rx="3" ry="2.600" fill="${K}"/>`, oops: eye(-13) + eye(13) + `<ellipse cy="12" rx="3.600" ry="4.400" fill="${K}"/>` }[mood];
  return `<g transform="translate(80 ${y}) scale(${k})">${b}${cheeks}</g>`;
}
export function buddySvg(id, mood = 'idle') {
  const s = SHAPES[id] || SHAPES.quad, L = 80 - s.w, R = 80 + s.w, a = s.arm, f = s.foot, up = (x, d) => ln(`M${x} ${a}Q${x + 26 * d} ${a - 6} ${x + 24 * d} ${a - 40}`) + dot(x + 24 * d, a - 40, 6), down = (x, d) => ln(`M${x} ${a}L${x + 16 * d} ${a + 32}`) + dot(x + 16 * d, a + 32, 6);
  const arms = mood === 'happy' || mood === 'oops' ? `<g class="wave">${up(L, -1)}</g><g class="wave r">${up(R, 1)}</g>` : mood === 'think' ? down(L, -1) + ln(`M${R} ${a + 6}Q${R + 14} ${a + 40} 94 ${a + 24}`) + dot(94, a + 24, 6) : down(L, -1) + `<g class="wave r">${up(R, 1)}</g>`;
  const legs = [66, 94].map((x, i) => ln(`M${x} ${f}V${f + 18}`) + `<ellipse cx="${x + (i ? 5 : -5)}" cy="${f + 21}" rx="10" ry="5" fill="${K}"/>`).join('');
  return `<svg class="buddyart ${mood}" viewBox="${id === 'dot' ? '18 34 124 124' : '0 6 160 152'}" aria-hidden="true">${legs}${mood === 'think' ? '' : arms}${s.body}${mood === 'think' ? arms : ''}${face(mood, s.y, s.k)}</svg>`;
}
export const buddy = (store, mood, cls = '') => h('span', { class: `buddy ${cls}`, svg: buddySvg(look(store).buddy, mood) });

export const starCount = store => answers(store).filter(a => a.ok).length;
export const look = store => { const l = store?.get('look') || {}; return { world: 'meadow', buddy: 'quad', theme: 'light', ...l }; };
export const worldOf = store => WORLDS.find(w => w.id === look(store).world) || WORLDS[0];
export function setLook(store, patch) { return store.set('look', { ...look(store), ...patch }); }
// Paints the world behind the page and sets the colors that go with it.
let shown = '';
export function paint(store) {
  const w = worldOf(store); let e = document.getElementById('scene'); if (!e) { e = h('div', { id: 'scene' }); document.body.prepend(e); }
  document.documentElement.dataset.sky = w.light && document.documentElement.dataset.theme !== 'dark' ? 'light' : 'dark';
  if (shown !== w.id) { e.innerHTML = sceneSvg(w); shown = w.id; const st = document.documentElement.style; for (const k of ['acc', 'deep', 'wash', 'pop']) st.setProperty(`--${k}0`, w[k]); }
}
