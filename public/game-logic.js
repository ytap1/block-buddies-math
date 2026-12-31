/**
 * Pure, deterministic game logic for Block Buddies Math.
 * Shared between browser UI and Node.js unit tests.
 */

export const BLOCK_PALETTE = {
  1: { color: '#FF5964', shadow: '#D63843', text: '#FFFFFF', name: 'Coral' },
  2: { color: '#FF9233', shadow: '#D96E12', text: '#FFFFFF', name: 'Tangerine' },
  3: { color: '#FFC914', shadow: '#D4A100', text: '#3B2800', name: 'Sunshine' },
  4: { color: '#3CD070', shadow: '#22A451', text: '#FFFFFF', name: 'Meadow' },
  5: { color: '#17BEBB', shadow: '#0E9290', text: '#FFFFFF', name: 'Lagoon' },
  6: { color: '#3886FF', shadow: '#1D64D6', text: '#FFFFFF', name: 'Sky' },
  7: { color: '#8A5CF6', shadow: '#6839D4', text: '#FFFFFF', name: 'Grape' },
  8: { color: '#F15BB5', shadow: '#C8378E', text: '#FFFFFF', name: 'Berry' },
  9: { color: '#70E000', shadow: '#51A800', text: '#1D3B00', name: 'Lime' },
  10: { color: '#5352ED', shadow: '#3534C2', text: '#FFFFFF', name: 'Indigo' }
};

export const DIFFICULTIES = {
  sprout: {
    id: 'sprout',
    label: 'Sprout (1–5)',
    trayValues: [1, 2, 3, 4, 5],
    minGoal: 3,
    maxGoal: 10,
    maxBlocks: 8
  },
  explorer: {
    id: 'explorer',
    label: 'Explorer (1–7)',
    trayValues: [1, 2, 3, 4, 5, 6, 7],
    minGoal: 5,
    maxGoal: 16,
    maxBlocks: 9
  },
  wiz: {
    id: 'wiz',
    label: 'Math Wiz (1–10)',
    trayValues: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    minGoal: 8,
    maxGoal: 24,
    maxBlocks: 10
  }
};

export const STICKER_REWARDS = [
  { id: 'star', emoji: '⭐', name: 'Super Star' },
  { id: 'rocket', emoji: '🚀', name: 'Space Rocket' },
  { id: 'dino', emoji: '🦕', name: 'Friendly Dino' },
  { id: 'rainbow', emoji: '🌈', name: 'Bright Rainbow' },
  { id: 'crown', emoji: '👑', name: 'Golden Crown' },
  { id: 'robot', emoji: '🤖', name: 'Beep Robot' },
  { id: 'unicorn', emoji: '🦄', name: 'Magic Unicorn' },
  { id: 'trophy', emoji: '🏆', name: 'Math Champion' }
];

/**
 * Tactile MathLink / Unifix cube colors matching real connecting cubes.
 */
export const MATHLINK_COLORS = [
  { id: 'purple', color: '#7C3AED', shadow: '#5B21B6', hole: '#4C1D95', name: 'Purple' },
  { id: 'teal', color: '#059669', shadow: '#047857', hole: '#065F46', name: 'Green' },
  { id: 'lime', color: '#84CC16', shadow: '#4D7C0F', hole: '#3F6212', name: 'Lime' },
  { id: 'yellow', color: '#FACC15', shadow: '#CA8A04', hole: '#A16207', name: 'Yellow' },
  { id: 'orange', color: '#F97316', shadow: '#C2410C', hole: '#9A3412', name: 'Orange' },
  { id: 'red', color: '#EF4444', shadow: '#B91C1C', hole: '#991B1B', name: 'Red' },
  { id: 'pink', color: '#F472B6', shadow: '#DB2777', hole: '#BE185D', name: 'Pink' },
  { id: 'blue', color: '#2563EB', shadow: '#1D4ED8', hole: '#1E3A8A', name: 'Blue' },
  { id: 'white', color: '#F8FAFC', shadow: '#CBD5E1', hole: '#94A3B8', name: 'White' },
  { id: 'black', color: '#334155', shadow: '#0F172A', hole: '#020617', name: 'Black' }
];

