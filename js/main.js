const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const introOverlay = document.getElementById('intro-overlay');
const introStep1 = document.getElementById('intro-step-1');
const introStep2 = document.getElementById('intro-step-2');
const introStep3 = document.getElementById('intro-step-3');
const soundBtn = document.getElementById('sound-btn');
const skipIntroBtn = document.getElementById('skip-intro-btn');
const menuSoundBtn = document.getElementById('menu-sound-btn');
const replayIntroBtn = document.getElementById('replay-intro-btn');
const overlay = document.getElementById('title-overlay');
const startBtn = document.getElementById('start-btn');
const hudLevel = document.getElementById('hud-level');
const hudScore = document.getElementById('hud-score');
const hudTimer = document.getElementById('hud-timer');
const hudHullSegs = document.querySelectorAll('#hud-hull .hull-seg');
const hudSoundBtn = document.getElementById('hud-sound-btn');
const hudRestartBtn = document.getElementById('hud-restart-btn');
const hudPauseBtn = document.getElementById('hud-pause-btn');
const tipCard = document.getElementById('tip-card');
const pauseOverlay = document.getElementById('pause-overlay');
const resumeBtn = document.getElementById('resume-btn');
const pauseRestartBtn = document.getElementById('pause-restart-btn');
const mainMenuBtn = document.getElementById('main-menu-btn');
const briefingOverlay = document.getElementById('briefing-overlay');
const briefingTitle = document.getElementById('briefing-title');
const briefingHazards = document.getElementById('briefing-hazards');
const briefingReward = document.getElementById('briefing-reward');
const briefingAbility = document.getElementById('briefing-ability');
const setSailBtn = document.getElementById('set-sail-btn');
const briefingBackBtn = document.getElementById('briefing-back-btn');
const winOverlay = document.getElementById('win-overlay');
const winStars = document.getElementById('win-stars');
const winBonuses = document.getElementById('win-bonuses');
const winCoins = document.getElementById('win-coins');
const winXp = document.getElementById('win-xp');
const winTime = document.getElementById('win-time');
const winTotal = document.getElementById('win-total');
const nextLevelBtn = document.getElementById('next-level-btn');
const winReplayBtn = document.getElementById('win-replay-btn');
const winMenuBtn = document.getElementById('win-menu-btn');
const loseOverlay = document.getElementById('lose-overlay');
const loseReason = document.getElementById('lose-reason');
const tryAgainBtn = document.getElementById('try-again-btn');
const loseMenuBtn = document.getElementById('lose-menu-btn');
const headingReadout = document.getElementById('heading-readout');
const ccwBtn = document.getElementById('ccw-btn');
const cwBtn = document.getElementById('cw-btn');
const compassDial = document.getElementById('compass-dial');
const dialNeedle = document.getElementById('dial-needle');
const speedBtns = document.querySelectorAll('.btn-speed');
const abilityBtn = document.getElementById('ability-btn');

const speedOrder = ['anchor', 'half', 'full'];
let currentSpeedMode = 'half';

function applySpeedMode(mode) {
  currentSpeedMode = mode;
  game.setSpeedMode(mode);
  speedBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.speed === mode);
  });
}

speedBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    applySpeedMode(btn.dataset.speed);
  });
});

abilityBtn.addEventListener('click', () => {
  game.triggerAbility();
});

document.querySelectorAll('.btn-cardinal').forEach((btn) => {
  btn.addEventListener('click', () => {
    game.setTargetHeadingDegrees(Number(btn.dataset.deg));
    soundEngine.playSteer();
  });
});

const STORAGE_KEY = 'compass_capstan_g1109_save';

