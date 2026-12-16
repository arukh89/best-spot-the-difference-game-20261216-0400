// Pocket Curio Cabinets — game state and loop.
// Six cabinets, 57 hidden differences, a twin lens, hints and a hot timer.

import { SCENES, PANEL, buildScene } from './scenes.js';
import { drawPanel, drawLens } from './paint.js';
import { drawBackdrop, drawHud, drawAtlas, drawOverlay, W, H } from './hud.js';
import { attachInput } from './input.js';
import { sound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const st = {
  mode: 'play', // play | atlas | paused | clear | timeup
  sceneIndex: 0,
  built: null,
  found: new Set(),
  score: 0,
  streak: 0,
  mistakes: 0,
  hints: 3,
  hintId: null,
  timeLeft: 0,
  lensOn: false,
  lensAt: { x: PANEL.w / 2, y: PANEL.h / 2 },
  hoverAt: null,
  reticle: { x: PANEL.w / 2, y: PANEL.h / 2, side: 1 },
  reticleOn: false,
  wrong: null,
  pop: null,
  sparkles: [],
  shake: 0,
  time: 0,
  lastTickSec: -1,
  unlocked: 0,
  stars: [0, 0, 0, 0, 0, 0],
  lastStars: 0,
  staged: false,
};

try {
  const saved = JSON.parse(localStorage.getItem('pocket-curio') || 'null');
  if (saved) { st.unlocked = saved.unlocked | 0; st.stars = saved.stars || st.stars; }
} catch { /* private mode: play without saving */ }

function save() {
  try {
    localStorage.setItem('pocket-curio',
      JSON.stringify({ unlocked: st.unlocked, stars: st.stars }));
  } catch { /* ignore */ }
}

function announce(msg) { if (statusEl) statusEl.textContent = msg; }

function loadScene(index) {
  st.sceneIndex = index;
  st.built = buildScene(index);
  st.found = new Set();
  st.streak = 0;
  st.mistakes = 0;
  st.hints = 3;
  st.hintId = null;
  st.wrong = null;
  st.pop = null;
  st.sparkles = [];
  st.timeLeft = SCENES[index].time;
  st.lastTickSec = -1;
  st.mode = 'play';
  announce(`${SCENES[index].name}: find ${SCENES[index].diffs} differences.`);
}

function starsFor() {
  if (st.mistakes === 0 && st.timeLeft > 30) return 3;
  if (st.mistakes <= 2) return 2;
  return 1;
}

function markFound(diff) {
  st.found.add(diff.id);
  st.streak += 1;
  const gained = 200 + 60 * Math.min(st.streak, 5);
  st.score += gained;
  st.pop = { id: diff.id, age: 0 };
  if (st.hintId === diff.id) st.hintId = null;
  for (const px of [PANEL.leftX, PANEL.rightX]) {
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      st.sparkles.push({
        x: px + diff.x, y: PANEL.y + diff.y,
        vx: Math.cos(ang) * (40 + (i % 5) * 16),
        vy: Math.sin(ang) * (40 + (i % 5) * 16) - 24,
        age: 0,
      });
    }
  }
  sound.found(st.streak);
  const left = st.built.diffs.length - st.found.size;
  announce(`Found: ${diff.label}. ${left} left.`);
  if (left === 0) {
    st.lastStars = starsFor();
    st.stars[st.sceneIndex] = Math.max(st.stars[st.sceneIndex], st.lastStars);
    st.unlocked = Math.max(st.unlocked, Math.min(5, st.sceneIndex + 1));
    st.score += Math.ceil(st.timeLeft) * 10;
    st.mode = 'clear';
    sound.clear();
    save();
    announce(`Cabinet cleared with ${st.lastStars} stars.`);
  }
}

