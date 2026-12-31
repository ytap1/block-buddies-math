import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialState,
  stackBlock,
  breakBlock,
  clearTower,
  nextChallenge,
  setMode,
  setDifficulty,
  generateChallenge,
  getCoachFeedback,
  calculateTotal,
  formatStackExpression,
  getSkipCountInfo,
  CUBE_SHAPES,
  createParadeState,
  toggleParadeCube,
  fillParadeShape,
  clearParadeShape,
  getParadeCount
} from '../public/game-logic.js';

test('stacking blocks adds their numbers and formats addition equations', () => {
  let state = createInitialState({
    mode: 'sandbox',
    startingValues: []
  });

  assert.equal(state.total, 0);
  assert.equal(state.blocks.length, 0);

  const first = stackBlock(state, 3);
  assert.equal(first.added, true);
  state = first.state;
  assert.equal(state.total, 3);
  assert.equal(state.lastAction.type, 'add');
  assert.equal(state.lastAction.equationText, '3');

  const second = stackBlock(state, 4);
  assert.equal(second.added, true);
  state = second.state;
  assert.equal(state.total, 7);
  assert.equal(state.lastAction.equationText, '3 + 4 = 7');
  assert.equal(state.lastAction.stackExpression, '3 + 4 = 7');

  const third = stackBlock(state, 2);
  state = third.state;
  assert.equal(state.total, 9);
  assert.equal(state.lastAction.equationText, '7 + 2 = 9');
  assert.equal(formatStackExpression(state.blocks), '3 + 4 + 2 = 9');
});

test('touching any block in the stack breaks it and reduces the total (subtraction)', () => {
  let state = createInitialState({
    mode: 'sandbox',
    startingValues: [4, 3, 2]
  });

  assert.equal(state.total, 9);
  const middleBlockId = state.blocks[1].id; // value 3

  const broken = breakBlock(state, middleBlockId);
  assert.equal(broken.broken, true);
  assert.equal(broken.removedBlock.value, 3);
  assert.equal(broken.removedIndex, 1);

  state = broken.state;
  assert.equal(state.total, 6);
  assert.equal(state.blocks.length, 2);
  assert.deepEqual(
    state.blocks.map((b) => b.value),
    [4, 2]
  );
  assert.equal(state.lastAction.type, 'subtract');
  assert.equal(state.lastAction.equationText, '9 − 3 = 6');
  assert.equal(state.lastAction.stackExpression, '4 + 2 = 6');
});

test('overshooting a quest target prompts subtraction hint and breaking block completes quest', () => {
  let state = createInitialState({
    mode: 'quest',
    difficulty: 'sprout',
    challenge: {
      kind: 'add',
      title: 'Stack Up!',
      prompt: 'Stack blocks together to make 6!',
      target: 6,
      startingValues: [2]
    }
  });

  // Stack 5 -> total becomes 7 (over by 1)
  state = stackBlock(state, 5).state;
  assert.equal(state.total, 7);
  assert.equal(state.completedChallenge, false);

  // Stack 1 -> total becomes 8, now blocks are [2, 5, 1], over by 2 -> exact block 2 exists!
  state = stackBlock(state, 1).state;
  assert.equal(state.total, 8);
  const hint = getCoachFeedback(state);
  assert.equal(hint.tone, 'subtract');
  assert.match(hint.message, /Over by 2! Touch a 2 block/);

  // Touch the 2 block to break it: 8 - 2 = 6 -> wins the quest!
  const firstBlockId = state.blocks[0].id;
  state = breakBlock(state, firstBlockId).state;
  assert.equal(state.total, 6);
  assert.equal(state.completedChallenge, true);
  assert.equal(state.stars, 1);
  assert.equal(state.streak, 1);
  assert.equal(state.unlockedStickers.length, 1);
});

test('generateChallenge produces addition, subtraction, and mixed challenges across rounds', () => {
  const c1 = generateChallenge('sprout', 1, () => 0.4);
  assert.equal(c1.kind, 'add');
  assert.ok(c1.target > calculateTotal(c1.startingValues.map((value) => ({ value }))));

  const c2 = generateChallenge('sprout', 2, () => 0.4);
  assert.equal(c2.kind, 'subtract');
  const startSum2 = c2.startingValues.reduce((s, n) => s + n, 0);
  assert.ok(startSum2 > c2.target, 'subtraction challenge starts higher than target');

  const c3 = generateChallenge('explorer', 3, () => 0.5);
  assert.equal(c3.kind, 'mixed');
  assert.notEqual(
    c3.startingValues.reduce((s, n) => s + n, 0),
    c3.target
  );
});

test('enforces max tower height and rejects invalid block numbers', () => {
  let state = createInitialState({
    mode: 'quest',
    difficulty: 'sprout',
    challenge: {
      kind: 'add',
      title: 'Stack Up!',
      prompt: 'Make 9!',
      target: 9,
      startingValues: [1, 1, 1, 1, 1, 1, 1, 1] // 8 blocks = sprout quest maxBlocks
    }
  });

  const fullAttempt = stackBlock(state, 2);
  assert.equal(fullAttempt.added, false);
  assert.equal(fullAttempt.reason, 'tower_full');

  const invalidAttempt = stackBlock(clearTower(state), 0);
  assert.equal(invalidAttempt.added, false);
  assert.equal(invalidAttempt.reason, 'invalid_value');
});

test('mode, difficulty switching, and nextChallenge maintain clean game state', () => {
  let state = createInitialState({ mode: 'quest', difficulty: 'sprout' });
  state = setMode(state, 'sandbox');
  assert.equal(state.mode, 'sandbox');
  assert.equal(state.challenge, null);

  state = setDifficulty(state, 'wiz');
  assert.equal(state.difficulty, 'wiz');

  state = setMode(state, 'quest');
  assert.equal(state.mode, 'quest');
  assert.ok(state.challenge);

  const prevRound = state.round;
  state = nextChallenge(state);
  assert.equal(state.round, prevRound + 1);
  assert.equal(state.completedChallenge, false);
});

