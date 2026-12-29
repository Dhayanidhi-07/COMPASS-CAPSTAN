import { CompassCapstanGame } from './game.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('title-overlay');
const startBtn = document.getElementById('start-btn');
const hudHeading = document.getElementById('hud-heading');
const hudSpeed = document.getElementById('hud-speed');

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

function syncInput() {
  let steer = pointerSteer;
  let throttle = pointerThrottle;

  if (keys.has('KeyA') || keys.has('ArrowLeft')) steer -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) steer += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) throttle += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) throttle -= 1;

  game.setInput(steer, throttle);
}

function updateHud() {
  const heading = String(game.getHeadingDegrees()).padStart(3, '0');
  hudHeading.textContent = `${heading}°`;
  hudSpeed.textContent = game.getKnots();
}

let lastTime = performance.now();

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  syncInput();
  game.update(dt);
  game.render(ctx);
  updateHud();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