function clickPanel(side, x, y) {
  if (st.mode === 'atlas') { st.mode = 'play'; return; }
  if (st.mode !== 'play') return;
  st.reticle = { x, y, side };
  const hit = st.built.diffs.find((d) =>
    !st.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  if (hit) { markFound(hit); return; }
  const already = st.built.diffs.some((d) =>
    st.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  if (already) return;
  st.mistakes += 1;
  st.streak = 0;
  st.timeLeft = Math.max(0, st.timeLeft - 5);
  st.wrong = { side, x, y, age: 0 };
  st.shake = 0.28;
  sound.wrong();
  announce('Not that one. Minus five seconds.');
}

function useHint() {
  if (st.mode !== 'play' || st.hints <= 0) return;
  const next = st.built.diffs.find((d) => !st.found.has(d.id));
  if (!next) return;
  st.hints -= 1;
  st.hintId = next.id;
  st.score = Math.max(0, st.score - 150);
  sound.hint();
  announce('Hint ring shown.');
}

const game = {
  st,
  loadScene,
  hover(x, y) {
    for (const px of [PANEL.leftX, PANEL.rightX]) {
      if (x >= px && x <= px + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
        st.hoverAt = { x: x - px, y: y - PANEL.y };
        if (st.lensOn) st.lensAt = st.hoverAt;
        return;
      }
    }
    st.hoverAt = null;
  },
  clickPanel,
  clickElsewhere(x, y) {
    if (st.mode === 'atlas') {
      // atlas cards: 3 across, 2 down
      const col = Math.floor((x - 55) / 400);
      const row = Math.floor((y - 100) / 272);
      const idx = row * 3 + col;
      if (col >= 0 && col < 3 && row >= 0 && row < 2 && idx <= st.unlocked) {
        loadScene(idx);
      }
    }
  },
  button(key) {
    if (key === 'hint') useHint();
    if (key === 'lens') { st.lensOn = !st.lensOn; if (st.hoverAt) st.lensAt = st.hoverAt; }
    if (key === 'atlas') st.mode = st.mode === 'atlas' ? 'play' : 'atlas';
  },
  key(k) {
    const step = 26;
    if (k.startsWith('Arrow')) st.reticleOn = true;
    if (k === 'ArrowLeft') st.reticle.x = Math.max(10, st.reticle.x - step);
    else if (k === 'ArrowRight') st.reticle.x = Math.min(PANEL.w - 10, st.reticle.x + step);
    else if (k === 'ArrowUp') st.reticle.y = Math.max(10, st.reticle.y - step);
    else if (k === 'ArrowDown') st.reticle.y = Math.min(PANEL.h - 10, st.reticle.y + step);
    else if (k === 'Enter' || k === ' ') {
      if (st.mode === 'clear') {
        if (st.sceneIndex < 5) loadScene(st.sceneIndex + 1);
        else st.mode = 'atlas';
      } else clickPanel(st.reticle.side, st.reticle.x, st.reticle.y);
    }
    else if (k === 'h' || k === 'H') useHint();
    else if (k === 'l' || k === 'L') game.button('lens');
    else if (k === 'p' || k === 'P' || k === 'Escape') {
      if (st.mode === 'play') st.mode = 'paused';
      else if (st.mode === 'paused') st.mode = 'play';
    }
    else if (k === 'r' || k === 'R') loadScene(st.sceneIndex);
    else if (k === 'm' || k === 'M') announce(sound.toggleMute() ? 'Muted.' : 'Sound on.');
    else if (k === 'a' || k === 'A') game.button('atlas');
    else if (/^[1-6]$/.test(k)) {
      const idx = Number(k) - 1;
      if (idx <= st.unlocked) loadScene(idx);
    }
    if (st.lensOn) st.lensAt = { x: st.reticle.x, y: st.reticle.y };
  },
};

function drawReticle() {
  const px = st.reticle.side === 0 ? PANEL.leftX : PANEL.rightX;
  ctx.save();
  ctx.strokeStyle = 'rgba(123,241,211,0.9)'; ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(px + st.reticle.x, PANEL.y + st.reticle.y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px + st.reticle.x - 24, PANEL.y + st.reticle.y);
  ctx.lineTo(px + st.reticle.x - 8, PANEL.y + st.reticle.y);
  ctx.moveTo(px + st.reticle.x + 8, PANEL.y + st.reticle.y);
  ctx.lineTo(px + st.reticle.x + 24, PANEL.y + st.reticle.y);
  ctx.stroke();
  ctx.restore();
}

function draw() {
  ctx.save();
  if (st.shake > 0) {
    const m = st.shake * 14;
    ctx.translate(Math.sin(st.time * 70) * m, Math.cos(st.time * 63) * m * 0.6);
  }
  if (st.mode === 'atlas') {
    drawAtlas(ctx, st);
    ctx.restore();
    return;
  }
  drawBackdrop(ctx);
  drawPanel(ctx, st.built, 0, PANEL.leftX, PANEL.y, st);
  drawPanel(ctx, st.built, 1, PANEL.rightX, PANEL.y, st);
  if (st.lensOn) drawLens(ctx, st.built, st.lensAt.x, st.lensAt.y, st);
  // sparkles from the last find
  ctx.fillStyle = '#ffd166';
  for (const s of st.sparkles) {
    ctx.globalAlpha = Math.max(0, 1 - s.age * 1.6);
    ctx.beginPath(); ctx.arc(s.x, s.y, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHud(ctx, st);
  if (st.mode === 'play' && st.reticleOn) drawReticle();
  if (st.mode === 'paused' || st.mode === 'clear' || st.mode === 'timeup') {
    drawOverlay(ctx, st);
  }
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  st.time += dt;
  if (st.mode === 'play' && !st.staged) {
    st.timeLeft -= dt;
    const sec = Math.ceil(st.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== st.lastTickSec) {
      st.lastTickSec = sec; sound.tick();
    }
    if (st.timeLeft <= 0) {
      st.timeLeft = 0; st.mode = 'timeup'; sound.fail();
      announce('Time up.');
    }
  }
  if (st.wrong) { st.wrong.age += dt; if (st.wrong.age > 0.7) st.wrong = null; }
  if (st.pop) { st.pop.age += dt; if (st.pop.age > 0.6) st.pop = null; }
  if (st.shake > 0) st.shake -= dt;
  st.sparkles = st.sparkles.filter((s) => (s.age += dt) < 0.65);
  for (const s of st.sparkles) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 130 * dt; }
  draw();
  requestAnimationFrame(frame);
}

// Fit the 1280x720 stage into the window, letterboxed.
function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(window.innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - H * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', fit);
fit();

loadScene(0);
attachInput(canvas, game);
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(game, shot);
window.__curio = game; // playtest handle
requestAnimationFrame(frame);