const DEFAULT_SAVE = {
  coins: 150,
  xp: 0,
  rank: 'DECKHAND',
  stars: {},
  bestScores: {},
  unlockedLevel: 1,
  ships: ['classic-explorer'],
  selectedShip: 'classic-explorer',
  upgrades: { hull: 0, engine: 0, rudder: 0, ability: 0 },
  modeRecords: {},
  stats: { wins: 0, chests: 0, bosses: 0, untouchable: 0 },
  missionsClaimed: {},
  soundEnabled: false,
};

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      stars: { ...DEFAULT_SAVE.stars, ...(parsed.stars || {}) },
      bestScores: { ...DEFAULT_SAVE.bestScores, ...(parsed.bestScores || {}) },
      upgrades: { ...DEFAULT_SAVE.upgrades, ...(parsed.upgrades || {}) },
      modeRecords: { ...DEFAULT_SAVE.modeRecords, ...(parsed.modeRecords || {}) },
      stats: { ...DEFAULT_SAVE.stats, ...(parsed.stats || {}) },
      missionsClaimed: { ...DEFAULT_SAVE.missionsClaimed, ...(parsed.missionsClaimed || {}) },
      ships: Array.isArray(parsed.ships) && parsed.ships.length ? parsed.ships : ['sloop'],
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

