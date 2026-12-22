// Copies the test version into a folder of the live website, so it opens with one tap at /forest-test/.
//   node tools/build-testpage.js <checkout of master>
// Only the folder forest-test/ is written. The live game's own files are not touched.
import fs from 'node:fs';
import path from 'node:path';
const site = process.argv[2];
if (!site || !fs.existsSync(path.join(site, 'index.html'))) throw new Error('Give the folder of the live website');
const out = path.join(site, 'forest-test');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const f of ['src', 'art', 'icons', 'styles.css', 'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css']) fs.cpSync(f, path.join(out, f), { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync('index.html', 'utf8')
  .replace('<title>', '<meta name="robots" content="noindex">\n<title>')
  .replace(/<link rel="manifest"[^>]*>\n/, '')
  .replace('<script src="vendor/supabase.js"></script>\n', ''));
console.log('written', out);
