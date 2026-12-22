// ============================================================
//  THE FOREST'S HEXAGON TILES: ground, water, sea, rocks, logs, wildflowers, decorations.
//  Drawn as one SVG. Sizes are in px before zoom. The rules live in src/forest/engine.js.
// ============================================================
import * as E from '../forest/engine.js';

export const TW = 60, TH = 42;                                    // width of a tile, height of a row
export const tilePos = (x, y) => [TW * (x + y / 2), TH * y];      // middle of a tile
// Which tile is under a point: the nearest middle, found by rounding all three hexagon directions.
export function tileAt(px, py) {
  const y = py / TH, x = px / TW - y / 2, z = -x - y;
  let rx = Math.round(x), ry = Math.round(y);
  const dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(Math.round(z) - z);
  if (dx > dy && dx > dz) rx = -ry - Math.round(z); else if (dy > dz) ry = -rx - Math.round(z);
  return [rx, ry];
}

const R = TW / 1.732, SQ = TH / (R * 1.5);
const n1 = v => Math.round(v * 10) / 10;
export const hexPath = (x, y, r = R) => 'M' + [0, 1, 2, 3, 4, 5].map(i => { const a = (Math.PI / 180) * (60 * i - 30); return n1(x + r * Math.cos(a)) + ' ' + n1(y + r * SQ * Math.sin(a)); }).join('L') + 'Z';

const TOP = { meadow: ['#b2e06f', '#78b043'], river: ['#bce57c', '#7fb549'], lake: ['#a9dd83', '#6fae55'], hills: ['#d6d78d', '#a5a05b'], oldwood: ['#92cd62', '#5f9d40'], coast: ['#f6e3ae', '#d6b672'], water: ['#7fd0e0', '#4ea6bb'], pond: ['#8fdcd8', '#55a9a8'], flog: ['#8fdcd8', '#55a9a8'], sea: ['#5bb8dc', '#3488ae'] };
const WET = ['water', 'pond', 'flog', 'sea'];
const rnd = (x, y, s) => (Math.abs(Math.imul(x * 31 + y * 17 + s * 7, 2654435761)) >>> 8) % 100;

const flower = (x, y, c, r = 2.6) => [0, 1, 2, 3, 4].map(i => `<circle cx="${n1(x + r * Math.cos(i * 1.257))}" cy="${n1(y + r * 0.85 * Math.sin(i * 1.257))}" r="${n1(r * 0.72)}" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${n1(r * 0.6)}" fill="#ffc94a"/>`;
const mushroom = (x, y, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})"><path d="M-2 0v5q2 2 4 0v-5Z" fill="#fff3dc"/><path d="M-6 1Q-5-7 0-7T6 1Q0 3-6 1Z" fill="#e8735a"/><circle cx="-2" cy="-3" r="1.2" fill="#fff"/><circle cx="2.4" cy="-1.6" r="1" fill="#fff"/></g>`;
const tuft = (x, y) => `<path d="M${n1(x)} ${n1(y)}q-1-6-4-8M${n1(x + 2)} ${n1(y)}q0-7 1-10M${n1(x + 4)} ${n1(y)}q1-5 4-7" fill="none" stroke="#5f9a3a" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>`;
const wave = (x, y) => `<path d="M${n1(x - 15)} ${n1(y - 4)}q5-4 10 0t10 0M${n1(x - 5)} ${n1(y + 7)}q5-4 10 0t10 0" fill="none" stroke="#dff7fb" stroke-width="2.4" stroke-linecap="round"/>`;

