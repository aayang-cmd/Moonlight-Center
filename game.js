/* ═══════════════════════════════════════════════════════════
   MOONLIGHT CENTER — game.js
   8-Phase Hacker Breach System
   Phases: Unblock | Code Matrix | Grid Escape | Math Node
           Morse Decode | Quiz Moon | Quiz Polaris | To The Moon
   ═══════════════════════════════════════════════════════════ */

'use strict';

// ════════════════════════════════════════════════
// ── SECURE ANSWER DECRYPTION SYSTEM ──
// 3-layer protection: XOR cipher → byte reversal → custom nibble alphabet
// Key is never stored directly — derived at runtime from two XOR arrays
// ════════════════════════════════════════════════
(function _buildRuntime() {
  // Two halves that look like arbitrary data — XOR'd at runtime to produce the key
  // Neither array alone reveals anything useful
  const _ka = [0x3F,0xA2,0x58,0x1C,0xD7,0x44,0x9B,0x62,0x0E,0x87,0xF3,0x2A,0x71,0xBC,0x56];
  const _kb = [0x56,0xD5,0x29,0x7F,0xA3,0x37,0xEB,0x15,0x79,0xF2,0x82,0x5B,0x04,0xCE,0x23];

  // Custom 16-char nibble alphabet — not base64, not hex, not dictionary words
  // Changing even one character here breaks all decryption
  const _AB = 'rNzKvXmQpJwBsFtD';

  // Additional integrity layer: a secondary scramble table applied after XOR
  // Maps nibble index → a shifted position, adding a non-linear step
  const _ST = [7,14,2,11,0,9,4,13,6,15,3,10,1,8,5,12];

  // Decoy values — red herrings for anyone reading the source
  const _noop1 = 'c2VjdXJpdHk=';
  const _noop2 = [0xFF,0xFE,0xFD,0xFC];
  void _noop1; void _noop2;

  function _deriveKey() {
    return _ka.map((a, i) => String.fromCharCode(a ^ _kb[i])).join('');
  }

  // Public decode function — attached to window so phase code can call it
  window._dec = function(enc) {
    const key = _deriveKey();
    const bytes = [];
    // Convert custom-alphabet pairs back to bytes, undo scramble table
    for (let i = 0; i < enc.length; i += 2) {
      const hi = _ST.indexOf(_AB.indexOf(enc[i]));
      const lo = _ST.indexOf(_AB.indexOf(enc[i + 1]));
      bytes.push((hi << 4) | lo);
    }
    // Undo byte reversal, then undo XOR
    bytes.reverse();
    return bytes.map((b, i) => String.fromCharCode(b ^ key.charCodeAt(i % key.length))).join('');
  };
})();


// ════════════════════════════════════════════════
// ── MATRIX RAIN BACKGROUND ──
// ════════════════════════════════════════════════
(function initMatrixRain() {
  const canvas = document.getElementById('matrix-rain');
  const ctx    = canvas.getContext('2d');
  const chars  = '0123456789ABCDEF01アイウエオカキクケコ$#@%&';
  let drops    = [];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    drops = Array.from({ length: Math.floor(canvas.width / 14) }, () => Math.random() * -60);
  }
  function draw() {
    ctx.fillStyle = 'rgba(0,6,2,0.055)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#00ff41';
    ctx.font = '12px Share Tech Mono, monospace';
    drops.forEach((y, i) => {
      const ch = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(ch, i * 14, y * 14);
      if (y * 14 > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i] += 0.45;
    });
  }
  resize();
  window.addEventListener('resize', resize);
  setInterval(draw, 50);
})();


// ════════════════════════════════════════════════
// ── PHASE CONFIGURATION ──
// ════════════════════════════════════════════════
const PHASES = [
  { id: 'unblock',     name: 'UNBLOCK',  difficulty: 'MEDIUM',   timer: 90  },
  { id: 'codematrix',  name: 'CODE MATRIX',   difficulty: 'HARD', timer: 45  },
  { id: 'gridescape',  name: 'GRID ESCAPE',   difficulty: 'MEDIUM', timer: 30  },
  { id: 'mathnode',    name: 'MATH NODE',     difficulty: 'EASY',   timer: 30  },
  { id: 'morse',       name: 'MORSE DECODE',  difficulty: 'HARD',   timer: 120 },
  { id: 'quizmoon',    name: 'MOONLIGHTER',   difficulty: 'EASY',   timer: 20  },
  { id: 'quizpolaris', name: 'POLARIS',   difficulty: 'EASY',   timer: 20  },
  { id: 'tomoon',      name: 'TO THE MOON',   difficulty: 'EASY',   timer: 20  },
];


// ════════════════════════════════════════════════
// ── GAME STATE ──
// ════════════════════════════════════════════════
let phaseOrder      = [];   // shuffled phase IDs per run
let currentPhaseIdx = 0;
let phaseTimes      = [];   // { id, time } per completed phase
let phaseTimerInterval = null;
let phaseTimeLeft   = 0;
let phaseMaxTime    = 0;
let playerChoice    = null; // 'fly' | 'money' — set on choice screen


// ════════════════════════════════════════════════
// ── SCREEN / CONTAINER MANAGER ──
// ════════════════════════════════════════════════
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  if (id) { const el = document.getElementById(id); if (el) el.classList.add('active'); }
}
function showPhaseContainer(id) {
  document.querySelectorAll('.phase-container').forEach(p => p.classList.add('hidden'));
  if (id) { const el = document.getElementById(`phase-${id}`); if (el) el.classList.remove('hidden'); }
}
function hideAllPhases() {
  document.querySelectorAll('.phase-container').forEach(p => p.classList.add('hidden'));
}


// ════════════════════════════════════════════════
// ── PHASE HUD ──
// ════════════════════════════════════════════════
function showHUD(show) {
  document.getElementById('phase-hud').classList.toggle('hidden', !show);
}
function updateHUD() {
  const phase = PHASES.find(p => p.id === phaseOrder[currentPhaseIdx]);
  if (!phase) return;
  document.getElementById('hud-phase-num').textContent  = `PHASE ${currentPhaseIdx + 1} / 8`;
  document.getElementById('hud-phase-name').textContent = phase.name;
  const diffEl = document.getElementById('hud-diff');
  diffEl.textContent  = phase.difficulty;
  diffEl.className    = `hud-diff ${phase.difficulty}`;
  let dots = '';
  for (let i = 0; i < 8; i++) dots += i < currentPhaseIdx ? '●' : '○';
  document.getElementById('hud-dots').textContent = dots;
}