/**
 * Exact multi-column connecting-cube layouts inspired by real play (e.g., 4 = 2x2, 6 = 2x3, 9 = 3x3, 10 = 2x5).
 */
export const CUBE_SHAPES = {
  3: { value: 3, cols: 1, rows: 3, label: '1 × 3' },
  4: { value: 4, cols: 2, rows: 2, label: '2 × 2' },
  5: { value: 5, cols: 1, rows: 5, label: '1 × 5' },
  6: { value: 6, cols: 2, rows: 3, label: '2 × 3' },
  7: { value: 7, cols: 1, rows: 7, label: '1 × 7' },
  8: { value: 8, cols: 2, rows: 4, label: '2 × 4' },
  9: { value: 9, cols: 3, rows: 3, label: '3 × 3' },
  10: { value: 10, cols: 2, rows: 5, label: '2 × 5' },
  tree: {
    value: 8,
    cols: 3,
    rows: 4,
    label: 'Tree',
    emoji: '🌲',
    isPicture: true,
    mask: [
      0, 1, 0,
      1, 1, 1,
      1, 1, 1,
      0, 1, 0
    ]
  },
  bird: {
    value: 9,
    cols: 5,
    rows: 3,
    label: 'Bird',
    emoji: '🐦',
    isPicture: true,
    mask: [
      0, 0, 1, 1, 0,
      1, 1, 1, 1, 1,
      0, 1, 0, 1, 0
    ]
  },
  heart: {
    value: 11,
    cols: 5,
    rows: 4,
    label: 'Heart',
    emoji: '❤️',
    isPicture: true,
    mask: [
      0, 1, 0, 1, 0,
      1, 1, 1, 1, 1,
      0, 1, 1, 1, 0,
      0, 0, 1, 0, 0
    ]
  }
};

export const PARADE_NUMBERS = [3, 4, 5, 6, 7, 8, 9, 10];
export const PARADE_PICTURES = ['tree', 'bird', 'heart'];
export const PARADE_ALL_SHAPES = [...PARADE_NUMBERS, ...PARADE_PICTURES];

function resolveShapeKey(rawKey) {
  if (CUBE_SHAPES[rawKey]) {
    return typeof rawKey === 'string' && /^\d+$/.test(rawKey) ? Number(rawKey) : rawKey;
  }
  const asNum = Number(rawKey);
  if (CUBE_SHAPES[asNum]) return asNum;
  return null;
}

export function createParadeState(options = {}) {
  const shapes = {};
  for (const key of PARADE_ALL_SHAPES) {
    shapes[key] = new Array(CUBE_SHAPES[key].value).fill(null);
  }
  const initialKey = resolveShapeKey(options.activeNumber) || 3;
  return {
    activeNumber: initialKey,
    selectedColorId: options.selectedColorId || 'purple',
    shapes,
    completedNumbers: [],
    lastAction: {
      type: 'init',
      number: initialKey,
      previousTotal: 0,
      newTotal: 0,
      delta: 0,
      equationText: 'Tap empty spots to snap cubes (+1)!',
      stackExpression: `0 of ${CUBE_SHAPES[initialKey].value} cubes`
    }
  };
}

export function getParadeCount(paradeState, number = paradeState.activeNumber) {
  const key = resolveShapeKey(number);
  const cells = key !== null ? paradeState.shapes[key] : null;
  if (!cells) return 0;
  return cells.filter(Boolean).length;
}

export function selectParadeNumber(paradeState, rawNumber) {
  const key = resolveShapeKey(rawNumber);
  if (key === null) return paradeState;
  const shape = CUBE_SHAPES[key];
  const target = shape.value;
  const count = getParadeCount(paradeState, key);
  const displayName = shape.isPicture ? `${shape.emoji} ${shape.label}` : String(key);
  return {
    ...paradeState,
    activeNumber: key,
    lastAction: {
      type: 'select',
      number: key,
      previousTotal: count,
      newTotal: count,
      delta: 0,
      equationText:
        count === target
          ? `${displayName} is complete! Tap any cube to break (−1)!`
          : `${count} of ${target}`,
      stackExpression: `${shape.label} shape (${count} / ${target} cubes)`
    }
  };
}

