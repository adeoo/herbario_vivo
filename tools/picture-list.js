// Lists every picture with a mark of its content: node tools/picture-list.js  ->  art/pictures.json
// Phones keep the pictures they have seen. After an update the service worker compares this list with
// the one it had, and only forgets the pictures that really changed. A test checks that the list is up to date.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export function pictures() {
  const out = {};
  for (const dir of ['art', 'icons']) for (const f of fs.readdirSync(path.join(root, dir), { recursive: true }).map(f => `${dir}/${f.replaceAll('\\', '/')}`).sort())
    if (/\.(webp|png|svg|woff2?)$/.test(f)) out[f] = createHash('sha1').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 8);
  return out;
}
if (process.argv[1] === new URL(import.meta.url).pathname) fs.writeFileSync(path.join(root, 'art/pictures.json'), JSON.stringify(pictures(), null, 0).replaceAll(',', ',\n') + '\n');
