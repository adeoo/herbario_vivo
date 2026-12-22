// Balance check of the forest game: bots play it for a whole year.
//   node tools/sim-forest.js [--days=365] [--styles=random,mono,giants,planner] [--runs=3] [--walks=2] [--people=2] [--street=0]
import { report, STYLES } from '../src/forest/bots.js';
const arg = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || '=' + d).split('=')[1];
console.table(report({ styles: arg('styles', STYLES.join()).split(','), days: +arg('days', 365), runs: +arg('runs', 3), walks: +arg('walks', 2), people: +arg('people', 2), street: +arg('street', 0) }));
