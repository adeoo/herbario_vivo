# Herbário Vivo: UI and change rules

Agreed with Adel on 21 Dec 2026. Every change to the app, by a person or an AI, follows these rules.

These rules come from the standards most app teams follow: Apple's Human Interface Guidelines, Google's Material Design 3, the WCAG 2.2 accessibility rules (level AA) and Nielsen's 10 usability heuristics. 

## 1. Change control (the most important rule)
1. A fix changes only what is needed to fix the problem. Do not add new buttons, screens, settings, messages or features along with it.
2. If a fix seems to need something new, propose it to Adel first (with a picture), and build it only after he says yes.
3. Nothing gets removed or moved without Adel's yes.
4. Every change says what changed on screen, with a before and after screenshot.

## 0. Decide with references
1. Before any UI decision (colour, layout, component, wording, flow), look at references first: the standards above, and well-known apps or games that solve the same problem. Say which references you used.
2. Never invent a new pattern when a standard one exists.

## 2. Icons and emojis
1. No emojis anywhere in the app's interface: buttons, tabs, titles, labels, notifications, banners, empty states and error messages.
2. All icons come from Phosphor Icons, duotone style (phosphoricons.com), through `icon('name')` in `src/ui/icons.js`. To add one, put its name in `tools/build-icons.js` and run `node tools/build-icons.js`. No other icon library, no emojis, no hand-made icons unless Adel draws them.
3. Icon sizes: 24 px in buttons and lists, 28 px in the bottom tabs.
4. Icons in the bottom tabs always have a text label under them. An icon alone is allowed only for very well-known actions (close, back, zoom), and it always has an accessible name.
   Exception: the Google logo on "Continue with Google" keeps Google's own colours on a white button, because Google's branding rules ask for it.
5. Illustrations (plant art, cards, map trees) are artwork, not icons. They keep the cartoon style.

## 3. Layout and navigation
1. The bottom bar has a maximum of 5 tabs (Material and Apple limit). It stays the same on every main screen.
2. Each screen has one main action at most, shown as the one green (primary) button.
3. Other actions use secondary (white) or text buttons. Never two primary buttons on one screen.
4. Spacing uses steps of 4 and 8 px (8, 12, 16, 24, 32). Colours, corner radius, borders and shadows come only from the shared values at the top of `styles.css`. No one-off inline styles.
5. Reuse the existing pieces (button, box, card, tile, modal, toast) before making a new one.

## 4. Buttons and touch
1. Every tappable thing is at least 44 by 44 px (Apple), ideally 48 px (Material).
2. Buttons use a verb that says what happens: "Take photo", "Save", "Delete finds". Avoid "OK" when a verb fits.
3. Destructive actions (delete, sign out, leave partner) are red text or outline, sit at the bottom of Settings, and always ask to confirm. The confirm box names exactly what will be lost and uses the same verb on its button.

## 5. Text
1. Sentence case ("Take a photo", not "Take A Photo").
2. Plain, friendly words. At most one exclamation mark per screen.
3. Every text exists in English and Portuguese, in the language files. No text written inside screen code.
4. Notifications (toasts) are one short line, at most about 60 characters, and disappear after about 4 seconds.
5. Error messages say what happened and what to do next, with no codes or technical words.
- Stay inside the story. No text may mention unfinished work, missing pictures, how the game is built, or speak to its makers. If something is not ready, show a normal stand-in and say nothing (Adel, 23 Dec 2026).

## 6. Feedback and notifications
1. Use a toast only to confirm something the player just did, or for a short error.
2. Use a full screen or a card for results that matter (new card, plant ID result).
3. Use a confirm box only before something that cannot be undone.
4. Never show more than one toast at a time. Never notify for things the player didn't do.

## 7. Accessibility (WCAG 2.2 AA)
1. Text contrast is at least 4.5 to 1, and icons and borders at least 3 to 1.
2. Body text is at least 16 px. Small text is never under 12 px.
3. Never use colour alone to show meaning. Add an icon or word too (for example on map pins: you, partner, both).
4. Animations respect the phone's "reduce motion" setting.
5. Every image and icon-only button has a text description for screen readers.

## 8. Settings stay small
1. Settings holds only: name, language, partner, install help, tutorial, about, sign out, and the destructive actions at the bottom.
2. A new setting needs Adel's yes (rule 1.2).

## 9. Before publishing any UI change
1. Check it on iPhone, Android and small-phone sizes, in English and Portuguese (the automatic tests do this).
2. Compare the screenshots against these rules.
3. All tests pass.