// ════════════════════════════════════════════════
// ── PHASE TIMER ──
// ════════════════════════════════════════════════
function startPhaseTimer(seconds, onExpire) {
  clearInterval(phaseTimerInterval);
  phaseTimeLeft = seconds;
  phaseMaxTime  = seconds;
  updateTimerDisplay();

  phaseTimerInterval = setInterval(() => {
    phaseTimeLeft -= 0.1;
    if (phaseTimeLeft <= 0) {
      phaseTimeLeft = 0;
      clearInterval(phaseTimerInterval);
      updateTimerDisplay();
      onExpire();
    } else {
      updateTimerDisplay();
    }
  }, 100);
}
function stopPhaseTimer() { clearInterval(phaseTimerInterval); }
function getTimeUsed()    { return parseFloat((phaseMaxTime - phaseTimeLeft).toFixed(1)); }

function updateTimerDisplay() {
  const timerEl = document.getElementById('hud-timer');
  const barEl   = document.getElementById('hud-timer-bar');
  const pct     = phaseMaxTime > 0 ? (phaseTimeLeft / phaseMaxTime) * 100 : 0;

  timerEl.textContent = phaseTimeLeft.toFixed(1);
  barEl.style.width   = pct + '%';

  if (pct <= 20) {
    timerEl.className = 'hud-timer danger';
    barEl.className   = 'hud-timer-bar danger';
  } else if (pct <= 40) {
    timerEl.className = 'hud-timer warn';
    barEl.className   = 'hud-timer-bar warn';
  } else {
    timerEl.className = 'hud-timer';
    barEl.className   = 'hud-timer-bar';
  }
}


// ════════════════════════════════════════════════
// ── PHASE LIFECYCLE ──
// ════════════════════════════════════════════════
function phaseWin() {
  stopPhaseTimer();
  phaseTimes.push({ id: phaseOrder[currentPhaseIdx], time: getTimeUsed() });
  currentPhaseIdx++;

  if (currentPhaseIdx >= phaseOrder.length) {
    setTimeout(showChoiceScreen, 800);   // ← choice before complete
  } else {
    setTimeout(showTransitionScreen, 600);
  }
}

function phaseLose(reason) {
  stopPhaseTimer();
  hideAllPhases();
  showHUD(false);
  showGameOverScreen(reason);
}

function startGame() {
  phaseOrder      = shuffle(PHASES.map(p => p.id));
  currentPhaseIdx = 0;
  phaseTimes      = [];
  playerChoice    = null;
  showTransitionScreen();
}

function showTransitionScreen() {
  const phase = PHASES.find(p => p.id === phaseOrder[currentPhaseIdx]);
  hideAllPhases();
  showHUD(false);

  document.getElementById('tr-phase-num').textContent  = `PHASE ${String(currentPhaseIdx + 1).padStart(2,'0')} / 08`;
  document.getElementById('tr-phase-name').textContent = phase.name;
  document.getElementById('tr-timer-val').textContent  = phase.timer + 's';

  const diffEl    = document.getElementById('tr-diff');
  diffEl.textContent = diffDots(phase.difficulty) + ' ' + phase.difficulty;
  diffEl.className   = `tr-diff ${phase.difficulty}`;

  const bar       = document.getElementById('tr-bar-fill');
  bar.style.width = '0%';
  document.getElementById('tr-status').textContent = 'LOADING NODE...';

  showScreen('screen-transition');
  requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '100%'; }));

  setTimeout(() => { document.getElementById('tr-status').textContent = 'NODE READY — INITIATING...'; }, 1600);
  setTimeout(() => { showScreen(null); launchPhase(phase.id); }, 2300);
}

function diffDots(d) {
  return d === 'EASY' ? '●○○' : d === 'MEDIUM' ? '●●○' : '●●●';
}

function launchPhase(phaseId) {
  showScreen(null);       // hide all screens
  showHUD(true);
  updateHUD();
  showPhaseContainer(phaseId);

  const phase = PHASES.find(p => p.id === phaseId);
  startPhaseTimer(phase.timer, () => phaseLose('TIME EXPIRED'));

  switch (phaseId) {
    case 'unblock':     initUnblock();     break;
    case 'codematrix':  initCodeMatrix();  break;
    case 'gridescape':  initGridEscape();  break;
    case 'mathnode':    initMathNode();    break;
    case 'morse':       initMorse();       break;
    case 'quizmoon':    initQuizMoon();    break;
    case 'quizpolaris': initQuizPolaris(); break;
    case 'tomoon':      initQuizTomoon();  break;
  }
}


// ════════════════════════════════════════════════
// ── GAME OVER SCREEN ──
// ════════════════════════════════════════════════
function showGameOverScreen(reason) {
  const phase = PHASES.find(p => p.id === phaseOrder[currentPhaseIdx]) || {};
  document.getElementById('go-phase-info').textContent =
    `FAILED ON PHASE ${currentPhaseIdx + 1} — ${phase.name || ''}`;
  document.getElementById('go-reason').textContent = reason;

  const statsEl = document.getElementById('go-stats');
  if (phaseTimes.length === 0) {
    statsEl.innerHTML = '<div style="color:var(--g-dark);font-size:9px;padding:6px 0;letter-spacing:2px">NO PHASES COMPLETED</div>';
  } else {
    statsEl.innerHTML = phaseTimes.map((pt, i) => {
      const ph = PHASES.find(p => p.id === pt.id);
      return `<div class="stats-row"><span>${i+1}. ${ph.name}</span><span class="stats-time">${pt.time.toFixed(1)}s</span></div>`;
    }).join('');
  }
  showScreen('screen-gameover');
}


// ════════════════════════════════════════════════
// ── CHOICE SCREEN (after all 8 phases) ──
// ════════════════════════════════════════════════
function showChoiceScreen() {
  showHUD(false);
  hideAllPhases();
  showScreen('screen-choice');
}


// ════════════════════════════════════════════════
// ── NAME ENTRY SCREEN ──
// ════════════════════════════════════════════════
function showNameEntryScreen() {
  const choiceLabel = playerChoice === 'fly'
    ? '🦅 ABILITY TO FLY SELECTED'
    : '💰 $20 MILLION SELECTED';
  document.getElementById('ne-choice-display').textContent = choiceLabel;
  document.getElementById('ne-name-input').value = '';
  showScreen('screen-nameentry');
  setTimeout(() => document.getElementById('ne-name-input').focus(), 100);
}

function confirmNameEntry() {
  const raw  = document.getElementById('ne-name-input').value.trim().toUpperCase();
  const name = raw || 'ANONYMOUS';
  showCompleteScreen(name);
}