function writeSave(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

let playerProfile = loadSave();

const game = new CompassCapstanGame();
game.loadLevel(LEVELS[0]);
const initialShip = SHIPS.find((s) => s.id === playerProfile.selectedShip) || SHIPS[0];
game.setShip(initialShip);
game.setUpgrades(playerProfile.upgrades);

const missionBtn = document.getElementById('mission-btn');
const missionOverlay = document.getElementById('mission-overlay');
const dailyMissionsList = document.getElementById('daily-missions-list');
const badgesList = document.getElementById('badges-list');
const missionBackBtn = document.getElementById('mission-back-btn');

const DAILY_MISSIONS = [
  { id: 'm-voyage', name: 'SAIL 1 VOYAGE', target: 1, getVal: () => playerProfile.stats.wins, coins: 75, xp: 50 },
  { id: 'm-chests', name: 'OPEN 2 CHESTS', target: 2, getVal: () => playerProfile.stats.chests, coins: 100, xp: 80 },
  { id: 'm-boss', name: 'DEFEAT 1 BOSS', target: 1, getVal: () => playerProfile.stats.bosses, coins: 150, xp: 120 },
];

const BADGES = [
  { id: 'b-first', name: 'FIRST VOYAGE', desc: 'Win 1 level', target: 1, getVal: () => playerProfile.stats.wins },
  { id: 'b-treasure', name: 'TREASURE HUNTER', desc: 'Open 3 chests', target: 3, getVal: () => playerProfile.stats.chests },
  { id: 'b-boss', name: 'BOSS SLAYER', desc: 'Defeat 1 boss', target: 1, getVal: () => playerProfile.stats.bosses },
  { id: 'b-untouchable', name: 'UNTOUCHABLE', desc: 'Win with 3 stars', target: 1, getVal: () => playerProfile.stats.untouchable },
  { id: 'b-fleet', name: 'FLEET ADMIRAL', desc: 'Own all 4 ships', target: 4, getVal: () => playerProfile.ships.length },
  { id: 'b-zero', name: 'ZERO MERCY', desc: 'Unlock Sector 06+', target: 6, getVal: () => playerProfile.unlockedLevel },
];

function renderMissionsAndBadges() {
  dailyMissionsList.innerHTML = '';
  DAILY_MISSIONS.forEach((m) => {
    const val = Math.min(m.target, m.getVal());
    const done = val >= m.target;
    const claimed = Boolean(playerProfile.missionsClaimed[m.id]);

    const card = document.createElement('div');
    card.className = `ship-card${claimed ? ' is-selected' : ''}`;
    card.innerHTML = `
      <div class="ship-info">
        <span class="ship-name">${done ? '✓ ' : ''}${m.name} (${val}/${m.target})</span>
        <span class="ship-stats">+${m.coins} Coins • +${m.xp} XP</span>
      </div>
    `;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-ship';
    if (claimed) {
      btn.textContent = '✓ CLAIMED';
      btn.disabled = true;
    } else if (done) {
      btn.textContent = 'CLAIM';
      btn.addEventListener('click', () => {
        playerProfile.coins += m.coins;
        playerProfile.xp += m.xp;
        playerProfile.missionsClaimed[m.id] = true;
        writeSave(playerProfile);
        renderMissionsAndBadges();
      });
    } else {
      btn.textContent = 'LOCKED';
      btn.disabled = true;
    }
    card.appendChild(btn);
    dailyMissionsList.appendChild(card);
  });

  badgesList.innerHTML = '';
  BADGES.forEach((b) => {
    const val = Math.min(b.target, b.getVal());
    const unlocked = val >= b.target;
    const card = document.createElement('div');
    card.className = `ship-card${unlocked ? ' is-selected' : ''}`;
    card.innerHTML = `
      <div class="ship-info">
        <span class="ship-name">${unlocked ? '✓ ' : '🔒 '}${b.name}</span>
        <span class="ship-stats">${b.desc} • ${val}/${b.target}</span>
      </div>
      <span class="level-badge ${unlocked ? 'badge-ready' : 'badge-locked'}">${unlocked ? '✓' : 'LOCK'}</span>
    `;
    badgesList.appendChild(card);
  });
}

missionBtn.addEventListener('click', () => {
  overlay.classList.add('is-hidden');
  renderMissionsAndBadges();
  missionOverlay.classList.remove('is-hidden');
});

missionBackBtn.addEventListener('click', () => {
  missionOverlay.classList.add('is-hidden');
  overlay.classList.remove('is-hidden');
});

const modesBtn = document.getElementById('modes-btn');
const modesOverlay = document.getElementById('modes-overlay');
const modesList = document.getElementById('modes-list');
const modesBackBtn = document.getElementById('modes-back-btn');

const GAME_MODES = [
  { id: 'time-attack', name: 'TIME ATTACK SPRINT', desc: '45s sprint to the harbor', levelIdx: 0 },
  { id: 'survival', name: 'SURVIVAL GAUNTLET', desc: 'Heavy hazards & storms', levelIdx: 4 },
  { id: 'endless', name: 'ENDLESS OCEAN', desc: 'No timer — sail & score', levelIdx: 0 },
  { id: 'phantom-hunt', name: 'PHANTOM SHIP HUNT', desc: 'Defeat the Kraken Boss', levelIdx: 9 },
  { id: 'zero-hit', name: 'ZERO-HIT GAUNTLET', desc: 'Only 1 Hull Point!', levelIdx: 2 },
];

function renderModes() {
  modesList.innerHTML = '';
  GAME_MODES.forEach((m) => {
    const best = playerProfile.modeRecords[m.id] || 0;
    const card = document.createElement('div');
    card.className = 'ship-card';
    card.innerHTML = `
      <div class="ship-info">
        <span class="ship-name">${m.name}</span>
        <span class="ship-stats">${m.desc} • BEST: ${String(best).padStart(4, '0')}</span>
      </div>
    `;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-ship';
    btn.textContent = 'PLAY';
    btn.addEventListener('click', () => {
      modesOverlay.classList.add('is-hidden');
      const lvl = LEVELS[m.levelIdx] || LEVELS[0];
      game.loadLevel(lvl);
      game.setMode(m.id);
      game.restart();
      game.setMode(m.id);
      applySpeedMode('half');
      showTipCard();
    });
    card.appendChild(btn);
    modesList.appendChild(card);
  });
}

modesBtn.addEventListener('click', () => {
  overlay.classList.add('is-hidden');
  renderModes();
  modesOverlay.classList.remove('is-hidden');
});

modesBackBtn.addEventListener('click', () => {
  modesOverlay.classList.add('is-hidden');
  overlay.classList.remove('is-hidden');
});

const worldMapBtn = document.getElementById('world-map-btn');
const worldMapOverlay = document.getElementById('world-map-overlay');
const worldMapList = document.getElementById('world-map-list');
const worldMapBackBtn = document.getElementById('world-map-back-btn');

function renderWorldMap() {
  worldMapList.innerHTML = '';
  WORLDS.forEach((world) => {
    const block = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'world-block-title';
    title.textContent = world.name;

    const grid = document.createElement('div');
    grid.className = 'world-levels-grid';

    LEVELS.filter((l) => l.worldId === world.id).forEach((lvl) => {
      const stars = playerProfile.stars[String(lvl.id)] || 0;
      const unlocked = lvl.id <= playerProfile.unlockedLevel;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `map-node${stars > 0 ? ' is-done' : unlocked ? ' is-open' : ''}`;
      btn.disabled = !unlocked;
      btn.innerHTML = `
        <span>${String(lvl.id).padStart(2, '0')}</span>
        <span class="map-stars">${stars > 0 ? '★'.repeat(stars) : unlocked ? 'OPEN' : 'LOCK'}</span>
      `;
      if (unlocked) {
        btn.addEventListener('click', () => {
          worldMapOverlay.classList.add('is-hidden');
          game.loadLevel(lvl);
          openBriefing(lvl);
        });
      }
      grid.appendChild(btn);
    });

    block.append(title, grid);
    worldMapList.appendChild(block);
  });
}

worldMapBtn.addEventListener('click', () => {
  overlay.classList.add('is-hidden');
  renderWorldMap();
  worldMapOverlay.classList.remove('is-hidden');
});

worldMapBackBtn.addEventListener('click', () => {
  worldMapOverlay.classList.add('is-hidden');
  overlay.classList.remove('is-hidden');
});

const shipyardBtn = document.getElementById('shipyard-btn');
const shipyardOverlay = document.getElementById('shipyard-overlay');
const shipyardCoins = document.getElementById('shipyard-coins');
const shipyardList = document.getElementById('shipyard-list');
const upgradesList = document.getElementById('upgrades-list');
const shipyardBackBtn = document.getElementById('shipyard-back-btn');

const UPGRADE_DEFS = [
  { key: 'hull', name: 'HULL', desc: '+1 Hull per level', baseCost: 60 },
  { key: 'engine', name: 'ENGINE', desc: '+15 Speed per level', baseCost: 50 },
  { key: 'rudder', name: 'RUDDER', desc: '+0.25 Turn per level', baseCost: 50 },
  { key: 'ability', name: 'ABILITY', desc: '+0.3s Shield & -0.8s CD', baseCost: 70 },
];

function renderUpgrades() {
  upgradesList.innerHTML = '';
  UPGRADE_DEFS.forEach((u) => {
    const lvl = playerProfile.upgrades[u.key] || 0;
    const isMax = lvl >= 5;
    const cost = u.baseCost * (lvl + 1);

    const card = document.createElement('div');
    card.className = 'ship-card';
    card.innerHTML = `
      <div class="ship-info">
        <span class="ship-name">${u.name} (LV ${lvl}/5)</span>
        <span class="ship-stats">${u.desc}</span>
      </div>
    `;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-ship';
    if (isMax) {
      btn.textContent = 'MAX';
      btn.disabled = true;
    } else {
      btn.textContent = `UPGRADE (${cost})`;
      btn.disabled = playerProfile.coins < cost;
      btn.addEventListener('click', () => {
        if (playerProfile.coins < cost || lvl >= 5) return;
        playerProfile.coins -= cost;
        playerProfile.upgrades[u.key] = lvl + 1;
        writeSave(playerProfile);
        game.setUpgrades(playerProfile.upgrades);
        renderShipyard();
      });
    }

    card.appendChild(btn);
    upgradesList.appendChild(card);
  });
}

function renderShipyard() {
  shipyardCoins.textContent = String(playerProfile.coins);
  shipyardList.innerHTML = '';

  SHIPS.forEach((ship) => {
    const owned = playerProfile.ships.includes(ship.id);
    const selected = playerProfile.selectedShip === ship.id;

    const card = document.createElement('div');
    card.className = `ship-card${selected ? ' is-selected' : ''}`;

    const info = document.createElement('div');
    info.className = 'ship-info';
    info.innerHTML = `
      <span class="ship-name">${ship.name}</span>
      <span class="ship-stats">SPD ${ship.maxSpeed} • TURN ${ship.turnSpeed} • HULL ${ship.hull} • ${ship.ability}</span>
    `;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-ship';
    if (selected) {
      btn.textContent = 'SELECTED';
      btn.disabled = true;
    } else if (owned) {
      btn.textContent = 'SELECT';
      btn.addEventListener('click', () => {
        playerProfile.selectedShip = ship.id;
        writeSave(playerProfile);
        game.setShip(ship);
        renderShipyard();
      });
    } else {
      btn.textContent = `UNLOCK (${ship.cost})`;
      btn.disabled = playerProfile.coins < ship.cost;
      btn.addEventListener('click', () => {
        if (playerProfile.coins < ship.cost) return;
        playerProfile.coins -= ship.cost;
        playerProfile.ships.push(ship.id);
        playerProfile.selectedShip = ship.id;
        writeSave(playerProfile);
        game.setShip(ship);
        renderShipyard();
      });
    }

    card.append(info, btn);
    shipyardList.appendChild(card);
  });

  renderUpgrades();
}

shipyardBtn.addEventListener('click', () => {
  overlay.classList.add('is-hidden');
  renderShipyard();
  shipyardOverlay.classList.remove('is-hidden');
});

shipyardBackBtn.addEventListener('click', () => {
  shipyardOverlay.classList.add('is-hidden');
  overlay.classList.remove('is-hidden');
});

const keys = new Set();
let pointerActive = false;
let pointerStartX = 0;
let pointerStartY = 0;
let pointerSteer = 0;
let pointerThrottle = 0;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  game.resize(width, height);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Keyboard controls
window.addEventListener('keydown', (e) => {
  if (!keys.has(e.code)) {
    if ((e.code === 'KeyP' || e.code === 'Escape') && game.isRunning) {
      togglePause();
    } else if (e.code === 'Space' && game.isRunning) {
      e.preventDefault();
      game.triggerAbility();
    } else if (e.code === 'KeyW' || e.code === 'ArrowUp') {
      const idx = speedOrder.indexOf(currentSpeedMode);
      if (idx < speedOrder.length - 1) applySpeedMode(speedOrder[idx + 1]);
    } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
      const idx = speedOrder.indexOf(currentSpeedMode);
      if (idx > 0) applySpeedMode(speedOrder[idx - 1]);
    }
  }
  keys.add(e.code);
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

// Touch / Pointer controls (mobile-first virtual drag)
canvas.addEventListener('pointerdown', (e) => {
  if (!game.isRunning) return;
  pointerActive = true;
  pointerStartX = e.clientX;
  pointerStartY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!pointerActive) return;
  const dx = e.clientX - pointerStartX;
  const dy = e.clientY - pointerStartY;
  pointerSteer = Math.max(-1, Math.min(1, dx / 70));
  pointerThrottle = Math.max(-1, Math.min(1, -dy / 70));
});

function releasePointer() {
  pointerActive = false;
  pointerSteer = 0;
  pointerThrottle = 0;
}

canvas.addEventListener('pointerup', releasePointer);
canvas.addEventListener('pointercancel', releasePointer);

let tipTimer = null;

function showTipCard() {
  tipCard.classList.remove('is-hidden');
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => {
    tipCard.classList.add('is-hidden');
  }, 4500);
}

