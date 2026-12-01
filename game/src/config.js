// Sunpatch Hollow — config.js
// One job: every tunable fact about the garden (crops, seasons, tuning, palette).
// No logic lives here; state.js and render.js read these tables.

'use strict';

// Logical canvas size. The canvas is scaled to fit the browser window.
const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;

// Layout of the screen (logical pixels).
const LAYOUT = {
  topBarHeight: 64,      // season calendar + coins + day
  sidebarWidth: 236,     // seed + harvest inventory
  bottomBarHeight: 76,   // tool belt
  garden: { x: 252, y: 80, width: 1012, height: 548 },
  bedGapX: 18,
  bedGapY: 16,
  plotGap: 8,
};

// Warm hand-drawn palette: cream soil, sage green, terracotta, honey yellow.
const PALETTE = {
  sky: '#f7e8c8',
  skyDusk: '#eec98f',
  grass: '#a8c686',
  grassDark: '#8fb573',
  soilDry: '#d9b380',
  soilMoist: '#9a6b43',
  soilLine: '#7a5230',
  bedWood: '#b0714a',
  bedWoodDark: '#8a5535',
  panel: '#fff8e7',
  panelEdge: '#d9c39a',
  ink: '#4a3220',
  inkSoft: '#7a5c3e',
  honey: '#f2b705',
  terracotta: '#c96f3f',
  sage: '#6a9e5f',
  leaf: '#5d8f4e',
  waterBlue: '#5aa9e6',
  white: '#fffdf6',
};

// The six crops of Sunpatch Hollow. Original names, distinct schedules and payoffs.
const CROPS = [
  {
    id: 'radish', name: 'Ember Radish', short: 'Radish',
    days: 2, seedCost: 2, sellPrice: 5,
    sproutColor: '#e07840', leafColor: '#6a9e5f', fruitColor: '#e8542f',
    blurb: 'Fast and fiery. Two days, small pay.',
  },
  {
    id: 'lettuce', name: 'Moonleaf Lettuce', short: 'Lettuce',
    days: 3, seedCost: 3, sellPrice: 8,
    sproutColor: '#bfe3a0', leafColor: '#8fc97a', fruitColor: '#d8f0b8',
    blurb: 'Pale leaves that glow at dusk.',
  },
  {
    id: 'carrot', name: 'Sunroot Carrot', short: 'Carrot',
    days: 4, seedCost: 4, sellPrice: 12,
    sproutColor: '#f2a65a', leafColor: '#5d8f4e', fruitColor: '#f07f13',
    blurb: 'Sweet orange roots, four days.',
  },
  {
    id: 'tomato', name: 'Lantern Tomato', short: 'Tomato',
    days: 5, seedCost: 6, sellPrice: 18,
    sproutColor: '#e8b64c', leafColor: '#4e7d3a', fruitColor: '#e23b2e',
    blurb: 'Lanterns that ripen on the vine.',
  },
  {
    id: 'dewberry', name: 'Dewberry', short: 'Dewberry',
    days: 6, seedCost: 8, sellPrice: 16, regrows: true,
    sproutColor: '#9db8e8', leafColor: '#5d7f9e', fruitColor: '#7a4fd0',
    blurb: 'Berries twice: harvest, then it regrows.',
  },
  {
    id: 'pumpkin', name: 'Hollow Pumpkin', short: 'Pumpkin',
    days: 7, seedCost: 12, sellPrice: 40,
    sproutColor: '#f2c14e', leafColor: '#e08a2e', fruitColor: '#f07f13',
    blurb: 'Slow, huge, the pride of Sunhigh.',
  },
];

// Growth stages. A crop shows stage = floor(progress * 5), capped at 4.
const STAGES = [
  { id: 'seed', label: 'Seed' },
  { id: 'sprout', label: 'Sprout' },
  { id: 'growing', label: 'Growing' },
  { id: 'mature', label: 'Mature' },
  { id: 'fruiting', label: 'Fruiting' },
];

// Four seasons, ten days each. Each season names a star crop: harvest pays double.
const SEASONS = [
  { id: 'springbloom', name: 'Springbloom', starCrop: 'lettuce', tint: '#f7e8c8', accent: '#8fc97a' },
  { id: 'sunhigh', name: 'Sunhigh', starCrop: 'pumpkin', tint: '#fbe6a8', accent: '#f2b705' },
  { id: 'leaffall', name: 'Leaffall', starCrop: 'tomato', tint: '#f2d3a0', accent: '#c96f3f' },
  { id: 'frostfall', name: 'Frostfall', starCrop: 'dewberry', tint: '#e8e4f0', accent: '#7a4fd0' },
];

const DAYS_PER_SEASON = 10;
const WEATHERS = ['Sunny', 'Cloudy', 'Rain'];

// Tools on the belt. Keys 1-4.
const TOOLS = [
  { id: 'hand', name: 'Hand', key: '1', hint: 'Plant / Harvest' },
  { id: 'can', name: 'Watering Can', key: '2', hint: 'Water a plot' },
  { id: 'trowel', name: 'Trowel', key: '3', hint: 'Clear a plot' },
  { id: 'compost', name: 'Compost', key: '4', hint: '+1 growth stage' },
];

// Garden geometry: 6 beds (2 rows x 3), each with 4 plots (2 x 2) = 24 plots.
const BED_ROWS = 2;
const BED_COLS = 3;
const PLOTS_PER_BED = 4;
const TOTAL_PLOTS = BED_ROWS * BED_COLS * PLOTS_PER_BED;

// Economy and water tuning.
const TUNING = {
  startCoins: 40,
  startSeeds: { radish: 4, lettuce: 3, carrot: 2, tomato: 2, dewberry: 1, pumpkin: 1 },
  startCompost: 3,
  canCapacity: 100,
  waterPerPlot: 20,      // can units spent per watering
  moisturePerWater: 60,  // moisture added per watering
  moistureDecayDay: 45,  // moisture lost overnight (sunny days lose more)
  moistureDecaySunny: 15,
  rainRefill: 100,       // rain sets every plot to full moisture
  growthPerWateredDay: 1, // growth stages gained per watered day
  compostBoost: 1,       // stages gained instantly from compost
  dayEndAutoSell: true,  // harvest basket auto-sells overnight
};