export function toggleParadeCube(paradeState, rawNumber, rawIndex, colorId = paradeState.selectedColorId) {
  const key = resolveShapeKey(rawNumber);
  const index = Number(rawIndex);
  const cells = key !== null ? paradeState.shapes[key] : null;
  if (!cells || !Number.isInteger(index) || index < 0 || index >= cells.length) {
    return { paradeState, changed: false };
  }
  const shape = CUBE_SHAPES[key];
  const target = shape.value;

  const prevCount = getParadeCount(paradeState, key);
  const nextCells = [...cells];
  const wasFilled = Boolean(nextCells[index]);
  let actionType;
  let delta;
  let equationText;
  let newColorId = null;

  if (wasFilled) {
    nextCells[index] = null;
    actionType = 'subtract';
    delta = 1;
  } else {
    const validColor = MATHLINK_COLORS.find((c) => c.id === colorId) || MATHLINK_COLORS[0];
    newColorId = validColor.id;
    nextCells[index] = newColorId;
    actionType = 'add';
    delta = 1;
  }

  const newCount = nextCells.filter(Boolean).length;
  equationText =
    actionType === 'add'
      ? `${prevCount} + 1 = ${newCount}`
      : `${prevCount} − 1 = ${newCount}`;

  const nextShapes = {
    ...paradeState.shapes,
    [key]: nextCells
  };

  const completedNumbers = new Set(paradeState.completedNumbers);
  const justCompleted = !completedNumbers.has(key) && newCount === target;
  if (newCount === target) {
    completedNumbers.add(key);
  }

  const nextState = {
    ...paradeState,
    activeNumber: key,
    shapes: nextShapes,
    completedNumbers: PARADE_ALL_SHAPES.filter((n) => completedNumbers.has(n)),
    lastAction: {
      type: actionType,
      number: key,
      index,
      colorId: newColorId,
      previousTotal: prevCount,
      newTotal: newCount,
      delta,
      equationText,
      stackExpression: `${shape.label} shape (${newCount} / ${target} cubes)`
    }
  };

  return {
    paradeState: nextState,
    changed: true,
    actionType,
    justCompleted,
    removedColorId: wasFilled ? cells[index] : null
  };
}

export function fillParadeShape(paradeState, rawNumber = paradeState.activeNumber, rng = Math.random) {
  const key = resolveShapeKey(rawNumber);
  if (key === null) return paradeState;
  const shape = CUBE_SHAPES[key];
  const target = shape.value;
  const prevCount = getParadeCount(paradeState, key);

  const nextCells = new Array(target).fill(null).map((_, idx) => {
    const color = MATHLINK_COLORS[Math.floor((rng() * MATHLINK_COLORS.length + idx) % MATHLINK_COLORS.length)];
    return color.id;
  });

  const completedNumbers = new Set(paradeState.completedNumbers);
  completedNumbers.add(key);

  return {
    ...paradeState,
    activeNumber: key,
    shapes: {
      ...paradeState.shapes,
      [key]: nextCells
    },
    completedNumbers: PARADE_ALL_SHAPES.filter((n) => completedNumbers.has(n)),
    lastAction: {
      type: 'add',
      number: key,
      previousTotal: prevCount,
      newTotal: target,
      delta: target - prevCount,
      equationText:
        prevCount === 0
          ? `${target} cubes snapped!`
          : `${prevCount} + ${Math.max(0, target - prevCount)} = ${target}`,
      stackExpression: `${shape.label} shape (${target} / ${target} cubes)`
    }
  };
}

