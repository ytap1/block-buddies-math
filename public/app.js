import {
  BLOCK_PALETTE,
  DIFFICULTIES,
  STICKER_REWARDS,
  createInitialState,
  stackBlock,
  breakBlock,
  clearTower,
  nextChallenge,
  setMode,
  setDifficulty,
  getCoachFeedback
} from './game-logic.js';
import { soundBox } from './audio.js';

const els = {
  modeQuestBtn: document.getElementById('mode-quest-btn'),
  modeSandboxBtn: document.getElementById('mode-sandbox-btn'),
  diffBtns: Array.from(document.querySelectorAll('.diff-btn')),
  starsCount: document.getElementById('stars-count'),
  streakCount: document.getElementById('streak-count'),
  soundToggleBtn: document.getElementById('sound-toggle-btn'),
  missionBadge: document.getElementById('mission-badge'),
  missionPrompt: document.getElementById('mission-prompt'),
  goalCard: document.getElementById('goal-card'),
  goalValue: document.getElementById('goal-value'),
  equationCard: document.getElementById('equation-card'),
  equationActionTag: document.getElementById('equation-action-tag'),
  equationMain: document.getElementById('equation-main'),
  stackBreakdown: document.getElementById('stack-breakdown'),
  coachMessage: document.getElementById('coach-message'),
  nextPuzzleBtn: document.getElementById('next-puzzle-btn'),
  towerStage: document.getElementById('tower-stage'),
  stickerStrip: document.getElementById('sticker-strip'),
  towerTotalValue: document.getElementById('tower-total-value'),
  totalReadout: document.querySelector('.total-readout'),
  progressFill: document.getElementById('progress-fill'),
  progressGoalLine: document.getElementById('progress-goal-line'),
  winBanner: document.getElementById('win-banner'),
  winTitle: document.getElementById('win-title'),
  winSubtitle: document.getElementById('win-subtitle'),
  winNextBtn: document.getElementById('win-next-btn'),
  towerStack: document.getElementById('tower-stack'),
  emptyTowerHint: document.getElementById('empty-tower-hint'),
  fxLayer: document.getElementById('fx-layer'),
  surpriseBtn: document.getElementById('surprise-btn'),
  resetRoundBtn: document.getElementById('reset-round-btn'),
  clearTowerBtn: document.getElementById('clear-tower-btn'),
  blockTray: document.getElementById('block-tray')
};

let state = createInitialState({ mode: 'quest', difficulty: 'sprout' });
let roundSnapshotChallenge = state.challenge;
let suppressNextTrayClick = false;

function getBlockDimensions(value, blockCount) {
  const isMobile = window.innerWidth <= 640;
  const baseWidth = isMobile ? 156 : 196;
  const extraWidth = Math.min(value * 4, 36);
  // Keep blocks compact enough when tower has many blocks
  const compactFactor = blockCount >= 7 ? 0.84 : blockCount >= 5 ? 0.92 : 1;
  const baseHeight = isMobile ? 38 : 42;
  const height = Math.round((baseHeight + Math.min(value, 6) * 2.5) * compactFactor);
  return {
    width: `${baseWidth + extraWidth}px`,
    height: `${Math.max(34, height)}px`
  };
}

function createPipsFragment(count, pipClass) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement('span');
    dot.className = pipClass;
    frag.appendChild(dot);
  }
  return frag;
}

function spawnBreakParticles(rect, palette, value) {
  const stageRect = els.towerStage.getBoundingClientRect();
  const centerX = rect.left - stageRect.left + rect.width / 2;
  const centerY = rect.top - stageRect.top + rect.height / 2;

  for (let i = 0; i < 12; i += 1) {
    const shard = document.createElement('div');
    shard.className = 'fx-shard';
    const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.4;
    const dist = 42 + Math.random() * 58;
    const dx = `${Math.round(Math.cos(angle) * dist)}px`;
    const dy = `${Math.round(Math.sin(angle) * dist - 14)}px`;
    const rot = `${Math.round((Math.random() - 0.5) * 260)}deg`;

    shard.style.left = `${centerX - 6}px`;
    shard.style.top = `${centerY - 6}px`;
    shard.style.background = palette.color;
    shard.style.setProperty('--dx', dx);
    shard.style.setProperty('--dy', dy);
    shard.style.setProperty('--rot', rot);

    els.fxLayer.appendChild(shard);
    setTimeout(() => shard.remove(), 650);
  }

  spawnFloatingLabel(centerX, centerY, `−${value}`, 'is-sub');
}