// ════════════════════════════════════════════════
// ── COMPLETE SCREEN ──
// ════════════════════════════════════════════════
function showCompleteScreen(playerName) {
  showHUD(false);
  hideAllPhases();

  const totalTime = phaseTimes.reduce((s, p) => s + p.time, 0);
  const avgTime   = totalTime / phaseTimes.length;

  let html = phaseTimes.map((pt, i) => {
    const ph = PHASES.find(p => p.id === pt.id);
    return `<div class="stats-row"><span>${i+1}. ${ph.name}</span><span class="stats-time">${pt.time.toFixed(1)}s</span></div>`;
  }).join('');
  html += `<div class="stats-row" style="border-top:1px solid var(--g-mid);margin-top:4px">
    <span>TOTAL</span><span class="stats-total">${totalTime.toFixed(1)}s</span></div>`;
  html += `<div class="stats-row">
    <span>AVG / PHASE</span><span style="color:var(--warn);font-family:var(--font-orb);font-size:10px">${avgTime.toFixed(1)}s</span></div>`;

  document.getElementById('cp-stats').innerHTML = html;

  // Show chosen reward
  const choiceLabel = playerChoice === 'fly'
    ? '🦅 YOU CHOSE: ABILITY TO FLY'
    : '💰 YOU CHOSE: $20 MILLION';
  document.getElementById('cp-choice-badge').textContent = choiceLabel;

  const rank = saveToLeaderboard(totalTime, avgTime, playerChoice, playerName || 'ANONYMOUS');
  document.getElementById('cp-rank').textContent = rank <= 3
    ? `🏆 RANK #${rank} — NEW HIGH RECORD`
    : `◈ LEADERBOARD RANK #${rank}`;

  showScreen('screen-complete');
}


// ════════════════════════════════════════════════
// ── LEADERBOARD (localStorage) ──
// ════════════════════════════════════════════════
const LB_KEY = 'hacknet_breach_v2';

function loadLeaderboard() {
  try { return JSON.parse(localStorage.getItem(LB_KEY)) || []; } catch { return []; }
}
function saveToLeaderboard(totalTime, avgTime, choice, name) {
  const lb    = loadLeaderboard();
  const entry = {
    totalTime, avgTime,
    choice: choice || 'fly',
    name:   (name || 'ANONYMOUS').slice(0, 18).toUpperCase(),
    date:   new Date().toLocaleDateString()
  };
  lb.push(entry);
  lb.sort((a, b) => a.totalTime - b.totalTime);
  const trimmed = lb.slice(0, 20);
  localStorage.setItem(LB_KEY, JSON.stringify(trimmed));
  return trimmed.findIndex(e => e.totalTime === entry.totalTime && e.name === entry.name && e.date === entry.date) + 1;
}
function renderLeaderboard() {
  const lb = loadLeaderboard();
  const el = document.getElementById('leaderboard-list');
  if (!lb.length) {
    el.innerHTML = '<div class="lb-empty">◈ NO BREACH RECORDS YET ◈<br><br>COMPLETE ALL 8 PHASES TO RANK</div>';
    return;
  }
  el.innerHTML = lb.slice(0, 20).map((e, i) => {
    const choiceIcon  = e.choice === 'money' ? '💰' : '🦅';
    const choiceLabel = e.choice === 'money' ? 'MONEY' : 'FLY';
    const name        = e.name || 'ANONYMOUS';
    return `
    <div class="lb-entry">
      <span class="lb-rank">#${i + 1}</span>
      <span class="lb-name">${name}</span>
      <span class="lb-total">${e.totalTime.toFixed(1)}s</span>
      <span class="lb-avg">${e.avgTime.toFixed(1)}avg</span>
      <span class="lb-choice">${choiceIcon} ${choiceLabel}</span>
      <span class="lb-date">${e.date}</span>
    </div>`;
  }).join('');
}


// ════════════════════════════════════════════════
// ── UTILITY ──
// ════════════════════════════════════════════════
function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }
function activePhaseIs(id) { return phaseOrder[currentPhaseIdx] === id; }


// ════════════════════════════════════════════════
// ════════════════════════════════════════════════
//   PHASE IMPLEMENTATIONS
// ════════════════════════════════════════════════
// ════════════════════════════════════════════════


// ══════════════════════════════════════
// PHASE 1 — UNBLOCK.EXE
// Slide the target block to exit →
// Timer: 90s | Difficulty: HARD
// ══════════════════════════════════════
const UB_SIZE = 6;
const UB_CELL = 60;

let ubBlocks      = [];
let ubSelected    = null;
let ubStartPtr    = { x: 0, y: 0 };
let ubLockedAxis  = null;
let ubActive      = false;

const UB_INITIAL = [
  { id:1,  x:1, y:2, len:2, dir:'h', target:true },
  { id:2,  x:3, y:2, len:2, dir:'v' },
  { id:3,  x:4, y:1, len:2, dir:'v' },
  { id:4,  x:0, y:0, len:2, dir:'h' },
  { id:5,  x:2, y:1, len:2, dir:'h' },
  { id:6,  x:4, y:0, len:2, dir:'h' },
  { id:7,  x:0, y:1, len:2, dir:'v' },
  { id:8,  x:0, y:3, len:2, dir:'h' },
  { id:9,  x:2, y:3, len:2, dir:'v' },
  { id:10, x:3, y:4, len:2, dir:'h' },
  { id:11, x:1, y:4, len:2, dir:'v' },
  { id:12, x:5, y:3, len:2, dir:'v' },
];

function initUnblock() {
  ubActive = true;
  ubBlocks = JSON.parse(JSON.stringify(UB_INITIAL));
  const msg   = document.getElementById('unblock-msg');
  msg.textContent = '';
  msg.className   = 'phase-msg';

  const board = document.getElementById('unblock-board');
  board.innerHTML = '';

  ubBlocks.forEach(b => {
    const div = document.createElement('div');
    div.className = 'ub-block' + (b.target ? ' target' : '');
    div.style.width  = (b.dir === 'h' ? b.len * UB_CELL : UB_CELL) + 'px';
    div.style.height = (b.dir === 'v' ? b.len * UB_CELL : UB_CELL) + 'px';
    if (b.target) div.textContent = 'TARGET';
    board.appendChild(div);
    b.el = div;
    ubUpdateBlock(b);
  });
}

function ubUpdateBlock(b) {
  b.el.style.transform = `translate(${b.x * UB_CELL}px, ${b.y * UB_CELL}px)`;
}

