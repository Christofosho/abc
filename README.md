# ABC Flash Cards

A simple, toddler-friendly alphabet flash card app built with [Lit](https://lit.dev/).
Tap the big card to move to the next letter. Rapid, accidental taps are debounced
so a burst of tapping advances only one letter.

## Features

- Big tappable letter card with a full A–Z progress strip
- Leading-edge debounce (500 ms) that absorbs toddler "spam taps"
- Progress persists in `localStorage` between visits
- Wraps from Z back to A
- Responsive, high-contrast, reduced-motion-friendly UI
- Storage behind an adapter interface so a backend can be added later

## Quick start

```bash
npm install
npm run dev
```

Then open the printed local URL.

## Scripts

| Command             | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the Vite dev server            |
| `npm run build`     | Build the static site into `dist/`   |
| `npm run preview`   | Preview the production build         |
| `npm run lint`      | Run ESLint                           |
| `npm run lint:fix`  | Run ESLint and fix safe issues       |
| `npm test`          | Run the Vitest suite once            |
| `npm run test:watch`| Run Vitest in watch mode             |
| `npm run coverage`  | Run tests with a coverage report     |
| `npm run check`     | Lint and test together               |

## Project structure

```
src/
  adapters/
    progress-adapter.js        # Interface all storage adapters implement
    local-storage-adapter.js   # Default browser persistence
    memory-adapter.js          # In-memory adapter for tests/fallbacks
  components/
    abc-app.js                 # State, adapter wiring, debounced advance
    abc-flashcard.js           # Presentational card + alphabet strip
  data/alphabet.js
  utils/
    debounce.js                # Leading-edge debounce with cooldown
    progress.js                # Index normalization
test/                          # Vitest + happy-dom tests
```

## Swapping in remote progress later

The app never touches storage directly. It accepts an adapter that implements:

```js
await adapter.load();   // -> { currentIndex: number }
await adapter.save({ currentIndex });
await adapter.clear();
```

To add a backend, create a class extending `ProgressAdapter` (or matching the
same shape) and pass it to the app:

```js
import { AbcApp } from './src/components/abc-app.js';

const app = document.querySelector('abc-app');
app.adapter = new RemoteProgressAdapter({ apiKey });
```

The components and tests do not need to change.

## Deployment

The build uses a relative base (`base: './'`), so it works on a GitHub Pages
project site without configuration. The workflow in
`.github/workflows/ci.yml` lints, tests, builds, and deploys `dist/` to Pages on
pushes to `main`.

To enable it, go to **Settings → Pages** in the GitHub repository and set
**Source** to **GitHub Actions**.

## License

MIT
