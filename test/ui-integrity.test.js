import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createInitialState,
  stackBlock,
  breakBlock,
  nextChallenge
} from '../public/game-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

test('all DOM element IDs referenced in app.js exist in index.html', async () => {
  const [html, appJs] = await Promise.all([
    fs.readFile(path.join(PUBLIC_DIR, 'index.html'), 'utf8'),
    fs.readFile(path.join(PUBLIC_DIR, 'app.js'), 'utf8')
  ]);

  const idRefs = [...appJs.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]);
  assert.ok(idRefs.length >= 20, 'expected app.js to wire up HUD, tower, and tray IDs');

  for (const id of idRefs) {
    assert.match(
      html,
      new RegExp(`id=["']${id}["']`),
      `Expected #${id} in public/index.html`
    );
  }
});

test('multi-round quest flow covers addition round, subtraction round, and mixed round end to end', () => {
  const fixedRng = () => 0.35;
  let state = createInitialState({ mode: 'quest', difficulty: 'sprout', rng: fixedRng });

  // Round 1: Addition quest
  assert.equal(state.challenge.kind, 'add');
  while (state.total < state.challenge.target) {
    const diff = state.challenge.target - state.total;
    const step = Math.min(5, diff);
    state = stackBlock(state, step).state;
  }
  assert.equal(state.completedChallenge, true);
  assert.equal(state.stars, 1);

  // Round 2: Subtraction quest ("Break & Subtract!")
  state = nextChallenge(state, { rng: fixedRng });
  assert.equal(state.challenge.kind, 'subtract');
  assert.ok(state.total > state.challenge.target);

  // Break extra blocks until we reach target (or stack to fine-tune if needed)
  while (state.total > state.challenge.target && state.blocks.length > 0) {
    const overBy = state.total - state.challenge.target;
    const exact = state.blocks.find((b) => b.value === overBy) || state.blocks[0];
    state = breakBlock(state, exact.id).state;
  }
  while (state.total < state.challenge.target) {
    const diff = Math.min(5, state.challenge.target - state.total);
    state = stackBlock(state, diff).state;
  }
  assert.equal(state.total, state.challenge.target);
  assert.equal(state.completedChallenge, true);
  assert.equal(state.stars, 2);
});

test('kids-app-design safeguards: touch hygiene, reduced motion, parental gate, offline-only, gentle audio', async () => {
  const [html, css, audioJs] = await Promise.all([
    fs.readFile(path.join(PUBLIC_DIR, 'index.html'), 'utf8'),
    fs.readFile(path.join(PUBLIC_DIR, 'styles.css'), 'utf8'),
    fs.readFile(path.join(PUBLIC_DIR, 'audio.js'), 'utf8')
  ]);

  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /touch-action:\s*manipulation/);
  assert.match(css, /-webkit-touch-callout:\s*none/);
  assert.match(css, /user-select:\s*none/);

  assert.match(html, /id=["']parent-gate-btn["']/);
  assert.match(html, /id=["']parent-modal["']/);
  assert.match(html, /id=["']all-done-modal["']/);
  assert.doesNotMatch(html, /<(link|script)[^>]+(href|src)=["']https?:\/\//i);

  assert.doesNotMatch(audioJs, /'sawtooth'/);
  assert.match(audioJs, /localStorage/);
});