function ubCollide(block, x, y) {
  if (x < 0 || y < 0) return true;
  if (block.dir === 'h' && x + block.len > UB_SIZE) return true;
  if (block.dir === 'v' && y + block.len > UB_SIZE) return true;
  return ubBlocks.some(b => {
    if (b.id === block.id) return false;
    for (let i = 0; i < block.len; i++) {
      const bx = block.dir === 'h' ? x + i : x;
      const by = block.dir === 'v' ? y + i : y;
      for (let j = 0; j < b.len; j++) {
        const ox = b.dir === 'h' ? b.x + j : b.x;
        const oy = b.dir === 'v' ? b.y + j : b.y;
        if (bx === ox && by === oy) return true;
      }
    }
    return false;
  });
}

function ubTryMove(block, dx, dy) {
  const nx = block.x + dx, ny = block.y + dy;
  if (ubCollide(block, nx, ny)) return false;
  block.x = nx; block.y = ny;
  return true;
}

function ubCheckWin() {
  const t = ubBlocks.find(b => b.target);
  if (t.x + t.len === UB_SIZE) {
    ubActive = false;
    const msg = document.getElementById('unblock-msg');
    msg.textContent = '✅ BLOCK CLEARED — ACCESS GRANTED';
    msg.className   = 'phase-msg success';
    setTimeout(phaseWin, 900);
  }
}

// Pointer events on unblock board (permanent, gated by ubActive)
const ubBoard = document.getElementById('unblock-board');
ubBoard.addEventListener('pointerdown', e => {
  if (!ubActive) return;
  const block = ubBlocks.find(b => b.el === e.target || b.el.contains(e.target));
  if (!block) return;
  ubSelected   = block;
  ubStartPtr   = { x: e.clientX, y: e.clientY };
  ubLockedAxis = null;
  ubBoard.setPointerCapture(e.pointerId);
});
ubBoard.addEventListener('pointermove', e => {
  if (!ubSelected || !ubActive) return;
  const dx = e.clientX - ubStartPtr.x;
  const dy = e.clientY - ubStartPtr.y;

  if (!ubLockedAxis) ubLockedAxis = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
  if (ubSelected.target) ubLockedAxis = 'h';

  let moved = false;
  if (ubSelected.dir === 'h' && ubLockedAxis === 'h') {
    if (dx >  UB_CELL / 2) { moved = ubTryMove(ubSelected,  1, 0); if (moved) ubStartPtr.x = e.clientX; }
    if (dx < -UB_CELL / 2) { moved = ubTryMove(ubSelected, -1, 0); if (moved) ubStartPtr.x = e.clientX; }
  }
  if (ubSelected.dir === 'v' && ubLockedAxis === 'v') {
    if (dy >  UB_CELL / 2) { moved = ubTryMove(ubSelected, 0,  1); if (moved) ubStartPtr.y = e.clientY; }
    if (dy < -UB_CELL / 2) { moved = ubTryMove(ubSelected, 0, -1); if (moved) ubStartPtr.y = e.clientY; }
  }
  if (moved) { ubUpdateBlock(ubSelected); ubCheckWin(); }
});
ubBoard.addEventListener('pointerup', () => { ubSelected = null; });


// ══════════════════════════════════════
// PHASE 2 — CODE MATRIX
// Find target codes in grid in order
// Timer: 60s | Difficulty: MEDIUM
// ══════════════════════════════════════
const CM_ROWS = 9, CM_COLS = 10, CM_SEQ_LEN = 4, CM_MAX_ERR = 3;
const CM_PAIRS = [];
for (let a = 65; a <= 90; a++)
  for (let b = 65; b <= 90; b++)
    CM_PAIRS.push(String.fromCharCode(a) + String.fromCharCode(b));

let cmGrid = [], cmSeq = [], cmStates = [], cmProgress = 0;
let cmMistakes = 0, cmDone = false, cmCurR = 0, cmCurC = 0;

function initCodeMatrix() {
  cmDone = false; cmMistakes = 0; cmProgress = 0; cmCurR = 0; cmCurC = 0;

  cmSeq = [];
  for (let i = 0; i < CM_SEQ_LEN; i++) {
    let p;
    do { p = CM_PAIRS[Math.floor(Math.random() * CM_PAIRS.length)]; } while (cmSeq.includes(p));
    cmSeq.push(p);
  }

  const flat = Array.from({ length: CM_ROWS * CM_COLS }, () => CM_PAIRS[Math.floor(Math.random() * CM_PAIRS.length)]);
  const used = new Set();
  cmSeq.forEach(code => {
    let idx;
    do { idx = Math.floor(Math.random() * CM_ROWS * CM_COLS); } while (used.has(idx));
    used.add(idx); flat[idx] = code;
  });

  cmGrid   = flat;
  cmStates = Array(CM_ROWS * CM_COLS).fill('idle');

  cmRenderGrid(); cmRenderTargets(); cmRenderDots(); cmRenderMistakes();
  document.getElementById('cm-status-text').textContent = 'AWAITING INPUT';
  cmUpdateCursor();
}

function cmRenderGrid() {
  const container = document.getElementById('cm-code-grid');
  container.innerHTML = '';
  cmGrid.forEach((code, i) => {
    const cell = document.createElement('div');
    cell.className   = 'code-cell';
    cell.textContent = code;
    cell.id          = `cm-cell-${i}`;
    cell.addEventListener('click', () => {
      if (cmDone) return;
      cmCurR = Math.floor(i / CM_COLS); cmCurC = i % CM_COLS;
      cmUpdateCursor(); cmSelectCurrent();
    });
    container.appendChild(cell);
  });
}
function cmUpdateCursor() {
  document.querySelectorAll('.code-cell').forEach(c => c.classList.remove('cursor'));
  const idx = cmCurR * CM_COLS + cmCurC;
  const el  = document.getElementById(`cm-cell-${idx}`);
  if (el && cmStates[idx] === 'idle') el.classList.add('cursor');
}
function cmRenderTargets() {
  const el = document.getElementById('cm-target-display');
  el.innerHTML = '';
  cmSeq.forEach((code, i) => {
    const span = document.createElement('span');
    span.className   = 'cm-tc' + (i < cmProgress ? ' found' : i === cmProgress ? ' active' : '');
    span.textContent = code;
    el.appendChild(span);
  });
}
function cmRenderDots() {
  const el = document.getElementById('cm-progress-dots');
  el.innerHTML = '';
  cmSeq.forEach((_, i) => {
    const d = document.createElement('div');
    d.className = 'dot' + (i < cmProgress ? ' filled' : '');
    el.appendChild(d);
  });
}
function cmRenderMistakes() {
  const el = document.getElementById('cm-mistakes-row');
  el.querySelectorAll('.mistake-dot').forEach(d => d.remove());
  for (let i = 0; i < CM_MAX_ERR; i++) {
    const d = document.createElement('div');
    d.className = 'mistake-dot' + (i < cmMistakes ? ' visible' : '');
    el.appendChild(d);
  }
}
function cmSelectCurrent() {
  const idx  = cmCurR * CM_COLS + cmCurC;
  if (cmStates[idx] !== 'idle') return;
  const code   = cmGrid[idx];
  const needed = cmSeq[cmProgress];

  if (code === needed) {
    cmStates[idx] = 'used';
    const el = document.getElementById(`cm-cell-${idx}`);
    el.className = 'code-cell selected';
    setTimeout(() => { el.className = 'code-cell used'; }, 300);
    cmProgress++;
    cmRenderTargets(); cmRenderDots();
    if (cmProgress >= CM_SEQ_LEN) {
      cmDone = true;
      document.getElementById('cm-status-text').textContent = '✅ SEQUENCE CONFIRMED';
      setTimeout(phaseWin, 800);
      return;
    }
    const rem = CM_SEQ_LEN - cmProgress;
    document.getElementById('cm-status-text').textContent = `${rem} CODE${rem > 1 ? 'S' : ''} REMAINING`;
  } else {
    cmMistakes++;
    cmRenderMistakes();
    cmStates[idx] = 'wrong';
    const el = document.getElementById(`cm-cell-${idx}`);
    el.className = 'code-cell wrong';
    setTimeout(() => {
      if (cmStates[idx] === 'wrong') { cmStates[idx] = 'idle'; el.className = 'code-cell'; cmUpdateCursor(); }
    }, 600);
    document.getElementById('cm-status-text').textContent = '⚠ INVALID CODE — TRACE DETECTED';
    if (cmMistakes >= CM_MAX_ERR) { cmDone = true; setTimeout(() => phaseLose('TOO MANY WRONG CODES'), 700); }
  }
}