function togglePause() {
  if (!game.isRunning) return;
  if (game.isPaused) {
    game.resume();
    pauseOverlay.classList.add('is-hidden');
  } else {
    game.pause();
    pauseOverlay.classList.remove('is-hidden');
  }
}

function restartGame() {
  pauseOverlay.classList.add('is-hidden');
  game.restart();
  applySpeedMode('half');
  showTipCard();
}

function formatTime(seconds) {
  const totalSec = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function openBriefing(levelData) {
  briefingTitle.textContent = levelData.name;
  briefingHazards.textContent = levelData.hazardsSummary || 'Reefs & Sea Mines';
  briefingReward.textContent = levelData.reward || '150 Coins • 120 XP';
  briefingAbility.textContent = levelData.shipAbility || 'Capstan Boost';
  overlay.classList.add('is-hidden');
  briefingOverlay.classList.remove('is-hidden');
}

function returnToMainMenu() {
  game.isRunning = false;
  game.isPaused = false;
  pauseOverlay.classList.add('is-hidden');
  briefingOverlay.classList.add('is-hidden');
  winOverlay.classList.add('is-hidden');
  loseOverlay.classList.add('is-hidden');
  tipCard.classList.add('is-hidden');
  overlay.classList.remove('is-hidden');
}

game.onHit = () => soundEngine.playHit();
game.onCollect = () => soundEngine.playBuoy();

game.onWin = (result) => {
  try {
    soundEngine.playWin();
    playerProfile.coins += result.coins;
    playerProfile.xp += result.xp;
    playerProfile.stats = playerProfile.stats || { wins: 0, chests: 0, bosses: 0, untouchable: 0 };
    playerProfile.stats.wins += 1;
    playerProfile.stats.chests += game.chests.filter((c) => c.collected).length;
    if (game.boss && game.boss.defeated) playerProfile.stats.bosses += 1;
    if (result.stars === 3) playerProfile.stats.untouchable += 1;
    const lvlKey = String(game.level);
    playerProfile.stars[lvlKey] = Math.max(playerProfile.stars[lvlKey] || 0, result.stars);
    playerProfile.bestScores[lvlKey] = Math.max(playerProfile.bestScores[lvlKey] || 0, result.totalScore);
    if (game.activeMode && game.activeMode !== 'campaign') {
      playerProfile.modeRecords[game.activeMode] = Math.max(
        playerProfile.modeRecords[game.activeMode] || 0,
        result.totalScore
      );
    } else {
      playerProfile.unlockedLevel = Math.max(playerProfile.unlockedLevel, game.level + 1);
    }
    writeSave(playerProfile);
    refreshMenuCards();
  } catch (err) {
    console.error('onWin error:', err);
  }
  winStars.textContent = '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars);
  winBonuses.textContent = `+${result.bonuses}`;
  winCoins.textContent = `+${result.coins}`;
  winXp.textContent = `+${result.xp}`;
  winTime.textContent = formatTime(result.time);
  winTotal.textContent = String(result.totalScore).padStart(4, '0');
  if (game.level >= LEVELS.length) {
    nextLevelBtn.textContent = 'CAMPAIGN COMPLETE';
    nextLevelBtn.disabled = true;
  } else {
    nextLevelBtn.textContent = `NEXT LEVEL (${game.level + 1} / ${LEVELS.length})`;
    nextLevelBtn.disabled = false;
  }
  winOverlay.classList.remove('is-hidden');
};

game.onLose = (reason) => {
  soundEngine.playLose();
  loseReason.textContent = reason;
  loseOverlay.classList.remove('is-hidden');
};

const tipText = document.getElementById('tip-text');
game.onTip = (text) => {
  tipText.textContent = text;
  showTipCard();
};

startBtn.addEventListener('click', () => {
  game.setMode('campaign');
  const currentLvl = LEVELS[Math.min(playerProfile.unlockedLevel - 1, LEVELS.length - 1)] || LEVELS[0];
  game.loadLevel(currentLvl);
  openBriefing(currentLvl);
});

setSailBtn.addEventListener('click', () => {
  briefingOverlay.classList.add('is-hidden');
  game.restart();
  applySpeedMode('half');
  showTipCard();
});

briefingBackBtn.addEventListener('click', returnToMainMenu);
winReplayBtn.addEventListener('click', () => {
  winOverlay.classList.add('is-hidden');
  restartGame();
});
nextLevelBtn.addEventListener('click', () => {
  winOverlay.classList.add('is-hidden');
  const nextLvl = LEVELS[game.level] || LEVELS[0];
  game.loadLevel(nextLvl);
  restartGame();
});
tryAgainBtn.addEventListener('click', () => {
  loseOverlay.classList.add('is-hidden');
  restartGame();
});

hudPauseBtn.addEventListener('click', togglePause);
resumeBtn.addEventListener('click', togglePause);
hudRestartBtn.addEventListener('click', restartGame);
pauseRestartBtn.addEventListener('click', restartGame);
mainMenuBtn.addEventListener('click', returnToMainMenu);
winMenuBtn.addEventListener('click', returnToMainMenu);
loseMenuBtn.addEventListener('click', returnToMainMenu);

// Intro sequence & synthesized sound
let soundEnabled = Boolean(playerProfile.soundEnabled);
let audioCtx = null;
let introFinished = false;
const introTimers = [];

// Unlock Web Audio only after the player's first tap/keypress
function handleFirstGesture() {
  soundEngine.unlock();
}
window.addEventListener('pointerdown', handleFirstGesture, { once: true });
window.addEventListener('keydown', handleFirstGesture, { once: true });

function playIntroTone(freq, duration = 0.25) {
  soundEngine.playTone(freq, duration, 'triangle', 0.08);
}

function finishIntro() {
  if (introFinished) return;
  introFinished = true;
  introTimers.forEach((id) => clearTimeout(id));
  introOverlay.classList.add('is-hidden');
  overlay.classList.remove('is-hidden');
}

function startIntroSequence() {
  const steps = [
    { el: introStep1, delay: 200, hold: 1800, freq: 196 },
    { el: introStep2, delay: 2300, hold: 2100, freq: 246.94 },
    { el: introStep3, delay: 4700, hold: 2200, freq: 293.66 },
  ];

  steps.forEach(({ el, delay, hold, freq }) => {
    introTimers.push(
      setTimeout(() => {
        if (introFinished) return;
        el.classList.add('is-active');
        playIntroTone(freq, 0.35);
      }, delay),
      setTimeout(() => {
        el.classList.remove('is-active');
      }, delay + hold)
    );
  });

  introTimers.push(setTimeout(finishIntro, 7300));
}

function applySoundUi() {
  soundEngine.setMuted(!soundEnabled);
  const label = soundEnabled ? '🔊 SOUND ON' : '🔇 SOUND OFF';
  [soundBtn, menuSoundBtn].forEach((btn) => {
    btn.setAttribute('aria-pressed', String(soundEnabled));
    btn.textContent = label;
  });
  hudSoundBtn.setAttribute('aria-pressed', String(soundEnabled));
  hudSoundBtn.textContent = soundEnabled ? '🔊' : '🔇';
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  playerProfile.soundEnabled = soundEnabled;
  writeSave(playerProfile);
  applySoundUi();
  if (soundEnabled) {
    playIntroTone(220, 0.18);
  }
}

function refreshMenuCards() {
  const rankEl = document.getElementById('menu-rank');
  const coinsEl = document.getElementById('menu-coins');
  const shipEl = document.getElementById('menu-ship');
  if (rankEl) rankEl.textContent = `⚓ ${playerProfile.rank} (${playerProfile.xp} XP)`;
  if (coinsEl) coinsEl.textContent = `🪙 ${playerProfile.coins}`;
  if (shipEl) {
    const shipObj = SHIPS.find((s) => s.id === playerProfile.selectedShip) || SHIPS[0];
    shipEl.textContent = `🚢 ${shipObj.name}`;
  }

  document.querySelectorAll('.level-card').forEach((card) => {
    const lvl = Number(card.dataset.level);
    const unlocked = lvl <= playerProfile.unlockedLevel;
    card.disabled = !unlocked;
    card.classList.toggle('is-ready', unlocked);
    card.classList.toggle('is-locked', !unlocked);
    const badge = card.querySelector('.level-badge');
    if (badge) {
      badge.textContent = unlocked ? 'READY' : 'LOCKED';
      badge.classList.toggle('badge-ready', unlocked);
      badge.classList.toggle('badge-locked', !unlocked);
    }
    const scoreEl = card.querySelector(`[data-best-score="${lvl}"]`);
    if (scoreEl) {
      scoreEl.textContent = String(playerProfile.bestScores[String(lvl)] || 0).padStart(4, '0');
    }
  });
}

const resetProgressBtn = document.getElementById('reset-progress-btn');
resetProgressBtn.addEventListener('click', () => {
  playerProfile = structuredClone(DEFAULT_SAVE);
  soundEnabled = playerProfile.soundEnabled;
  writeSave(playerProfile);
  applySoundUi();
  refreshMenuCards();
});

applySoundUi();
refreshMenuCards();

soundBtn.addEventListener('click', toggleSound);
menuSoundBtn.addEventListener('click', toggleSound);
hudSoundBtn.addEventListener('click', toggleSound);

skipIntroBtn.addEventListener('click', finishIntro);

replayIntroBtn.addEventListener('click', () => {
  introTimers.forEach((id) => clearTimeout(id));
  introTimers.length = 0;
  [introStep1, introStep2, introStep3].forEach((el) => el.classList.remove('is-active'));
  introFinished = false;
  overlay.classList.add('is-hidden');
  introOverlay.classList.remove('is-hidden');
  startIntroSequence();
});

startIntroSequence();

let ccwPointerId = null;
let cwPointerId = null;
let dialPointerId = null;

ccwBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  ccwPointerId = e.pointerId;
  soundEngine.playSteer();
});
cwBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  cwPointerId = e.pointerId;
  soundEngine.playSteer();
});

