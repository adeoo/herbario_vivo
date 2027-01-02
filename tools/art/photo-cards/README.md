# Photo cards

How the cards made from real photos are built. The heavy files (cut-out pictures, fonts) are in the project folder, `plant-game/photo-cards/pipeline/`; copy `k/*.png` and `k/fonts` next to these files first.

1. **Photo**: pick from the list of copyright-free photos (`cc0-photos-all-plants.tsv` in the project folder). `cutouts/cs.py` makes contact sheets.
2. **Cut out**: `cutouts/masks.py` (BiRefNet) for clear subjects; `cut6.py` to `cut13.py` for trees that need help by hand.
3. **Sticker look**: `cutouts/proc6.py`, `proc7.py`, `proc8.py` (colours, outlines).
4. **Scene**: `plants.js`, `plants2.js`, `plants3.js` to `plants6.js`, with the drawing tools of `lib.js`. `node render.js preview <plant>` shows it, `node render.js game <plant>` writes the two layers.
5. **Into the game**: `python3 tools/art/add-photo-cards.py <folder>`.

## Art check before a card is finished
- **Place**: the background is somewhere the plant really grows in Brazil (look it up; a cactus desert for an Atlantic Forest tree was wrong).
- **Tree**: one full round crown that joins the trunk, no copied or mirrored parts, a straight believable trunk, no flat or boxy top.
- **Bloom** really shows the plant's flowers, in their real colour; flowers and fruit are photos, not drawings.
- **Steps**: Ancestral is clearly bigger than Bloom; the light is even over the whole crown.
- **Series**: no two plants share a scene, and the thumbnail is readable.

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
| Sibipiruna | 246576415, 160173981, 209435305, 715178046, 770079091, 770079158 |
| Primavera | 58774399, 253987457, 524331184, 60973663, 261347178, 77145177 |
| Quaresmeira | 351380558, 476802841, 618694504, 547661513, 68357721, 354843763 |
| Jerivá | 259787953, 476801753, 426338985, 473418149, 286282230, 221760126 |
| Guaimbê | 631909146, 465331484, 618175855, 346394947, 352276512 |
| Ipê-amarelo | 484643789, 341149364, 10622100, 459708788, 624793275, 283526332 |
| Pau-ferro | 352773342, 685891907, 207451754, 658083695, 681640856 |
| Paineira | 247283486, 347728670, 209297814, 355378523, 360018717, 114520021 |
| Aroeira | 60642904, 128598929, 156843112, 111563062, 57241887 |
| Manacá | 349674378, 349839569, 713348279, 505618365, 436314017, 547661513 (bark of a quaresmeira, same genus) |
| Jabuticaba | 654186485, 600735488, 312570822, 197945593, 206654991, 215198002, 580144193 |
| Goiabeira | 285531721, 9056607, 251715307, 42806825, 268087256, 122898145, 31205130, 31205127 |
| Ipê-branco | 59089504, 52802812, 735061008, 313221987 |
| Embaúba | 478319753, 477657234, 170904626, 174745971, 174745891, 341527181 |
| Caliandra | 487477854, 530370703, 108489274, 414007177, 557150297, 580144193 (bark of a jabuticaba) |
| Cravo-do-mato | 394828091, 388729126, 249345109, 101700365, 344179745, 344179739, 580144193 (the branch is a jabuticaba) |
| Juçara | 221756725, 221756009, 221763146, 221763092, 173857198, 145828117, 204182414 |
| Guapuruvu | 352387407, 567866267, 441431239, 623371017, 87439747, 455149171, 626605919, 580557350 |
| Jatobá | 104414788, 695835573, 99472382, 176469749, 347569139, 211848694 |
| Saboeiro | 110238600, 343002465, 343002264, 68726316 |
| Comigo-ninguém-pode | 471778493, 345103653, 467344101, 248142925 |
| Ora-pro-nóbis-de-árvore | 97879155, 466038640, 119354771, 107215842, 106075552, 349371022, 466038667 |