export function clearParadeShape(paradeState, rawNumber = paradeState.activeNumber) {
  const key = resolveShapeKey(rawNumber);
  if (key === null) return paradeState;
  const shape = CUBE_SHAPES[key];
  const target = shape.value;
  const prevCount = getParadeCount(paradeState, key);
  return {
    ...paradeState,
    activeNumber: key,
    shapes: {
      ...paradeState.shapes,
      [key]: new Array(target).fill(null)
    },
    lastAction: {
      type: 'clear',
      number: key,
      previousTotal: prevCount,
      newTotal: 0,
      delta: prevCount,
      equationText: prevCount > 0 ? `${prevCount} − ${prevCount} = 0` : '0',
      stackExpression: `${shape.label} shape (0 / ${target} cubes)`
    }
  };
}

export function calculateTotal(blocks) {
  return blocks.reduce((sum, block) => sum + block.value, 0);
}

export function formatStackExpression(blocks) {
  if (!blocks || blocks.length === 0) {
    return '0';
  }
  const total = calculateTotal(blocks);
  if (blocks.length === 1) {
    return `${blocks[0].value} = ${total}`;
  }
  return `${blocks.map((b) => b.value).join(' + ')} = ${total}`;
}

/**
 * Detects when a kid stacks matching blocks to skip-count (e.g. 7 + 7 + 7 = 21, 3 × 7 = 21).
 */
export function getSkipCountInfo(blocks) {
  if (!blocks || blocks.length < 2) {
    return null;
  }
  const step = blocks[0].value;
  if (!blocks.every((b) => b.value === step)) {
    return null;
  }
  const count = blocks.length;
  const sequence = blocks.map((_, idx) => step * (idx + 1));
  const total = step * count;
  return {
    step,
    count,
    total,
    sequence,
    label: `Counting by ${step}s!`,
    multiplicationText: `${count} × ${step} = ${total}`,
    sequenceText: sequence.join(', ')
  };
}

function randomInt(min, max, rng = Math.random) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pickRandom(list, rng = Math.random) {
  return list[Math.floor(rng() * list.length)];
}

/**
 * Generates an engaging addition, subtraction, or mixed puzzle challenge.
 * Guarantees the goal is solvable using stacking and/or breaking blocks.
 */
