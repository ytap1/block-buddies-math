# Block Buddies Math

**[Play Live →](https://ytap1.github.io/block-buddies-math/)** *(Installable Offline PWA)*

A zero-dependency, kid-friendly interactive connecting-cube game for learning addition and subtraction — designed tablet-first with zero ads, zero tracking, and gentle Web Audio feedback.

---

## Features

- **Stack & Add:** Stack numbered blocks via tap, drag-and-drop, or number keys to build a tower and watch live addition equations update.
- **Break & Subtract:** Tap stacked blocks to break them into colorful shards, settle upper blocks down, and see the subtraction equation update in real time.
- **Quests Mode:** Guided addition, subtraction, and mixed puzzles with stars, streaks, and unlockable stickers across 3 age levels (`1–5`, `1–7`, `1–10`).
- **Free Build Mode:** Open-ended exploration with no timer or wrong-answer penalties.
- **Offline-First PWA:** Installable on tablets and phones with full offline support.

---

## Architecture

- **`public/game-logic.js`** — Pure, deterministic ES module shared between the browser UI and unit tests.
- **`public/app.js`, `public/audio.js`, `public/styles.css`, `public/index.html`** — Zero-dependency frontend using Pointer Events for unified touch/mouse input and Web Audio API for gentle chimes and pop effects.
- **`server.js`** — Minimal Node HTTP static server with strict `Content-Security-Policy` (`connect-src 'self'`, `script-src 'self'`) and directory-traversal protection.
- **`test/`** — Automated unit test suite using Node's built-in `node:test` runner.

---

## Quick Start & Testing

```bash
# Start local server (http://127.0.0.1:3000)
npm start

# Run automated tests
npm test
```

See [`TESTING.md`](./TESTING.md) for the playtest checklist and [`AGENTS.md`](./AGENTS.md) for repository conventions.
