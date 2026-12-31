import {
  BLOCK_PALETTE,
  DIFFICULTIES,
  STICKER_REWARDS,
  MATHLINK_COLORS,
  CUBE_SHAPES,
  PARADE_NUMBERS,
  PARADE_PICTURES,
  PARADE_ALL_SHAPES,
  createInitialState,
  createParadeState,
  getParadeCount,
  selectParadeNumber,
  toggleParadeCube,
  fillParadeShape,
  clearParadeShape,
  stackBlock,
  breakBlock,
  clearTower,
  nextChallenge,
  getSkipCountInfo,
  setMode,
  setDifficulty,
  getCoachFeedback
} from './game-logic.js';
import { soundBox } from './audio.js';

const els = {
  modeQuestBtn: document.getElementById('mode-quest-btn'),
  modeParadeBtn: document.getElementById('mode-parade-btn'),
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
  meterPanel: document.querySelector('.meter-panel'),
  towerCenter: document.querySelector('.tower-center'),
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
  paradePanel: document.getElementById('parade-panel'),
  paradeShelf: document.getElementById('parade-shelf'),
  cubeBuilderGrid: document.getElementById('cube-builder-grid'),
  paradeShapeCaption: document.getElementById('parade-shape-caption'),
  paradeTray: document.getElementById('parade-tray'),
  colorSwatchBar: document.getElementById('color-swatch-bar'),
  paradeFillBtn: document.getElementById('parade-fill-btn'),
  paradeClearBtn: document.getElementById('parade-clear-btn'),
  paradeNextBtn: document.getElementById('parade-next-btn'),
  surpriseBtn: document.getElementById('surprise-btn'),
  resetRoundBtn: document.getElementById('reset-round-btn'),
  clearTowerBtn: document.getElementById('clear-tower-btn'),
  blockTray: document.getElementById('block-tray'),
  parentGateBtn: document.getElementById('parent-gate-btn'),
  parentModal: document.getElementById('parent-modal'),
  parentGateView: document.getElementById('parent-gate-view'),
  parentSettingsView: document.getElementById('parent-settings-view'),
  parentMathPrompt: document.getElementById('parent-math-prompt'),
  parentMathInput: document.getElementById('parent-math-input'),
  parentMathSubmit: document.getElementById('parent-math-submit'),
  parentGateFeedback: document.getElementById('parent-gate-feedback'),
  parentModalClose: document.getElementById('parent-modal-close'),
  voiceToggleBtn: document.getElementById('voice-toggle-btn'),
  parentInsightsSummary: document.getElementById('parent-insights-summary'),
  parentCopyInsightsBtn: document.getElementById('parent-copy-insights-btn'),
  parentCopyStatus: document.getElementById('parent-copy-status'),
  parentResetAllBtn: document.getElementById('parent-reset-all-btn'),
  parentSettingsClose: document.getElementById('parent-settings-close'),
  allDoneModal: document.getElementById('all-done-modal'),
  allDoneMainView: document.getElementById('all-done-main-view'),
  allDoneRestView: document.getElementById('all-done-rest-view'),
  allDoneSummary: document.getElementById('all-done-summary'),
  allDonePlayMoreBtn: document.getElementById('all-done-play-more-btn'),
  allDoneFinishBtn: document.getElementById('all-done-finish-btn'),
  allDoneResumeBtn: document.getElementById('all-done-resume-btn')
};

const PROGRESS_STORAGE_KEY = 'block-buddies-progress';
const INSIGHTS_STORAGE_KEY = 'block-buddies-insights';
const SESSION_GOAL_PUZZLES = 5;

function createEmptyInsights() {
  return {
    sessions: 0,
    modes: { quest: 0, parade: 0, sandbox: 0 },
    questsCompleted: 0,
    questsOvershot: 0,
    questsReset: 0,
    shapesCompleted: 0,
    allDoneFinished: 0,
    allDonePlayMore: 0
  };
}

function loadInsights() {
  try {
    const raw = window.localStorage.getItem(INSIGHTS_STORAGE_KEY);
    if (!raw) return createEmptyInsights();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createEmptyInsights();
    const base = createEmptyInsights();
    return {
      sessions: Number.isFinite(parsed.sessions) ? parsed.sessions : 0,
      modes: {
        quest: Number.isFinite(parsed.modes?.quest) ? parsed.modes.quest : 0,
        parade: Number.isFinite(parsed.modes?.parade) ? parsed.modes.parade : 0,
        sandbox: Number.isFinite(parsed.modes?.sandbox) ? parsed.modes.sandbox : 0
      },
      questsCompleted: Number.isFinite(parsed.questsCompleted) ? parsed.questsCompleted : base.questsCompleted,
      questsOvershot: Number.isFinite(parsed.questsOvershot) ? parsed.questsOvershot : base.questsOvershot,
      questsReset: Number.isFinite(parsed.questsReset) ? parsed.questsReset : base.questsReset,
      shapesCompleted: Number.isFinite(parsed.shapesCompleted) ? parsed.shapesCompleted : base.shapesCompleted,
      allDoneFinished: Number.isFinite(parsed.allDoneFinished) ? parsed.allDoneFinished : base.allDoneFinished,
      allDonePlayMore: Number.isFinite(parsed.allDonePlayMore) ? parsed.allDonePlayMore : base.allDonePlayMore
    };
  } catch {
    return createEmptyInsights();
  }
}