export function generateChallenge(difficultyId = 'sprout', round = 1, rng = Math.random) {
  const config = DIFFICULTIES[difficultyId] || DIFFICULTIES.sprout;
  const cycle = (round - 1) % 3;

  // Cycle 0: Addition focus (empty or small starter block, stack up to target)
  // Cycle 1: Subtraction focus (tall pre-built tower, touch blocks to break & reduce to target)
  // Cycle 2: Mixed Build & Break (starter tower where breaking or stacking+breaking works)
  if (cycle === 0) {
    const useStarter = round > 1 && rng() > 0.35;
    const starterVal = useStarter ? pickRandom(config.trayValues.slice(0, 3), rng) : 0;
    const addCount = randomInt(2, 3, rng);
    let target = starterVal;
    for (let i = 0; i < addCount; i += 1) {
      const candidate = pickRandom(config.trayValues, rng);
      if (target + candidate <= config.maxGoal) {
        target += candidate;
      }
    }
    if (target <= starterVal) {
      target = Math.min(config.maxGoal, starterVal + config.trayValues[1]);
    }
    if (target < config.minGoal) {
      target = config.minGoal;
    }

    const startingValues = starterVal > 0 ? [starterVal] : [];
    return {
      kind: 'add',
      title: 'Stack Up!',
      prompt:
        starterVal > 0
          ? `Start at ${starterVal} and stack blocks to make ${target}!`
          : `Stack blocks together to make ${target}!`,
      target,
      startingValues
    };
  }

  if (cycle === 1) {
    // Build a solvable subtraction tower: pick 2-3 blocks that sum to target, plus 1-2 extra blocks to break!
    const keptBlocks = [];
    const keepCount = randomInt(2, 3, rng);
    for (let i = 0; i < keepCount; i += 1) {
      const val = pickRandom(config.trayValues.slice(0, Math.min(5, config.trayValues.length)), rng);
      if (keptBlocks.reduce((s, n) => s + n, 0) + val <= config.maxGoal) {
        keptBlocks.push(val);
      }
    }
    if (keptBlocks.length === 0) {
      keptBlocks.push(config.trayValues[1]);
    }
    const target = keptBlocks.reduce((s, n) => s + n, 0);

    const extraCount = round >= 4 ? 2 : 1;
    const extraBlocks = [];
    for (let i = 0; i < extraCount; i += 1) {
      extraBlocks.push(pickRandom(config.trayValues.slice(0, Math.min(5, config.trayValues.length)), rng));
    }

    // Interleave kept and extra blocks so breaking blocks from anywhere in the tower is fun
    const startingValues = [...keptBlocks];
    for (const extra of extraBlocks) {
      const insertAt = randomInt(0, startingValues.length, rng);
      startingValues.splice(insertAt, 0, extra);
    }
    const startSum = startingValues.reduce((s, n) => s + n, 0);

    return {
      kind: 'subtract',
      title: 'Break & Subtract!',
      prompt: `Tower is ${startSum}! Touch blocks to break them down to ${target}!`,
      target,
      startingValues
    };
  }

  // Cycle 2: Mixed challenge — start with 2 blocks that don't equal target directly, encouraging add or break+add
  const target = randomInt(config.minGoal + 1, config.maxGoal, rng);
  let first = pickRandom(config.trayValues, rng);
  let second = pickRandom(config.trayValues, rng);
  if (first + second === target) {
    second = second < config.trayValues[config.trayValues.length - 1] ? second + 1 : Math.max(1, second - 1);
  }
  const startingValues = [first, second];
  const startSum = first + second;

  return {
    kind: 'mixed',
    title: startSum > target ? 'Trim the Tower!' : 'Fix the Tower!',
    prompt:
      startSum > target
        ? `Tower is ${startSum}! Touch a block to subtract or adjust to ${target}!`
        : `Tower is ${startSum}! Stack (or break) blocks to reach ${target}!`,
    target,
    startingValues
  };
}

function makeBlocksFromValues(values, startId = 1) {
  let nextId = startId;
  return values.map((value) => ({
    id: `block-${nextId++}`,
    value
  }));
}

export function createInitialState(options = {}) {
  const difficulty = DIFFICULTIES[options.difficulty] ? options.difficulty : 'sprout';
  const mode = options.mode === 'sandbox' ? 'sandbox' : 'quest';
  const rng = options.rng || Math.random;

  const challenge =
    mode === 'quest'
      ? options.challenge || generateChallenge(difficulty, 1, rng)
      : null;

  const startingValues = challenge ? challenge.startingValues : options.startingValues || [2, 3];
  const blocks = makeBlocksFromValues(startingValues, 1);
  const total = calculateTotal(blocks);

  return {
    mode,
    difficulty,
    round: 1,
    stars: 0,
    streak: 0,
    unlockedStickers: [],
    nextBlockNum: blocks.length + 1,
    blocks,
    total,
    challenge,
    completedChallenge: false,
    lastAction: {
      type: 'init',
      previousTotal: 0,
      delta: total,
      newTotal: total,
      equationText: blocks.length > 0 ? formatStackExpression(blocks) : 'Stack a block to add!',
      stackExpression: formatStackExpression(blocks)
    }
  };
}

/**
 * Stacks a new block on top of the tower, adding its number to the total.
 */
export function stackBlock(state, rawValue) {
  const value = Number(rawValue);
  const config = DIFFICULTIES[state.difficulty] || DIFFICULTIES.sprout;
  const maxBlocks = state.mode === 'sandbox' ? 10 : config.maxBlocks;

  if (!Number.isInteger(value) || value < 1 || value > 10) {
    return { state, added: false, reason: 'invalid_value' };
  }

  if (state.blocks.length >= maxBlocks) {
    return { state, added: false, reason: 'tower_full' };
  }

  const previousTotal = state.total;
  const newBlock = {
    id: `block-${state.nextBlockNum}`,
    value
  };
  const blocks = [...state.blocks, newBlock];
  const newTotal = calculateTotal(blocks);

  const equationText =
    previousTotal === 0
      ? `${value}`
      : `${previousTotal} + ${value} = ${newTotal}`;

  const nextState = evaluateProgress({
    ...state,
    nextBlockNum: state.nextBlockNum + 1,
    blocks,
    total: newTotal,
    lastAction: {
      type: 'add',
      blockId: newBlock.id,
      previousTotal,
      delta: value,
      newTotal,
      equationText,
      stackExpression: formatStackExpression(blocks)
    }
  });

  return { state: nextState, added: true, block: newBlock };
}

