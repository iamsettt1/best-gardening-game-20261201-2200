// Sunpatch Hollow — state.js
// One job: the garden's state and the rules that change it (plant, water, harvest,
// day and season flow, economy). No drawing and no input handling lives here.

'use strict';

function cropById(id) {
  for (let i = 0; i < CROPS.length; i++) if (CROPS[i].id === id) return CROPS[i];
  return null;
}

function seasonByIndex(i) {
  return SEASONS[((i % SEASONS.length) + SEASONS.length) % SEASONS.length];
}

// A fresh plot: empty, dry soil.
function newPlot() {
  return { crop: null, progress: 0, moisture: 0, regrown: false };
}

// A fresh garden: 24 empty plots, starter seeds and coins.
function newGameState() {
  const plots = [];
  for (let i = 0; i < TOTAL_PLOTS; i++) plots.push(newPlot());
  return {
    plots: plots,
    coins: TUNING.startCoins,
    seeds: Object.assign({}, TUNING.startSeeds),
    harvest: {},            // crop id -> count in the basket
    compost: TUNING.startCompost,
    canWater: TUNING.canCapacity,
    seasonIndex: 0,
    day: 1,                 // 1..10 within the season
    year: 1,
    weather: 'Sunny',
    tomorrowWeather: 'Cloudy',
    tool: 'can',            // the watering can starts in hand
    selectedSeed: 'radish',
    score: 0,               // coins earned in total
    harvests: 0,
    seasonScore: 0,         // coins earned this season
    bestSeasonScore: 0,
    dayLog: [],             // lines shown on the overnight summary
    overlay: 'title',       // title | none | day | festival | year
    paused: false,
    muted: false,
    message: '',
    messageUntil: 0,
    droplets: [],           // transient water-drop particles
    sparkles: [],           // transient harvest sparkles
    cursor: { x: GAME_WIDTH / 2, y: GAME_HEIGHT / 2, inside: false },
    hoverPlot: -1,
  };
}

// Growth stage 0..4 for a plot, from its progress against its crop's day count.
function plotStage(plot) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const ratio = crop.days <= 0 ? 1 : plot.progress / crop.days;
  return Math.max(0, Math.min(4, Math.floor(ratio * 5)));
}

function isMature(plot) {
  return plot.crop !== null && plotStage(plot) >= 4;
}

function currentSeason(state) {
  return seasonByIndex(state.seasonIndex);
}

function starCropOf(state) {
  return cropById(currentSeason(state).starCrop);
}

// Price of a harvest, doubled when the crop is the season's star crop.
function harvestValue(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return 0;
  const star = currentSeason(state).starCrop === cropId;
  return star ? crop.sellPrice * 2 : crop.sellPrice;
}

// Plant the selected seed on a plot. Returns a short note for the HUD.
function plantSeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || plot.crop) return plot && plot.crop ? 'Already planted here' : 'No plot there';
  const seed = state.selectedSeed;
  if ((state.seeds[seed] || 0) <= 0) return 'Out of ' + cropById(seed).name + ' seeds — buy more';
  state.seeds[seed]--;
  plot.crop = seed;
  plot.progress = 0;
  plot.moisture = Math.max(plot.moisture, 25);
  plot.regrown = false;
  return 'Planted ' + cropById(seed).name;
}

// Water a plot: costs can water, raises moisture, shows droplets at once.
function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return 'No plot there';
  if (state.canWater < TUNING.waterPerPlot) return 'Can is empty — refill at the pond (R)';
  state.canWater -= TUNING.waterPerPlot;
  plot.moisture = Math.min(100, plot.moisture + TUNING.moisturePerWater);
  const center = plotCenter(plotIndex);
  for (let i = 0; i < 8; i++) {
    state.droplets.push({
      x: center.x + (Math.random() - 0.5) * 70,
      y: center.y - 30 - Math.random() * 26,
      vy: 90 + Math.random() * 60,
      life: 0.55,
    });
  }
  return 'Watered';
}

// Clear a plot back to bare soil.
function clearPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return 'No plot there';
  if (!plot.crop) return 'Already bare soil';
  state.plots[plotIndex] = newPlot();
  return 'Cleared';
}

// Feed a plot compost: one growth stage at once.
function feedCompost(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return 'No plot there';
  if (!plot.crop) return 'Plant something first';
  if (state.compost <= 0) return 'Out of compost';
  if (isMature(plot)) return 'Already ripe — harvest it';
  state.compost--;
  const crop = cropById(plot.crop);
  plot.progress = Math.min(crop.days, plot.progress + TUNING.compostBoost);
  return 'Compost fed — a stage of growth';
}

// Harvest a mature crop into the basket. Dewberry regrows once for a second pick.
function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return 'No plot there';
  if (!plot.crop) return 'Nothing to harvest';
  if (!isMature(plot)) return 'Not ripe yet — ' + STAGES[plotStage(plot)].label;
  const crop = cropById(plot.crop);
  state.harvest[plot.crop] = (state.harvest[plot.crop] || 0) + 1;
  state.harvests++;
  const center = plotCenter(plotIndex);
  for (let i = 0; i < 10; i++) {
    state.sparkles.push({
      x: center.x + (Math.random() - 0.5) * 80,
      y: center.y + (Math.random() - 0.5) * 50,
      life: 0.7,
      hue: crop.fruitColor,
    });
  }
  if (crop.regrows && !plot.regrown) {
    plot.regrown = true;
    plot.progress = Math.floor(crop.days * 0.6); // back to growing, one more harvest
    return 'Harvested ' + crop.name + ' — it will regrow!';
  }
  state.plots[plotIndex] = newPlot();
  return 'Harvested ' + crop.name + ' +' + harvestValue(state, plot.crop) + ' at market';
}

