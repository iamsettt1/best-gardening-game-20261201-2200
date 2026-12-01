// Sunpatch Hollow — input.js
// One job: mouse and keyboard input, tool selection, and clicking on plots,
// inventory rows and buttons. It changes state only through state.js actions.

'use strict';

// Convert a browser mouse event to logical canvas coordinates.
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = GAME_WIDTH / rect.width;
  const scaleY = GAME_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

// Tool-belt rectangles, shared with render.js so clicks match what is drawn.
function toolBeltRects() {
  const y = GAME_HEIGHT - LAYOUT.bottomBarHeight + 10;
  const rects = [];
  const w = 190;
  const gap = 14;
  const total = TOOLS.length * w + (TOOLS.length - 1) * gap;
  let x = (GAME_WIDTH - total) / 2;
  for (let i = 0; i < TOOLS.length; i++) {
    rects.push({ x: x, y: y, w: w, h: 56, tool: TOOLS[i].id });
    x += w + gap;
  }
  return rects;
}

function toolAt(x, y) {
  const rects = toolBeltRects();
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.tool;
  }
  return null;
}

// Seed-packet rows in the sidebar: one per crop, in CROPS order.
function seedRowRects() {
  const rects = [];
  const x = 14;
  let y = 118;
  for (let i = 0; i < CROPS.length; i++) {
    rects.push({ x: x, y: y, w: LAYOUT.sidebarWidth - 28, h: 40, crop: CROPS[i].id });
    y += 44;
  }
  return rects;
}

function seedRowAt(x, y) {
  const rects = seedRowRects();
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.crop;
  }
  return null;
}

// The End Day button sits at the right end of the top bar.
function endDayButtonRect() {
  return { x: GAME_WIDTH - 132, y: 10, w: 118, h: 44 };
}

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// The pond tap: a button in the sidebar for refilling the can.
function pondRect() {
  return { x: 14, y: GAME_HEIGHT - LAYOUT.bottomBarHeight - 66, w: LAYOUT.sidebarWidth - 28, h: 46 };
}

// Show a short note above the tool belt.
function flashMessage(state, text) {
  state.message = text;
  state.messageUntil = performance.now() + 2400;
}

// Apply the current tool to a plot, with the matching sound.
function useToolOnPlot(state, plotIndex) {
  let note = '';
  if (state.tool === 'hand') {
    const plot = state.plots[plotIndex];
    if (plot.crop && isMature(plot)) {
      note = harvestPlot(state, plotIndex);
      soundHarvest(state);
    } else if (!plot.crop) {
      note = plantSeed(state, plotIndex);
      if (note.indexOf('Planted') === 0) soundPlant(state);
    } else {
      note = 'Growing — ' + STAGES[plotStage(plot)].label + ', water it';
    }
  } else if (state.tool === 'can') {
    note = waterPlot(state, plotIndex);
    if (note === 'Watered') soundWater(state);
  } else if (state.tool === 'trowel') {
    note = clearPlot(state, plotIndex);
    soundClick(state);
  } else if (state.tool === 'compost') {
    note = feedCompost(state, plotIndex);
    if (note.indexOf('Compost fed') === 0) soundPlant(state);
  }
  if (note) flashMessage(state, note);
}

// Handle a click at logical canvas coordinates.
function handleClick(state, x, y) {
  if (state.overlay === 'title') {
    state.overlay = 'none';
    soundDayEnd(state);
    return;
  }
  if (state.overlay === 'day' || state.overlay === 'festival' || state.overlay === 'year') {
    state.overlay = 'none';
    soundClick(state);
    return;
  }
  if (state.paused) return;
  const tool = toolAt(x, y);
  if (tool) {
    state.tool = tool;
    flashMessage(state, 'Picked up the ' + toolName(tool));
    soundClick(state);
    return;
  }
  const seed = seedRowAt(x, y);
  if (seed) {
    // Clicking a packet selects it; clicking its + buys one more packet.
    const row = seedRowRects().find((r) => r.crop === seed);
    if (row && x >= row.x + row.w - 34) {
      flashMessage(state, buySeed(state, seed));
      soundCoin(state);
    } else {
      state.selectedSeed = seed;
      state.tool = 'hand';
      flashMessage(state, 'Selected ' + cropById(seed).name + ' seeds');
      soundClick(state);
    }
    return;
  }
  if (pointInRect(x, y, endDayButtonRect())) {
    endDay(state);
    soundDayEnd(state);
    return;
  }
  if (pointInRect(x, y, pondRect())) {
    flashMessage(state, refillCan(state));
    soundWater(state);
    return;
  }
  const plot = plotAt(x, y);
  if (plot >= 0) {
    useToolOnPlot(state, plot);
    return;
  }
}

function toolName(toolId) {
  for (let i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === toolId) return TOOLS[i].name;
  return toolId;
}

// Handle a key press.
function handleKey(state, key) {
  const k = key.toLowerCase();
  if (state.overlay === 'title' && (k === 'enter' || k === ' ')) {
    state.overlay = 'none';
    soundDayEnd(state);
    return;
  }
  if ((state.overlay === 'day' || state.overlay === 'festival' || state.overlay === 'year') &&
      (k === 'enter' || k === ' ' || k === 'n')) {
    state.overlay = 'none';
    soundClick(state);
    return;
  }
  if (k === 'p') {
    state.paused = !state.paused;
    return;
  }
  if (k === 'm') {
    state.muted = !state.muted;
    flashMessage(state, state.muted ? 'Sound off' : 'Sound on');
    return;
  }
  if (state.paused || state.overlay !== 'none') return;
  if (k === 'n') {
    endDay(state);
    soundDayEnd(state);
    return;
  }
  if (k === 'r') {
    flashMessage(state, refillCan(state));
    soundWater(state);
    return;
  }
  if (k === 'escape') {
    state.tool = 'hand';
    return;
  }
  if (k === 'b') {
    flashMessage(state, buySeed(state, state.selectedSeed));
    soundCoin(state);
    return;
  }
  for (let i = 0; i < TOOLS.length; i++) {
    if (k === TOOLS[i].key) {
      state.tool = TOOLS[i].id;
      flashMessage(state, 'Picked up the ' + TOOLS[i].name);
      soundClick(state);
      return;
    }
  }
}