function spawnAddPop(value) {
  const stageRect = els.towerStage.getBoundingClientRect();
  const topBlock = els.towerStack.lastElementChild;
  let x = stageRect.width / 2;
  let y = stageRect.height / 2;

  if (topBlock) {
    const r = topBlock.getBoundingClientRect();
    x = r.left - stageRect.left + r.width / 2;
    y = r.top - stageRect.top;
  }
  spawnFloatingLabel(x, Math.max(36, y), `+${value}`, 'is-add');
}

function spawnFloatingLabel(x, y, text, variantClass) {
  const pop = document.createElement('div');
  pop.className = `fx-pop-label ${variantClass}`;
  pop.textContent = text;
  pop.style.left = `${x}px`;
  pop.style.top = `${y}px`;
  els.fxLayer.appendChild(pop);
  setTimeout(() => pop.remove(), 900);
}

function triggerEquationPop() {
  els.equationCard.classList.remove('pop');
  void els.equationCard.offsetWidth;
  els.equationCard.classList.add('pop');
}

function handleStackBlock(value) {
  const wasCompleted = state.completedChallenge;
  const result = stackBlock(state, value);
  if (!result.added) {
    soundBox.playBump();
    render({ animateBlockId: null });
    return;
  }

  state = result.state;
  soundBox.playStack(value, state.blocks.length);
  render({ animateBlockId: result.block.id });
  spawnAddPop(value);
  triggerEquationPop();

  if (!wasCompleted && state.completedChallenge) {
    setTimeout(() => soundBox.playWin(), 120);
  }
}

function handleBreakBlock(blockId, buttonEl) {
  const wasCompleted = state.completedChallenge;
  const rect = buttonEl ? buttonEl.getBoundingClientRect() : null;
  const result = breakBlock(state, blockId);
  if (!result.broken) return;

  const palette = BLOCK_PALETTE[result.removedBlock.value] || BLOCK_PALETTE[1];
  if (rect) {
    spawnBreakParticles(rect, palette, result.removedBlock.value);
  }

  state = result.state;
  soundBox.playBreak();
  render({ settledAboveIndex: result.removedIndex });
  triggerEquationPop();

  if (!wasCompleted && state.completedChallenge) {
    setTimeout(() => soundBox.playWin(), 140);
  }
}

function renderTray() {
  const config = DIFFICULTIES[state.difficulty] || DIFFICULTIES.sprout;
  els.blockTray.replaceChildren();

  for (const value of config.trayValues) {
    const palette = BLOCK_PALETTE[value];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tray-block';
    btn.dataset.value = String(value);
    btn.setAttribute('aria-label', `Add block ${value}`);
    btn.style.setProperty('--block-color', palette.color);
    btn.style.setProperty('--block-shadow', palette.shadow);
    btn.style.setProperty('--block-text', palette.text);

    const numSpan = document.createElement('span');
    numSpan.className = 'tray-block-num';
    numSpan.textContent = `+${value}`;

    const pips = document.createElement('span');
    pips.className = 'tray-pips';
    pips.setAttribute('aria-hidden', 'true');
    pips.appendChild(createPipsFragment(value, 'tray-pip'));

    btn.append(numSpan, pips);

    btn.addEventListener('click', () => {
      if (suppressNextTrayClick) {
        suppressNextTrayClick = false;
        return;
      }
      handleStackBlock(value);
    });

    setupTrayBlockDrag(btn, value, palette);
    els.blockTray.appendChild(btn);
  }
}

