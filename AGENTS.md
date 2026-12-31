# AGENTS.md — Block Buddies Math

## Project Overview
A zero-dependency, kid-friendly interactive web game teaching addition and subtraction through colorful toy blocks:
- **Stacking blocks** (via tap, drag-and-drop, or number keys) adds their numbers to the tower total and displays live addition equations.
- **Touching stacked blocks** breaks them into colorful shards, settles upper blocks down, and reduces the total while showing the subtraction equation.
- Includes **Quests Mode** (guided addition, subtraction, and mixed puzzles with stars, streaks, and unlockable stickers across 3 age levels: `1–5`, `1–7`, `1–10`) and **Free Build Mode**.

## Testing
See `TESTING.md`. Primary device: son's Honor tablet, landscape, installed PWA. Tablet first, phone second. Kid playtest notes outrank agent opinions.

## Commands
- **Run tests**: `npm test` (runs built-in `node:test` suites in `test/*.test.js`)
- **Start server**: `npm start` (defaults to `HOST=127.0.0.1` and `PORT=3000`)

## Architecture & Conventions
- `public/game-logic.js`: Pure, deterministic ES module shared between browser UI and unit tests. Keep state transitions pure and unit-tested.
- `public/app.js`, `public/audio.js`, `public/styles.css`, `public/index.html`: Zero-dependency frontend using Pointer Events for unified mouse/touch drag-and-drop + tap support and Web Audio API for musical chimes and pop effects.
- `server.js`: Minimal Node HTTP static server enforcing strict `Content-Security-Policy` (`connect-src 'self'`, `script-src 'self'`) and directory-traversal protection. Never hardcode private IPs.
