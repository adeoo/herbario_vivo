// Balance check: node tools/sim.js [games]
// Bots play every scenario; shows how often they get 0/1/2/3 stars.
import { SCENARIOS } from '../src/data/clareira.js';
import { simulate } from '../src/game/ai.js';
const n = +process.argv[2] || 1000;
for (const s of SCENARIOS) {
  const r = simulate(s.id, n), np = simulate(s.id, n, { noPowers: true });
  console.log(`${s.id.padEnd(9)} ${s.difficulty.padEnd(6)} stars 0/1/2/3: ${r.pct.map(x => String(x).padStart(3) + '%').join(' ')} | 3★ without powers ${np.pct[3]}% | avg forest ${r.avgForest.toFixed(1)} | animals ${JSON.stringify(r.animals)}`);
}