// Decorations: only for looks (bought with travel points).
const DECOR = {
  mushrooms: (x, y) => mushroom(x - 9, y + 2, 1.5) + mushroom(x + 8, y + 5, 1.15) + mushroom(x + 1, y - 9, 1),
  lantern: (x, y) => `<circle cx="${x}" cy="${y - 14}" r="17" fill="#ffe27a" opacity=".45"/><path d="M${x - 1.5} ${y + 12}v-34h3v34Z" fill="#7a5230"/><path d="M${x - 8} ${y - 22}h16l-2 16h-12Z" fill="#ffd34d" stroke="#7a5230" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x - 9} ${y - 22}l9-7l9 7Z" fill="#c9553d"/>`,
  bench: (x, y) => `<ellipse cx="${x}" cy="${y + 11}" rx="23" ry="4" fill="#4a34241f"/><path d="M${x - 16} ${y - 2}v13M${x + 16} ${y - 2}v13" stroke="#6b4c33" stroke-width="4" stroke-linecap="round"/><rect x="${x - 21}" y="${y - 3}" width="42" height="7" rx="3" fill="#c98d52"/><rect x="${x - 20}" y="${y - 17}" width="40" height="5" rx="2.5" fill="#d9a066"/><rect x="${x - 20}" y="${y - 10}" width="40" height="5" rx="2.5" fill="#d9a066"/>`,
  birdhouse: (x, y) => `<path d="M${x - 2} ${y + 13}v-22h4v22Z" fill="#7a5230"/><rect x="${x - 11}" y="${y - 26}" width="22" height="19" rx="3" fill="#8fc7e0"/><path d="M${x - 15} ${y - 24}l15-13l15 13Z" fill="#e8735a" stroke="#e8735a" stroke-width="2" stroke-linejoin="round"/><circle cx="${x}" cy="${y - 17}" r="4.6" fill="#4a3424"/>`,
  picnic: (x, y) => `<path d="M${x - 22} ${y + 2}l22-12l22 12l-22 12Z" fill="#fff6ea"/><path d="M${x - 11} ${y - 4}l22 12M${x + 11} ${y - 4}l-22 12" stroke="#ee7f73" stroke-width="5"/><path d="M${x - 7} ${y - 2}h15l-2 10h-11Z" fill="#c98d52"/><path d="M${x - 5} ${y - 2}q5-12 11 0" fill="none" stroke="#8a5a34" stroke-width="2.6"/>`,
  hammock: (x, y) => `<path d="M${x - 23} ${y + 12}v-32M${x + 23} ${y + 12}v-32" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/><path d="M${x - 22} ${y - 14}Q${x} ${y + 20} ${x + 22} ${y - 14}Q${x} ${y + 4} ${x - 22} ${y - 14}Z" fill="#f29a8a" stroke="#d9705f" stroke-width="2" stroke-linejoin="round"/>`
};
export const decorArt = id => `<svg viewBox="-30 -42 60 60" aria-hidden="true">${DECOR[id](0, 0)}</svg>`;

const THING = {
  sea: (x, y) => `<path d="M${n1(x - 16)} ${n1(y - 5)}q5-5 10 0t10 0t10 0M${n1(x - 12)} ${n1(y + 8)}q5-5 10 0t10 0" fill="none" stroke="#d9f3ff" stroke-width="2.6" stroke-linecap="round"/>`,
  flog: (x, y) => `<ellipse cx="${x}" cy="${n1(y + 8)}" rx="25" ry="6" fill="#3d8f92" opacity=".45"/><g transform="translate(${n1(x)} ${n1(y)}) rotate(-6)"><path d="M-20-8h36q8 7 0 15h-36Z" fill="#a26a37"/><path d="M-8-2h16M-6 3h18" stroke="#7f4f27" stroke-width="2" stroke-linecap="round"/><ellipse cx="-20" cy="-.5" rx="5.5" ry="7.7" fill="#e8c28e"/><ellipse cx="-20" cy="-.5" rx="2.8" ry="4" fill="none" stroke="#b98450" stroke-width="1.6"/><path d="M-6-8q9-6 18 0q-2 5-7 3q-6 3-11-3Z" fill="#8fc05b"/></g><path d="M${n1(x - 24)} ${n1(y + 11)}q6-4 12 0t12 0t12 0t10 0" fill="none" stroke="#e4fbf8" stroke-width="2.4" stroke-linecap="round"/>`,
  water: (x, y) => wave(x, y) + (rnd(x, y, 3) < 22 ? `<ellipse cx="${n1(x + 10)}" cy="${n1(y + 9)}" rx="6" ry="4" fill="#c9bfae"/><ellipse cx="${n1(x + 9)}" cy="${n1(y + 8)}" rx="4" ry="2" fill="#e4dccd"/>` : ''),
  pond: (x, y) => `<path d="M${n1(x - 8)} ${n1(y + 5)}m-9 0a9 5.5 0 1 1 9 5.5l0-5.5Z" fill="#6fb85a"/><path d="M${n1(x + 11)} ${n1(y - 5)}m-7 0a7 4.4 0 1 1 7 4.4l0-4.4Z" fill="#84c966"/>${flower(n1(x - 6), n1(y + 2), '#ffc3dc', 3)}<path d="M${n1(x + 16)} ${n1(y + 8)}q-1-14 1-20M${n1(x + 20)} ${n1(y + 7)}q0-10 2-14" stroke="#5f9a3a" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="${n1(x + 14.6)}" y="${n1(y - 16)}" width="4.4" height="9" rx="2.2" fill="#9a6338"/>`,
  rock: (x, y) => `<ellipse cx="${x}" cy="${n1(y + 9)}" rx="24" ry="7" fill="#4a34241f"/><path d="M${n1(x - 23)} ${n1(y + 9)}q-1-17 9-23q6-13 16-5q13 4 13 16q6 5 6 12q-20 8-44 0Z" fill="#b9ad98"/><path d="M${n1(x - 14)} ${n1(y - 13)}q6-14 16-6q10 3 12 11q-9-5-15-1q-6-6-13-4Z" fill="#d8cfbd"/><path d="M${n1(x - 20)} ${n1(y + 2)}q7-6 13 0q4 5-2 7q-9 1-11-7Z" fill="#8fc05b"/>`,
  log: (x, y) => `<ellipse cx="${x}" cy="${n1(y + 10)}" rx="25" ry="6" fill="#4a34241f"/><path d="M${n1(x - 20)} ${n1(y - 7)}L${n1(x + 15)} ${n1(y - 10)}q7 9 1 19L${n1(x - 19)} ${n1(y + 11)}Z" fill="#a26a37"/><path d="M${n1(x - 12)} ${n1(y - 1)}h17M${n1(x - 9)} ${n1(y + 5)}h21" stroke="#7f4f27" stroke-width="2" stroke-linecap="round"/><ellipse cx="${n1(x - 20)}" cy="${n1(y + 2)}" rx="7" ry="9.5" fill="#e8c28e"/><ellipse cx="${n1(x - 20)}" cy="${n1(y + 2)}" rx="3.6" ry="5.2" fill="none" stroke="#b98450" stroke-width="1.8"/><path d="M${n1(x - 8)} ${n1(y - 8)}q8-5 18-2q3 5-3 6q-3-3-6 0q-6 2-9-4Z" fill="#8fc05b"/>${mushroom(n1(x + 17), n1(y + 5), 1.1)}${mushroom(n1(x + 9), n1(y - 12), 0.85)}`,
  blooms: (x, y) => tuft(x - 14, y + 2) + tuft(x + 10, y + 12) + [[-14, -5, '#ff9ec4'], [-3, -11, '#fffaf0'], [10, -7, '#c79bf0'], [17, 3, '#ff9ec4'], [3, 2, '#ffb36b'], [-9, 8, '#c79bf0'], [7, 12, '#fffaf0'], [-19, 4, '#fffaf0']].map(([a, b, c]) => flower(n1(x + a), n1(y + b), c, 3.2)).join('')
};
// Small details on free ground, so the forest never looks empty. They change nothing in the game.
function detail(x, y, px, py, type) {
  const r = rnd(x, y, 1), dx = (rnd(x, y, 2) % 24) - 12, dy = (rnd(x, y, 4) % 12) - 6;
  if (type === 'coast') return r < 30 ? `<path d="M${px + dx - 5} ${py + dy}a5 5 0 0 1 10 0Z" fill="${r % 2 ? '#ffd9c7' : '#fff6e4'}" stroke="#d9a98a" stroke-width="1"/>` : '';
  if (r < 26) return tuft(px + dx, py + dy);
  if (r < 38) return flower(n1(px + dx), n1(py + dy), r % 2 ? '#fffaf0' : '#ffb3d1');
  if (r < 46) return type === 'hills' ? `<ellipse cx="${px + dx}" cy="${py + dy}" rx="6" ry="4" fill="#bdb29c"/>` : mushroom(px + dx, py + dy, 0.8);
  if (type === 'oldwood' && r < 75) return `<path d="M${px + dx} ${py + dy}q4-5 8 0q-4 4-8 0ZM${px + dx - 9} ${py + dy + 5}q4-4 7 0q-3 4-7 0Z" fill="#d99a4a"/>`;
  return '';
}

