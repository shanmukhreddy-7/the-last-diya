# The Last Diya

**[Play in your browser](https://the-last-diya-khaki.vercel.app)** · A solo Diwali puzzle adventure by shanmukhreddy-7

![A single lamp above the river at dusk](docs/title.jpg)

On Diwali night, just one clay lamp is burning. Carry its flame from doorway to doorway until the city glows again. Each of nine chapters reveals a small story about the people sharing the light.

## How to play

1. The gold ring marks the flame. Tap a neighbouring lamp or drag along a dotted thread to pass the flame.
2. Illuminate every thread exactly once. You can return to a lamp as often as the unused threads allow.
3. From **Lotus Gate** onwards, crossing a thread costs a drop of oil. A pink lotus fills the lamp on the first visit only. Arriving on your last drop works. Visiting too early can waste a refill.
4. Finish without using **Undo** or **Hint** to earn a perfect trail star. Replay unlocked chapters from the title screen.

There is no timer. **Z** undoes a move, **R** restarts, **H** shows a hint, and **Escape** opens the rules during play. Hints automatically rewind an impossible trail to a solvable position. The speaker button toggles sound effects.

![A half-lit rangoli in Peacock Garden](docs/game.jpg)

[View the mobile layout](docs/mobile.jpg)

## Design

The puzzle brings two Diwali traditions together. Small oil lamps mark the vertices of a rangoli, a decorative pattern often made at a home's entrance. As you share the flame, the pattern fills with gold and the city regains colour. The final sparks travel back to the centre.

The first three chapters teach single-stroke paths. The middle three introduce oil management. The final three combine an inner polygon with outer petals, giving players several ways to reach a refill but fewer ways to leave it. A route that covers every thread can still fail if it spends too much oil between flowers.

## Run locally

Use Node.js 24 and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production build, run `npm run build` and serve `dist/` as a static site with `npx vite preview`. The public build uses Vercel's Vite preset. No API keys, database or sign-in are required.

## Architecture

| File | Responsibility |
| --- | --- |
| index.html | Title, game controls and native dialog |
| src/main.js | Pointer and keyboard input, path history, chapter flow, particles, Web Audio effects and progress |
| src/puzzles.js | Graph layouts and a depth-first search for valid continuations |
| src/art.js | Canvas 2D rendering, cached rangoli geometry, flickering lamps and illuminated threads |
| src/style.css | Responsive layout and motion preferences |
| public/ | Riverside artwork and font licenses |
| docs/ | Screenshots captured in Chrome |
| test.mjs, mobile.mjs | Playwright desktop and touch checks |

Each move appends one vertex to the path. Replaying this short history reconstructs burned threads, visited lotuses and remaining oil, so undo restores exactly the previous state. The solver considers unused incident edges and tracks the oil budget after each move. The first full continuation supplies a hint. The longest puzzle has 18 threads.

The browser saves unlocked chapters and stars locally in `diyaProgress` and `diyaMedals`. Clearing site data resets both. No game account is required.

## Verify

With Google Chrome installed and the dev server on port 5173, run in a second terminal:

```sh
npm test
node mobile.mjs
```

The desktop test solves every board through the UI and checks the ending. The mobile test exercises tapping, undo, hint and rules at 375 × 667. Both update screenshots in docs. Set the URL environment variable to test a deployment.

## Credits and license

- Solo project by **shanmukhreddy-7** for the Unstop Igniters Club festival challenge at SRM University-AP. Developed with OpenAI Codex assistance. The riverside illustration was generated with OpenAI image generation for this game.
- Rangoli geometry, lamps and effects are drawn in code. Sound effects use Web Audio oscillators.
- [Cinzel](https://fontsource.org/fonts/cinzel) and [DM Sans](https://fontsource.org/fonts/dm-sans) via Fontsource under the SIL Open Font License. License copies are included in public.
- [Vite](https://vite.dev/) for development and builds, [Playwright](https://playwright.dev/) for browser tests and [Prettier](https://prettier.io/) for formatting.

Project code is available under the [MIT License](LICENSE).
