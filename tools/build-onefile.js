// Packs the whole game (code, styles, pictures, map) into one HTML file that opens on any phone.
//   node tools/build-onefile.js  ->  dist/forest-test.html
import { build } from 'esbuild';
import fs from 'node:fs';
const read = f => fs.readFileSync(f, 'utf8');
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2021', write: false })).outputFiles[0].text;
const manifest = JSON.parse(read('art/plants/manifest.json')), files = {};
for (const f of new Set(Object.values(manifest))) files[f] = 'data:image/webp;base64,' + fs.readFileSync('art/plants/' + f).toString('base64');
const trees = JSON.parse(read('art/trees/manifest.json'));
for (const t of new Set(Object.values(trees))) for (const f of [`${t}.webp`, `${t}-base.webp`, `${t}-crown.webp`].filter(f => fs.existsSync('art/trees/' + f))) files[f] = 'data:image/webp;base64,' + fs.readFileSync('art/trees/' + f).toString('base64');
for (const f of fs.readdirSync('art/animals')) files[f] = 'data:image/webp;base64,' + fs.readFileSync('art/animals/' + f).toString('base64');
for (const f of fs.readdirSync('art/decor')) files['decor-' + f] = 'data:image/webp;base64,' + fs.readFileSync('art/decor/' + f).toString('base64');
const script = s => `<script>${s.replace(/<\/script/g, '<\\/script')}</script>`;
// Some phones block saving for files opened from Downloads: then the game still runs, but forgets when closed.
const store = `try{localStorage.getItem('x')}catch(e){const m={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]},clear(){for(const k in m)delete m[k]}}})}`;
const html = read('index.html')
  .replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n/g, '')
  .replace('<link rel="stylesheet" href="styles.css">', () => `<style>${read('vendor/maplibre-gl.css')}\n${read('styles.css')}</style>`)
  .replace('<script src="vendor/supabase.js"></script>\n', '')
  .replace('<script type="module" src="src/main.js"></script>', () => [store, `window.HV_MANIFEST=${JSON.stringify(manifest)};window.HV_TREES=${JSON.stringify(trees)};window.HV_FILES=${JSON.stringify(files)}`, read('vendor/maplibre-gl.js'), js].map(script).join('\n'));
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/forest-test.html', html);
console.log('dist/forest-test.html', (html.length / 1e6).toFixed(1) + ' MB');