// Only the open land and the pieces next to it are drawn.
export function groundArt(open, closed, ready) {
  const sides = {}, tops = {}, add = (o, c, d) => (o[c] = (o[c] || '') + d);
  let rims = '', things = '', ghosts = '', shade = '';
  const cells = open.flatMap(k => E.landCells(k).map(c => [...c, E.landType(k)])).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  for (const [x, y, type] of cells) {
    const [px, py] = tilePos(x, y), ter = E.terrain(x, y), wet = WET.includes(ter), c = TOP[wet ? ter : type];
    shade += hexPath(px, py + 20, R);
    add(sides, c[1], hexPath(px, py + 11, R - 3));
    add(tops, c[0], hexPath(px, wet ? py + 3 : py, R - (wet ? 2 : 3)));
    if (!wet) rims += hexPath(px, py - 0.5, R - 5.5);
    things += THING[ter] ? THING[ter](px, wet ? py + 3 : py) : detail(x, y, px, py, type);
  }
  for (const k of closed) {
    ghosts += `<g data-land="${k}" class="ghost">` + `<path d="${E.landCells(k).map(c => hexPath(...tilePos(...c), R - 3)).join('')}"/>`;
    for (const [x, y] of E.landCells(k)) { const ter = E.terrain(x, y), [px, py] = tilePos(x, y); if (THING[ter]) ghosts += (WET.includes(ter) ? `<path class="wet" d="${hexPath(px, py, R - 5)}"/>` : '') + THING[ter](px, py); }
    ghosts += '</g>';
  }
  const paths = o => Object.entries(o).map(([c, d]) => `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`).join('');
  return `<svg class="tiles ${ready ? 'ready' : ''}" width="1" height="1" aria-hidden="true">${ghosts}<path d="${shade}" fill="#1f4f4a22"/>${paths(sides)}${paths(tops)}<path d="${rims}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-linejoin="round"/>${things}</svg>`;
}
export const cellArt = (x, y, good) => { const [px, py] = tilePos(x, y); return `<path class="cell ${good ? 'good' : ''}" d="${hexPath(px, py, R - 5)}"/>`; };