function setupTrayBlockDrag(btn, value, palette) {
  btn.addEventListener('pointerdown', (downEvent) => {
    if (downEvent.button !== 0 && downEvent.pointerType === 'mouse') return;

    const startX = downEvent.clientX;
    const startY = downEvent.clientY;
    let dragging = false;
    let ghost = null;

    const onMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) > 9) {
        dragging = true;
        ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.textContent = `+${value}`;
        ghost.style.setProperty('--block-color', palette.color);
        ghost.style.setProperty('--block-shadow', palette.shadow);
        ghost.style.setProperty('--block-text', palette.text);
        document.body.appendChild(ghost);
        els.towerStage.classList.add('drag-ready');
      }

      if (dragging && ghost) {
        ghost.style.left = `${moveEvent.clientX}px`;
        ghost.style.top = `${moveEvent.clientY}px`;
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      els.towerStage.classList.remove('drag-ready');
      if (ghost) {
        ghost.remove();
        ghost = null;
      }
    };

    const onUp = (upEvent) => {
      if (dragging) {
        suppressNextTrayClick = true;
        setTimeout(() => {
          suppressNextTrayClick = false;
        }, 80);

        const stageRect = els.towerStage.getBoundingClientRect();
        const droppedInStage =
          upEvent.clientX >= stageRect.left &&
          upEvent.clientX <= stageRect.right &&
          upEvent.clientY >= stageRect.top - 30 &&
          upEvent.clientY <= stageRect.bottom + 12;

        cleanup();
        if (droppedInStage) {
          handleStackBlock(value);
        }
        return;
      }
      cleanup();
    };

    const onCancel = () => cleanup();

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
  });
}

function renderTower({ animateBlockId = null, settledAboveIndex = null } = {}) {
  els.towerStack.replaceChildren();
  const count = state.blocks.length;
  els.emptyTowerHint.classList.toggle('hidden', count > 0);

  state.blocks.forEach((block, index) => {
    const palette = BLOCK_PALETTE[block.value] || BLOCK_PALETTE[1];
    const dims = getBlockDimensions(block.value, count);
    const blockBtn = document.createElement('button');
    blockBtn.type = 'button';
    blockBtn.className = 'tower-block';
    if (animateBlockId === block.id) {
      blockBtn.classList.add('just-stacked');
    } else if (settledAboveIndex !== null && index >= settledAboveIndex) {
      blockBtn.classList.add('settling');
    }

    blockBtn.dataset.blockId = block.id;
    blockBtn.dataset.value = String(block.value);
    blockBtn.setAttribute('role', 'listitem');
    blockBtn.setAttribute('aria-label', `Block ${block.value} in tower. Touch to break and subtract ${block.value}`);

    blockBtn.style.setProperty('--block-color', palette.color);
    blockBtn.style.setProperty('--block-shadow', palette.shadow);
    blockBtn.style.setProperty('--block-text', palette.text);
    blockBtn.style.setProperty('--block-width', dims.width);
    blockBtn.style.setProperty('--block-height', dims.height);

    const face = document.createElement('span');
    face.className = 'block-face';
    face.setAttribute('aria-hidden', 'true');
    const eye1 = document.createElement('span');
    eye1.className = 'face-eye';
    const mouth = document.createElement('span');
    mouth.className = 'face-mouth';
    const eye2 = document.createElement('span');
    eye2.className = 'face-eye';
    face.append(eye1, mouth, eye2);

    const num = document.createElement('span');
    num.className = 'block-center-num';
    num.textContent = String(block.value);

    const pips = document.createElement('span');
    pips.className = 'block-pips';
    pips.setAttribute('aria-hidden', 'true');
    pips.appendChild(createPipsFragment(block.value, 'pip-dot'));

    const breakHint = document.createElement('span');
    breakHint.className = 'break-badge-hint';
    breakHint.setAttribute('aria-hidden', 'true');
    breakHint.textContent = `−${block.value}`;

    blockBtn.append(face, num, pips, breakHint);
    blockBtn.addEventListener('click', () => handleBreakBlock(block.id, blockBtn));
    els.towerStack.appendChild(blockBtn);
  });
}