/**
 * Breaks a touched block from anywhere in the tower, reducing the total by its number.
 */
export function breakBlock(state, blockId) {
  const index = state.blocks.findIndex((b) => b.id === blockId);
  if (index === -1) {
    return { state, broken: false, reason: 'not_found' };
  }

  const targetBlock = state.blocks[index];
  const previousTotal = state.total;
  const blocks = state.blocks.filter((b) => b.id !== blockId);
  const newTotal = calculateTotal(blocks);

  const equationText = `${previousTotal} − ${targetBlock.value} = ${newTotal}`;

  const nextState = evaluateProgress({
    ...state,
    blocks,
    total: newTotal,
    lastAction: {
      type: 'subtract',
      blockId: targetBlock.id,
      brokenIndex: index,
      previousTotal,
      delta: targetBlock.value,
      newTotal,
      equationText,
      stackExpression: formatStackExpression(blocks)
    }
  });

  return { state: nextState, broken: true, removedBlock: targetBlock, removedIndex: index };
}

export function clearTower(state) {
  const previousTotal = state.total;
  return {
    ...state,
    blocks: [],
    total: 0,
    completedChallenge: state.mode === 'quest' && state.challenge?.target === 0,
    lastAction: {
      type: 'clear',
      previousTotal,
      delta: previousTotal,
      newTotal: 0,
      equationText: previousTotal > 0 ? `${previousTotal} − ${previousTotal} = 0` : '0',
      stackExpression: '0'
    }
  };
}

function evaluateProgress(state) {
  if (state.mode !== 'quest' || !state.challenge) {
    return state;
  }

  // Already celebrated this round
  if (state.completedChallenge) {
    return {
      ...state,
      completedChallenge: state.total === state.challenge.target
    };
  }

  if (state.total === state.challenge.target) {
    const stars = state.stars + 1;
    const streak = state.streak + 1;
    const unlockedStickers = [...state.unlockedStickers];

    // Unlock a new sticker on every 2nd star (and on the very first star!)
    const rewardIndex = Math.floor(stars / 2);
    if (stars === 1 || (stars % 2 === 0 && rewardIndex < STICKER_REWARDS.length)) {
      const candidate = STICKER_REWARDS[Math.min(unlockedStickers.length, STICKER_REWARDS.length - 1)];
      if (candidate && !unlockedStickers.includes(candidate.id)) {
        unlockedStickers.push(candidate.id);
      }
    }

    return {
      ...state,
      stars,
      streak,
      unlockedStickers,
      completedChallenge: true
    };
  }

  return state;
}

export function nextChallenge(state, options = {}) {
  const rng = options.rng || Math.random;
  const nextRound = state.round + 1;
  const challenge = options.challenge || generateChallenge(state.difficulty, nextRound, rng);
  const blocks = makeBlocksFromValues(challenge.startingValues, state.nextBlockNum);
  const total = calculateTotal(blocks);

  return {
    ...state,
    mode: 'quest',
    round: nextRound,
    nextBlockNum: state.nextBlockNum + blocks.length,
    blocks,
    total,
    challenge,
    completedChallenge: false,
    lastAction: {
      type: 'next_round',
      previousTotal: 0,
      delta: total,
      newTotal: total,
      equationText: blocks.length > 0 ? formatStackExpression(blocks) : 'Stack a block to add!',
      stackExpression: formatStackExpression(blocks)
    }
  };
}