## 10. Colours and shapes: "Honey toy" (picked by Adel, 22 Dec 2026)
Made to match the little toy trees: warm, rounded and chunky, with no dark outlines. All colours are variables at the top of `styles.css`. Use the role, not a raw colour.
- `--cream` and `--paper`: warm backgrounds and panels. `--ink`: brown text and icons.
- `--primary` leaf green: the one main action per screen (`.btn.y`) and the camera button, with a darker bottom edge (`--press`).
- `--tonal` honey: selected chips and things, never the main action and not a plain background for information.
- `--soft` light honey: every other button or tile that sits on a panel, and the track of a two-way switch. A cream button on a cream panel disappears (Adel, 2 Jan 2027).
- The palette is calm on purpose, to match the photo cards, so the trees stand out (Adel, 2 Jan 2027). No lime green or bright cyan on large areas.
- `--danger` red: destructive actions only (`.btn.danger`, inside `.danger-zone`).
- Blue = you, pink = your partner. Always paired with a letter, or a heart when it is both of you.
- Panels and buttons get their shape from a soft lower edge (`--sh`), not from an outline.
- The map (`src/map/style.js`) is soft sand with muted greens, so the trees you found stand out. Only found trees are drawn as trees on it.

## 11. Show only what matters
1. No permanent notes, legends or explanations on the main screens. If something needs explaining, do it once, at the moment it matters.
2. The map fills the screen like the forest: pills float on it, and the panel with the plants not found yet sits under it.
3. Week shows stats only, in three panels. Settings is its own page, behind the gear on Week.
4. Trees may sway gently. Movement stops when the phone asks for reduced motion.

## 12. Stickers and the album (asked for by Adel, 23 Dec 2026)
The album is a book and every card is a sticker in it. References: Panini albums (numbered empty places, special edges), Pokémon TCG Pocket (full picture, leans and catches the light), field guides (the back).
1. The painting is the card. Only the name and the level sit on it. Everything else is on the back or below, on the plain page.
2. The edge tells the level: Sprout = plain paper, Bloom = petals, Ancestral = gold with growth rings, Dupla = pearl foil. No other colours or badges on a sticker.
3. No boxes and no title icons on the pages of the album: use type size and space to show what matters.
4. An empty place shows its number and the plant's name, so players know what to look for (asked for by Adel, 29 Dec 2026). A Dupla or an Ancestral that is not earned never shows its picture. Every card and every empty place has the same size, and its name under it (Adel, 2 Jan 2027).
5. A peeling corner means "this turns over", and it is a real button.
6. An earned sticker stays in the book when the plant grows. Rare plants start at Bloom, so they have no Sprout place.
7. Two tabs: Stickers and Trees (what you found, sets, plants without a card). Stickers has two views: Found (every sticker you earned, newest find first) and All (one place per plant, with its best sticker). The album opens the way you left it. Your own stickers must never need long scrolling (Adel, 2 Jan 2027).
8. In All, found and missing plants stay together in one list, always in the same order. No tips, tilted cards or decoration on the album pages: Adel found that messy (2 Jan 2027).
9. Tips open only when you tap a plant not found yet: two close-ups with a few words each (`src/data/closeups.js`), then its months. They are cut from the plant's own Bloom picture, never from a Dupla or an Ancestral.
10. The map has no tips. It is for looking back at what you found: players walk without it open (Adel, 2 Jan 2027).

### Photo cards (approved by Adel, 29 Dec 2026)
The cards are being replaced, in batches, by cards made from real copyright-free photos. The forest trees do not change.
1. The plant is a real photo (the photo itself must be CC0), cut out, with brown outlines and stronger colours. The place around it is drawn. No AI painting.
2. Same plant, same colours on every level. Sprout stays inside the card, Bloom comes out of it, Ancestral towers over it on a shiny background, Dupla is a real pair seen up close.
3. Every plant has its own place, weather and time of day. No scene comes back on another plant, and a sun is not the default.
4. Before a card goes in: full crown, nothing cut off, no holes or loose bits, a trunk that joins the crown and has a believable size, readable at album size.
5. A card must move without being drawn again: only `transform` and `opacity` may follow `--mx` and `--my` on a big card (asked for by Adel, 2 Jan 2027: smoother, same look). The album shows the small pictures; a big card shows them until the full ones arrive.
6. Never describe or show the Dupla of a new plant to Adel before it is earned, and show only one or two samples of a batch.