function saveInsights() {
  try {
    window.localStorage.setItem(INSIGHTS_STORAGE_KEY, JSON.stringify(insights));
  } catch {
    // Ignore storage write errors
  }
}

const insights = loadInsights();
insights.sessions += 1;
saveInsights();

function renderInsightsSummary() {
  if (!els.parentInsightsSummary) return;
  els.parentInsightsSummary.textContent = [
    `Sessions: ${insights.sessions}`,
    `Modes — Quests: ${insights.modes.quest} | Shapes: ${insights.modes.parade} | Free: ${insights.modes.sandbox}`,
    `Quests — Won: ${insights.questsCompleted} | Overshot: ${insights.questsOvershot} | Reset: ${insights.questsReset}`,
    `Shapes done: ${insights.shapesCompleted}`,
    `All Done — Stopped: ${insights.allDoneFinished} | Played more: ${insights.allDonePlayMore}`
  ].join('\n');
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const difficulty = DIFFICULTIES[parsed.difficulty] ? parsed.difficulty : 'sprout';
    const stars = Number.isFinite(parsed.stars) && parsed.stars >= 0 ? Math.floor(parsed.stars) : 0;
    const streak = Number.isFinite(parsed.streak) && parsed.streak >= 0 ? Math.floor(parsed.streak) : 0;
    const unlockedStickers = Array.isArray(parsed.unlockedStickers)
      ? parsed.unlockedStickers.filter((id) => typeof id === 'string')
      : [];
    return { difficulty, stars, streak, unlockedStickers };
  } catch {
    return null;
  }
}

function saveProgress(currentState) {
  try {
    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        stars: currentState.stars,
        streak: currentState.streak,
        unlockedStickers: currentState.unlockedStickers,
        difficulty: currentState.difficulty
      })
    );
  } catch {
    // Ignore storage write errors
  }
}

function syncSoundToggleUi() {
  const on = soundBox.enabled;
  els.soundToggleBtn.textContent = on ? '🔊' : '🔇';
  els.soundToggleBtn.setAttribute('aria-pressed', String(on));
  els.soundToggleBtn.setAttribute('aria-label', on ? 'Sound effects on' : 'Sound effects muted');
}

function syncVoiceToggleUi() {
  const on = soundBox.isVoiceEnabled();
  els.voiceToggleBtn.textContent = on ? '🗣️ Spoken Prompts: On' : '🗣️ Spoken Prompts: Off';
  els.voiceToggleBtn.setAttribute('aria-pressed', String(on));
}

const savedProgress = loadProgress();
let state = createInitialState({
  mode: 'quest',
  difficulty: savedProgress ? savedProgress.difficulty : 'sprout'
});
if (savedProgress) {
  state = {
    ...state,
    stars: savedProgress.stars,
    streak: savedProgress.streak,
    unlockedStickers: savedProgress.unlockedStickers
  };
}
let paradeState = createParadeState({ activeNumber: 3, selectedColorId: 'purple' });
let isParadeMode = false;
let roundSnapshotChallenge = state.challenge;
let suppressNextTrayClick = false;
let sessionQuestsCompleted = 0;
let isAdvancingPuzzle = false;
let lastTapAt = 0;
let parentGateAnswer = 42;

function isRapidActionBlocked(minGapMs = 180) {
  const now = Date.now();
  if (now - lastTapAt < minGapMs) return true;
  lastTapAt = now;
  return false;
}

function generateParentGateProblem() {
  const a = 4 + Math.floor(Math.random() * 6);
  const b = 4 + Math.floor(Math.random() * 6);
  parentGateAnswer = a * b;
  els.parentMathPrompt.textContent = `${a} × ${b} = ?`;
  els.parentMathInput.value = '';
  els.parentGateFeedback.textContent = '';
}

function getMathLinkColor(colorId) {
  return MATHLINK_COLORS.find((c) => c.id === colorId) || MATHLINK_COLORS[0];
}