export function setMode(state, mode, options = {}) {
  const nextMode = mode === 'sandbox' ? 'sandbox' : 'quest';
  if (nextMode === state.mode) {
    return state;
  }

  const rng = options.rng || Math.random;
  if (nextMode === 'sandbox') {
    return {
      ...state,
      mode: 'sandbox',
      challenge: null,
      completedChallenge: false
    };
  }

  const challenge = options.challenge || generateChallenge(state.difficulty, state.round, rng);
  const blocks = makeBlocksFromValues(challenge.startingValues, state.nextBlockNum);
  const total = calculateTotal(blocks);

  return {
    ...state,
    mode: 'quest',
    nextBlockNum: state.nextBlockNum + blocks.length,
    blocks,
    total,
    challenge,
    completedChallenge: false,
    lastAction: {
      type: 'mode_switch',
      previousTotal: 0,
      delta: total,
      newTotal: total,
      equationText: blocks.length > 0 ? formatStackExpression(blocks) : 'Stack a block to add!',
      stackExpression: formatStackExpression(blocks)
    }
  };
}

export function setDifficulty(state, difficultyId, options = {}) {
  if (!DIFFICULTIES[difficultyId]) {
    return state;
  }
  const rng = options.rng || Math.random;
  if (state.mode === 'sandbox') {
    return {
      ...state,
      difficulty: difficultyId
    };
  }

  const challenge = options.challenge || generateChallenge(difficultyId, state.round, rng);
  const blocks = makeBlocksFromValues(challenge.startingValues, state.nextBlockNum);
  const total = calculateTotal(blocks);

  return {
    ...state,
    difficulty: difficultyId,
    nextBlockNum: state.nextBlockNum + blocks.length,
    blocks,
    total,
    challenge,
    completedChallenge: false,
    lastAction: {
      type: 'difficulty_switch',
      previousTotal: 0,
      delta: total,
      newTotal: total,
      equationText: blocks.length > 0 ? formatStackExpression(blocks) : 'Stack a block to add!',
      stackExpression: formatStackExpression(blocks)
    }
  };
}

export function getCoachFeedback(state) {
  const config = DIFFICULTIES[state.difficulty] || DIFFICULTIES.sprout;
  const maxBlocks = state.mode === 'sandbox' ? 10 : config.maxBlocks;
  const skip = getSkipCountInfo(state.blocks);

  if (state.mode === 'sandbox') {
    if (state.blocks.length === 0) {
      return {
        tone: 'info',
        message: 'Free Build! Drag or tap blocks below to stack & add!'
      };
    }
    if (skip) {
      return {
        tone: 'skip',
        message: `${skip.label} ${skip.sequenceText}  (${skip.multiplicationText})`
      };
    }
    if (state.blocks.length >= maxBlocks) {
      return {
        tone: 'warn',
        message: 'Max height reached! Touch any block in the tower to break & subtract!'
      };
    }
    return {
      tone: 'info',
      message: `Tower equals ${state.total}! Stack more to add, or touch any tower block to break & subtract!`
    };
  }

  const target = state.challenge?.target ?? 0;
  const diff = target - state.total;

  if (diff === 0) {
    return {
      tone: 'win',
      message: `Awesome! You made ${target}! 🎉`
    };
  }

  if (diff > 0) {
    if (state.blocks.length >= config.maxBlocks) {
      return {
        tone: 'warn',
        message: `Tower is full! Touch a small block to break it, then stack a bigger number!`
      };
    }
    return {
      tone: 'add',
      message: `Need ${diff} more to reach ${target}! Stack blocks to add!`
    };
  }

  const overBy = Math.abs(diff);
  const exactMatch = state.blocks.find((b) => b.value === overBy);
  if (exactMatch) {
    return {
      tone: 'subtract',
      message: `Over by ${overBy}! Touch a ${overBy} block in the tower to break it (${state.total} − ${overBy} = ${target})!`
    };
  }
  return {
    tone: 'subtract',
    message: `Over by ${overBy}! Touch blocks in the tower to break them and subtract!`
  };
}