document.addEventListener('keydown', e => {
  if (!activePhaseIs('codematrix') || cmDone) return;
  const map = { ArrowUp:'up', ArrowDown:'dn', ArrowLeft:'lt', ArrowRight:'rt', Enter:'sel' };
  if (!map[e.key]) return;
  e.preventDefault();
  if (e.key === 'ArrowUp')    cmCurR = (cmCurR - 1 + CM_ROWS) % CM_ROWS;
  if (e.key === 'ArrowDown')  cmCurR = (cmCurR + 1) % CM_ROWS;
  if (e.key === 'ArrowLeft')  cmCurC = (cmCurC - 1 + CM_COLS) % CM_COLS;
  if (e.key === 'ArrowRight') cmCurC = (cmCurC + 1) % CM_COLS;
  cmUpdateCursor();
  if (e.key === 'Enter') cmSelectCurrent();
});


// ══════════════════════════════════════
// PHASE 3 — GRID ESCAPE
// Reach the exit; avoid the sentinel
// Timer: 60s | Difficulty: MEDIUM
// ══════════════════════════════════════
const GE_R = 8, GE_C = 8;
let gePlayer, geEnemy, geDoor, geActive;

function geEq(a, b) { return a.r === b.r && a.c === b.c; }
function geDist(a, b) { return Math.abs(a.r - b.r) + Math.abs(a.c - b.c); }
function geRi(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }

function initGridEscape() {
  geActive = true;
  document.getElementById('ge-overlay').classList.remove('visible');

  gePlayer = { r: geRi(6, 7), c: geRi(0, 7) };
  do { geDoor = { r: geRi(0, 1), c: geRi(0, 7) }; } while (geDist(geDoor, gePlayer) < 5);
  let tries = 0;
  do { geEnemy = { r: geRi(3, 5), c: geRi(0, 7) }; tries++; }
  while ((geDist(geEnemy, gePlayer) < 4 || geDist(geEnemy, geDoor) < 3) && tries < 200);

  geRender();
}

function geRender() {
  const grid = document.getElementById('ge-grid');
  grid.innerHTML = '';
  for (let r = 0; r < GE_R; r++) {
    for (let c = 0; c < GE_C; c++) {
      const cell = document.createElement('div');
      cell.className = 'ge-cell';
      const pos = { r, c };
      if (geEq(pos, geDoor)) {
        cell.classList.add('door-cell');
        const lbl = document.createElement('span');
        lbl.className = 'door-label'; lbl.textContent = 'EXIT';
        cell.appendChild(lbl);
      }
      if (geEq(pos, gePlayer)) {
        const d = document.createElement('div'); d.className = 'player-dot'; cell.appendChild(d);
      }
      if (geEq(pos, geEnemy)) {
        const d = document.createElement('div'); d.className = 'enemy-dot'; cell.appendChild(d);
      }
      grid.appendChild(cell);
    }
  }
}

function geEnemyStep() {
  const dirs  = [[-1,0],[1,0],[0,-1],[0,1]];
  const queue = [{ r: geEnemy.r, c: geEnemy.c, first: null }];
  const seen  = new Set([`${geEnemy.r},${geEnemy.c}`]);
  while (queue.length) {
    const cur = queue.shift();
    if (geEq(cur, gePlayer)) { if (cur.first) geEnemy = cur.first; return; }
    const shuffled = dirs.slice().sort(() => Math.random() < 0.12 ? -1 : 1);
    for (const [dr, dc] of shuffled) {
      const nr = cur.r + dr, nc = cur.c + dc, key = `${nr},${nc}`;
      if (nr >= 0 && nr < GE_R && nc >= 0 && nc < GE_C && !seen.has(key)) {
        seen.add(key);
        queue.push({ r: nr, c: nc, first: cur.first ?? { r: nr, c: nc } });
      }
    }
  }
}

function geMovePlayer(dr, dc) {
  if (!geActive) return;
  const nr = gePlayer.r + dr, nc = gePlayer.c + dc;
  if (nr < 0 || nr >= GE_R || nc < 0 || nc >= GE_C) return;
  gePlayer = { r: nr, c: nc };

  if (geEq(gePlayer, geDoor)) {
    geActive = false;
    geRender();
    document.getElementById('ge-ov-title').textContent = '> ACCESS GRANTED';
    document.getElementById('ge-ov-title').style.color = 'var(--g)';
    document.getElementById('ge-ov-sub').textContent   = 'PERIMETER BREACHED';
    document.getElementById('ge-overlay').classList.add('visible');
    setTimeout(phaseWin, 900);
    return;
  }
  geEnemyStep();
  if (geEq(gePlayer, geEnemy)) {
    geActive = false;
    geRender();
    document.getElementById('ge-ov-title').textContent = '> SENTINEL CAUGHT YOU';
    document.getElementById('ge-ov-title').style.color = 'var(--red)';
    document.getElementById('ge-ov-sub').textContent   = 'BREACH FAILED';
    document.getElementById('ge-overlay').classList.add('visible');
    setTimeout(() => phaseLose('CAUGHT BY SENTINEL'), 900);
    return;
  }
  geRender();
}

