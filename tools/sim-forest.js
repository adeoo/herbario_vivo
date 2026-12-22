// Balance check of the forest game: bots play it for months.
//   node tools/sim-forest.js [days=90] [walkEvery=3] [styles=random,mono,giants,planner] [runs=3]
import { report, STYLES } from '../src/forest/bots.js';
const [days = 90, walkEvery = 3, styles = STYLES.join(), runs = 3] = process.argv.slice(2);
console.table(report({ styles: styles.split(','), days: [7, 30, 90, 180].filter(d => d < +days).concat(+days), runs: +runs, walkEvery: +walkEvery }));
