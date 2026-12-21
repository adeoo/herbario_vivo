// ============================================================
//  CODE-DRAWN ART (placeholder, cute cartoon style).
//  Every drawing is an SVG string, viewBox 0 0 200 200.
//  Real painted art: put SVG/PNG files in art/plants/ and list them in
//  art/plants/manifest.json, e.g. { "jabuticaba-florida": "jabuticaba-florida.svg" }.
//  Files always win over these drawings.
// ============================================================
const O = 'stroke="#2b2b2b" stroke-width="3"';
const O2 = 'stroke="#2b2b2b" stroke-width="2"';
export const face = (x, y, s = 1) => `<circle cx="${x - 8 * s}" cy="${y}" r="${3.5 * s}" fill="#2b2b2b"/><circle cx="${x + 8 * s}" cy="${y}" r="${3.5 * s}" fill="#2b2b2b"/><path d="M${x - 6 * s} ${y + 9 * s} Q${x} ${y + 15 * s} ${x + 6 * s} ${y + 9 * s}" fill="none" ${O} stroke-linecap="round"/><circle cx="${x - 14 * s}" cy="${y + 8 * s}" r="${4 * s}" fill="#ff8fab" opacity=".6"/><circle cx="${x + 14 * s}" cy="${y + 8 * s}" r="${4 * s}" fill="#ff8fab" opacity=".6"/>`;
export const svg = (inner, extra = '') => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" ${extra}>${inner}</svg>`;

function blossomTree(leaf, flower, trunk = '#8b5a2b') {
  let f = '';
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 18 + ((i * 37) % 40); f += `<circle cx="${100 + Math.cos(a) * r * 1.3}" cy="${70 + Math.sin(a) * r * 0.8}" r="6" fill="#fff8"/>`; }
  return `<rect x="90" y="108" width="20" height="92" fill="${trunk}" ${O}/><circle cx="60" cy="80" r="34" fill="${leaf}" ${O}/><circle cx="140" cy="78" r="36" fill="${leaf}" ${O}/><circle cx="100" cy="55" r="44" fill="${leaf}" ${O}/><circle cx="100" cy="92" r="30" fill="${leaf}" ${O}/>${f}${flower ? '' : ''}${face(100, 62)}`;
}