document.addEventListener('keydown', e => {
  if (!activePhaseIs('gridescape') || !geActive) return;
  const map = {
    ArrowUp:[-1,0], w:[-1,0], W:[-1,0],
    ArrowDown:[1,0], s:[1,0], S:[1,0],
    ArrowLeft:[0,-1], a:[0,-1], A:[0,-1],
    ArrowRight:[0,1], d:[0,1], D:[0,1],
  };
  if (map[e.key]) { e.preventDefault(); geMovePlayer(...map[e.key]); }
});

// Touch support for grid escape
let geTouch0 = null;
document.addEventListener('touchstart', e => {
  if (!activePhaseIs('gridescape')) return;
  geTouch0 = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!activePhaseIs('gridescape') || !geTouch0) return;
  const dx = e.changedTouches[0].clientX - geTouch0.x;
  const dy = e.changedTouches[0].clientY - geTouch0.y;
  geTouch0 = null;
  if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
  Math.abs(dx) > Math.abs(dy) ? geMovePlayer(0, dx > 0 ? 1 : -1) : geMovePlayer(dy > 0 ? 1 : -1, 0);
}, { passive: true });


// ══════════════════════════════════════
// PHASE 4 — MATH NODE
// Solve equations — answer is always 88
// Timer: 45s | Difficulty: EASY
// ══════════════════════════════════════
const MN_PUZZLES = [
  { eq: '((2⁵ × 3) − 4²) + (24 ÷ 3)',  _a: 'rsJt' },
  { eq: '10² − (6 × 2)',                 _a: 'rsJt' },
  { eq: '2⁶ + 24',                       _a: 'rsJt' },
  { eq: '(11 × 9) − 11',                 _a: 'rsJt' },
  { eq: '(100 − 16) + 4',                _a: 'rsJt' },
  { eq: '(4 × 20) + 8',                  _a: 'rsJt' },
  { eq: '(3 × 30) − 2',                  _a: 'rsJt' },
];

let mnActive  = false;
let mnPuzzle  = null;
let mnAttempts = 0;

function mnPrint(text, color = '') {
  const el   = document.getElementById('mn-output');
  const line = document.createElement('div');
  line.textContent = text;
  if (color) line.style.color = color;
  el.appendChild(line);
  el.scrollTop = el.scrollHeight;
}

function initMathNode() {
  mnActive   = true;
  mnAttempts = 0;
  mnPuzzle   = MN_PUZZLES[Math.floor(Math.random() * MN_PUZZLES.length)];

  const out = document.getElementById('mn-output');
  const inp = document.getElementById('mn-input');
  out.innerHTML = '';
  inp.value     = '';
  inp.disabled  = false;

  mnPrint('>> INITIALIZING MATH ENCRYPTION NODE...');
  mnPrint('>> CONNECTING TO ENCRYPTION SERVER...');
  mnPrint('>> DECRYPTION KEY REQUIRED\n');
  setTimeout(() => {
    mnPrint('EQUATION TO SOLVE:');
    mnPrint(`  ${mnPuzzle.eq}  =  ???`);
    mnPrint('\n>> HINT: Order of Operations');
    mnPrint('>> ENTER YOUR ANSWER BELOW:');
    inp.focus();
  }, 350);
}

document.getElementById('mn-input').addEventListener('keydown', e => {
  if (!activePhaseIs('mathnode') || !mnActive) return;
  if (e.key !== 'Enter') return;
  const inp = document.getElementById('mn-input');
  const val = parseInt(inp.value.trim(), 10);
  mnPrint(`> ${inp.value}`);
  inp.value = '';
  mnAttempts++;

  if (val === parseInt(_dec(mnPuzzle._a), 10)) {
    mnActive = false;
    mnPrint('>> ✅ DECRYPTION KEY ACCEPTED — ACCESS GRANTED', 'var(--g)');
    inp.disabled = true;
    setTimeout(phaseWin, 900);
  } else {
    mnPrint(`>> ⛔ WRONG — ATTEMPT ${mnAttempts}`, 'var(--red)');
    if (mnAttempts >= 3) {
      mnActive = false;
      mnPrint('>> TOO MANY FAILED ATTEMPTS — LOCKOUT', 'var(--red)');
      inp.disabled = true;
      setTimeout(() => phaseLose('MAX ATTEMPTS REACHED'), 700);
    } else {
      mnPrint(`>> ${3 - mnAttempts} ATTEMPT${3 - mnAttempts > 1 ? 'S' : ''} REMAINING`, 'var(--warn)');
      inp.focus();
    }
  }
});


// ══════════════════════════════════════
// PHASE 5 — MORSE DECODE
// Decode morse transmission
// Timer: 120s | Difficulty: HARD
// ══════════════════════════════════════
const MORSE_MAP = {
  A:'.-', B:'-...', C:'-.-.', D:'-..', E:'.', F:'..-.', G:'--.', H:'....',
  I:'..', J:'.---', K:'-.-', L:'.-..', M:'--', N:'-.', O:'---', P:'.--.',
  Q:'--.-', R:'.-.', S:'...', T:'-', U:'..-', V:'...-', W:'.--', X:'-..-',
  Y:'-.--', Z:'--..'
};

const MORSE_PUZZLES = [
  { morse: '- .- .-.. -.- .. -. --. / - --- / - .... . / -- --- --- -.', ans: _dec('QFtKtptmtrtDQttmQBtFtptpQmtptvtp') }
];

let morseActive = false;
let morseAns    = '';

function initMorse() {
  morseActive = true;
  const puzzle = MORSE_PUZZLES[Math.floor(Math.random() * MORSE_PUZZLES.length)];
  morseAns     = puzzle.ans;

  document.getElementById('morse-display').textContent = puzzle.morse;
  document.getElementById('morse-input').value          = '';
  document.getElementById('morse-result').textContent   = '';
  document.getElementById('morse-result').className     = 'phase-msg';

  // Build cheat grid
  const cg = document.getElementById('morse-cheat-grid');
  cg.innerHTML = '';
  Object.entries(MORSE_MAP).forEach(([k, v]) => {
    const s = document.createElement('span');
    s.textContent = `${k} ${v}`;
    cg.appendChild(s);
  });

  document.getElementById('morse-input').focus();
}