function releaseHelmPointer(e) {
  if (e.pointerId === ccwPointerId) ccwPointerId = null;
  if (e.pointerId === cwPointerId) cwPointerId = null;
  if (e.pointerId === dialPointerId) dialPointerId = null;
}

window.addEventListener('pointerup', releaseHelmPointer);
window.addEventListener('pointercancel', releaseHelmPointer);

function updateDialFromPointer(clientX, clientY) {
  const rect = compassDial.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const angleRad = Math.atan2(clientY - cy, clientX - cx);
  const deg = ((angleRad + Math.PI / 2) * 180) / Math.PI;
  game.setTargetHeadingDegrees(deg);
}

compassDial.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  dialPointerId = e.pointerId;
  compassDial.setPointerCapture(e.pointerId);
  updateDialFromPointer(e.clientX, e.clientY);
});

compassDial.addEventListener('pointermove', (e) => {
  if (e.pointerId !== dialPointerId) return;
  updateDialFromPointer(e.clientX, e.clientY);
});

function syncInput(dt) {
  let steer = pointerSteer;
  let throttle = pointerThrottle;

  if (keys.has('KeyA') || keys.has('ArrowLeft') || ccwPointerId !== null) steer -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight') || cwPointerId !== null) steer += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) throttle += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) throttle -= 1;

  if (steer !== 0) {
    game.adjustTargetHeading(steer * 120 * dt);
  }

  game.setInput(steer, throttle);
}