function renderStickers() {
  els.stickerStrip.replaceChildren();
  for (const sticker of STICKER_REWARDS.slice(0, 6)) {
    const unlocked = state.unlockedStickers.includes(sticker.id);
    const slot = document.createElement('div');
    slot.className = `sticker-slot${unlocked ? ' unlocked' : ''}`;
    slot.title = unlocked ? `${sticker.name} unlocked!` : 'Solve quests to unlock stickers!';
    slot.textContent = unlocked ? sticker.emoji : '❔';
    els.stickerStrip.appendChild(slot);
  }
}

function renderHud() {
  // Top buttons state
  const isQuest = state.mode === 'quest';
  els.modeQuestBtn.classList.toggle('active', isQuest);
  els.modeQuestBtn.setAttribute('aria-pressed', String(isQuest));
  els.modeSandboxBtn.classList.toggle('active', !isQuest);
  els.modeSandboxBtn.setAttribute('aria-pressed', String(!isQuest));

  for (const btn of els.diffBtns) {
    const active = btn.dataset.difficulty === state.difficulty;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  }

  els.starsCount.textContent = String(state.stars);
  els.streakCount.textContent = String(state.streak);

  // Mission row
  if (isQuest && state.challenge) {
    els.missionBadge.textContent = `Round ${state.round} • ${state.challenge.title}`;
    els.missionBadge.className = `mission-badge kind-${state.challenge.kind}`;
    els.missionPrompt.textContent = state.challenge.prompt;
    els.goalCard.classList.remove('hidden');
    els.goalValue.textContent = String(state.challenge.target);
    els.resetRoundBtn.classList.remove('hidden');
    els.surpriseBtn.classList.add('hidden');
  } else {
    els.missionBadge.textContent = 'Free Build';
    els.missionBadge.className = 'mission-badge kind-sandbox';
    els.missionPrompt.textContent = 'Stack any blocks to ADD, and touch any tower block to BREAK & SUBTRACT!';
    els.goalCard.classList.add('hidden');
    els.resetRoundBtn.classList.add('hidden');
    els.surpriseBtn.classList.remove('hidden');
  }

  // Equation readout
  const action = state.lastAction;
  els.equationCard.className = 'equation-card';
  if (action.type === 'add') {
    els.equationCard.classList.add('tone-add');
    els.equationActionTag.textContent = 'ADDED +';
  } else if (action.type === 'subtract' || action.type === 'clear') {
    els.equationCard.classList.add('tone-subtract');
    els.equationActionTag.textContent = 'BROKEN −';
  } else {
    els.equationActionTag.textContent = 'TOWER';
  }
  els.equationMain.textContent = action.equationText;
  els.stackBreakdown.textContent =
    state.blocks.length > 0
      ? `Standing blocks: ${action.stackExpression}`
      : 'Standing blocks: 0 (empty)';

  // Coach & Win UI
  const feedback = getCoachFeedback(state);
  els.coachMessage.textContent = feedback.message;
  els.coachMessage.className = `coach-message tone-${feedback.tone}`;

  const showWin = isQuest && state.completedChallenge && state.total === state.challenge?.target;
  els.nextPuzzleBtn.classList.toggle('hidden', !showWin);
  els.winBanner.classList.toggle('hidden', !showWin);
  if (showWin) {
    els.winTitle.textContent = `You Made ${state.challenge.target}!`;
    els.winSubtitle.textContent =
      state.blocks.length > 1
        ? `${state.blocks.map((b) => b.value).join(' + ')} = ${state.total}`
        : `Exact block ${state.total}!`;
  }

  // Total & vertical meter
  els.towerTotalValue.textContent = String(state.total);
  els.totalReadout.classList.remove('match-goal', 'over-goal');
  els.progressFill.classList.remove('match-goal', 'over-goal');

  const config = DIFFICULTIES[state.difficulty] || DIFFICULTIES.sprout;
  if (isQuest && state.challenge) {
    const target = state.challenge.target;
    const scaleMax = Math.max(Math.round(target * 1.4), config.maxGoal);
    const fillPct = Math.min(100, Math.round((state.total / scaleMax) * 100));
    const goalPct = Math.min(95, Math.round((target / scaleMax) * 100));
    els.progressFill.style.height = `${fillPct}%`;
    els.progressGoalLine.classList.remove('hidden');
    els.progressGoalLine.style.bottom = `${goalPct}%`;

    if (state.total === target) {
      els.totalReadout.classList.add('match-goal');
      els.progressFill.classList.add('match-goal');
    } else if (state.total > target) {
      els.totalReadout.classList.add('over-goal');
      els.progressFill.classList.add('over-goal');
    }
  } else {
    const scaleMax = config.maxGoal * 1.5;
    const fillPct = Math.min(100, Math.round((state.total / scaleMax) * 100));
    els.progressFill.style.height = `${fillPct}%`;
    els.progressGoalLine.classList.add('hidden');
  }
}