test('MathLink cube shapes match multi-column layouts and snap/break cubes cleanly', () => {
  assert.deepEqual({ cols: CUBE_SHAPES[4].cols, rows: CUBE_SHAPES[4].rows }, { cols: 2, rows: 2 });
  assert.deepEqual({ cols: CUBE_SHAPES[6].cols, rows: CUBE_SHAPES[6].rows }, { cols: 2, rows: 3 });
  assert.deepEqual({ cols: CUBE_SHAPES[7].cols, rows: CUBE_SHAPES[7].rows }, { cols: 1, rows: 7 });
  assert.deepEqual({ cols: CUBE_SHAPES[8].cols, rows: CUBE_SHAPES[8].rows }, { cols: 2, rows: 4 });
  assert.deepEqual({ cols: CUBE_SHAPES[9].cols, rows: CUBE_SHAPES[9].rows }, { cols: 3, rows: 3 });
  assert.deepEqual({ cols: CUBE_SHAPES[10].cols, rows: CUBE_SHAPES[10].rows }, { cols: 2, rows: 5 });

  let parade = createParadeState({ activeNumber: 4, selectedColorId: 'purple' });
  assert.equal(getParadeCount(parade, 4), 0);

  // Snap 4 cubes one by one (+1 each)
  for (let i = 0; i < 4; i += 1) {
    const res = toggleParadeCube(parade, 4, i, 'purple');
    assert.equal(res.changed, true);
    assert.equal(res.actionType, 'add');
    parade = res.paradeState;
    if (i === 3) {
      assert.equal(res.justCompleted, true);
    }
  }
  assert.equal(getParadeCount(parade, 4), 4);
  assert.equal(parade.lastAction.equationText, '3 + 1 = 4');
  assert.ok(parade.completedNumbers.includes(4));

  // Break one cube off (-1)
  const broken = toggleParadeCube(parade, 4, 1);
  assert.equal(broken.actionType, 'subtract');
  parade = broken.paradeState;
  assert.equal(getParadeCount(parade, 4), 3);
  assert.equal(parade.lastAction.equationText, '4 − 1 = 3');

  // Fill 9 (3x3) and clear it
  parade = fillParadeShape(parade, 9, () => 0.2);
  assert.equal(getParadeCount(parade, 9), 9);
  parade = clearParadeShape(parade, 9);
  assert.equal(getParadeCount(parade, 9), 0);
  assert.equal(parade.lastAction.equationText, '9 − 9 = 0');
});

test('getSkipCountInfo detects counting by 2s, 7s, and 9s in Free Build up to 10 blocks', () => {
  let state = createInitialState({ mode: 'sandbox', difficulty: 'explorer', startingValues: [] });
  for (let i = 0; i < 7; i += 1) {
    state = stackBlock(state, 7).state;
  }
  const skip7 = getSkipCountInfo(state.blocks);
  assert.ok(skip7);
  assert.equal(skip7.step, 7);
  assert.equal(skip7.count, 7);
  assert.equal(skip7.total, 49);
  assert.equal(skip7.multiplicationText, '7 × 7 = 49');
  assert.equal(skip7.sequenceText, '7, 14, 21, 28, 35, 42, 49');

  const feedback = getCoachFeedback(state);
  assert.equal(feedback.tone, 'skip');
  assert.match(feedback.message, /Counting by 7s!/);

  // Mixed blocks should not trigger skip count
  state = stackBlock(state, 2).state;
  assert.equal(getSkipCountInfo(state.blocks), null);

  // Free Build allows up to 10 blocks even on Sprout
  let twos = createInitialState({ mode: 'sandbox', difficulty: 'sprout', startingValues: [] });
  for (let i = 0; i < 10; i += 1) {
    const res = stackBlock(twos, 2);
    assert.equal(res.added, true);
    twos = res.state;
  }
  assert.equal(twos.total, 20);
  assert.equal(getSkipCountInfo(twos.blocks).multiplicationText, '10 × 2 = 20');
  assert.equal(stackBlock(twos, 2).added, false);
});

test('picture shapes (tree, bird, heart) have valid masks and support snapping/clearing', () => {
  for (const key of ['tree', 'bird', 'heart']) {
    const shape = CUBE_SHAPES[key];
    assert.equal(shape.isPicture, true);
    assert.equal(shape.mask.length, shape.cols * shape.rows);
    const ones = shape.mask.filter((v) => v === 1).length;
    assert.equal(ones, shape.value);
  }

  let parade = createParadeState({ activeNumber: 'tree', selectedColorId: 'teal' });
  assert.equal(parade.activeNumber, 'tree');
  assert.equal(getParadeCount(parade, 'tree'), 0);

  for (let i = 0; i < CUBE_SHAPES.tree.value; i += 1) {
    const res = toggleParadeCube(parade, 'tree', i, 'teal');
    assert.equal(res.changed, true);
    parade = res.paradeState;
    if (i === CUBE_SHAPES.tree.value - 1) {
      assert.equal(res.justCompleted, true);
    }
  }
  assert.equal(getParadeCount(parade, 'tree'), 8);
  assert.ok(parade.completedNumbers.includes('tree'));

  parade = clearParadeShape(parade, 'tree');
  assert.equal(getParadeCount(parade, 'tree'), 0);

  parade = fillParadeShape(parade, 'heart', () => 0.5);
  assert.equal(getParadeCount(parade, 'heart'), 11);
  assert.ok(parade.completedNumbers.includes('heart'));
});
