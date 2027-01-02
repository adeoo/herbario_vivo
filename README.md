# Herbário Vivo 🌿

A co-op card game for two: walk around São Paulo, photograph native plants, and grow a shared deck of cards. At home, play the **Clareira**, a co-op puzzle that uses your cards.

Made for phones (Android Chrome, iPhone Safari). It can be added to the home screen like an app.

- **Play:** https://adeoo.github.io/herbario_vivo/
- **Try without an account:** https://adeoo.github.io/herbario_vivo/?demo (saved only on that phone)

## The forest

The same code runs everywhere; `src/config.js` looks at the address. On GitHub Pages it is the **live game** (accounts, one shared forest per pair, Pl@ntNet). Anywhere else, such as the test site, it is the **test version**: no account, saved only on that phone, with "Pretend walk" and "Next day". The test version never goes online, so trying things there can't change the real forest.

**Publishing:** try it on the test branch, run the checks, raise `version` in `src/config.js` and `VERSION` in `sw.js`, then move `master` to it.

- **Map** = diary: each real tree you found is a small tree standing where it was found.
- **Seeds:** one photo, one seed: each player's first photo of a tree gives 1 seed. Found by one = common; the same tree found by both = strong (grows at once); found together = twin (counts as fruit and flower tree). Twin seeds come only from finds together.
- **Cards:** one per native plant. Different real trees raise it: Sprout, Bloom, Ancestral. Season stamps (leaf, flower, fruit) come from what Pl@ntNet sees in the photo; in the test version you pick them by hand.
- **Waking up cards:** when a sleeping plant gets its card, the card waits for the player to wake it (`src/ui/wake.js`, rules in `wakeCard` in `src/forest/engine.js`). The old finds count as real trees, the pair gets one seed, and each partner has the moment on their own phone. Try it on the test version with `?sleepers` in the address (start the test over first).
- **Plants without a card:** natives are "sleeping pages" (honey + a seed), foreign plants are "travellers" (travel points, only for decorations), unknown ones are "mystery pages".
- **Forest:** endless land of hexagon tiles (pieces of 7) with rivers, ponds, rocks, logs, wildflowers and sea. Animals move in when the right trees touch, some only after a few nights, and leave one gift per kind each day (you take one a day). Life opens new land; honey can open it early.
- **A year of news:** animals hear about the forest in chapters, guests visit in their real months, and the Curupira sends letters and a small weekly wish.
- **Check it:** `npm test`, `node tools/sim-forest.js` (bots play a year; see the options at the top of the file), `node tests/e2e/run.js --device=android`.

**Adding things** (the rules read these lists, so no rule code changes):

| To add | Edit |
|---|---|
| a plant with a card | `src/data/plants.js` or `plants-76.js` (texts, months), one line in `FAMILY` and `FREQ` in `src/data/forest.js`, its picture cut with `python3 tools/art/cut-trees.py <folder>` (a sheet with several plants first goes through `split-sheet.py`) plus a `<plant>-broto: sprout` line in `art/trees/manifest.json`, its painted cards added with `python3 tools/art/add-cards.py <folder>` |
| a plant without a card | one line in `src/data/others.js` |
| an animal | one line in `ANIMALS` and its place in `CHAPTERS` (`src/data/forest.js`), its picture cut with `python3 tools/art/cut-animals.py <folder>`, its place in the forest and its trick in `SPOT`, and its eyes in `EYES` (`src/art/animals.js`), its name in both `src/lang/` files |
| a seasonal guest | the same, in `GUESTS` with its months |
| a kind of land, a weekly wish, a letter | their lists in `src/data/forest.js` |
| a decoration | its line in `DECOR` (`src/data/forest.js`), its name in both `src/lang/` files, its picture in `art/decor/` (cut with `python3 tools/art/cut-decorations.py <folder>`) |

All numbers are in `src/data/forest.js`. After changing one, run the simulation: a pair that walks twice a week should meet all 24 animals in about 10 to 12 months. Rules: `src/forest/engine.js`. Screen: `src/screens/forest.js`. Test tools (pretend walk, next day): `src/forest/testmode.js`.

- **One forest, two phones** (live game): both partners sign in and share the forest, basket, honey, cards, deck and day. "Try it without an account" keeps a separate forest on that phone only.
  - *Database:* `supabase/shared-forest.sql`, applied as migration `shared_forest`. Two closed tables (`forests`, `forest_finds`) that only the `forest_...` functions can reach. Accounts, names and partners stay in the older tables (`profiles`, `pairs`); the old `finds` and `clareira_runs` tables are no longer used.
  - *Changing the forest:* screens call `act('plant', ...)`, never the rules directly. A new kind of move is one line in `src/forest/moves.js`: name places (x, y), not tree numbers, and answer null when it is not possible.
  - *Both at once, or no internet:* `src/forest/sync.js` keeps this phone's unsent moves and plays them on top of the newest forest.
  - *Changing what a saved forest looks like:* raise `v` in `newForest` and convert older ones when they load. The database refuses saves from an older `v`.
  - *Continue with Google:* the button shows by itself once Google is switched on in Supabase (Authentication > Providers) and works only on addresses in Authentication > URL configuration > Redirect URLs. A new address for the game must be added there. The Google client's redirect URI is `https://utjgzmxnyxiqgmtzaeta.supabase.co/auth/v1/callback`. The client secret lives only in Supabase. Same verified email = same account.
  - *Check it:* `npm test`, and `POSTGREST=/path/to/postgrest node tests/e2e/shared.js` (two phones on a practice database) and `node tests/e2e/live.js` (the live game on the same practice database). `node tests/e2e/map.js` checks that every tree stays in its place on the street map.
