// Sunpatch Hollow — main.js
// One job: boot the game, run the frame loop, and wire input to state and render.

'use strict';

let gameState = null;
let gameCanvas = null;
let gameCtx = null;
let lastFrameTime = 0;

// Advance transient particles by dt seconds.
function updateParticles(state, dt) {
  for (let i = state.droplets.length - 1; i >= 0; i--) {
    const d = state.droplets[i];
    d.y += (d.vy || 120) * dt;
    d.life -= dt;
    if (d.life <= 0) state.droplets.splice(i, 1);
  }
  for (let i = state.sparkles.length - 1; i >= 0; i--) {
    const s = state.sparkles[i];
    s.life -= dt;
    if (s.life <= 0) state.sparkles.splice(i, 1);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000 || 0);
  lastFrameTime = now;
  if (!gameState.paused) updateParticles(gameState, dt);
  render(gameCtx, gameState, now);
  requestAnimationFrame(frame);
}

function bootGame() {
  gameCanvas = document.getElementById('game');
  gameCtx = gameCanvas.getContext('2d');
  gameState = newGameState();
  // A ?shot= name stages a deterministic scene for screenshots.
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    applyShot(gameState, shot);
  }
  gameCanvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(gameCanvas, event);
    gameState.cursor = { x: p.x, y: p.y, inside: true };
    gameState.hoverPlot = plotAt(p.x, p.y);
  });
  gameCanvas.addEventListener('mouseleave', () => {
    gameState.cursor.inside = false;
    gameState.hoverPlot = -1;
  });
  gameCanvas.addEventListener('click', (event) => {
    const p = canvasPoint(gameCanvas, event);
    handleClick(gameState, p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    if ([' ', 'ArrowUp', 'ArrowDown'].indexOf(event.key) >= 0) event.preventDefault();
    handleKey(gameState, event.key);
  });
  requestAnimationFrame(frame);
}

document.addEventListener('DOMContentLoaded', bootGame);
