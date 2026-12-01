// Sunpatch Hollow — render.js
// One job: draw everything on the canvas — the garden beds, plants at every
// growth stage, the seed and harvest inventory, the season calendar, the tool
// belt, the tool held in hand at the cursor, and the overlays.

'use strict';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawText(ctx, text, x, y, size, color, weight, align) {
  ctx.font = (weight || '600') + ' ' + size + 'px Georgia, "Times New Roman", serif';
  ctx.fillStyle = color || PALETTE.ink;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

// ---- plants, drawn in code at every growth stage ----

function drawSeedMound(ctx, cx, cy, s) {
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 6 * s, 16 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a20';
  ctx.beginPath();
  ctx.arc(cx - 4 * s, cy + 2 * s, 2.5 * s, 0, Math.PI * 2);
  ctx.arc(cx + 5 * s, cy + 3 * s, 2.5 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawLeaf(ctx, x, y, angle, len, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, cx, cy, s) {
  if (stage <= 0) {
    drawSeedMound(ctx, cx, cy, s);
    return;
  }
  // Stem.
  ctx.strokeStyle = crop.leafColor;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 8 * s);
  const top = cy - (stage >= 3 ? 26 : stage >= 2 ? 18 : 10) * s;
  ctx.lineTo(cx, top);
  ctx.stroke();
  if (stage === 1) {
    drawLeaf(ctx, cx, cy - 4 * s, -0.7, 14 * s, crop.sproutColor);
    drawLeaf(ctx, cx, cy - 4 * s, 0.7, 14 * s, crop.sproutColor);
    return;
  }
  if (stage === 2) {
    drawLeaf(ctx, cx, cy - 8 * s, -0.9, 18 * s, crop.leafColor);
    drawLeaf(ctx, cx, cy - 8 * s, 0.9, 18 * s, crop.leafColor);
    drawLeaf(ctx, cx, cy - 14 * s, -0.3, 16 * s, crop.leafColor);
    drawLeaf(ctx, cx, cy - 14 * s, 0.3, 16 * s, crop.leafColor);
    return;
  }
  // Mature bush: a crown of leaves.
  const crown = stage === 3 ? 5 : 6;
  for (let i = 0; i < crown; i++) {
    const a = -Math.PI / 2 + (i - (crown - 1) / 2) * 0.55;
    drawLeaf(ctx, cx, cy - 12 * s, a, 24 * s, crop.leafColor);
  }
  ctx.fillStyle = crop.leafColor;
  ctx.beginPath();
  ctx.arc(cx, cy - 16 * s, 12 * s, 0, Math.PI * 2);
  ctx.fill();
  if (stage >= 4) {
    // Fruiting: crop-specific fruit and flowers on the bush.
    const fruits = crop.id === 'pumpkin' ? 1 : crop.id === 'tomato' ? 4 : 3;
    for (let i = 0; i < fruits; i++) {
      const fx = cx + (i - (fruits - 1) / 2) * (crop.id === 'pumpkin' ? 0 : 16 * s);
      const fy = cy - (crop.id === 'pumpkin' ? 2 : 10 + (i % 2) * 10) * s;
      const fr = crop.id === 'pumpkin' ? 13 * s : 6 * s;
      ctx.fillStyle = crop.fruitColor;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(fx - fr * 0.3, fy - fr * 0.3, fr * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (crop.id === 'lettuce' || crop.id === 'dewberry') {
      ctx.fillStyle = '#fff6c8';
      ctx.beginPath();
      ctx.arc(cx + 12 * s, cy - 26 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.arc(cx - 12 * s, cy - 22 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---- the tool held in hand, drawn at the cursor ----

function drawWateringCan(ctx, x, y, s) {
  // Body.
  ctx.fillStyle = '#5aa9e6';
  roundRect(ctx, x - 16 * s, y - 10 * s, 30 * s, 22 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = '#3f8ac9';
  roundRect(ctx, x - 16 * s, y + 4 * s, 30 * s, 8 * s, 4 * s);
  ctx.fill();
  // Spout.
  ctx.strokeStyle = '#5aa9e6';
  ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.moveTo(x + 12 * s, y - 2 * s);
  ctx.lineTo(x + 28 * s, y + 6 * s);
  ctx.stroke();
  ctx.fillStyle = '#3f8ac9';
  ctx.beginPath();
  ctx.arc(x + 29 * s, y + 7 * s, 5 * s, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#3f8ac9';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.arc(x - 16 * s, y, 9 * s, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // Water level window.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  roundRect(ctx, x - 10 * s, y - 6 * s, 8 * s, 14 * s, 3 * s);
  ctx.fill();
}

function drawHandTool(ctx, state, x, y) {
  const s = 1.15;
  if (state.tool === 'can') {
    drawWateringCan(ctx, x, y, s);
    return;
  }
  if (state.tool === 'trowel') {
    ctx.fillStyle = '#8a6b4a';
    ctx.fillRect(x - 3 * s, y - 14 * s, 6 * s, 18 * s);
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.moveTo(x, y + 4 * s);
    ctx.lineTo(x - 8 * s, y + 20 * s);
    ctx.lineTo(x + 8 * s, y + 20 * s);
    ctx.closePath();
    ctx.fill();
    return;
  }
  if (state.tool === 'compost') {
    ctx.fillStyle = '#7a5230';
    roundRect(ctx, x - 12 * s, y - 8 * s, 24 * s, 18 * s, 4 * s);
    ctx.fill();
    ctx.fillStyle = '#5d8f4e';
    ctx.beginPath();
    ctx.arc(x - 5 * s, y - 10 * s, 4 * s, 0, Math.PI * 2);
    ctx.arc(x + 4 * s, y - 11 * s, 4 * s, 0, Math.PI * 2);
    ctx.arc(x + 10 * s, y - 9 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Hand: a simple open palm cursor with a cuff, easy to spot over a ripe crop.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(x, y, 12 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98f5a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff8e7';
  ctx.beginPath();
  ctx.arc(x - 4 * s, y - 3 * s, 2.5 * s, 0, Math.PI * 2);
  ctx.arc(x + 4 * s, y - 3 * s, 2.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c96f3f';
  ctx.fillRect(x - 12 * s, y + 8 * s, 24 * s, 5 * s);
}

// ---- garden beds and plots ----

function drawPlot(ctx, state, plotIndex) {
  const r = plotRect(plotIndex);
  const plot = state.plots[plotIndex];
  const moist = plot.moisture >= 30;
  ctx.fillStyle = moist ? PALETTE.soilMoist : PALETTE.soilDry;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.soilLine;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Moisture sheen.
  if (moist) {
    ctx.fillStyle = 'rgba(70,45,20,0.25)';
    roundRect(ctx, r.x + 4, r.y + r.h - 14, r.w - 8, 8, 4);
    ctx.fill();
  }
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 6;
  if (plot.crop) {
    const crop = cropById(plot.crop);
    drawPlant(ctx, crop, plotStage(plot), cx, cy, 1.0);
    if (isMature(plot)) {
      ctx.fillStyle = 'rgba(242,183,5,0.9)';
      roundRect(ctx, r.x + r.w - 34, r.y + 4, 30, 16, 8);
      ctx.fill();
      drawText(ctx, 'RIPE', r.x + r.w - 19, r.y + 16, 10, '#4a3220', '700', 'center');
    }
    if (plot.regrown) {
      drawText(ctx, '↻ regrown', r.x + 6, r.y + r.h - 6, 10, '#fff8e7', '700');
    }
  } else {
    // Tilled furrows on bare soil.
    ctx.strokeStyle = 'rgba(122,82,48,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + 22 + i * 26);
      ctx.lineTo(r.x + r.w - 10, r.y + 22 + i * 26);
      ctx.stroke();
    }
  }
  if (state.hoverPlot === plotIndex) {
    ctx.strokeStyle = PALETTE.honey;
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
    ctx.stroke();
  }
}

function drawBeds(ctx, state) {
  for (let b = 0; b < BED_ROWS * BED_COLS; b++) {
    const r = bedRect(b);
    ctx.fillStyle = PALETTE.bedWood;
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.bedWoodDark;
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, 10, 5);
    ctx.fill();
    for (let p = 0; p < PLOTS_PER_BED; p++) drawPlot(ctx, state, b * PLOTS_PER_BED + p);
  }
}

// ---- top bar: season calendar, coins, day ----

function drawTopBar(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, GAME_WIDTH, LAYOUT.topBarHeight);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, LAYOUT.topBarHeight - 2, GAME_WIDTH, 2);
  const season = currentSeason(state);
  const star = starCropOf(state);
  drawText(ctx, '☀ SUNPATCH HOLLOW', 16, 26, 22, PALETTE.ink, '700');
  drawText(ctx, season.name + '  ·  Day ' + state.day + ' of ' + DAYS_PER_SEASON + '  ·  Year ' + state.year,
    16, 50, 15, PALETTE.inkSoft, '600');
  // Season progress bar.
  const barX = 300, barY = 34, barW = 220, barH = 12;
  ctx.fillStyle = '#e8d9b8';
  roundRect(ctx, barX, barY, barW, barH, 6);
  ctx.fill();
  ctx.fillStyle = season.accent;
  roundRect(ctx, barX, barY, barW * (state.day / DAYS_PER_SEASON), barH, 6);
  ctx.fill();
  drawText(ctx, 'Season ' + (state.seasonIndex + 1) + ' of 4', barX, barY - 8, 12, PALETTE.inkSoft, '600');
  drawText(ctx, 'Next: ' + seasonByIndex(state.seasonIndex + 1).name, barX + barW + 10, barY + 11, 12, PALETTE.inkSoft, '600');
  // Star crop callout.
  ctx.fillStyle = '#fdf0c0';
  roundRect(ctx, 660, 12, 250, 40, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.honey;
  ctx.lineWidth = 2;
  ctx.stroke();
  drawText(ctx, '★ STAR CROP: ' + star.name.toUpperCase(), 672, 28, 13, '#7a5200', '700');
  drawText(ctx, 'Harvest pays DOUBLE this season', 672, 45, 12, '#7a5200', '600');
  // Weather + coins.
  drawText(ctx, state.weather === 'Rain' ? '🌧 ' + state.weather : (state.weather === 'Sunny' ? '☀ ' + state.weather : '☁ ' + state.weather),
    915, 26, 15, PALETTE.inkSoft, '600');
  drawText(ctx, 'Tomorrow: ' + state.tomorrowWeather, 915, 47, 12, PALETTE.inkSoft, '600');
  drawText(ctx, '🪙 ' + state.coins + ' coins', 1025, 30, 18, PALETTE.ink, '700');
  drawText(ctx, 'Score ' + state.score, 1025, 50, 13, PALETTE.inkSoft, '600');
  // End Day button.
  const b = endDayButtonRect();
  ctx.fillStyle = PALETTE.terracotta;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  drawText(ctx, 'End Day ⏎', b.x + b.w / 2, b.y + 28, 16, '#fff8e7', '700', 'center');
}

// ---- sidebar: seed + harvest inventory ----

function drawSidebar(ctx, state) {
  const x = 0, w = LAYOUT.sidebarWidth;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, LAYOUT.topBarHeight, w, GAME_HEIGHT - LAYOUT.topBarHeight - LAYOUT.bottomBarHeight);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(w - 2, LAYOUT.topBarHeight, 2, GAME_HEIGHT - LAYOUT.topBarHeight - LAYOUT.bottomBarHeight);
  drawText(ctx, '🌱 SEED PACKETS', 14, 92, 15, PALETTE.ink, '700');
  drawText(ctx, 'click to select · + to buy', 14, 110, 11, PALETTE.inkSoft, '600');
  const rows = seedRowRects();
  for (let i = 0; i < CROPS.length; i++) {
    const crop = CROPS[i];
    const r = rows[i];
    const selected = state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#fdf0c0' : '#f5ecd4';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.honey;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Packet swatch.
    ctx.fillStyle = crop.fruitColor;
    roundRect(ctx, r.x + 6, r.y + 7, 26, 26, 5);
    ctx.fill();
    drawText(ctx, crop.short, r.x + 40, r.y + 18, 14, PALETTE.ink, '700');
    drawText(ctx, crop.days + 'd · ' + crop.seedCost + 'c', r.x + 40, r.y + 33, 11, PALETTE.inkSoft, '600');
    drawText(ctx, '×' + (state.seeds[crop.id] || 0), r.x + r.w - 44, r.y + 25, 15, PALETTE.ink, '700', 'right');
    ctx.fillStyle = PALETTE.sage;
    roundRect(ctx, r.x + r.w - 30, r.y + 7, 24, 26, 6);
    ctx.fill();
    drawText(ctx, '+', r.x + r.w - 18, r.y + 26, 16, '#fffdf6', '700', 'center');
  }
  const basketY = 118 + CROPS.length * 44 + 14;
  drawText(ctx, '🧺 HARVEST BASKET', 14, basketY, 15, PALETTE.ink, '700');
  drawText(ctx, 'auto-sells at day end', 14, basketY + 16, 11, PALETTE.inkSoft, '600');
  let by = basketY + 28;
  let anyHarvest = false;
  for (let i = 0; i < CROPS.length; i++) {
    const n = state.harvest[CROPS[i].id] || 0;
    if (n <= 0) continue;
    anyHarvest = true;
    ctx.fillStyle = CROPS[i].fruitColor;
    ctx.beginPath();
    ctx.arc(24, by + 6, 7, 0, Math.PI * 2);
    ctx.fill();
    drawText(ctx, CROPS[i].short + ' ×' + n, 38, by + 11, 13, PALETTE.ink, '600');
    drawText(ctx, harvestValue(state, CROPS[i].id) * n + 'c', LAYOUT.sidebarWidth - 16, by + 11, 13, PALETTE.ink, '700', 'right');
    by += 22;
  }
  if (!anyHarvest) {
    drawText(ctx, 'Empty — harvest ripe crops!', 14, by + 11, 12, PALETTE.inkSoft, '600');
    by += 22;
  }
  // Compost stock.
  drawText(ctx, '🌿 Compost ×' + state.compost + '  (key 4)', 14, by + 26, 13, PALETTE.ink, '600');
  // Season tip.
  drawText(ctx, '★ ' + starCropOf(state).name + ' pays double now', 14, by + 48, 12, PALETTE.terracotta, '700');
}

// ---- bottom bar: tool belt ----

function drawToolBelt(ctx, state) {
  const y0 = GAME_HEIGHT - LAYOUT.bottomBarHeight;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, y0, GAME_WIDTH, LAYOUT.bottomBarHeight);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, y0, GAME_WIDTH, 2);
  const rects = toolBeltRects();
  for (let i = 0; i < TOOLS.length; i++) {
    const tool = TOOLS[i];
    const r = rects[i];
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#fdf0c0' : '#f5ecd4';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.honey;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    drawText(ctx, '[' + tool.key + ']', r.x + 10, r.y + 22, 13, PALETTE.inkSoft, '700');
    drawText(ctx, tool.name, r.x + 44, r.y + 22, 16, PALETTE.ink, '700');
    drawText(ctx, tool.hint, r.x + 44, r.y + 42, 12, PALETTE.inkSoft, '600');
    if (tool.id === 'can') {
      // Can water gauge as a thin strip along the bottom of the slot.
      const gx = r.x + 44, gy = r.y + 46;
      ctx.fillStyle = '#d9e8f5';
      roundRect(ctx, gx, gy, r.w - 56, 6, 3);
      ctx.fill();
      ctx.fillStyle = PALETTE.waterBlue;
      roundRect(ctx, gx, gy, (r.w - 56) * (state.canWater / TUNING.canCapacity), 6, 3);
      ctx.fill();
      drawText(ctx, state.canWater + '%', r.x + r.w - 10, gy + 5, 10, PALETTE.inkSoft, '700', 'right');
    }
    if (tool.id === 'compost') {
      drawText(ctx, '×' + state.compost, r.x + r.w - 18, r.y + 22, 14, PALETTE.ink, '700', 'right');
    }
  }
  drawText(ctx, '1-4 tools · N end day · P pause · M mute · R refill',
    GAME_WIDTH - 16, y0 + 66, 12, PALETTE.inkSoft, '600', 'right');
}

// ---- pond tap button (sidebar) ----

function drawPond(ctx, state) {
  const r = pondRect();
  ctx.fillStyle = '#dceefb';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.waterBlue;
  ctx.lineWidth = 2;
  ctx.stroke();
  drawText(ctx, '💧  Pond Tap — refill can (R)', r.x + 12, r.y + 20, 14, '#2f6da3', '700');
  drawText(ctx, 'Can: ' + state.canWater + '% full', r.x + 12, r.y + 37, 12, '#2f6da3', '600');
}

// ---- overlays ----

function drawOverlayPanel(ctx, title, lines, footer) {
  ctx.fillStyle = 'rgba(40,25,10,0.45)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  const w = 620, h = 120 + lines.length * 30 + (footer ? 44 : 0);
  const x = (GAME_WIDTH - w) / 2, y = (GAME_HEIGHT - h) / 2;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.honey;
  ctx.lineWidth = 3;
  ctx.stroke();
  drawText(ctx, title, x + w / 2, y + 48, 28, PALETTE.ink, '700', 'center');
  for (let i = 0; i < lines.length; i++) {
    drawText(ctx, lines[i], x + w / 2, y + 88 + i * 30, 16, PALETTE.inkSoft, '600', 'center');
  }
  if (footer) drawText(ctx, footer, x + w / 2, y + h - 24, 14, PALETTE.terracotta, '700', 'center');
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(40,25,10,0.35)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  const w = 680, h = 330;
  const x = (GAME_WIDTH - w) / 2, y = (GAME_HEIGHT - h) / 2;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.honey;
  ctx.lineWidth = 3;
  ctx.stroke();
  drawText(ctx, '☀ SUNPATCH HOLLOW ☀', x + w / 2, y + 58, 36, PALETTE.ink, '700', 'center');
  drawText(ctx, 'A pocket garden sim — plant, water, harvest, repeat.', x + w / 2, y + 92, 17, PALETTE.inkSoft, '600', 'center');
  drawText(ctx, 'Click a seed packet, plant it with the Hand, water it with the Can.', x + w / 2, y + 132, 15, PALETTE.ink, '600', 'center');
  drawText(ctx, 'Watered crops grow overnight. Ripe crops sell at day end.', x + w / 2, y + 158, 15, PALETTE.ink, '600', 'center');
  drawText(ctx, 'Each season has a STAR CROP that pays double — plant it early!', x + w / 2, y + 184, 15, PALETTE.terracotta, '700', 'center');
  drawText(ctx, 'Best season score: ' + state.bestSeasonScore + ' coins', x + w / 2, y + 214, 15, PALETTE.inkSoft, '600', 'center');
  drawText(ctx, '▶  CLICK OR PRESS ENTER TO BEGIN  ◀', x + w / 2, y + 268, 19, PALETTE.terracotta, '700', 'center');
  drawText(ctx, '1-4 tools · N end day · P pause · M mute · R refill can', x + w / 2, y + 300, 13, PALETTE.inkSoft, '600', 'center');
}

// ---- main render ----

function render(ctx, state, now) {
  const dusk = state.dusk === true;
  // Sky and grass.
  ctx.fillStyle = dusk ? PALETTE.skyDusk : PALETTE.sky;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.fillStyle = dusk ? '#9aa86e' : PALETTE.grass;
  ctx.fillRect(LAYOUT.garden.x - 8, LAYOUT.garden.y - 8, LAYOUT.garden.width + 16, LAYOUT.garden.height + 16);
  // Decorative flowers at the garden corners.
  ctx.fillStyle = '#e8a0b8';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(LAYOUT.garden.x + 6 + i * 4, LAYOUT.garden.y - 14, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  drawBeds(ctx, state);
  drawTopBar(ctx, state);
  drawSidebar(ctx, state);
  drawPond(ctx, state);
  drawToolBelt(ctx, state);
  // Droplets and sparkles.
  for (let i = 0; i < state.droplets.length; i++) {
    const d = state.droplets[i];
    ctx.fillStyle = 'rgba(90,169,230,0.85)';
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < state.sparkles.length; i++) {
    const s = state.sparkles[i];
    ctx.fillStyle = s.hue;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Floating message above the tool belt (measure with the same font it draws in).
  if (state.message && now < state.messageUntil) {
    ctx.font = '600 14px Georgia, "Times New Roman", serif';
    const mw = ctx.measureText(state.message).width + 28;
    ctx.fillStyle = 'rgba(74,50,32,0.85)';
    roundRect(ctx, (GAME_WIDTH - mw) / 2, GAME_HEIGHT - LAYOUT.bottomBarHeight - 40, mw, 30, 15);
    ctx.fill();
    drawText(ctx, state.message, GAME_WIDTH / 2, GAME_HEIGHT - LAYOUT.bottomBarHeight - 19, 14, '#fff8e7', '600', 'center');
  }
  // The tool held in hand follows the cursor.
  if (state.overlay === 'none' && !state.paused && state.cursor.inside) {
    drawHandTool(ctx, state, state.cursor.x, state.cursor.y - 8);
  }
  // Overlays.
  if (state.overlay === 'title') drawTitle(ctx, state);
  else if (state.overlay === 'day') {
    drawOverlayPanel(ctx, '🌙 Night ' + (state.day - 1 > 0 ? state.day - 1 : DAYS_PER_SEASON) + ' falls on the Hollow',
      state.dayLog.concat(['Tomorrow: ' + state.weather + ' — ' + currentSeason(state).name + ', Day ' + state.day]),
      'Click or press Enter to start the new day');
  } else if (state.overlay === 'festival') {
    const season = seasonByIndex(state.seasonIndex - 1 < 0 ? SEASONS.length - 1 : state.seasonIndex - 1);
    drawOverlayPanel(ctx, '🎉 The ' + season.name + ' Festival!',
      ['Your season score: ' + state.festivalScore + ' coins',
       'Best season yet: ' + state.bestSeasonScore + ' coins',
       'The season turns to ' + currentSeason(state).name + ' — star crop: ' + starCropOf(state).name + '.'],
      'Click or press Enter to plant the new season');
  } else if (state.overlay === 'year') {
    drawOverlayPanel(ctx, '🎆 A year in Sunpatch Hollow!',
      ['Year ' + (state.year - 1) + ' is done. Total score: ' + state.score + ' coins.',
       'Harvests: ' + state.harvests + '. Best season: ' + state.bestSeasonScore + ' coins.',
       'A new year begins — ' + currentSeason(state).name + ' awaits.'],
      'Click or press Enter to keep gardening');
  }
  if (state.paused && state.overlay === 'none') {
    drawOverlayPanel(ctx, '⏸ Paused', ['Press P to keep gardening.'], null);
  }
}
