# Photo cards

How the cards made from real photos are built. The heavy files (cut-out pictures, fonts) are in the project folder, `plant-game/photo-cards/pipeline/`; copy `k/*.png` and `k/fonts` next to these files first.

1. **Photo**: pick from the list of copyright-free photos (`cc0-photos-all-plants.tsv` in the project folder). `cutouts/cs.py` makes contact sheets.
2. **Cut out**: `cutouts/masks.py` (BiRefNet) for clear subjects; `cut6.py`, `cut7.py`, `cut8.py` for trees that need help by hand.
3. **Sticker look**: `cutouts/proc6.py`, `proc7.py` (colours, outlines).
4. **Scene**: `plants.js`, `plants2.js`, with the drawing tools of `lib.js`. `node render.js preview <plant>` shows it, `node render.js game <plant>` writes the two layers.
5. **Into the game**: `python3 tools/art/add-photo-cards.py <folder>`.

Rules for how a card must look: `DESIGN.md`, section 12.

## Photo credits
All photos are CC0 (free for any use, no credit required), from iNaturalist. We list them anyway: `https://www.inaturalist.org/photos/<number>`.

| Plant | Photos |
|---|---|
| Ipê-roxo | 540598053 (Sprout: a yellow ipê seedling stands in), 713094158, 553916172, 551951604, 572422632 |
| Pau-brasil | 763863236, 658652986, 221810351 and the crown listed in the project folder |
| Clúsia | 463145766, 598269922, 618187146, 598269940, 604601272 |
| Dedaleiro | 664476749, 348740060, 348738137, 664476729, 93329460 |
| Pitanga | 614866945, 735455660, 423859411, 731346729, 476477150 |
