// Sunpatch Hollow — audio.js
// One job: tiny synthesized sounds through WebAudio. No audio files, no network.

'use strict';

let audioContext = null;

function ensureAudioContext() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch (e) {
    audioContext = null;
  }
  return audioContext;
}

// Play one soft tone: frequency, seconds, shape, volume.
function playTone(state, freq, seconds, type, volume, when) {
  if (state.muted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume || 0.12, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

function soundPlant(state) {
  playTone(state, 520, 0.12, 'sine', 0.14);
  playTone(state, 780, 0.16, 'sine', 0.1, 0.05);
}

function soundWater(state) {
  playTone(state, 300, 0.3, 'triangle', 0.08);
  playTone(state, 210, 0.35, 'triangle', 0.08, 0.08);
  playTone(state, 150, 0.3, 'sine', 0.06, 0.16);
}

function soundHarvest(state) {
  playTone(state, 660, 0.14, 'sine', 0.13);
  playTone(state, 880, 0.18, 'sine', 0.13, 0.07);
  playTone(state, 1320, 0.22, 'sine', 0.1, 0.14);
}

function soundCoin(state) {
  playTone(state, 990, 0.1, 'square', 0.05);
  playTone(state, 1320, 0.14, 'square', 0.05, 0.06);
}

function soundDayEnd(state) {
  const notes = [523, 659, 784, 1047];
  for (let i = 0; i < notes.length; i++) {
    playTone(state, notes[i], 0.28, 'sine', 0.11, i * 0.12);
  }
}

function soundClick(state) {
  playTone(state, 440, 0.06, 'sine', 0.08);
}