function render(towerOpts = {}) {
  renderHud();
  renderStickers();
  renderTower(towerOpts);
}

// Event Listeners
els.modeQuestBtn.addEventListener('click', () => {
  state = setMode(state, 'quest');
  roundSnapshotChallenge = state.challenge;
  render();
});

els.modeSandboxBtn.addEventListener('click', () => {
  state = setMode(state, 'sandbox');
  render();
});

for (const btn of els.diffBtns) {
  btn.addEventListener('click', () => {
    const diff = btn.dataset.difficulty;
    state = setDifficulty(state, diff);
    roundSnapshotChallenge = state.challenge;
    renderTray();
    render();
  });
}

els.soundToggleBtn.addEventListener('click', () => {
  const on = soundBox.toggle();
  els.soundToggleBtn.textContent = on ? '🔊' : '🔇';
  els.soundToggleBtn.setAttribute('aria-pressed', String(on));
  els.soundToggleBtn.setAttribute('aria-label', on ? 'Sound effects on' : 'Sound effects muted');
});

function goToNextPuzzle() {
  state = nextChallenge(state);
  roundSnapshotChallenge = state.challenge;
  render();
}

els.nextPuzzleBtn.addEventListener('click', goToNextPuzzle);
els.winNextBtn.addEventListener('click', goToNextPuzzle);

els.clearTowerBtn.addEventListener('click', () => {
  if (state.blocks.length > 0) {
    soundBox.playBreak();
  }
  state = clearTower(state);
  render();
  triggerEquationPop();
});

els.resetRoundBtn.addEventListener('click', () => {
  if (state.mode === 'quest' && roundSnapshotChallenge) {
    const preserved = {
      stars: state.stars,
      streak: state.streak,
      unlockedStickers: state.unlockedStickers,
      round: state.round
    };
    const fresh = createInitialState({
      mode: 'quest',
      difficulty: state.difficulty,
      challenge: roundSnapshotChallenge
    });
    state = { ...fresh, ...preserved };
    render();
  }
});

els.surpriseBtn.addEventListener('click', () => {
  const config = DIFFICULTIES[state.difficulty] || DIFFICULTIES.sprout;
  state = clearTower(state);
  const count = 4 + Math.floor(Math.random() * 3);
  for (let i = 0; i < count; i += 1) {
    const v = config.trayValues[Math.floor(Math.random() * config.trayValues.length)];
    state = stackBlock(state, v).state;
  }
  soundBox.playStack(3, state.blocks.length);
  render();
});

// Keyboard accessibility: press 1-9 (or 0 for 10) to stack, Backspace to break top block
window.addEventListener('keydown', (e) => {
  if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
  const config = DIFFICULTIES[state.difficulty] || DIFFICULTIES.sprout;
  if (e.key >= '1' && e.key <= '9') {
    const num = Number(e.key);
    if (config.trayValues.includes(num)) {
      handleStackBlock(num);
    }
  } else if (e.key === '0' && config.trayValues.includes(10)) {
    handleStackBlock(10);
  } else if (e.key === 'Backspace' && state.blocks.length > 0) {
    const topBlock = state.blocks[state.blocks.length - 1];
    const topEl = els.towerStack.lastElementChild;
    handleBreakBlock(topBlock.id, topEl);
  }
});

window.addEventListener('resize', () => renderTower());

// Initial boot
renderTray();
render();