// Grown plant drawings ("florida" stage)
const TREES = {
  embauba: () => `<rect x="94" y="70" width="12" height="130" fill="#e8e2d0" ${O}/><path d="M94 120 h12 M94 150 h12 M94 175 h12" ${O2}/>${[-70, -35, 0, 35, 70].map(a => `<ellipse cx="100" cy="34" rx="15" ry="34" fill="#9cc9a0" ${O} transform="rotate(${a} 100 70)"/>`).join('')}<circle cx="100" cy="70" r="16" fill="#cfe8d2" ${O}/>${face(100, 68, 0.6)}`,
  aroeira: () => `<path d="M100 200 L100 110" stroke="#7a5230" stroke-width="12"/><path d="M94 200 V112 M106 200 V112" ${O2}/><ellipse cx="100" cy="85" rx="72" ry="52" fill="#6cbf5c" ${O}/>${[[60, 80], [80, 110], [120, 108], [142, 82], [100, 48], [72, 58], [132, 56], [58, 104]].map(([x, y]) => `<g><circle cx="${x}" cy="${y}" r="5" fill="#ff5a6e" ${O2}/><circle cx="${x + 7}" cy="${y + 3}" r="5" fill="#ff5a6e" ${O2}/></g>`).join('')}${face(100, 80)}`,
  quaresmeira: () => `<path d="M100 200 L100 115" stroke="#7a5230" stroke-width="14"/><path d="M93 200 V116 M107 200 V116" ${O2}/><ellipse cx="100" cy="82" rx="70" ry="54" fill="#5fae5c" ${O}/>${Array.from({ length: 11 }, (_, i) => { const a = i * 2.3, r = 15 + ((i * 29) % 40); const x = 100 + Math.cos(a) * r * 1.4, y = 82 + Math.sin(a) * r * 0.9; return `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(t => `<ellipse cx="0" cy="-7" rx="5" ry="8" fill="#8e5bd6" ${O2} transform="rotate(${t})"/>`).join('')}<circle r="3" fill="#ffe27a"/></g>`; }).join('')}${face(100, 84)}`,
  'ipe-amarelo': () => blossomTree('#ffc93c'),
  'ipe-roxo': () => blossomTree('#e28ad6'),
  paineira: () => `<path d="M80 200 Q70 150 88 110 L112 110 Q130 150 120 200Z" fill="#8fbf6a" ${O}/>${[[90, 150], [108, 170], [96, 185], [110, 135]].map(([x, y]) => `<path d="M${x} ${y} l-5 4 l5 2z" fill="#2b2b2b"/>`).join('')}<ellipse cx="100" cy="70" rx="80" ry="46" fill="#4caf50" ${O}/>${[[55, 60], [90, 40], [135, 55], [150, 85], [70, 92], [115, 95]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(t => `<ellipse cx="0" cy="-8" rx="6" ry="9" fill="#ff8fc8" ${O2} transform="rotate(${t})"/>`).join('')}<circle r="3.5" fill="#fff2a8"/></g>`).join('')}${face(100, 150, 0.7)}`,
  jabuticaba: () => `<rect x="84" y="90" width="32" height="110" fill="#a0785a" ${O}/><path d="M92 120 q6 6 0 12 M108 150 q-6 6 0 12" ${O2} fill="none"/>${[[70, 120], [84, 140], [112, 128], [122, 155], [95, 165], [76, 150], [116, 104], [100, 118], [104, 182]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#3a1d4d" ${O2}/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#a77bd0"/>`).join('')}<ellipse cx="100" cy="60" rx="80" ry="45" fill="#4caf50" ${O}/>${face(100, 55)}`,
  pitanga: () => `<path d="M100 200 L100 130" stroke="#7a5230" stroke-width="12"/><path d="M94 200 V132 M106 200 V132" ${O2}/><circle cx="100" cy="100" r="64" fill="#3f9e4a" ${O}/>${[[62, 90], [88, 132], [130, 122], [142, 85], [100, 64], [74, 125], [120, 58]].map(([x, y]) => `<path d="M${x} ${y - 9} Q${x + 11} ${y} ${x} ${y + 9} Q${x - 11} ${y} ${x} ${y - 9}Z" fill="#ff3b30" ${O2}/>`).join('')}${face(102, 98)}`,
  jeriva: () => `<path d="M95 200 Q90 120 100 60 L110 60 Q102 120 108 200Z" fill="#b48a5a" ${O}/>${[[-62, 34], [-32, 10], [0, 0], [32, 10], [62, 34]].map(([dx, dy]) => `<path d="M105 60 Q${105 + dx / 2} ${20 + dy} ${105 + dx * 1.4} ${60 + dy}" fill="none" stroke="#3fa34d" stroke-width="15" stroke-linecap="round"/><path d="M105 60 Q${105 + dx / 2} ${20 + dy} ${105 + dx * 1.4} ${60 + dy}" fill="none" ${O}/>`).join('')}${[[96, 74], [106, 78], [101, 86], [112, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ff9d3c" ${O2}/>`).join('')}${face(104, 120, 0.6)}`,
  'cravo-do-mato': () => `<path d="M30 168 Q100 150 170 172" fill="none" stroke="#8b5a2b" stroke-width="14" stroke-linecap="round"/><path d="M30 168 Q100 150 170 172" fill="none" ${O}/>${[-60, -40, -20, 0, 20, 40, 60].map(a => `<path d="M100 158 Q${100 + a * 0.6} ${110} ${100 + a * 1.3} ${92 + Math.abs(a) * 0.6}" fill="none" stroke="#8fb39a" stroke-width="8" stroke-linecap="round"/><path d="M100 158 Q${100 + a * 0.6} ${110} ${100 + a * 1.3} ${92 + Math.abs(a) * 0.6}" fill="none" ${O2}/>`).join('')}<path d="M100 120 L90 70 L100 44 L110 70Z" fill="#ff5d9e" ${O}/><path d="M100 60 l-14 -18 M100 56 l14 -18 M100 50 v-20" stroke="#7c4dff" stroke-width="5" stroke-linecap="round"/>${face(100, 132, 0.55)}`
};

// Leaf/accent colours for the sprout (broto) and frames
export const PALETTE = {
  embauba: ['#9cc9a0', '#e8e2d0'], aroeira: ['#6cbf5c', '#ff5a6e'], quaresmeira: ['#5fae5c', '#8e5bd6'],
  'ipe-amarelo': ['#7bbf4e', '#ffc93c'], 'ipe-roxo': ['#7bbf4e', '#e28ad6'], paineira: ['#4caf50', '#ff8fc8'],
  jabuticaba: ['#4caf50', '#3a1d4d'], pitanga: ['#3f9e4a', '#ff3b30'], jeriva: ['#3fa34d', '#ff9d3c'], 'cravo-do-mato': ['#8fb39a', '#ff5d9e']
};

function sprout(id) {
  const [leaf, acc] = PALETTE[id] || ['#5fae5c', '#ffc93c'];
  return `<ellipse cx="100" cy="188" rx="70" ry="12" fill="#a0785a" ${O}/><path d="M100 186 Q98 140 102 100" fill="none" stroke="#3f7d3a" stroke-width="8" stroke-linecap="round"/><path d="M100 186 Q98 140 102 100" fill="none" ${O2}/><path d="M101 128 Q60 120 50 88 Q88 92 101 128Z" fill="${leaf}" ${O}/><path d="M101 112 Q140 104 152 72 Q112 76 101 112Z" fill="${leaf}" ${O}/><path d="M102 100 Q86 74 102 50 Q118 74 102 100Z" fill="${acc}" ${O}/>${face(100, 158, 0.7)}`;
}

const SPARKLES = `${[[24, 30], [176, 40], [30, 150], [170, 140], [100, 14]].map(([x, y]) => `<path d="M${x} ${y - 8} L${x + 3} ${y - 2} L${x + 9} ${y} L${x + 3} ${y + 2} L${x} ${y + 8} L${x - 3} ${y + 2} L${x - 9} ${y} L${x - 3} ${y - 2}Z" fill="#ffd84d" ${O2}/>`).join('')}`;

export function plantArt(id, stage = 'florida') {
  const tree = TREES[id] ? TREES[id]() : sprout(id);
  if (stage === 'broto') return svg(sprout(id));
  if (stage === 'ancestral') return svg(`<circle cx="100" cy="95" r="92" fill="#fff3b0" opacity=".8"/>${tree}${SPARKLES}`);
  return svg(tree);
}

export const silhouette = () => svg(`<ellipse cx="100" cy="188" rx="60" ry="10" fill="#cfcfcf"/><rect x="90" y="100" width="20" height="90" fill="#bdbdbd"/><circle cx="100" cy="70" r="55" fill="#bdbdbd"/><text x="100" y="92" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="64" font-weight="800" fill="#fff">?</text>`);

export const seedArt = () => svg(`<ellipse cx="100" cy="182" rx="70" ry="14" fill="#8b6b4f" ${O}/><ellipse cx="100" cy="150" rx="26" ry="34" fill="#c49a6c" ${O}/><path d="M100 118 Q92 96 104 80 Q112 98 100 118Z" fill="#7bbf4e" ${O}/>${face(100, 150, 0.7)}`);

export const grassArt = () => svg(`${Array.from({ length: 9 }, (_, i) => { const x = 22 + i * 18; return `<path d="M${x} 200 L${x + 7} ${100 + (i % 3) * 25} L${x + 14} 200Z" fill="#c8d43a" ${O}/>`; }).join('')}<circle cx="88" cy="176" r="3.5" fill="#2b2b2b"/><circle cx="112" cy="176" r="3.5" fill="#2b2b2b"/><path d="M86 190 L114 186" ${O}/>`);

export const rockArt = () => svg(`<path d="M30 190 Q20 120 70 100 Q100 70 140 95 Q185 115 172 190Z" fill="#9e9e9e" ${O}/><path d="M70 130 Q90 120 100 135 M120 120 q10 10 25 5" fill="none" ${O2}/><circle cx="85" cy="160" r="3.5" fill="#2b2b2b"/><circle cx="115" cy="160" r="3.5" fill="#2b2b2b"/><path d="M92 172 h16" ${O}/>`);

export const ANIMAL_ART = {
  sabia: () => svg(`<path d="M40 110 L10 90 L20 130Z" fill="#8a7350" ${O}/><ellipse cx="95" cy="115" rx="60" ry="45" fill="#a08a63" ${O}/><ellipse cx="110" cy="135" rx="38" ry="26" fill="#ff9d3c" ${O}/><circle cx="145" cy="80" r="32" fill="#a08a63" ${O}/><path d="M172 78 L196 86 L172 92Z" fill="#ffc93c" ${O}/><circle cx="152" cy="74" r="5" fill="#2b2b2b"/><path d="M90 160 L85 190 M110 160 L112 190" stroke="#2b2b2b" stroke-width="4"/>`),
  beija: () => svg(`<ellipse cx="100" cy="110" rx="40" ry="26" fill="#3fbf9a" ${O}/><path d="M90 95 Q60 30 115 58Z" fill="#7fe0c4" ${O}/><circle cx="140" cy="95" r="18" fill="#2f9e7e" ${O}/><path d="M155 95 L198 90" stroke="#2b2b2b" stroke-width="4"/><circle cx="145" cy="91" r="3.5" fill="#2b2b2b"/><path d="M60 115 L25 135 L38 105Z" fill="#2f9e7e" ${O}/>`),
  tucano: () => svg(`<ellipse cx="80" cy="120" rx="45" ry="55" fill="#222" ${O}/><ellipse cx="85" cy="105" rx="22" ry="28" fill="#fff"/><circle cx="85" cy="85" r="7" fill="#2b2b2b"/><circle cx="85" cy="85" r="11" fill="none" stroke="#3db0ff" stroke-width="4"/><path d="M100 80 Q170 70 190 100 Q160 112 102 102Z" fill="#ff9d1c" ${O}/><path d="M178 92 L192 100" stroke="#2b2b2b" stroke-width="6"/>`),
  jatai: () => svg(`<ellipse cx="70" cy="80" rx="30" ry="20" fill="#dff4ff" ${O} transform="rotate(-30 70 80)"/><ellipse cx="125" cy="78" rx="30" ry="20" fill="#dff4ff" ${O} transform="rotate(30 125 78)"/><ellipse cx="100" cy="125" rx="45" ry="32" fill="#ffc93c" ${O}/><path d="M85 96 L85 154 M110 94 L110 156" stroke="#2b2b2b" stroke-width="8"/>${face(100, 118)}`),
  sagui: () => svg(`<path d="M150 150 Q195 120 170 80" fill="none" stroke="#7a6a5a" stroke-width="10"/><ellipse cx="105" cy="140" rx="45" ry="40" fill="#8f8070" ${O}/><circle cx="100" cy="80" r="36" fill="#8f8070" ${O}/><circle cx="62" cy="68" r="16" fill="#fff" ${O}/><circle cx="138" cy="68" r="16" fill="#fff" ${O}/><ellipse cx="100" cy="90" rx="22" ry="18" fill="#e8d6c0" ${O}/>${face(100, 82)}`)
};

// The two players' little avatars
export const avatar = (letter, who) => `<span class="av ${who}">${letter}</span>`;

// Logo: a smiling sprout
export const logoArt = () => svg(`<circle cx="100" cy="100" r="92" fill="#ffc93c" ${O}/><ellipse cx="100" cy="162" rx="52" ry="12" fill="#a0785a" ${O}/><path d="M100 160 Q97 120 101 84" fill="none" stroke="#3f7d3a" stroke-width="9" stroke-linecap="round"/><path d="M100 160 Q97 120 101 84" fill="none" ${O2}/><path d="M100 112 Q58 108 44 72 Q88 72 100 112Z" fill="#7bbf4e" ${O}/><path d="M101 98 Q142 92 158 56 Q114 58 101 98Z" fill="#5fae5c" ${O}/><path d="M101 86 Q84 60 101 34 Q118 60 101 86Z" fill="#ff8fab" ${O}/><circle cx="95" cy="64" r="2.5" fill="#2b2b2b"/><circle cx="107" cy="64" r="2.5" fill="#2b2b2b"/><path d="M97 71 Q101 75 105 71" fill="none" stroke="#2b2b2b" stroke-width="2" stroke-linecap="round"/>`);
