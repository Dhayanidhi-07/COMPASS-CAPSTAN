import { CompassCapstanGame } from './game.js';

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
const hudHeading = document.getElementById('hud-heading');
const hudSpeed = document.getElementById('hud-speed');
const headingReadout = document.getElementById('heading-readout');
const ccwBtn = document.getElementById('ccw-btn');
const cwBtn = document.getElementById('cw-btn');
const compassDial = document.getElementById('compass-dial');
const dialNeedle = document.getElementById('dial-needle');

const game = new CompassCapstanGame();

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

startBtn.addEventListener('click', () => {
  overlay.classList.add('is-hidden');
  game.start();
});

// Intro sequence & synthesized sound
let soundEnabled = false;
let audioCtx = null;
let introFinished = false;
const introTimers = [];

function playIntroTone(freq, duration = 0.25) {
  if (!soundEnabled) return;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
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

function toggleSound() {
  soundEnabled = !soundEnabled;
  const label = soundEnabled ? 'SOUND: ON' : 'SOUND: OFF';
  [soundBtn, menuSoundBtn].forEach((btn) => {
    btn.setAttribute('aria-pressed', String(soundEnabled));
    btn.textContent = label;
  });
  if (soundEnabled) {
    playIntroTone(220, 0.18);
  }
}

soundBtn.addEventListener('click', toggleSound);
menuSoundBtn.addEventListener('click', toggleSound);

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

let ccwHeld = false;
let cwHeld = false;
let dialDragging = false;

ccwBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  ccwHeld = true;
});
window.addEventListener('pointerup', () => {
  ccwHeld = false;
  cwHeld = false;
  dialDragging = false;
});
window.addEventListener('pointercancel', () => {
  ccwHeld = false;
  cwHeld = false;
  dialDragging = false;
});

cwBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  cwHeld = true;
});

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
  dialDragging = true;
  compassDial.setPointerCapture(e.pointerId);
  updateDialFromPointer(e.clientX, e.clientY);
});

compassDial.addEventListener('pointermove', (e) => {
  if (!dialDragging) return;
  updateDialFromPointer(e.clientX, e.clientY);
});

function syncInput(dt) {
  let steer = pointerSteer;
  let throttle = pointerThrottle;

  if (keys.has('KeyA') || keys.has('ArrowLeft') || ccwHeld) steer -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight') || cwHeld) steer += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) throttle += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) throttle -= 1;

  if (steer !== 0) {
    game.adjustTargetHeading(steer * 120 * dt);
  }

  game.setInput(steer, throttle);
}

function updateHud() {
  const heading = String(game.getHeadingDegrees()).padStart(3, '0');
  hudHeading.textContent = `${heading}°`;
  hudSpeed.textContent = game.getKnots();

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
