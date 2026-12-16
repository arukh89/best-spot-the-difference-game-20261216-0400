// HUD, atlas and overlays. Deliberately clean: one top bar, one bottom bar,
// a big LEFT counter and a timer that visibly heats up as it runs low.

import { SCENES, TOTAL_DIFFS, PANEL, buildScene } from './scenes.js';
import { drawPanel } from './paint.js';

export const W = 1280, H = 720;
export const BUTTONS = {
  hint: { x: 856, y: 640, w: 128, h: 52, label: 'HINT' },
  lens: { x: 998, y: 640, w: 128, h: 52, label: 'LENS' },
  atlas: { x: 1140, y: 640, w: 104, h: 52, label: 'ATLAS' },
};

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1c1428'); g.addColorStop(0.55, '#141021'); g.addColorStop(1, '#0d0a18');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // faint damask dots on the room wall
  ctx.fillStyle = 'rgba(255,220,160,0.05)';
  for (let y = 18; y < H; y += 36) {
    for (let x = 18 + ((y / 36) % 2) * 18; x < W; x += 36) {
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  const glow = ctx.createRadialGradient(W / 2, 330, 60, W / 2, 330, 760);
  glow.addColorStop(0, 'rgba(255,190,90,0.13)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
}

export function drawHud(ctx, st) {
  const scene = SCENES[st.sceneIndex];
  ctx.textBaseline = 'middle';
  // top bar
  ctx.fillStyle = 'rgba(12,8,20,0.72)';
  rr(ctx, 24, 14, W - 48, 62, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f4d58d';
  ctx.font = '700 27px Georgia, serif';
  ctx.fillText('Pocket Curio Cabinets', 44, 46);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6e3';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText(scene.name, W / 2 + 60, 38);
  ctx.fillStyle = '#cbb8e8';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`Cabinet ${st.sceneIndex + 1} of 6 · ${scene.level} · ${scene.diffs} differences`,
    W / 2 + 60, 62);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9d8fc0'; ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('SCORE', 1058, 32);
  ctx.fillText('STREAK', 1196, 32);
  ctx.fillStyle = '#fff6e3'; ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(String(st.score), 1058, 58);
  ctx.fillStyle = st.streak >= 3 ? '#ffd166' : '#fff6e3';
  ctx.fillText(`x${Math.max(1, st.streak)}`, 1196, 58);

  // bottom bar
  ctx.fillStyle = 'rgba(12,8,20,0.78)';
  rr(ctx, 24, 626, W - 48, 80, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,0.35)'; ctx.stroke();
  const left = st.built.diffs.length - st.found.size;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 52px system-ui, sans-serif';
  ctx.fillText(`${left} LEFT`, 44, 668);
  // pips: gold check = found, hollow = still hiding
  const pipX = 44 + ctx.measureText(`${left} LEFT`).width + 26;
  st.built.diffs.forEach((d, i) => {
    const x = pipX + i * 25, y = 666;
    ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2);
    if (st.found.has(d.id)) {
      ctx.fillStyle = '#ffd166'; ctx.fill();
      ctx.strokeStyle = '#4a2c00'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x - 1.5, y + 4);
      ctx.lineTo(x + 5.5, y - 4.5); ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(244,213,141,0.65)'; ctx.lineWidth = 2; ctx.stroke();
    }
  });
  // timer: bar + clock, amber under a minute, red under twenty seconds
  const frac = Math.max(0, st.timeLeft / scene.time);
  const hot = st.timeLeft <= 20, warm = st.timeLeft <= 60;
  const tx = 618, tw = 208;
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  rr(ctx, tx, 650, tw, 16, 8); ctx.fill();
  ctx.fillStyle = hot ? '#ff5d5d' : warm ? '#ffb703' : '#7bf1d3';
  if (frac > 0) { rr(ctx, tx, 650, Math.max(16, tw * frac), 16, 8); ctx.fill(); }
  ctx.textAlign = 'center';
  ctx.fillStyle = hot ? '#ff8a8a' : warm ? '#ffd166' : '#e8f6f0';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText(fmtTime(st.timeLeft), tx + tw / 2, 692 - 6);
  if (st.mistakes > 0) {
    ctx.fillStyle = '#ff9d9d'; ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(`${st.mistakes} miss${st.mistakes > 1 ? 'es' : ''} · -5s each`, tx + tw / 2, 640 + 2);
  }
  // buttons
  for (const [key, b] of Object.entries(BUTTONS)) {
    const active = key === 'lens' && st.lensOn;
    const disabled = key === 'hint' && st.hints <= 0;
    ctx.fillStyle = active ? '#e8b34b' : 'rgba(255,246,227,0.10)';
    rr(ctx, b.x, b.y, b.w, b.h, 13); ctx.fill();
    ctx.strokeStyle = active ? '#ffe1a0' : 'rgba(232,179,75,0.55)';
    ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = disabled ? 'rgba(255,246,227,0.35)' : active ? '#33200a' : '#fff6e3';
    ctx.font = '800 19px system-ui, sans-serif'; ctx.textAlign = 'center';
    const label = key === 'hint' ? `HINT x${st.hints}` : b.label;
    ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  ctx.textBaseline = 'alphabetic';
}

export function drawAtlas(ctx, st) {
  drawBackdrop(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4d58d'; ctx.font = '700 40px Georgia, serif';
  ctx.fillText('The Cabinet Atlas', W / 2, 64);
  ctx.fillStyle = '#cbb8e8'; ctx.font = '600 19px system-ui, sans-serif';
  const foundTotal = st.stars.reduce((n, s, i) => n + (s > 0 ? SCENES[i].diffs : 0), 0);
  ctx.fillText(`6 cabinets · ${TOTAL_DIFFS} hidden differences · ${foundTotal} found so far`, W / 2, 96);
  SCENES.forEach((scene, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 161 + col * 400, y = 116 + row * 268;
    const built = buildScene(i);
    ctx.save();
    ctx.translate(x, y); ctx.scale(0.38, 0.38);
    drawPanel(ctx, built, 0, 0, 0, { found: new Set(), time: 0 });
    ctx.restore();
    const locked = i > st.unlocked;
    if (locked) {
      ctx.fillStyle = 'rgba(10,6,18,0.62)';
      rr(ctx, x - 4, y - 4, PANEL.w * 0.38 + 8, PANEL.h * 0.38 + 8, 14); ctx.fill();
      ctx.fillStyle = '#e8dcc0'; ctx.font = '800 22px system-ui, sans-serif';
      ctx.fillText('LOCKED', x + PANEL.w * 0.19, y + 108);
    }
    ctx.fillStyle = '#fff6e3'; ctx.font = '700 21px Georgia, serif';
    ctx.fillText(`${i + 1}. ${scene.name}`, x + PANEL.w * 0.19, y + PANEL.h * 0.38 + 34);
    ctx.fillStyle = '#cbb8e8'; ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText(`${scene.level} · ${scene.diffs} differences`, x + PANEL.w * 0.19,
      y + PANEL.h * 0.38 + 56);
    // stars
    for (let sIdx = 0; sIdx < 3; sIdx++) {
      const sx = x + PANEL.w * 0.19 - 34 + sIdx * 34, sy = y + PANEL.h * 0.38 + 76;
      ctx.fillStyle = st.stars[i] > sIdx ? '#ffd166' : 'rgba(255,246,227,0.22)';
      ctx.font = '26px system-ui, sans-serif';
      ctx.fillText('★', sx, sy);
    }
  });
}

export function drawOverlay(ctx, st) {
  ctx.fillStyle = 'rgba(8,5,16,0.66)';
  ctx.fillRect(0, 0, W, H);
  const bw = 560, bh = 300, bx = (W - bw) / 2, by = (H - bh) / 2;
  ctx.fillStyle = '#221836';
  rr(ctx, bx, by, bw, bh, 22); ctx.fill();
  ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.textAlign = 'center';
  const scene = SCENES[st.sceneIndex];
  if (st.mode === 'clear') {
    ctx.fillStyle = '#ffd166'; ctx.font = '700 42px Georgia, serif';
    ctx.fillText('Cabinet Cleared!', W / 2, by + 74);
    ctx.font = '44px system-ui, sans-serif';
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = st.lastStars > i ? '#ffd166' : 'rgba(255,246,227,0.22)';
      ctx.fillText('★', W / 2 - 58 + i * 58, by + 132);
    }
    ctx.fillStyle = '#fff6e3'; ctx.font = '600 21px system-ui, sans-serif';
    ctx.fillText(`${scene.name} · score ${st.score} · ${Math.ceil(st.timeLeft)}s to spare`,
      W / 2, by + 182);
    ctx.fillStyle = '#cbb8e8'; ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText(st.sceneIndex < 5 ? 'Press Enter for the next cabinet'
      : 'Every cabinet cleared — press Enter for the atlas', W / 2, by + 236);
  } else if (st.mode === 'timeup') {
    ctx.fillStyle = '#ff8a8a'; ctx.font = '700 42px Georgia, serif';
    ctx.fillText('Time Up', W / 2, by + 84);
    ctx.fillStyle = '#fff6e3'; ctx.font = '600 21px system-ui, sans-serif';
    const left = st.built.diffs.length - st.found.size;
    ctx.fillText(`${left} difference${left === 1 ? '' : 's'} still hiding in ${scene.name}`,
      W / 2, by + 150);
    ctx.fillStyle = '#cbb8e8'; ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText('Press R to try this cabinet again', W / 2, by + 220);
  } else if (st.mode === 'paused') {
    ctx.fillStyle = '#f4d58d'; ctx.font = '700 42px Georgia, serif';
    ctx.fillText('Paused', W / 2, by + 96);
    ctx.fillStyle = '#fff6e3'; ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillText('Click a curio that changed · H hint · L twin lens', W / 2, by + 158);
    ctx.fillText('Arrows + Enter play by keyboard · P resume · M mute', W / 2, by + 192);
  }
}
