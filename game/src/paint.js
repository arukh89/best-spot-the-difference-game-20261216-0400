// Cabinet painter: wallpaper, shelves, sixteen kinds of curio, markers.
// Everything is drawn from the slot data in scenes.js, so the ORIGINAL and
// TWIN panels are identical except at registered difference slots.

import { COLS, ROWS, PANEL, slotRect, rng } from './scenes.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((n >> 16) & 255) * f));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) * f));
  const b = Math.min(255, Math.max(0, (n & 255) * f));
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

// One curio, centred on (x, base), roughly 46px tall at scale 1.
export function drawCurio(ctx, item, x, base) {
  const s = item.scale;
  ctx.save();
  ctx.translate(x + (item.shiftX || 0), base);
  ctx.scale(item.flip * s, s);
  // soft shadow on the shelf
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 2, 19, 4.5); ctx.fill();
  const c = item.color, a = item.accent, dark = shade(c, 0.62), lite = shade(c, 1.25);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(20,12,6,0.55)';
  const body = (path) => { path(); ctx.fillStyle = c; ctx.fill(); ctx.stroke(); };
  const detail = () => {
    if (item.detail === 1) {
      ctx.fillStyle = a; ctx.fillRect(-13, -26, 26, 5);
    } else if (item.detail === 2) {
      ctx.fillStyle = a;
      for (const [dx, dy] of [[-8, -14], [0, -22], [8, -14], [0, -8]]) {
        ellipse(ctx, dx, dy, 2.6, 2.6); ctx.fill();
      }
    }
  };
  switch (item.kind) {
    case 'jar':
      body(() => rr(ctx, -15, -38, 30, 38, 7));
      ctx.fillStyle = dark; rr(ctx, -11, -45, 22, 9, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, -11, -34, 6, 26, 3); ctx.fill();
      detail(); break;
    case 'bottle':
      body(() => { ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-12, -24);
        ctx.quadraticCurveTo(-12, -34, -4, -36); ctx.lineTo(-4, -46);
        ctx.lineTo(4, -46); ctx.lineTo(4, -36);
        ctx.quadraticCurveTo(12, -34, 12, -24); ctx.lineTo(12, 0); ctx.closePath(); });
      ctx.fillStyle = a; rr(ctx, -5, -50, 10, 6, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-8, -22, 4, 18);
      detail(); break;
    case 'book':
      body(() => rr(ctx, -13, -44, 26, 44, 3));
      ctx.fillStyle = '#f7efdb'; ctx.fillRect(7, -41, 4, 38);
      ctx.fillStyle = a; ctx.fillRect(-13, -36, 26, 4); ctx.fillRect(-13, -12, 26, 4);
      ellipse(ctx, -2, -24, 5, 5); ctx.fill(); break;
    case 'clock':
      body(() => ellipse(ctx, 0, -24, 19, 19));
      ctx.fillStyle = '#f7efdb'; ellipse(ctx, 0, -24, 14.5, 14.5); ctx.fill();
      ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, -34);
      ctx.moveTo(0, -24); ctx.lineTo(8, -19); ctx.stroke();
      ctx.fillStyle = a; ellipse(ctx, 0, -24, 2.6, 2.6); ctx.fill();
      ctx.fillStyle = dark; ctx.fillRect(-12, -6, 5, 6); ctx.fillRect(7, -6, 5, 6);
      break;
    case 'plant':
      ctx.strokeStyle = '#3f7a3a'; ctx.lineWidth = 2.6;
      for (const dx of [-11, -4, 4, 11]) {
        ctx.beginPath(); ctx.moveTo(0, -16);
        ctx.quadraticCurveTo(dx, -30, dx * 1.25, -42 + Math.abs(dx)); ctx.stroke();
        ctx.fillStyle = dx % 2 ? c : a;
        ellipse(ctx, dx * 1.25, -43 + Math.abs(dx), 6, 3.4); ctx.fill();
      }
      body(() => { ctx.beginPath(); ctx.moveTo(-13, -18); ctx.lineTo(13, -18);
        ctx.lineTo(9, 0); ctx.lineTo(-9, 0); ctx.closePath(); });
      detail(); break;
    case 'cup':
      body(() => { ctx.beginPath(); ctx.moveTo(-15, -30); ctx.lineTo(13, -30);
        ctx.quadraticCurveTo(12, -6, 0, -4); ctx.quadraticCurveTo(-13, -6, -15, -30);
        ctx.closePath(); });
      ctx.strokeStyle = c; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(16, -19, 7, -1.2, 1.2); ctx.stroke();
      ctx.fillStyle = a; ellipse(ctx, -1, -30, 13, 3); ctx.fill();
      ctx.fillStyle = dark; ellipse(ctx, -1, -1, 15, 3); ctx.fill();
      detail(); break;
    case 'shell':
      body(() => { ctx.beginPath(); ctx.moveTo(0, -2);
        ctx.quadraticCurveTo(-22, -8, -17, -30);
        ctx.quadraticCurveTo(-8, -46, 4, -44);
        ctx.quadraticCurveTo(19, -40, 16, -22);
        ctx.quadraticCurveTo(13, -7, 0, -2); ctx.closePath(); });
      ctx.strokeStyle = dark; ctx.lineWidth = 1.8;
      for (const t of [-0.6, -0.25, 0.1, 0.45]) {
        ctx.beginPath(); ctx.moveTo(0, -3);
        ctx.quadraticCurveTo(t * 26, -24, t * 30, -40); ctx.stroke();
      }
      ctx.fillStyle = a; ellipse(ctx, 1, -6, 6, 4); ctx.fill(); break;
    case 'key':
      ctx.strokeStyle = c; ctx.lineWidth = 5;
      ellipse(ctx, -8, -34, 10, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, -27); ctx.lineTo(15, -6); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(10, -12); ctx.lineTo(17, -16);
      ctx.moveTo(14, -7); ctx.lineTo(20, -10); ctx.stroke();
      ctx.fillStyle = a; ellipse(ctx, -8, -34, 3.4, 3.4); ctx.fill(); break;
    case 'orb':
      body(() => ellipse(ctx, 0, -22, 17, 17));
      ctx.fillStyle = a; ellipse(ctx, 5, -28, 7, 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ellipse(ctx, -6, -31, 4.5, 3); ctx.fill();
      ctx.fillStyle = dark; rr(ctx, -13, -6, 26, 6, 3); ctx.fill(); break;
    case 'box':
      body(() => rr(ctx, -18, -28, 36, 28, 3));
      ctx.fillStyle = dark; rr(ctx, -19, -36, 38, 10, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = a; ctx.fillRect(-3, -36, 6, 36);
      ellipse(ctx, 0, -24, 4, 4); ctx.fill(); break;
    case 'candle':
      body(() => rr(ctx, -9, -34, 18, 34, 4));
      ctx.fillStyle = a; rr(ctx, -14, -5, 28, 5, 2); ctx.fill();
      const flame = ctx.createRadialGradient(0, -43, 1, 0, -43, 12);
      flame.addColorStop(0, '#fff6c9'); flame.addColorStop(0.5, '#ffb703');
      flame.addColorStop(1, 'rgba(255,140,0,0)');
      ctx.fillStyle = flame; ellipse(ctx, 0, -43, 7, 11); ctx.fill();
      detail(); break;
    case 'boat':
      ctx.fillStyle = '#f7efdb';
      ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, -16); ctx.lineTo(17, -16);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = a;
      ctx.beginPath(); ctx.moveTo(-2, -42); ctx.lineTo(-2, -16); ctx.lineTo(-15, -16);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      body(() => { ctx.beginPath(); ctx.moveTo(-20, -14); ctx.lineTo(20, -14);
        ctx.lineTo(13, -2); ctx.lineTo(-13, -2); ctx.closePath(); });
      break;
    case 'star': {
      body(() => { ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const ang = -Math.PI / 2 + i * Math.PI / 5;
          const rad = i % 2 ? 10 : 21;
          const px = Math.cos(ang) * rad, py = -24 + Math.sin(ang) * rad;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath(); });
      ctx.fillStyle = a; ellipse(ctx, 0, -24, 4.5, 4.5); ctx.fill();
      ctx.fillStyle = dark; rr(ctx, -10, -5, 20, 5, 2); ctx.fill(); break;
    }
    case 'mushroom':
      ctx.fillStyle = '#f2e8cf'; rr(ctx, -7, -22, 14, 22, 5); ctx.fill(); ctx.stroke();
      body(() => { ctx.beginPath(); ctx.moveTo(-20, -20);
        ctx.quadraticCurveTo(-18, -44, 0, -45);
        ctx.quadraticCurveTo(18, -44, 20, -20); ctx.closePath(); });
      ctx.fillStyle = '#fff8e7';
      for (const [dx, dy, r] of [[-10, -32, 3.4], [2, -38, 4], [11, -29, 2.8]]) {
        ellipse(ctx, dx, dy, r, r * 0.75); ctx.fill();
      } break;
    case 'teapot':
      body(() => ellipse(ctx, 0, -18, 19, 15));
      ctx.fillStyle = dark; ellipse(ctx, 0, -33, 8, 3.6); ctx.fill();
      ctx.fillStyle = a; ellipse(ctx, 0, -37, 3.6, 3.6); ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-17, -22); ctx.quadraticCurveTo(-27, -26, -25, -34); ctx.stroke();
      ctx.beginPath(); ctx.arc(20, -19, 8, -1.1, 1.1); ctx.stroke();
      detail(); break;
    case 'gear': {
      body(() => { ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const ang = i * Math.PI / 8;
          const rad = i % 2 ? 14 : 20;
          const px = Math.cos(ang) * rad, py = -24 + Math.sin(ang) * rad;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath(); });
      ctx.fillStyle = '#241a12'; ellipse(ctx, 0, -24, 7, 7); ctx.fill();
      ctx.fillStyle = a; ellipse(ctx, 0, -24, 3.4, 3.4); ctx.fill(); break;
    }
    default:
      body(() => rr(ctx, -14, -36, 28, 36, 6)); detail();
  }
  ctx.restore();
}

