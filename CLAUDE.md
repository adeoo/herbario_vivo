# Instructions for AI sessions working on Herbário Vivo

1. Read `DESIGN.md` before any change. It holds the UI and change rules agreed with Adel. Follow it.
2. The most important rule: a fix changes only what's needed. Never add buttons, screens, settings, notifications or features that weren't asked for. Propose them to Adel first, with a picture.
3. No emojis anywhere in the interface. Icons come only from `icon()` in `src/ui/icons.js` (Phosphor duotone).
4. Look at references (Apple HIG, Material 3, WCAG 2.2, well-known apps) before deciding anything about the UI, and say which ones you used.
5. Texts go in `src/lang/en.js` and `src/lang/pt.js`, never in the screen code.
6. Before publishing, run `npm test` and the e2e tests (`node tests/e2e/run.js --device=iphone|android|small --lang=en|pt`), and look at the screenshots.
7. See `README.md` for how the code is organised.