function getBlockDimensions(value, blockCount) {
  const isMobile = window.innerWidth <= 640;
  // Measure towerCenter (inside stage padding), not towerStage (which includes header/tray padding)
  const centerHeight = els.towerCenter ? els.towerCenter.clientHeight : 0;
  const stageStyle = window.getComputedStyle(els.towerStage);
  const padTop = parseFloat(stageStyle.paddingTop) || 0;
  const padBottom = parseFloat(stageStyle.paddingBottom) || 0;
  const innerStageHeight = Math.max(200, (els.towerStage.clientHeight || 560) - padTop - padBottom);
  const usableHeight = centerHeight > 120 ? centerHeight : innerStageHeight;

  const baseWidth = isMobile ? 168 : 220;
  const extraWidth = Math.min(value * 4, 38);
  // Reserve room for the tower base (~28px), top stud (~6px), and gaps between stacked blocks
  const gapPx = 6;
  const baseAndStuds = 40;
  const count = Math.max(1, blockCount);
  const divisor = Math.max(4, count);
  const maxFit = Math.floor((usableHeight - baseAndStuds - gapPx * Math.max(0, count - 1)) / divisor);
  const height = Math.max(20, Math.min(58, maxFit));
  return {
    width: `${baseWidth + extraWidth}px`,
    height: `${height}px`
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

function formatEquationForSpeech(equationText) {
  if (!equationText) return '';
  return String(equationText)
    .replaceAll('+', ' plus ')
    .replaceAll('−', ' minus ')
    .replaceAll('-', ' minus ')
    .replaceAll('×', ' times ')
    .replaceAll('=', ' equals ')
    .replace(/\s+/g, ' ')
    .trim();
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

  const spokenEq = formatEquationForSpeech(state.lastAction && state.lastAction.equationText);
  if (state.mode === 'quest' && state.challenge && state.total > state.challenge.target) {
    insights.questsOvershot += 1;
    saveInsights();
  }
  if (!wasCompleted && state.completedChallenge) {
    sessionQuestsCompleted += 1;
    insights.questsCompleted += 1;
    saveInsights();
    saveProgress(state);
    setTimeout(() => soundBox.playWin(), 120);
    soundBox.speak(spokenEq ? `${spokenEq}. Great job!` : `Great job! You made ${state.challenge.target}!`);
  } else if (spokenEq) {
    soundBox.speak(spokenEq);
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

  const spokenEq = formatEquationForSpeech(state.lastAction && state.lastAction.equationText);
  if (!wasCompleted && state.completedChallenge) {
    sessionQuestsCompleted += 1;
    insights.questsCompleted += 1;
    saveInsights();
    saveProgress(state);
    setTimeout(() => soundBox.playWin(), 140);
    soundBox.speak(spokenEq ? `${spokenEq}. Great job!` : `Great job! You made ${state.challenge.target}!`);
  } else if (spokenEq) {
    soundBox.speak(spokenEq);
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
  const skipInfo = getSkipCountInfo(state.blocks);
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

    if (skipInfo) {
      const skipPin = document.createElement('span');
      skipPin.className = 'skip-count-pin';
      skipPin.setAttribute('aria-hidden', 'true');
      skipPin.textContent = String(skipInfo.sequence[index]);
      blockBtn.appendChild(skipPin);
    }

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

function renderColorSwatches() {
  els.colorSwatchBar.replaceChildren();
  for (const swatch of MATHLINK_COLORS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `color-swatch${paradeState.selectedColorId === swatch.id ? ' active' : ''}`;
    btn.setAttribute('aria-label', `${swatch.name} cube color`);
    btn.setAttribute('aria-pressed', String(paradeState.selectedColorId === swatch.id));
    btn.style.setProperty('--swatch-color', swatch.color);
    btn.style.setProperty('--swatch-shadow', swatch.shadow);
    btn.style.setProperty('--swatch-hole', swatch.hole);

    const hole = document.createElement('span');
    hole.className = 'swatch-hole';
    hole.setAttribute('aria-hidden', 'true');
    btn.appendChild(hole);

    btn.addEventListener('click', () => {
      paradeState = { ...paradeState, selectedColorId: swatch.id };
      soundBox.playStack(2, 2);
      renderColorSwatches();
    });

    // Support dragging a color swatch directly onto any cube spot in Shapes mode
    btn.addEventListener('pointerdown', (downEvent) => {
      if (downEvent.button !== 0 && downEvent.pointerType === 'mouse') return;
      const startX = downEvent.clientX;
      const startY = downEvent.clientY;
      let dragging = false;
      let ghost = null;

      const onMove = (moveEvent) => {
        if (!dragging && Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) > 10) {
          dragging = true;
          paradeState = { ...paradeState, selectedColorId: swatch.id };
          ghost = document.createElement('div');
          ghost.className = 'drag-ghost';
          ghost.style.width = '48px';
          ghost.style.height = '48px';
          ghost.style.setProperty('--block-color', swatch.color);
          ghost.style.setProperty('--block-shadow', swatch.shadow);
          ghost.style.setProperty('--block-text', '#ffffff');
          document.body.appendChild(ghost);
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
        if (ghost) {
          ghost.remove();
          ghost = null;
        }
      };

      const onUp = (upEvent) => {
        if (dragging) {
          const hit = document.elementFromPoint(upEvent.clientX, upEvent.clientY);
          const cubeBtn = hit && hit.closest ? hit.closest('.mathlink-cube') : null;
          cleanup();
          if (cubeBtn && cubeBtn.dataset.index !== undefined) {
            const idx = Number(cubeBtn.dataset.index);
            const num = paradeState.activeNumber;
            const res = toggleParadeCube(paradeState, num, idx, swatch.id);
            if (res.changed) {
              paradeState = res.paradeState;
              if (res.actionType === 'add') {
                soundBox.playStack(1, getParadeCount(paradeState, num));
              } else {
                soundBox.playBreak();
              }
              if (res.justCompleted) {
                state = { ...state, stars: state.stars + 1, streak: state.streak + 1 };
                setTimeout(() => soundBox.playWin(), 120);
              }
              triggerEquationPop();
              render();
              return;
            }
          }
          renderColorSwatches();
          return;
        }
        cleanup();
      };

      const onCancel = () => cleanup();
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    });

    els.colorSwatchBar.appendChild(btn);
  }
}

function renderParadeShelf() {
  els.paradeShelf.replaceChildren();

  const addShapeButton = (key) => {
    const shape = CUBE_SHAPES[key];
    const target = shape.value;
    const cells = paradeState.shapes[key];
    const filledCount = getParadeCount(paradeState, key);
    const isComplete = filledCount === target;
    const isActive = paradeState.activeNumber === key;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `parade-mini-btn${isActive ? ' active' : ''}${isComplete ? ' done' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(isActive));
    btn.setAttribute('aria-label', `${shape.isPicture ? shape.label : `Shape ${key}`} (${shape.label}), ${filledCount} of ${target} filled`);

    const miniGrid = document.createElement('div');
    miniGrid.className = 'parade-mini-grid';
    const dotSize = shape.cols >= 5 ? 5 : 7;
    miniGrid.style.gridTemplateColumns = `repeat(${shape.cols}, ${dotSize}px)`;

    const totalSlots = shape.mask ? shape.mask.length : target;
    let cellIdx = 0;
    for (let i = 0; i < totalSlots; i += 1) {
      const dot = document.createElement('span');
      dot.style.width = `${dotSize}px`;
      dot.style.height = `${dotSize}px`;
      if (shape.mask && shape.mask[i] === 0) {
        dot.className = 'parade-mini-dot spacer';
      } else {
        const colorId = cells[cellIdx];
        cellIdx += 1;
        dot.className = `parade-mini-dot${colorId ? ' filled' : ''}`;
        if (colorId) {
          dot.style.background = getMathLinkColor(colorId).color;
        }
      }
      miniGrid.appendChild(dot);
    }

    const label = document.createElement('span');
    label.className = 'parade-mini-label';
    const baseLabel = shape.isPicture ? shape.emoji : String(key);
    label.textContent = isComplete ? `${baseLabel}⭐` : baseLabel;

    btn.append(miniGrid, label);
    btn.addEventListener('click', () => {
      paradeState = selectParadeNumber(paradeState, key);
      soundBox.playStack(Math.min(10, target), 1);
      render();
    });
    els.paradeShelf.appendChild(btn);
  };

  for (const num of PARADE_NUMBERS) {
    addShapeButton(num);
  }
  const divider = document.createElement('div');
  divider.className = 'parade-shelf-divider';
  divider.setAttribute('aria-hidden', 'true');
  els.paradeShelf.appendChild(divider);
  for (const pic of PARADE_PICTURES) {
    addShapeButton(pic);
  }
}

function renderParadeGrid() {
  const num = paradeState.activeNumber;
  const shape = CUBE_SHAPES[num];
  const target = shape.value;
  const cells = paradeState.shapes[num];
  const filledCount = getParadeCount(paradeState, num);

  // Dynamically scale connecting cubes to fit strictly inside the builder area without overlapping the shelf
  const builderArea = els.cubeBuilderGrid.parentElement;
  const areaHeight = builderArea ? builderArea.clientHeight : 0;
  const areaWidth = builderArea ? builderArea.clientWidth : 0;
  const stageHeight = els.towerStage.clientHeight || 420;
  const stageWidth = els.towerStage.clientWidth || 360;
  const shelfHeight = els.paradeShelf.offsetHeight || 72;
  const captionHeight = els.paradeShapeCaption.offsetHeight || 30;
  const gridChromeHeight = 42; // grid padding + border + top stud clearance

  const availableHeight =
    areaHeight > 0
      ? Math.max(56, areaHeight - captionHeight - gridChromeHeight - 16)
      : Math.max(56, stageHeight - shelfHeight - captionHeight - gridChromeHeight - 36);
  const availableWidth =
    areaWidth > 0
      ? Math.max(140, areaWidth - 44)
      : Math.max(140, stageWidth - 52);

  const gap = window.innerWidth <= 640 ? 6 : 8;
  const maxByHeight = Math.floor((availableHeight - gap * (shape.rows - 1)) / shape.rows);
  const maxByWidth = Math.floor((availableWidth - gap * (shape.cols - 1)) / shape.cols);
  const cubeSize = Math.max(18, Math.min(82, maxByHeight, maxByWidth));

  els.cubeBuilderGrid.replaceChildren();
  els.cubeBuilderGrid.style.gap = `${gap}px`;
  els.cubeBuilderGrid.style.gridTemplateColumns = `repeat(${shape.cols}, ${cubeSize}px)`;
  els.cubeBuilderGrid.style.setProperty('--cube-size', `${cubeSize}px`);

  const totalSlots = shape.mask ? shape.mask.length : target;
  let cellIdx = 0;

  for (let slot = 0; slot < totalSlots; slot += 1) {
    if (shape.mask && shape.mask[slot] === 0) {
      const spacer = document.createElement('div');
      spacer.className = 'mathlink-cube spacer';
      spacer.setAttribute('aria-hidden', 'true');
      els.cubeBuilderGrid.appendChild(spacer);
      continue;
    }

    const index = cellIdx;
    const colorId = cells[index];
    cellIdx += 1;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.index = String(index);

    if (colorId) {
      const palette = getMathLinkColor(colorId);
      btn.className = 'mathlink-cube filled';
      btn.style.setProperty('--cube-color', palette.color);
      btn.style.setProperty('--cube-shadow', palette.shadow);
      btn.style.setProperty('--cube-hole', palette.hole);
      btn.setAttribute('aria-label', `${palette.name} cube. Tap to break and subtract 1`);

      const hole = document.createElement('span');
      hole.className = 'cube-hole';
      hole.setAttribute('aria-hidden', 'true');
      btn.appendChild(hole);
    } else {
      btn.className = 'mathlink-cube empty';
      btn.textContent = '+';
      btn.setAttribute('aria-label', `Empty spot. Tap to snap a cube and add 1`);
    }

    btn.addEventListener('click', () => {
      const rect = btn.getBoundingClientRect();
      const result = toggleParadeCube(paradeState, num, index, paradeState.selectedColorId);
      if (!result.changed) return;

      paradeState = result.paradeState;
      if (result.actionType === 'add') {
        const addedCount = getParadeCount(paradeState, num);
        soundBox.playStack(1, addedCount);
        const stageRect = els.towerStage.getBoundingClientRect();
        spawnFloatingLabel(
          rect.left - stageRect.left + rect.width / 2,
          rect.top - stageRect.top + rect.height / 2,
          '+1',
          'is-add'
        );
      } else {
        const removedPalette = getMathLinkColor(result.removedColorId);
        spawnBreakParticles(rect, removedPalette, 1);
        soundBox.playBreak();
      }

      if (result.justCompleted) {
        state = { ...state, stars: state.stars + 1, streak: state.streak + 1 };
        setTimeout(() => soundBox.playWin(), 120);
      }

      triggerEquationPop();
      render();
    });

    els.cubeBuilderGrid.appendChild(btn);
  }

  els.paradeShapeCaption.textContent = shape.isPicture
    ? `${shape.emoji} ${shape.label} (${filledCount} / ${target})`
    : `${shape.label} = ${target} (${filledCount} / ${target})`;
}

function renderHud() {
  // Top buttons state
  const isQuest = !isParadeMode && state.mode === 'quest';
  const isSandbox = !isParadeMode && state.mode === 'sandbox';

  els.modeQuestBtn.classList.toggle('active', isQuest);
  els.modeQuestBtn.setAttribute('aria-pressed', String(isQuest));
  els.modeParadeBtn.classList.toggle('active', isParadeMode);
  els.modeParadeBtn.setAttribute('aria-pressed', String(isParadeMode));
  els.modeSandboxBtn.classList.toggle('active', isSandbox);
  els.modeSandboxBtn.setAttribute('aria-pressed', String(isSandbox));

  // Toggle stage & tray visibility
  els.meterPanel.classList.toggle('hidden', isParadeMode);
  els.towerCenter.classList.toggle('hidden', isParadeMode);
  els.paradePanel.classList.toggle('hidden', !isParadeMode);
  els.blockTray.classList.toggle('hidden', isParadeMode);
  els.paradeTray.classList.toggle('hidden', !isParadeMode);
  const trayHeader = document.querySelector('.tray-header');
  if (trayHeader) {
    trayHeader.classList.toggle('hidden', isParadeMode);
  }
  els.stickerStrip.classList.toggle('hidden', isParadeMode);

  for (const btn of els.diffBtns) {
    const active = btn.dataset.difficulty === state.difficulty;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  }

  els.starsCount.textContent = String(state.stars);
  els.streakCount.textContent = String(state.streak);

  if (isParadeMode) {
    const num = paradeState.activeNumber;
    const shape = CUBE_SHAPES[num];
    const target = shape.value;
    const count = getParadeCount(paradeState, num);
    const done = count === target;
    const displayName = shape.isPicture ? `${shape.emoji} ${shape.label}` : String(num);

    els.missionBadge.textContent = shape.isPicture
      ? `Picture • ${shape.emoji} ${shape.label}`
      : `Cube Line-Up • ${shape.label}`;
    els.missionBadge.className = 'mission-badge kind-parade';
    els.missionPrompt.textContent = done
      ? `${displayName} is complete! Tap any cube to break it off (−1)!`
      : shape.isPicture
        ? `Snap ${target} cubes to build the ${shape.label}!`
        : `Snap cubes to build ${num} in a ${shape.label} shape!`;
    els.goalCard.classList.remove('hidden');
    els.goalValue.textContent = String(target);
    els.resetRoundBtn.classList.add('hidden');
    els.surpriseBtn.classList.add('hidden');
    els.clearTowerBtn.classList.add('hidden');
    els.nextPuzzleBtn.classList.add('hidden');
    els.winBanner.classList.add('hidden');

    const pAction = paradeState.lastAction;
    els.equationCard.className = 'equation-card';
    if (pAction.type === 'add') {
      els.equationCard.classList.add('tone-add');
      els.equationActionTag.textContent = 'SNAPPED +';
    } else if (pAction.type === 'subtract' || pAction.type === 'clear') {
      els.equationCard.classList.add('tone-subtract');
      els.equationActionTag.textContent = 'BROKEN −';
    } else {
      els.equationActionTag.textContent = 'SHAPE';
    }
    els.equationMain.textContent = pAction.equationText;
    els.stackBreakdown.textContent = pAction.stackExpression;

    const needed = target - count;
    els.coachMessage.className = `coach-message tone-${done ? 'win' : 'add'}`;
    els.coachMessage.textContent = done
      ? `Awesome ${shape.label} buddy! Pick another shape above or tap cubes to subtract!`
      : `Need ${needed} more ${needed === 1 ? 'cube' : 'cubes'} to fill ${displayName}!`;
    return;
  }

  els.clearTowerBtn.classList.remove('hidden');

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
  if (isParadeMode) {
    renderParadeShelf();
    renderParadeGrid();
    renderColorSwatches();
  } else {
    renderTower(towerOpts);
  }
}

// Event Listeners
// Swipe/drag across the Shapes cube grid to snap (+1) or break (−1) multiple cubes smoothly
let paradePaintAction = null;
const paradePaintedIndexes = new Set();

function applyParadeToggle(index, rect, expectedAction = null) {
  const num = paradeState.activeNumber;
  const cells = paradeState.shapes[num];
  if (!cells || index < 0 || index >= cells.length) return;
  const isFilled = Boolean(cells[index]);
  if (expectedAction === 'add' && isFilled) return;
  if (expectedAction === 'subtract' && !isFilled) return;

  const result = toggleParadeCube(paradeState, num, index, paradeState.selectedColorId);
  if (!result.changed) return;

  paradeState = result.paradeState;
  if (result.actionType === 'add') {
    const addedCount = getParadeCount(paradeState, num);
    soundBox.playStack(1, addedCount);
    if (rect) {
      const stageRect = els.towerStage.getBoundingClientRect();
      spawnFloatingLabel(
        rect.left - stageRect.left + rect.width / 2,
        rect.top - stageRect.top + rect.height / 2,
        '+1',
        'is-add'
      );
    }
  } else {
    const removedPalette = getMathLinkColor(result.removedColorId);
    if (rect) {
      spawnBreakParticles(rect, removedPalette, 1);
    }
    soundBox.playBreak();
  }

  const spokenParadeEq = formatEquationForSpeech(
    paradeState.lastAction && paradeState.lastAction.equationText
  );
  if (result.justCompleted) {
    state = { ...state, stars: state.stars + 1, streak: state.streak + 1 };
    insights.shapesCompleted += 1;
    saveInsights();
    saveProgress(state);
    setTimeout(() => soundBox.playWin(), 120);
    soundBox.speak(spokenParadeEq ? `${spokenParadeEq}. Awesome!` : 'Awesome!');
  } else if (spokenParadeEq) {
    soundBox.speak(spokenParadeEq);
  }

  triggerEquationPop();
  render();
}

els.cubeBuilderGrid.addEventListener('pointerdown', (e) => {
  const cubeBtn = e.target && e.target.closest ? e.target.closest('.mathlink-cube') : null;
  if (!cubeBtn || cubeBtn.dataset.index === undefined) return;
  const idx = Number(cubeBtn.dataset.index);
  const num = paradeState.activeNumber;
  paradePaintAction = paradeState.shapes[num][idx] ? 'subtract' : 'add';
  paradePaintedIndexes.clear();
  paradePaintedIndexes.add(idx);
});

els.cubeBuilderGrid.addEventListener('pointermove', (e) => {
  if (!paradePaintAction) return;
  const hit = document.elementFromPoint(e.clientX, e.clientY);
  const cubeBtn = hit && hit.closest ? hit.closest('.mathlink-cube') : null;
  if (!cubeBtn || cubeBtn.dataset.index === undefined) return;
  const idx = Number(cubeBtn.dataset.index);
  if (paradePaintedIndexes.has(idx)) return;
  paradePaintedIndexes.add(idx);
  applyParadeToggle(idx, cubeBtn.getBoundingClientRect(), paradePaintAction);
});

const stopParadePaint = () => {
  paradePaintAction = null;
  paradePaintedIndexes.clear();
};
window.addEventListener('pointerup', stopParadePaint);
window.addEventListener('pointercancel', stopParadePaint);

els.modeQuestBtn.addEventListener('click', () => {
  isParadeMode = false;
  insights.modes.quest += 1;
  saveInsights();
  state = setMode(state, 'quest');
  roundSnapshotChallenge = state.challenge;
  render();
});

els.modeParadeBtn.addEventListener('click', () => {
  isParadeMode = true;
  insights.modes.parade += 1;
  saveInsights();
  render();
});

els.modeSandboxBtn.addEventListener('click', () => {
  isParadeMode = false;
  insights.modes.sandbox += 1;
  saveInsights();
  state = setMode(state, 'sandbox');
  render();
});

els.paradeFillBtn.addEventListener('click', () => {
  const num = paradeState.activeNumber;
  const wasDone = paradeState.completedNumbers.includes(num);
  paradeState = fillParadeShape(paradeState, num);
  soundBox.playWin();
  if (!wasDone) {
    state = { ...state, stars: state.stars + 1, streak: state.streak + 1 };
    insights.shapesCompleted += 1;
    saveInsights();
    saveProgress(state);
  }
  triggerEquationPop();
  render();
});

els.paradeClearBtn.addEventListener('click', () => {
  const num = paradeState.activeNumber;
  if (getParadeCount(paradeState, num) > 0) {
    soundBox.playBreak();
  }
  paradeState = clearParadeShape(paradeState, num);
  triggerEquationPop();
  render();
});

els.paradeNextBtn.addEventListener('click', () => {
  const idx = PARADE_ALL_SHAPES.indexOf(paradeState.activeNumber);
  const nextKey = PARADE_ALL_SHAPES[(idx + 1) % PARADE_ALL_SHAPES.length];
  paradeState = selectParadeNumber(paradeState, nextKey);
  soundBox.playStack(Math.min(10, CUBE_SHAPES[nextKey].value), 1);
  render();
});

for (const btn of els.diffBtns) {
  btn.addEventListener('click', () => {
    const diff = btn.dataset.difficulty;
    state = setDifficulty(state, diff);
    roundSnapshotChallenge = state.challenge;
    saveProgress(state);
    renderTray();
    render();
  });
}

els.soundToggleBtn.addEventListener('click', () => {
  soundBox.toggle();
  syncSoundToggleUi();
});

function renderScreenInfo() {
  const el = document.getElementById('parent-screen-info');
  if (!el) return;
  const standalone = window.matchMedia('(display-mode: standalone)').matches ? 'installed app' : 'browser tab';
  const orient = window.innerWidth >= window.innerHeight ? 'landscape' : 'portrait';
  el.textContent = `Screen: ${window.innerWidth}×${window.innerHeight} (${orient}), pixel ratio ${window.devicePixelRatio}, ${standalone}`;
}

function openParentModal() {
  renderScreenInfo();
  generateParentGateProblem();
  syncVoiceToggleUi();
  renderInsightsSummary();
  if (els.parentCopyStatus) els.parentCopyStatus.textContent = '';
  els.parentGateView.classList.remove('hidden');
  els.parentSettingsView.classList.add('hidden');
  els.parentModal.classList.remove('hidden');
  setTimeout(() => els.parentMathInput.focus(), 50);
}

function closeParentModal() {
  els.parentModal.classList.add('hidden');
}

els.parentGateBtn.addEventListener('click', openParentModal);
els.parentModalClose.addEventListener('click', closeParentModal);
els.parentSettingsClose.addEventListener('click', closeParentModal);

els.parentCopyInsightsBtn.addEventListener('click', async () => {
  const payload = JSON.stringify({ ...insights, difficulty: state.difficulty }, null, 2);
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(payload);
      els.parentCopyStatus.textContent = 'Copied! Paste anytime to review.';
    } else {
      els.parentCopyStatus.textContent = 'Copy unavailable on this browser.';
    }
  } catch {
    els.parentCopyStatus.textContent = 'Could not copy—try again.';
  }
});

els.parentMathSubmit.addEventListener('click', () => {
  const guess = Number(els.parentMathInput.value.trim());
  if (Number.isFinite(guess) && guess === parentGateAnswer) {
    els.parentGateView.classList.add('hidden');
    els.parentSettingsView.classList.remove('hidden');
    els.parentGateFeedback.textContent = '';
  } else {
    generateParentGateProblem();
    els.parentGateFeedback.textContent = 'Not quite—try the new one!';
    els.parentMathInput.focus();
  }
});

els.parentMathInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    els.parentMathSubmit.click();
  }
});

els.voiceToggleBtn.addEventListener('click', () => {
  const next = !soundBox.isVoiceEnabled();
  soundBox.setVoiceEnabled(next);
  syncVoiceToggleUi();
  if (next) {
    soundBox.speak('Spoken prompts are on!');
  }
});

els.parentResetAllBtn.addEventListener('click', () => {
  try {
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    window.localStorage.removeItem(INSIGHTS_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
  Object.assign(insights, createEmptyInsights());
  sessionQuestsCompleted = 0;
  state = createInitialState({ mode: state.mode, difficulty: state.difficulty });
  roundSnapshotChallenge = state.challenge;
  saveProgress(state);
  renderTray();
  render();
  closeParentModal();
});

function showAllDoneModal() {
  els.allDoneSummary.textContent = `You finished ${sessionQuestsCompleted} puzzles! Great job building!`;
  els.allDoneMainView.classList.remove('hidden');
  els.allDoneRestView.classList.add('hidden');
  els.allDoneModal.classList.remove('hidden');
}

function advancePuzzleNow() {
  state = nextChallenge(state);
  roundSnapshotChallenge = state.challenge;
  render();
  if (state.challenge) {
    soundBox.speak(state.challenge.prompt);
  }
  setTimeout(() => {
    isAdvancingPuzzle = false;
  }, 260);
}

function goToNextPuzzle() {
  if (isAdvancingPuzzle || isRapidActionBlocked(220)) return;
  isAdvancingPuzzle = true;
  if (
    state.mode === 'quest' &&
    sessionQuestsCompleted > 0 &&
    sessionQuestsCompleted % SESSION_GOAL_PUZZLES === 0
  ) {
    isAdvancingPuzzle = false;
    showAllDoneModal();
    return;
  }
  advancePuzzleNow();
}

els.allDoneFinishBtn.addEventListener('click', () => {
  insights.allDoneFinished += 1;
  saveInsights();
  els.allDoneMainView.classList.add('hidden');
  els.allDoneRestView.classList.remove('hidden');
});

els.allDonePlayMoreBtn.addEventListener('click', () => {
  insights.allDonePlayMore += 1;
  saveInsights();
  els.allDoneModal.classList.add('hidden');
  isAdvancingPuzzle = true;
  advancePuzzleNow();
});

els.allDoneResumeBtn.addEventListener('click', () => {
  els.allDoneModal.classList.add('hidden');
  isAdvancingPuzzle = true;
  advancePuzzleNow();
});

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
    insights.questsReset += 1;
    saveInsights();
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

window.addEventListener('resize', () => {
  if (isParadeMode) {
    renderParadeGrid();
  } else {
    renderTower();
  }
});

// Initial boot
syncSoundToggleUi();
syncVoiceToggleUi();
renderTray();
render();

// Register offline-capable PWA service worker (requires HTTPS or localhost)
if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
