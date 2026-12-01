// Sunpatch Hollow — shots.js
// One job: deterministic staged scenes for screenshots. Each scene is built from
// the game's own state and render code, so a shot is a real render of the game —
// the same states are reachable by playing. Query: ?shot=start|grow|harvest|season

'use strict';

// Place a crop on a plot at a chosen growth stage (progress in days).
function stagePlot(state, plotIndex, cropId, stage) {
  const crop = cropById(cropId);
  const plot = state.plots[plotIndex];
  plot.crop = cropId;
  plot.progress = Math.min(crop.days, Math.floor((stage / 4) * crop.days));
  plot.moisture = stage >= 2 ? 80 : 40;
  plot.regrown = false;
}

function stageStart(state) {
  // Springbloom day 1: fresh tilled beds, a few sprouts, stocked packets, can in hand.
  state.seasonIndex = 0;
  state.day = 1;
  state.weather = 'Sunny';
  state.tomorrowWeather = 'Cloudy';
  state.coins = 40;
  state.tool = 'can';
  state.selectedSeed = 'radish';
  stagePlot(state, 0, 'radish', 1);
  stagePlot(state, 1, 'lettuce', 1);
  stagePlot(state, 4, 'carrot', 0);
  stagePlot(state, 5, 'radish', 1);
  stagePlot(state, 12, 'lettuce', 0);
  state.cursor = { x: 640, y: 300, inside: true };
  state.hoverPlot = 2;
  state.overlay = 'none';
}

function stageGrow(state) {
  // Sunhigh day 4: every growth stage at once, can mid-water with droplets.
  state.seasonIndex = 1;
  state.day = 4;
  state.weather = 'Sunny';
  state.tomorrowWeather = 'Rain';
  state.coins = 86;
  state.tool = 'can';
  state.selectedSeed = 'pumpkin';
  state.seeds = { radish: 3, lettuce: 2, carrot: 4, tomato: 2, dewberry: 1, pumpkin: 2 };
  state.harvest = { radish: 2, lettuce: 1 };
  const stages = [
    ['radish', 0], ['lettuce', 1], ['carrot', 2], ['tomato', 3],
    ['dewberry', 4], ['pumpkin', 2], ['radish', 3], ['carrot', 4],
    ['lettuce', 2], ['tomato', 4], ['pumpkin', 3], ['dewberry', 1],
    ['carrot', 1], ['radish', 4], ['lettuce', 3], ['tomato', 2],
    ['pumpkin', 4], ['dewberry', 3], ['radish', 2], ['carrot', 3],
    ['lettuce', 4], ['tomato', 1], ['pumpkin', 1], ['dewberry', 2],
  ];
  for (let i = 0; i < stages.length; i++) stagePlot(state, i, stages[i][0], stages[i][1]);
  // Mid-water droplets over a bed, so the can is visibly watering.
  const c = plotCenter(9);
  for (let i = 0; i < 8; i++) {
    state.droplets.push({
      x: c.x + (i - 4) * 9, y: c.y - 34 + (i % 3) * 8, vy: 0, life: 99,
    });
  }
  state.cursor = { x: c.x + 40, y: c.y - 20, inside: true };
  state.hoverPlot = 9;
  state.message = 'Watered';
  state.messageUntil = performance.now() + 60000;
  state.overlay = 'none';
}

function stageHarvest(state) {
  // Leaffall day 8: mature and fruiting crops, a full basket, high coins, hand over a pumpkin.
  state.seasonIndex = 2;
  state.day = 8;
  state.weather = 'Cloudy';
  state.tomorrowWeather = 'Sunny';
  state.coins = 214;
  state.score = 312;
  state.tool = 'hand';
  state.selectedSeed = 'tomato';
  state.seeds = { radish: 2, lettuce: 1, carrot: 2, tomato: 3, dewberry: 1, pumpkin: 1 };
  state.harvest = { radish: 4, carrot: 3, tomato: 2, lettuce: 2 };
  const picks = [
    ['pumpkin', 4], ['tomato', 4], ['carrot', 4], ['dewberry', 4],
    ['radish', 4], ['lettuce', 4], ['pumpkin', 3], ['tomato', 3],
    ['carrot', 3], ['dewberry', 3], ['radish', 3], ['lettuce', 3],
    ['tomato', 4], ['carrot', 4], ['pumpkin', 4], ['dewberry', 2],
    ['radish', 2], ['lettuce', 2], ['tomato', 2], ['carrot', 2],
    ['pumpkin', 2], ['dewberry', 4], ['radish', 4], ['lettuce', 4],
  ];
  for (let i = 0; i < picks.length; i++) stagePlot(state, i, picks[i][0], picks[i][1]);
  state.cursor = { x: plotCenter(0).x + 30, y: plotCenter(0).y - 10, inside: true };
  state.hoverPlot = 0;
  state.message = 'Harvested Hollow Pumpkin +80 at market';
  state.messageUntil = performance.now() + 60000;
  state.overlay = 'none';
}

function stageSeason(state) {
  // Frostfall day 1, just after the Leaffall festival: the festival overlay,
  // dusk palette, full inventory. (The festival fires at the season turn, so
  // the calendar reads Day 1 of the new season.)
  state.seasonIndex = 3;
  state.day = 1;
  state.weather = 'Cloudy';
  state.tomorrowWeather = 'Sunny';
  state.coins = 180;
  state.score = 540;
  state.seasonScore = 0;
  state.festivalScore = 168;
  state.bestSeasonScore = 168;
  state.tool = 'can';
  state.selectedSeed = 'dewberry';
  state.seeds = { radish: 3, lettuce: 2, carrot: 3, tomato: 2, dewberry: 2, pumpkin: 1 };
  state.harvest = { dewberry: 3, carrot: 2, tomato: 1 };
  const picks = [
    ['dewberry', 4], ['carrot', 3], ['tomato', 4], ['lettuce', 2],
    ['radish', 1], ['pumpkin', 3], ['dewberry', 3], ['carrot', 2],
    ['tomato', 2], ['lettuce', 4], ['radish', 3], ['pumpkin', 2],
    ['dewberry', 2], ['carrot', 4], ['tomato', 3], ['lettuce', 1],
    ['radish', 2], ['pumpkin', 4], ['dewberry', 4], ['carrot', 1],
    ['tomato', 1], ['lettuce', 3], ['radish', 4], ['pumpkin', 1],
  ];
  for (let i = 0; i < picks.length; i++) stagePlot(state, i, picks[i][0], picks[i][1]);
  state.dusk = true;
  state.dayLog = ['Rain fell overnight — every bed is soaked.', '9 crops grew a stage.', 'Sold the harvest basket for 74 coins.'];
  state.overlay = 'festival';
  state.cursor = { x: 700, y: 320, inside: true };
}

// Apply a staged scene by name. Returns true when the name is known.
function applyShot(state, name) {
  if (name === 'start') { stageStart(state); return true; }
  if (name === 'grow') { stageGrow(state); return true; }
  if (name === 'harvest') { stageHarvest(state); return true; }
  if (name === 'season') { stageSeason(state); return true; }
  return false;
}