- **Where it runs:** on its own test website (the Cloudflare Worker `herbario-vivo`, settings in `wrangler.jsonc`, rebuilt on every push to this branch). Never inside the live site.
- **One-file copy:** `npm run onefile` writes `dist/forest-test.html`.

## How it's built (short version)

Plain HTML, CSS and JavaScript. No build step: every file in this folder is what the browser loads. Accounts and saved progress live in a free [Supabase](https://supabase.com) project (`herbario-vivo`, São Paulo region).

| Folder / file | What's inside | Change it when you want to… |
|---|---|---|
| `src/data/plants.js` | The plant cards: role in the puzzle, number of copies, rarity, album set | add or remove a plant |
| `src/data/closeups.js` | The two close-ups and their words on the page of a plant not found yet | add a plant, or change what to look for |
| `src/data/catalog.js` | Names, facts, hints, seasons (generated from the art folder) | — (edit the art folder's `data/<id>.json`, then run `node tools/import-art.js`) |
| `art/plants/` | Painted pictures + `manifest.json` | swap art: overwrite a file with the same name |
| `art/trees/` | Little toy trees for the map and forest: a still picture plus a `-base` and a `-crown` layer (the crown moves in the breeze), listed in `manifest.json` | run `tools/art/cut-trees.py` on a folder with painted trees on a plain background: it cuts them, makes the layers and updates the list |
| `src/art/life.js` | What the animals do in the forest: hide in the leaves, walk, fly, swim, answer a tap. `nooks` in `art/trees/manifest.json` are the hiding places in each tree | change how animals move |
| `src/data/clareira.js` | Puzzle scenarios (board, threats, star goals) | add a scenario |
| `src/data/zones.js` | Map: bairros and parks | add a bairro or park |
| `src/map/style.js` | Colours and what the real street map shows (OpenStreetMap via OpenFreeMap, drawn by MapLibre) | change map colours, show/hide streets or labels |
| `src/lang/en.js`, `src/lang/pt.js` | Every word on screen | fix a text, add a language |
| `src/game/engine.js` | Puzzle rules | change a rule |
| `src/game/ai.js` | Bot partner + balance simulator | tune the bot |
| `src/core/collection.js` | Seeds, Eco/Dupla cards, evolution, weekly stats | change how cards are earned |
| `src/screens/` | One file per screen | change a screen |
| `src/ui/camera.js` | The camera: live inside the game on Android, the phone's own camera on iPhones | change how photos are taken |
| `src/ui/card.js`, `src/ui/sticker.js` | The stickers: how they look, how they lean and turn over | change a sticker |
| `styles.css` | All colours and shapes (variables at the top) | restyle |
| `supabase/schema.sql` | Database tables and security rules | change what is saved |

**Cards from real photos:** two pictures per card in `art/plants/` (`<plant>-<level>-back` = the card and its scene, `-top` = the tree that comes out of it). How they are made: `tools/art/photo-cards/README.md`. All 24 plants have them since version 2.8.0.

## Rules in one breath

- A plant becomes a **card** only when **both** partners have found it. Until then it's a **seed** ("waiting for Carol").
- **Dupla** (found together: same spot within 10 minutes and ~60 m): shiny card + a saved memory of the day.
- **Eco** (found on separate walks): the first finder's clue shows on the partner's map, and the find uncovers nearby bairros.
- Neither is better: they give different perks.
- **Evolution:** Sprout → Bloom at 5 finds → Ancestral at 15 finds in 3 bairros. The same tree twice doesn't count.

## Checking changes

```bash
npm install            # once
npm test               # rule tests (puzzle, cards, balance)
npm run sim            # bots play every scenario 1000 times and print star rates
npm start              # open http://localhost:8080/?demo
npm run test:e2e       # full playtest in Chrome as Adel + Carol, screenshots in test-results/
node tests/e2e/run.js --device=android --lang=pt
```

**Balance targets** (bots, 3-star rate): easy ≈ 45–65%, medium ≈ 20–30%, hard ≈ 4–12%. People plan better than the bot, so real players do better. After changing a scenario or a card's copies, run `npm run sim` and `npm test`.

## Releasing

Push to `master`: GitHub Pages publishes it in about a minute. Bump `VERSION` in `sw.js` (and `version` in `src/config.js`) so phones fetch the new files; the app shows "A new version is ready". Phones keep the pictures they already have: after adding or changing a picture, run `python3 tools/art/small-cards.py` (small versions of the photo cards) and `node tools/picture-list.js` (so phones notice the change). A unit test checks both.

## Later

- Automatic plant ID with Pl@ntNet (free key, kept in a Supabase Edge Function) — see `src/services/identify.js`.
- Two-phone live Clareira, solo players and any-partner play, more plants and cities.