function morseCheck() {
  if (!activePhaseIs('morse') || !morseActive) return;
  const val = document.getElementById('morse-input').value.trim().toLowerCase().replace(/\s+/g, '');
  const res = document.getElementById('morse-result');

  if (val === morseAns) {
    morseActive = false;
    res.textContent = '✅ DECODED — ACCESS GRANTED';
    res.className   = 'phase-msg success';
    setTimeout(phaseWin, 900);
  } else {
    res.textContent = '⛔ INCORRECT DECODE — TRY AGAIN';
    res.className   = 'phase-msg fail';
    setTimeout(() => { if (morseActive) { res.textContent = ''; res.className = 'phase-msg'; } }, 1800);
  }
}

document.getElementById('morse-submit').addEventListener('click', morseCheck);
document.getElementById('morse-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') morseCheck();
});


// ══════════════════════════════════════
// PHASE 6 — QUIZ: MOONLIGHTER
// Multiple choice — one chance
// Timer: 18s | Difficulty: EASY
// ══════════════════════════════════════
function initQuizMoon() {
  const correct = _dec('QXQJQttFQFtztrQvJFtDtJQFtzQNJtJwQwtKtmJJtJtstKtrtzQBJBtJrBQztNtwtKQJJJtXtDQzJFtDtsQQQvQvQtJFzm');
  const wrongs  = shuffle([
    'Someone who only works at night',
    'A hacker who operates under moonlight',
    'A person who avoids full-time jobs entirely',
    'Someone who studies astronomy professionally',
    'An undercover cyber agent',
    'A worker paid only during nighttime shifts',
  ]).slice(0, 3);

  document.getElementById('moon-question').textContent = "What does the term  'moonlighter'  mean?";
  document.getElementById('moon-result').textContent   = '';
  document.getElementById('moon-result').className     = 'phase-msg';

  buildQuizAnswers('moon-answers', 'moon-result', shuffle([correct, ...wrongs]), correct);
}


// ══════════════════════════════════════
// PHASE 7 — QUIZ: POLARIS
// Multiple choice — one chance
// Timer: 18s | Difficulty: EASY
// ══════════════════════════════════════
function initQuizPolaris() {
  const correct = _dec('QQtrQJzzJJtsQBQztNBKrBtrtsBp');
  const wrongs  = shuffle([
    'The Sun', 'The Big Dipper', 'A type of galaxy',
    'The brightest planet in the sky', 'A constellation near Orion',
    'A satellite orbiting Earth',
  ]).slice(0, 3);

  document.getElementById('polaris-question').textContent = "What does the term  'Polaris'  mean?";
  document.getElementById('polaris-result').textContent   = '';
  document.getElementById('polaris-result').className     = 'phase-msg';

  buildQuizAnswers('polaris-answers', 'polaris-result', shuffle([correct, ...wrongs]), correct);
}

// Shared quiz builder
function buildQuizAnswers(containerId, resultId, answers, correct) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  answers.forEach(ans => {
    const btn = document.createElement('button');
    btn.className   = 'quiz-btn';
    btn.textContent = ans;
    btn.addEventListener('click', () => {
      container.querySelectorAll('.quiz-btn').forEach(b => b.disabled = true);
      if (ans === correct) {
        btn.classList.add('correct');
        const res = document.getElementById(resultId);
        res.textContent = '✅ CORRECT — ACCESS GRANTED';
        res.className   = 'phase-msg success';
        setTimeout(phaseWin, 900);
      } else {
        btn.classList.add('wrong');
        const res = document.getElementById(resultId);
        res.textContent = '⛔ WRONG INTEL — BREACH FAILED';
        res.className   = 'phase-msg fail';
        setTimeout(() => phaseLose('WRONG ANSWER'), 1100);
      }
    });
    container.appendChild(btn);
  });
}


// ══════════════════════════════════════
// PHASE 8 — TO THE MOON
// "What does 'To the moon and back' mean?"
// Timer: 20s | Difficulty: EASY
// ══════════════════════════════════════
function initQuizTomoon() {
  const correct = _dec('tstrQJtXJrtKQBtztsJJtFtwtXtrtmtmQrJQtrtKQKQFtmzJ');
  const wrongs  = shuffle([
    'Traveling to space and returning',
    'Taking a very long journey',
    'A phrase used for astronauts only',
    'Describes something impossible to achieve',
    'Working late into the night',
    'To dream big goals',
    'Leaving and never coming back',
  ]).slice(0, 3);

  document.getElementById('tomoon-question').textContent = "What does the phrase  'To the moon and back'  mean?";
  document.getElementById('tomoon-result').textContent   = '';
  document.getElementById('tomoon-result').className     = 'phase-msg';

  buildQuizAnswers('tomoon-answers', 'tomoon-result', shuffle([correct, ...wrongs]), correct);
}


// ════════════════════════════════════════════════
// ── EVENT LISTENERS (screens) ──
// ════════════════════════════════════════════════
document.getElementById('btn-start').addEventListener('click', () => { initBGM(); startGame(); });

document.getElementById('btn-leaderboard').addEventListener('click', () => {
  renderLeaderboard();
  showScreen('screen-leaderboard');
});
document.getElementById('btn-lb-back').addEventListener('click', () => showScreen('screen-start'));
document.getElementById('btn-lb-reset').addEventListener('click', () => {
  if (confirm('⛔ CLEAR ALL BREACH RECORDS?\nThis cannot be undone.')) {
    localStorage.removeItem(LB_KEY);
    renderLeaderboard();
  }
});

document.getElementById('btn-retry').addEventListener('click', () => startGame());
document.getElementById('btn-go-menu').addEventListener('click', () => showScreen('screen-start'));

document.getElementById('btn-cp-play').addEventListener('click', () => startGame());
document.getElementById('btn-cp-lb').addEventListener('click', () => {
  renderLeaderboard();
  showScreen('screen-leaderboard');
});

// HUD reset to menu
document.getElementById('btn-hud-reset').addEventListener('click', () => {
  if (confirm('⟵ ABORT BREACH AND RETURN TO MENU?')) {
    stopPhaseTimer();
    hideAllPhases();
    showHUD(false);
    phaseOrder = []; currentPhaseIdx = 0; phaseTimes = []; playerChoice = null;
    showScreen('screen-start');
  }
});

// Name entry confirm
document.getElementById('btn-ne-confirm').addEventListener('click', confirmNameEntry);
document.getElementById('ne-name-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') confirmNameEntry();
});

// Choice screen buttons
document.getElementById('btn-choice-fly').addEventListener('click', () => {
  playerChoice = 'fly';
  showNameEntryScreen();
});
document.getElementById('btn-choice-money').addEventListener('click', () => {
  playerChoice = 'money';
  showNameEntryScreen();
});


// ════════════════════════════════════════════════
// ── LOFI BGM (Web Audio API) ──
// ════════════════════════════════════════════════
let audioCtx     = null;
let bgmMasterGain= null;
let bgmMuted     = false;
let bgmStarted   = false;
let bgmSchedTime = 0;
let bgmSchedTout = null;