// Buy one packet of a seed with coins.
function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return 'Unknown seed';
  if (state.coins < crop.seedCost) return 'Not enough coins for ' + crop.name;
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  return 'Bought ' + crop.name + ' seeds';
}

// Sell the whole harvest basket at market prices (star crop pays double).
function sellHarvest(state) {
  let earned = 0;
  let count = 0;
  for (const id in state.harvest) {
    const n = state.harvest[id];
    earned += harvestValue(state, id) * n;
    count += n;
  }
  if (count === 0) return 0;
  state.coins += earned;
  state.score += earned;
  state.seasonScore += earned;
  state.harvest = {};
  return earned;
}

// Refill the watering can at the pond tap.
function refillCan(state) {
  if (state.canWater >= TUNING.canCapacity) return 'Can is already full';
  state.canWater = TUNING.canCapacity;
  return 'Can refilled at the pond';
}

// Pick tomorrow's weather: rain is rarer, sun and cloud share the rest.
function rollWeather() {
  const r = Math.random();
  if (r < 0.22) return 'Rain';
  if (r < 0.6) return 'Cloudy';
  return 'Sunny';
}

// Advance one growth step for every watered plot; dry soil stalls growth.
function growOvernight(state) {
  let grown = 0;
  let stalled = 0;
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    if (!plot.crop) continue;
    const crop = cropById(plot.crop);
    if (plot.moisture >= 30) {
      plot.progress = Math.min(crop.days, plot.progress + TUNING.growthPerWateredDay);
      grown++;
    } else {
      stalled++;
    }
    const loss = TUNING.moistureDecayDay + (state.weather === 'Sunny' ? TUNING.moistureDecaySunny : 0);
    plot.moisture = Math.max(0, plot.moisture - loss);
  }
  return { grown: grown, stalled: stalled };
}

// End the day: grow, rain, sell the basket, roll the next day or season.
function endDay(state) {
  const log = [];
  if (state.weather === 'Rain') {
    for (let i = 0; i < state.plots.length; i++) state.plots[i].moisture = TUNING.rainRefill;
    log.push('Rain fell overnight — every bed is soaked.');
  }
  const growth = growOvernight(state);
  if (growth.grown > 0) log.push(growth.grown + ' crop' + (growth.grown === 1 ? '' : 's') + ' grew a stage.');
  if (growth.stalled > 0) log.push(growth.stalled + ' crop' + (growth.stalled === 1 ? '' : 's') + ' stalled on dry soil — water them!');
  const earned = sellHarvest(state);
  if (earned > 0) log.push('Sold the harvest basket for ' + earned + ' coins.');
  else log.push('Nothing in the basket to sell.');
  state.weather = state.tomorrowWeather;
  state.tomorrowWeather = rollWeather();
  if (state.day >= DAYS_PER_SEASON) {
    state.bestSeasonScore = Math.max(state.bestSeasonScore, state.seasonScore);
    state.overlay = 'festival';
    state.festivalScore = state.seasonScore;
    state.seasonScore = 0;
    state.seasonIndex++;
    state.day = 1;
    if (state.seasonIndex >= SEASONS.length) {
      state.seasonIndex = 0;
      state.year++;
      state.overlay = 'year';
    }
    log.push('The season turns to ' + currentSeason(state).name + '.');
  } else {
    state.day++;
    state.overlay = 'day';
  }
  state.dayLog = log;
  state.canWater = TUNING.canCapacity; // a fresh can each morning
  return log;
}

// Plot geometry helpers, shared by state and render.
function bedRect(bedIndex) {
  const g = LAYOUT.garden;
  const bedW = (g.width - (BED_COLS - 1) * LAYOUT.bedGapX) / BED_COLS;
  const bedH = (g.height - (BED_ROWS - 1) * LAYOUT.bedGapY) / BED_ROWS;
  const col = bedIndex % BED_COLS;
  const row = Math.floor(bedIndex / BED_COLS);
  return {
    x: g.x + col * (bedW + LAYOUT.bedGapX),
    y: g.y + row * (bedH + LAYOUT.bedGapY),
    w: bedW,
    h: bedH,
  };
}

function plotRect(plotIndex) {
  const bed = Math.floor(plotIndex / PLOTS_PER_BED);
  const within = plotIndex % PLOTS_PER_BED;
  const b = bedRect(bed);
  const col = within % 2;
  const row = Math.floor(within / 2);
  const pw = (b.w - 16 - LAYOUT.plotGap) / 2;
  const ph = (b.h - 16 - LAYOUT.plotGap) / 2;
  return {
    x: b.x + 8 + col * (pw + LAYOUT.plotGap),
    y: b.y + 8 + row * (ph + LAYOUT.plotGap),
    w: pw,
    h: ph,
  };
}

function plotCenter(plotIndex) {
  const r = plotRect(plotIndex);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

// Which plot, if any, sits under a canvas point.
function plotAt(x, y) {
  for (let i = 0; i < TOTAL_PLOTS; i++) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}
