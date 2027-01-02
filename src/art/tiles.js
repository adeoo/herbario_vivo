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

const TOP = { meadow: ['#b4cf86', '#7f9f57'], river: ['#bcd390', '#87a55f'], lake: ['#aacb94', '#769a64'], hills: ['#d3cf9a', '#a5a05b'], oldwood: ['#98bb78', '#66894f'], coast: ['#f6e3ae', '#d6b672'], water: ['#7fd0e0', '#4ea6bb'], pond: ['#8fdcd8', '#55a9a8'], flog: ['#8fdcd8', '#55a9a8'], sea: ['#5bb8dc', '#3488ae'] };
const WET = ['water', 'pond', 'flog', 'sea'];
const rnd = (x, y, s) => (Math.abs(Math.imul(x * 31 + y * 17 + s * 7, 2654435761)) >>> 8) % 100;

const flower = (x, y, c, r = 2.6) => [0, 1, 2, 3, 4].map(i => `<circle cx="${n1(x + r * Math.cos(i * 1.257))}" cy="${n1(y + r * 0.85 * Math.sin(i * 1.257))}" r="${n1(r * 0.72)}" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${n1(r * 0.6)}" fill="#ffc94a"/>`;
const mushroom = (x, y, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})"><path d="M-2 0v5q2 2 4 0v-5Z" fill="#fff3dc"/><path d="M-6 1Q-5-7 0-7T6 1Q0 3-6 1Z" fill="#e8735a"/><circle cx="-2" cy="-3" r="1.2" fill="#fff"/><circle cx="2.4" cy="-1.6" r="1" fill="#fff"/></g>`;
const tuft = (x, y) => `<path d="M${n1(x)} ${n1(y)}q-1-6-4-8M${n1(x + 2)} ${n1(y)}q0-7 1-10M${n1(x + 4)} ${n1(y)}q1-5 4-7" fill="none" stroke="#5f9a3a" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>`;
const wave = (x, y) => `<path d="M${n1(x - 15)} ${n1(y - 4)}q5-4 10 0t10 0M${n1(x - 5)} ${n1(y + 7)}q5-4 10 0t10 0" fill="none" stroke="#dff7fb" stroke-width="2.4" stroke-linecap="round"/>`;

// Painted things (art/decor/<name>.webp, cut with tools/art/cut-decorations.py): the decorations bought with travel points, rocks and logs.
const decorFile = id => globalThis.HV_FILES?.[`decor-${id}.webp`] || `art/decor/${id}.webp`;
export const decorArt = id => `<img src="${decorFile(id)}" alt="" draggable="false">`;
const painted = (id, x, y, w) => `<image href="${decorFile(id)}" x="${n1(x - w / 2)}" y="${n1(y + 17 - w)}" width="${w}" height="${w}"/>`;

const THING = {
  sea: (x, y) => `<path d="M${n1(x - 16)} ${n1(y - 5)}q5-5 10 0t10 0t10 0M${n1(x - 12)} ${n1(y + 8)}q5-5 10 0t10 0" fill="none" stroke="#d9f3ff" stroke-width="2.6" stroke-linecap="round"/>`,
  flog: (x, y) => `<ellipse cx="${x}" cy="${n1(y + 8)}" rx="25" ry="6" fill="#3d8f92" opacity=".45"/><g transform="translate(${n1(x)} ${n1(y)}) rotate(-6)"><path d="M-20-8h36q8 7 0 15h-36Z" fill="#a26a37"/><path d="M-8-2h16M-6 3h18" stroke="#7f4f27" stroke-width="2" stroke-linecap="round"/><ellipse cx="-20" cy="-.5" rx="5.5" ry="7.7" fill="#e8c28e"/><ellipse cx="-20" cy="-.5" rx="2.8" ry="4" fill="none" stroke="#b98450" stroke-width="1.6"/><path d="M-6-8q9-6 18 0q-2 5-7 3q-6 3-11-3Z" fill="#8fc05b"/></g><path d="M${n1(x - 24)} ${n1(y + 11)}q6-4 12 0t12 0t12 0t10 0" fill="none" stroke="#e4fbf8" stroke-width="2.4" stroke-linecap="round"/>`,
  water: (x, y) => wave(x, y) + (rnd(x, y, 3) < 22 ? `<ellipse cx="${n1(x + 10)}" cy="${n1(y + 9)}" rx="6" ry="4" fill="#c9bfae"/><ellipse cx="${n1(x + 9)}" cy="${n1(y + 8)}" rx="4" ry="2" fill="#e4dccd"/>` : ''),
  pond: (x, y) => `<path d="M${n1(x - 8)} ${n1(y + 5)}m-9 0a9 5.5 0 1 1 9 5.5l0-5.5Z" fill="#6fb85a"/><path d="M${n1(x + 11)} ${n1(y - 5)}m-7 0a7 4.4 0 1 1 7 4.4l0-4.4Z" fill="#84c966"/>${flower(n1(x - 6), n1(y + 2), '#ffc3dc', 3)}<path d="M${n1(x + 16)} ${n1(y + 8)}q-1-14 1-20M${n1(x + 20)} ${n1(y + 7)}q0-10 2-14" stroke="#5f9a3a" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="${n1(x + 14.6)}" y="${n1(y - 16)}" width="4.4" height="9" rx="2.2" fill="#9a6338"/>`,
  rock: (x, y) => painted('rock', x, y, 52),
  log: (x, y) => painted('log', x, y, 54),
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