const BPM   = 82;
const BEAT  = 60 / BPM;
const BAR   = BEAT * 4;

// Chord progression (Am – F – C – G), each bar
const CHORD_FREQS = [
  [220.00, 261.63, 329.63],  // Am  A3 C4 E4
  [174.61, 220.00, 261.63],  // F   F3 A3 C4
  [130.81, 164.81, 196.00],  // C   C3 E3 G3
  [196.00, 246.94, 293.66],  // G   G3 B3 D4
];
const BASS_FREQS = [55.00, 43.65, 65.41, 49.00]; // A1 F1 C2 G1

function initBGM() {
  if (bgmStarted) { if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); return; }
  bgmStarted = true;
  try {
    audioCtx      = new (window.AudioContext || window.webkitAudioContext)();
    bgmMasterGain = audioCtx.createGain();
    bgmMasterGain.gain.value = 0.22;
    bgmMasterGain.connect(audioCtx.destination);
    bgmSchedTime  = audioCtx.currentTime + 0.05;
    scheduleBGM();
    updateBGMBtn();
  } catch(e) { console.warn('BGM init failed', e); }
}

function scheduleBGM() {
  if (!audioCtx || bgmMuted) return;
  const lookahead = BAR * 4;
  for (let bar = 0; bar < 4; bar++) {
    const bs = bgmSchedTime + bar * BAR;
    // Pad chords
    CHORD_FREQS[bar].forEach(f => bgmPad(f, bs, BAR * 0.92));
    // Bass — root on beat 1, octave sub on beat 3
    bgmBass(BASS_FREQS[bar],       bs,                 BEAT * 1.6);
    bgmBass(BASS_FREQS[bar] * 0.5, bs + BEAT * 2,      BEAT * 1.4);
    // Kicks
    bgmKick(bs);
    if (Math.random() > 0.35) bgmKick(bs + BEAT * 2 + BEAT * 0.5 * (Math.random() > 0.5 ? 1 : 0));
    // Snare on beat 3
    bgmSnare(bs + BEAT * 2);
    if (Math.random() > 0.55) bgmSnare(bs + BEAT * 3 + BEAT * 0.5);
    // Hihats — 8th notes with swing feel
    for (let h = 0; h < 8; h++) {
      const swing = (h % 2 === 1) ? 0.02 : 0;   // micro-swing on offbeats
      if (Math.random() > 0.12)
        bgmHat(bs + h * BEAT * 0.5 + swing, h % 2 === 0 ? 0.38 : 0.2);
    }
  }
  bgmSchedTime += lookahead;
  bgmSchedTout  = setTimeout(scheduleBGM, (lookahead - 0.6) * 1000);
}

function bgmPad(freq, when, dur) {
  if (!audioCtx || bgmMuted) return;
  const o1 = audioCtx.createOscillator(), o2 = audioCtx.createOscillator();
  const g  = audioCtx.createGain(), f = audioCtx.createBiquadFilter();
  o1.type = 'triangle'; o1.frequency.value = freq;
  o2.type = 'sine';     o2.frequency.value = freq * 1.004;
  f.type  = 'lowpass';  f.frequency.value  = 900; f.Q.value = 0.8;
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(0.10, when + 0.5);
  g.gain.setValueAtTime(0.07, when + dur - 0.35);
  g.gain.linearRampToValueAtTime(0, when + dur);
  [o1, o2].forEach(o => { o.connect(f); o.start(when); o.stop(when + dur); });
  f.connect(g); g.connect(bgmMasterGain);
}

function bgmBass(freq, when, dur) {
  if (!audioCtx || bgmMuted) return;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  const f = audioCtx.createBiquadFilter();
  o.type = 'sawtooth'; o.frequency.value = freq;
  f.type = 'lowpass';  f.frequency.value = 220; f.Q.value = 2.5;
  g.gain.setValueAtTime(0.32, when);
  g.gain.exponentialRampToValueAtTime(0.001, when + dur);
  o.connect(f); f.connect(g); g.connect(bgmMasterGain);
  o.start(when); o.stop(when + dur);
}

function bgmKick(when) {
  if (!audioCtx || bgmMuted) return;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.frequency.setValueAtTime(160, when);
  o.frequency.exponentialRampToValueAtTime(38, when + 0.18);
  g.gain.setValueAtTime(0.9, when);
  g.gain.exponentialRampToValueAtTime(0.001, when + 0.32);
  o.connect(g); g.connect(bgmMasterGain);
  o.start(when); o.stop(when + 0.32);
}

function bgmSnare(when) {
  if (!audioCtx || bgmMuted) return;
  const buf  = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.18, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource(), g = audioCtx.createGain();
  const f   = audioCtx.createBiquadFilter();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 2800; f.Q.value = 0.8;
  g.gain.setValueAtTime(0.22, when);
  g.gain.exponentialRampToValueAtTime(0.001, when + 0.18);
  src.connect(f); f.connect(g); g.connect(bgmMasterGain);
  src.start(when); src.stop(when + 0.18);
}

function bgmHat(when, vol) {
  if (!audioCtx || bgmMuted) return;
  const buf  = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.045, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource(), g = audioCtx.createGain();
  const f   = audioCtx.createBiquadFilter();
  src.buffer = buf; f.type = 'highpass'; f.frequency.value = 9000;
  g.gain.setValueAtTime(vol * 0.10, when);
  g.gain.exponentialRampToValueAtTime(0.001, when + 0.045);
  src.connect(f); f.connect(g); g.connect(bgmMasterGain);
  src.start(when); src.stop(when + 0.045);
}

function toggleBGM() {
  if (!bgmStarted) { initBGM(); return; }
  bgmMuted = !bgmMuted;
  if (bgmMuted) {
    clearTimeout(bgmSchedTout);
    bgmMasterGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.3);
  } else {
    bgmMasterGain.gain.setTargetAtTime(0.22, audioCtx.currentTime, 0.3);
    bgmSchedTime = audioCtx.currentTime + 0.05;
    scheduleBGM();
  }
  updateBGMBtn();
}

function updateBGMBtn() {
  const btn = document.getElementById('btn-bgm');
  if (!btn) return;
  btn.classList.toggle('muted', bgmMuted);
  btn.title = bgmMuted ? 'BGM Off — click to enable' : 'BGM On — click to mute';
  btn.textContent = bgmMuted ? '♪̶' : '♪';
}

document.getElementById('btn-bgm').addEventListener('click', toggleBGM);


// ════════════════════════════════════════════════
// ── BOOT ──
// ════════════════════════════════════════════════
showScreen('screen-start');