function updateHud() {
  hudLevel.textContent = `${game.level} / 30`;
  hudScore.textContent = String(game.score);

  const remaining = Number.isFinite(game.timeLimit) ? Math.max(0, Math.ceil(game.timeLimit - game.timer)) : Math.floor(game.timer);
  hudTimer.textContent = `${remaining}s`;

  hudHullSegs.forEach((seg, idx) => {
    seg.classList.toggle('is-full', idx < game.hull);
  });

  if (game.abilityActiveTimer > 0) {
    abilityBtn.textContent = 'SHIELD ON';
    abilityBtn.classList.add('is-active');
    abilityBtn.disabled = true;
  } else if (game.abilityCooldownTimer > 0) {
    abilityBtn.textContent = `ABILITY (${Math.ceil(game.abilityCooldownTimer)}s)`;
    abilityBtn.classList.remove('is-active');
    abilityBtn.disabled = true;
  } else {
    abilityBtn.textContent = 'ABILITY';
    abilityBtn.classList.remove('is-active');
    abilityBtn.disabled = false;
  }

  const targetDeg = game.getTargetHeadingDegrees();
  const targetStr = String(targetDeg).padStart(3, '0');
  const dir = game.getCardinalDirection(targetDeg);
  headingReadout.textContent = `${targetStr}° ${dir}`;
  dialNeedle.style.transform = `rotate(${targetDeg}deg)`;
  compassDial.setAttribute('aria-valuenow', String(targetDeg));

  const offCourse = game.getOffCourseDegrees();
  headingReadout.classList.remove('is-gold', 'is-orange', 'is-red');
  if (offCourse <= 15) {
    headingReadout.classList.add('is-gold');
  } else if (offCourse <= 45) {
    headingReadout.classList.add('is-orange');
  } else {
    headingReadout.classList.add('is-red');
  }
}

let lastTime = performance.now();

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  syncInput(dt);
  game.update(dt);
  game.render(ctx);
  updateHud();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