// Draw one cabinet panel at (px, py). side: 0 original, 1 twin.
// state carries found ids, hint id, wrong flash and lens for staging.
export function drawPanel(ctx, built, side, px, py, state = {}) {
  const { scene, slots, diffs } = built;
  ctx.save();
  ctx.translate(px, py);
  // cabinet frame + arched top
  ctx.fillStyle = scene.woodDark;
  rr(ctx, -6, -6, PANEL.w + 12, PANEL.h + 12, 18); ctx.fill();
  ctx.fillStyle = scene.trim;
  rr(ctx, -2, -2, PANEL.w + 4, PANEL.h + 4, 15); ctx.fill();
  const wall = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  wall.addColorStop(0, scene.wall[0]); wall.addColorStop(1, scene.wall[1]);
  ctx.fillStyle = wall;
  rr(ctx, 2, 2, PANEL.w - 4, PANEL.h - 4, 13); ctx.fill();
  ctx.save();
  rr(ctx, 2, 2, PANEL.w - 4, PANEL.h - 4, 13); ctx.clip();
  // wallpaper diamonds
  ctx.fillStyle = 'rgba(255,240,200,0.07)';
  for (let y = 24; y < PANEL.h; y += 44) {
    for (let x = 24 + ((y / 44) % 2) * 22; x < PANEL.w; x += 44) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4, -4, 8, 8); ctx.restore();
    }
  }
  // warm lamp glow from the top centre
  const glow = ctx.createRadialGradient(PANEL.w / 2, 30, 10, PANEL.w / 2, 30, 430);
  glow.addColorStop(0, scene.glow + '55'); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  // hanging lamp
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(PANEL.w / 2, 0); ctx.lineTo(PANEL.w / 2, 22); ctx.stroke();
  ctx.fillStyle = scene.trim;
  ctx.beginPath(); ctx.moveTo(PANEL.w / 2 - 20, 38); ctx.lineTo(PANEL.w / 2 + 20, 38);
  ctx.lineTo(PANEL.w / 2 + 9, 20); ctx.lineTo(PANEL.w / 2 - 9, 20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3c4'; ellipse(ctx, PANEL.w / 2, 40, 7, 4); ctx.fill();
  // side pillars
  ctx.fillStyle = scene.wood;
  ctx.fillRect(8, 30, 16, PANEL.h - 44); ctx.fillRect(PANEL.w - 24, 30, 16, PANEL.h - 44);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(11, 30, 3, PANEL.h - 44); ctx.fillRect(PANEL.w - 21, 30, 3, PANEL.h - 44);
  // bunting garland strung under the lamp, same on both panels
  const garlandRand = rng(777);
  ctx.strokeStyle = 'rgba(255,240,200,0.4)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(30, 44);
  ctx.quadraticCurveTo(PANEL.w / 2, 78, PANEL.w - 30, 44);
  ctx.stroke();
  for (let i = 0; i < 15; i++) {
    const t = i / 14;
    const gx = 34 + t * (PANEL.w - 68);
    const gy = 45 + Math.sin(t * Math.PI) * 17;
    ctx.fillStyle = scene.palette[i % scene.palette.length];
    ctx.beginPath();
    ctx.moveTo(gx - 7, gy); ctx.lineTo(gx + 7, gy); ctx.lineTo(gx, gy + 13);
    ctx.closePath(); ctx.fill();
    if (garlandRand() < 0.5) {
      ctx.fillStyle = '#fff3c4';
      ellipse(ctx, gx, gy + 16, 2.4, 2.4); ctx.fill();
    }
  }
  // shelves + curios, row by row
  const diffBySlot = new Map(diffs.map((d) => [`${d.slot.col},${d.slot.row}`, d]));
  for (let row = 0; row < ROWS; row++) {
    const rect0 = slotRect(0, row);
    // cubby cells: alternating tinted backs + dividers, so no shelf
    // space reads as empty gallery wall
    for (let col = 0; col < COLS; col++) {
      const rect = slotRect(col, row);
      ctx.fillStyle = (col + row) % 2
        ? 'rgba(255,226,170,0.075)' : 'rgba(120,180,255,0.055)';
      rr(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 18, 9); ctx.fill();
      ctx.strokeStyle = 'rgba(255,226,170,0.13)'; ctx.lineWidth = 1.2; ctx.stroke();
      // tiny stacked books / coins tucked at the cell edge (clutter)
      const crand = rng(4000 + row * 131 + col * 17);
      if (crand() < 0.72) {
        const bx = rect.x + (crand() < 0.5 ? 5 : rect.w - 17);
        for (let b = 0; b < 3; b++) {
          ctx.fillStyle = scene.palette[Math.floor(crand() * scene.palette.length)];
          rr(ctx, bx, rect.base - 6 - b * 6, 12 - b * 1.6, 5, 1.6); ctx.fill();
        }
      }
      if (crand() < 0.5) {
        ctx.fillStyle = 'rgba(255,209,102,0.8)';
        ellipse(ctx, rect.x + 9 + crand() * (rect.w - 18), rect.base - 3, 3.4, 2); ctx.fill();
      }
    }
    for (let col = 0; col < COLS; col++) {
      const rect = slotRect(col, row);
      const slot = slots[row * COLS + col];
      const diff = diffBySlot.get(`${col},${row}`);
      const item = side === 1 && diff ? diff.twin : slot;
      if (item.filled) drawCurio(ctx, item, rect.cx, rect.base);
      else if (side === 1 && diff) {
        // a faint dust outline where the missing curio stood
        ctx.strokeStyle = 'rgba(255,240,200,0.16)'; ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]); rr(ctx, rect.cx - 15, rect.base - 40, 30, 40, 6);
        ctx.stroke(); ctx.setLineDash([]);
      }
    }
    // shelf board with brass edge
    const sy = rect0.base + 3;
    ctx.fillStyle = scene.wood; ctx.fillRect(24, sy, PANEL.w - 48, 11);
    ctx.fillStyle = scene.trim; ctx.fillRect(24, sy, PANEL.w - 48, 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(24, sy + 11, PANEL.w - 48, 5);
    // little brass label plates under a few slots (pure clutter detail)
    const rand = rng(1234 + row * 77);
    ctx.fillStyle = 'rgba(232,179,75,0.75)';
    for (let col = 0; col < COLS; col++) {
      if (rand() < 0.55) {
        const rect = slotRect(col, row);
        rr(ctx, rect.cx - 11, sy + 3.4, 22, 4.6, 2); ctx.fill();
      }
    }
  }
  // painterly finish: deterministic grain + vignette over the whole cabinet
  const grain = rng(20261216);
  ctx.fillStyle = 'rgba(255,244,214,0.05)';
  for (let i = 0; i < 420; i++) {
    ctx.fillRect(grain() * PANEL.w, grain() * PANEL.h, 1.7, 1.7);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let i = 0; i < 300; i++) {
    ctx.fillRect(grain() * PANEL.w, grain() * PANEL.h, 1.7, 1.7);
  }
  const vig = ctx.createRadialGradient(
    PANEL.w / 2, PANEL.h / 2, PANEL.h * 0.42, PANEL.w / 2, PANEL.h / 2, PANEL.h * 0.86);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(5,2,10,0.34)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  ctx.restore();
  // panel label
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,6,4,0.55)';
  rr(ctx, PANEL.w / 2 - 62, 8, 124, 24, 12); ctx.fill();
  ctx.fillStyle = scene.trim;
  ctx.fillText(side === 0 ? 'ORIGINAL' : 'TWIN', PANEL.w / 2, 25);
  // found markers on both panels
  const found = state.found || new Set();
  for (const d of diffs) {
    if (!found.has(d.id)) continue;
    const pop = state.pop && state.pop.id === d.id
      ? 1 + 0.35 * Math.max(0, 1 - state.pop.age * 3) : 1;
    ctx.save();
    ctx.translate(d.x, d.y); ctx.scale(pop, pop);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4;
    ctx.shadowColor = 'rgba(255,190,60,0.9)'; ctx.shadowBlur = 9;
    ellipse(ctx, 0, 0, 27, 27); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffd166'; ellipse(ctx, 19, -19, 10, 10); ctx.fill();
    ctx.strokeStyle = '#4a2c00'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(14.5, -19); ctx.lineTo(17.6, -15.8);
    ctx.lineTo(24, -23); ctx.stroke();
    ctx.restore();
  }
  // hint ring
  if (state.hintId != null) {
    const d = diffs[state.hintId];
    if (d && !found.has(d.id)) {
      const pulse = 34 + Math.sin((state.time || 0) * 5) * 5;
      ctx.strokeStyle = '#7bf1d3'; ctx.lineWidth = 3;
      ctx.setLineDash([7, 6]);
      ellipse(ctx, d.x, d.y, pulse, pulse); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // wrong-click flash (only on the panel that was clicked)
  if (state.wrong && state.wrong.side === side) {
    const { x, y } = state.wrong;
    ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 11); ctx.lineTo(x + 11, y + 11);
    ctx.moveTo(x + 11, y - 11); ctx.lineTo(x - 11, y + 11);
    ctx.stroke();
  }
  ctx.restore();
}

// Twin lens: a circular 1.8x magnifier on each panel at the same spot.
export function drawLens(ctx, built, lx, ly, state) {
  for (const px of [PANEL.leftX, PANEL.rightX]) {
    const side = px === PANEL.leftX ? 0 : 1;
    ctx.save();
    ellipse(ctx, px + lx, PANEL.y + ly, 86, 86); ctx.clip();
    ctx.translate(px + lx, PANEL.y + ly);
    ctx.scale(1.8, 1.8);
    ctx.translate(-lx, -ly);
    drawPanel(ctx, built, side, 0, 0, state);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10;
    ellipse(ctx, px + lx, PANEL.y + ly, 86, 86); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 1.6;
    ellipse(ctx, px + lx, PANEL.y + ly, 78, 78); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 14px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('1.8x', px + lx, PANEL.y + ly + 104);
    ctx.restore();
  }
}
