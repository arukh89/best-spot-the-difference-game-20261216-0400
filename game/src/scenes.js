// scenes.js — six bright painted places for Valley Twins.
// Each scene is a whole composition (sky, layered land, water or street,
// buildings, trees, small life), painted identically on both panels.
// Registered differences are drawn last inside a clip circle of radius
// DIFF_R, so changed pixels can never leak outside their radius.

import {
  PW, PH, rng, sky, sun, cloud, ridge, dabs, grain,
  tree, pine, house, boat, flower, bird, lamp, rock, diffObject,
} from './paint-kit.js';

export const DIFF_R = 38;

const D = (x, y, kind, s, a, b) => ({ x, y, kind, s, a, b });

export const SCENES = [
  {
    name: 'Morning Market Lane', sub: 'Scene 1 of 6 · Easy · 7 differences',
    time: 150, paint: paintMarket,
    diffs: [
      D(96, 92, 'kite', 1, { color: '#e84a3c' }, { color: '#2e9cca' }),
      D(470, 78, 'bird', 1.2, { color: '#35506e' }, { hide: true }),
      D(180, 210, 'house', 1, { color: '#c94f38' }, { color: '#3f8f6f' }),
      D(392, 196, 'tree', 1, { color: '#57a64b' }, { color: '#e8a13c' }),
      D(86, 348, 'flower', 1.25, { color: '#ff7d9c' }, { color: '#8a6fd6' }),
      D(300, 330, 'lamp', 1, { color: '#ffd98a' }, { hide: true }),
      D(500, 356, 'umbrella', 1, { color: '#2e9cca' }, { color: '#e84a3c', scale: 0.78 }),
    ],
  },
  {
    name: 'Coral Lagoon', sub: 'Scene 2 of 6 · Easy · 8 differences',
    time: 160, paint: paintLagoon,
    diffs: [
      D(110, 84, 'cloud', 1, { color: 'rgba(255,255,255,.95)' }, { color: 'rgba(255,205,220,.95)' }),
      D(430, 96, 'boat', 1, { color: '#c94f38' }, { color: '#2e7d9c' }),
      D(250, 170, 'bird', 1.2, { color: '#2b4a67' }, { dx: 18, color: '#2b4a67' }),
      D(90, 262, 'fish', 1, { color: '#f28c38' }, { color: '#3fa7c4' }),
      D(330, 282, 'turtle', 1, { color: '#4f9e6a' }, { hide: true }),
      D(500, 252, 'fish', 0.95, { color: '#e85d8a' }, { flip: -1, color: '#e85d8a' }),
      D(180, 382, 'flower', 1.2, { color: '#ff8fab' }, { color: '#ffd23f' }),
      D(452, 392, 'rock', 1.1, { color: '#9aa5ad' }, { color: '#c98a5a' }),
    ],
  },
  {
    name: 'Alpine Meadow', sub: 'Scene 3 of 6 · Medium · 9 differences',
    time: 170, paint: paintAlpine,
    diffs: [
      D(92, 76, 'sun', 1, { color: '#fff3b0' }, { color: '#ffb347', scale: 0.8 }),
      D(300, 92, 'balloon', 1, { color: '#e84a3c' }, { color: '#3f8f6f' }),
      D(500, 120, 'bird', 1.15, { color: '#35506e' }, { hide: true }),
      D(140, 226, 'pine', 1, { color: '#2e7d5b' }, { color: '#7ab648' }),
      D(356, 240, 'house', 0.95, { color: '#8a5a2b' }, { color: '#c94f38' }),
      D(520, 268, 'tree', 0.95, { color: '#57a64b' }, { scale: 0.72, color: '#57a64b' }),
      D(96, 376, 'flower', 1.25, { color: '#8a6fd6' }, { color: '#ff7d9c' }),
      D(282, 392, 'rock', 1.1, { color: '#9aa5ad' }, { hide: true }),
      D(470, 398, 'flag', 1, { color: '#2e9cca' }, { color: '#f2a541' }),
    ],
  },
  {
    name: 'Sunlit Harbor', sub: 'Scene 4 of 6 · Medium · 10 differences',
    time: 180, paint: paintHarbor,
    diffs: [
      D(100, 84, 'kite', 1, { color: '#f2a541' }, { color: '#e85d8a' }),
      D(330, 74, 'cloud', 0.95, { color: 'rgba(255,255,255,.95)' }, { dx: -20, color: 'rgba(255,255,255,.95)' }),
      D(512, 104, 'bird', 1.15, { color: '#35506e' }, { color: '#c94f38' }),
      D(150, 208, 'house', 1, { color: '#2e7d9c' }, { color: '#e8a13c' }),
      D(408, 200, 'tree', 1, { color: '#3f9e57' }, { hide: true }),
      D(88, 322, 'boat', 1, { color: '#3f8f6f' }, { color: '#c94f38' }),
      D(262, 348, 'boat', 0.92, { color: '#e8a13c' }, { scale: 0.74, color: '#e8a13c' }),
      D(452, 330, 'lamp', 1, { color: '#ffd98a' }, { color: '#a8e6ff' }),
      D(170, 414, 'flower', 1.15, { color: '#e84a3c' }, { color: '#ffffff' }),
      D(520, 412, 'umbrella', 0.95, { color: '#57a64b' }, { hide: true }),
    ],
  },
  {
    name: 'Bamboo Waterfall', sub: 'Scene 5 of 6 · Hard · 11 differences',
    time: 190, paint: paintWaterfall,
    diffs: [
      D(96, 88, 'bird', 1.15, { color: '#2b4a67' }, { hide: true }),
      D(452, 80, 'balloon', 0.95, { color: '#2e9cca' }, { color: '#f2a541' }),
      D(210, 150, 'tree', 0.95, { color: '#3f9e57' }, { color: '#e8a13c' }),
      D(520, 196, 'pine', 1, { color: '#2e7d5b' }, { scale: 0.74, color: '#2e7d5b' }),
      D(84, 252, 'flower', 1.2, { color: '#ffffff' }, { color: '#ff7d9c' }),
      D(330, 262, 'rock', 1.1, { color: '#8fa3ad' }, { color: '#c98a5a' }),
      D(486, 316, 'fish', 0.95, { color: '#f28c38' }, { flip: -1, color: '#f28c38' }),
      D(150, 366, 'turtle', 0.95, { color: '#4f9e6a' }, { color: '#3fa7c4' }),
      D(300, 404, 'flower', 1.15, { color: '#ffd23f' }, { hide: true }),
      D(448, 408, 'lamp', 0.95, { color: '#ffd98a' }, { hide: true }),
      D(88, 414, 'rock', 0.95, { color: '#9aa5ad' }, { dx: 16, color: '#9aa5ad' }),
    ],
  },
  {
    name: 'Golden Oasis', sub: 'Scene 6 of 6 · Hard · 12 differences',
    time: 200, paint: paintOasis,
    diffs: [
      D(104, 80, 'sun', 1, { color: '#fff3b0' }, { scale: 0.78, color: '#fff3b0' }),
      D(320, 88, 'bird', 1.15, { color: '#6b4423' }, { hide: true }),
      D(500, 110, 'kite', 0.95, { color: '#2e9cca' }, { color: '#e84a3c' }),
      D(150, 206, 'cactus', 1, { color: '#3f9e57' }, { color: '#7ab648' }),
      D(380, 220, 'house', 0.95, { color: '#c98a5a' }, { color: '#2e7d9c' }),
      D(524, 252, 'tree', 0.95, { color: '#57a64b' }, { hide: true }),
      D(92, 330, 'umbrella', 1, { color: '#e85d8a' }, { color: '#2e9cca' }),
      D(258, 352, 'boat', 0.9, { color: '#c94f38' }, { flip: -1, color: '#c94f38' }),
      D(430, 338, 'flower', 1.2, { color: '#ff7d9c' }, { color: '#ffffff' }),
      D(160, 416, 'rock', 1, { color: '#c98a5a' }, { hide: true }),
      D(340, 420, 'lamp', 0.95, { color: '#ffd98a' }, { color: '#a8e6ff' }),
      D(516, 414, 'cactus', 0.9, { color: '#3f9e57' }, { scale: 0.72, color: '#3f9e57' }),
    ],
  },
];

function scatterFlowers(ctx, seed, n, y0, y1, colors) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    flower(ctx, 14 + r() * (PW - 28), y0 + r() * (y1 - y0), 0.55 + r() * 0.5,
      colors[(r() * colors.length) | 0]);
  }
}

function scatterBirds(ctx, seed, n, y0, y1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) bird(ctx, 30 + r() * (PW - 60), y0 + r() * (y1 - y0), 0.55 + r() * 0.5);
}

function water(ctx, y0, top, bottom, seed) {
  const g = ctx.createLinearGradient(0, y0, 0, PH);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, PW, PH - y0);
  const r = rng(seed);
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = r() * PW, y = y0 + 8 + r() * (PH - y0 - 16), w = 12 + r() * 30;
    ctx.globalAlpha = 0.25 + r() * 0.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function paintMarket(ctx) {
  sky(ctx, [[0, '#8fd3f4'], [0.45, '#cdeffd'], [0.72, '#fff3cf'], [1, '#ffe3ae']]);
  sun(ctx, 508, 62, 26);
  cloud(ctx, 130, 58, 0.9); cloud(ctx, 330, 44, 0.7); cloud(ctx, 452, 118, 0.62);
  scatterBirds(ctx, 11, 7, 36, 130);
  ridge(ctx, 12, 215, 70, '#8fc7a8');
  ridge(ctx, 13, 262, 46, '#6fb98a');
  // street
  ctx.fillStyle = '#e8c184';
  ctx.beginPath();
  ctx.moveTo(0, PH); ctx.lineTo(210, 292); ctx.lineTo(392, 292); ctx.lineTo(PW, PH);
  ctx.closePath(); ctx.fill();
  dabs(ctx, 14, ['#d9a960', '#f4d79a', '#c98a5a'], 130, 300, PH, 9);
  // houses both sides of the lane
  house(ctx, 74, 300, 96, 92, '#fff1d6', '#c94f38');
  house(ctx, 168, 292, 74, 74, '#ffe3c2', '#2e7d9c');
  house(ctx, 508, 302, 100, 96, '#fff6e0', '#3f8f6f');
  house(ctx, 424, 290, 70, 70, '#ffdfba', '#e8a13c');
  // market stalls with striped awnings
  for (const [x, y, c] of [[118, 386, '#e84a3c'], [478, 390, '#2e9cca'], [216, 428, '#f2a541']]) {
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - 44, y - 34, 88, 40);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : c;
      ctx.beginPath();
      ctx.moveTo(x - 52 + i * 18, y - 34); ctx.lineTo(x - 43 + i * 18, y - 58);
      ctx.lineTo(x - 34 + i * 18, y - 34); ctx.closePath(); ctx.fill();
    }
    const r = rng(x);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = ['#f28c38', '#e84a3c', '#ffd23f', '#57a64b'][(r() * 4) | 0];
      ctx.beginPath(); ctx.arc(x - 34 + r() * 68, y - 26 + r() * 14, 6.5, 0, 7); ctx.fill();
    }
  }
  tree(ctx, 268, 306, 0.95, '#57a64b');
  tree(ctx, 356, 318, 0.8, '#7ab648');
  lamp(ctx, 196, 392, 0.9); lamp(ctx, 404, 396, 0.9);
  // bunting across the lane
  const r = rng(15);
  ctx.strokeStyle = 'rgba(90,60,30,.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(20, 168); ctx.quadraticCurveTo(PW / 2, 214, PW - 20, 160); ctx.stroke();
  for (let i = 0; i < 15; i++) {
    const t = i / 14, x = 20 + t * (PW - 40);
    const y = 168 + (214 - 168) * 2 * t * (1 - t) + (160 - 168) * t * t + 4;
    ctx.fillStyle = ['#e84a3c', '#f2a541', '#2e9cca', '#57a64b', '#e85d8a'][(r() * 5) | 0];
    ctx.beginPath();
    ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 17);
    ctx.closePath(); ctx.fill();
  }
  scatterFlowers(ctx, 16, 26, 330, 448, ['#ff7d9c', '#ffd23f', '#ffffff', '#e85d8a']);
  dabs(ctx, 17, ['#ffffff', '#ffe9a8'], 60, 20, 200, 6);
}

function paintLagoon(ctx) {
  sky(ctx, [[0, '#7fd0f2'], [0.5, '#c8f2fb'], [0.68, '#eafff2'], [1, '#b8ecd9']]);
  sun(ctx, 84, 64, 25);
  cloud(ctx, 250, 56, 0.8); cloud(ctx, 500, 130, 0.66);
  scatterBirds(ctx, 21, 8, 40, 150);
  ridge(ctx, 22, 228, 58, '#7fc9a4');
  // island palms
  for (const [x, y, s] of [[70, 252, 1], [128, 262, 0.8], [520, 258, 0.95]]) {
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 10 * s, y - 44 * s, x + 24 * s, y - 72 * s); ctx.stroke();
    ctx.strokeStyle = '#3f9e57'; ctx.lineWidth = 5 * s;
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      ctx.beginPath(); ctx.moveTo(x + 24 * s, y - 72 * s);
      ctx.quadraticCurveTo(
        x + 24 * s + Math.cos(a) * 34 * s, y - 72 * s - Math.sin(a) * 26 * s,
        x + 24 * s + Math.cos(a) * 52 * s, y - 72 * s - Math.sin(a) * 8 * s + 14 * s);
      ctx.stroke();
    }
  }
  water(ctx, 238, '#4fc3d9', '#1f7fa8', 23);
  boat(ctx, 300, 268, 0.85, '#2e7d9c', '#ffffff');
  boat(ctx, 150, 300, 0.62, '#e8a13c', '#fff6e0');
  // coral + shells + starfish in the shallows
  const r = rng(24);
  for (let i = 0; i < 34; i++) {
    const x = 16 + r() * (PW - 32), y = 300 + r() * 140;
    ctx.fillStyle = ['#ff8fab', '#f28c38', '#e85d8a', '#ffd23f', '#ffffff'][(r() * 5) | 0];
    ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.ellipse(x, y, 7 + r() * 9, 4 + r() * 5, r(), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const [x, y] of [[70, 410], [250, 428], [540, 352]]) {
    ctx.fillStyle = '#f28c38';
    ctx.save(); ctx.translate(x, y);
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath(); ctx.ellipse(0, -13, 6, 14, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  dabs(ctx, 25, ['#ffffff', '#b8f2ff'], 90, 246, PH, 7);
}

function paintAlpine(ctx) {
  sky(ctx, [[0, '#8fd3f4'], [0.55, '#d8f3fd'], [1, '#fff6d8']]);
  cloud(ctx, 190, 66, 0.85); cloud(ctx, 420, 48, 0.7);
  scatterBirds(ctx, 31, 7, 44, 140);
  ridge(ctx, 32, 232, 128, '#8fb8d8', true);
  ridge(ctx, 33, 286, 74, '#6fae8e');
  ridge(ctx, 34, 348, 44, '#7cc46a');
  // meadow
  ctx.fillStyle = '#8fd06a';
  ctx.fillRect(0, 330, PW, PH - 330);
  dabs(ctx, 35, ['#6fb84f', '#a8e07e', '#fff6b0'], 170, 322, PH, 9);
  // pine forest bands
  const r = rng(36);
  for (let i = 0; i < 22; i++) pine(ctx, 16 + r() * (PW - 32), 268 + r() * 66, 0.55 + r() * 0.55);
  house(ctx, 210, 356, 84, 70, '#fff6e0', '#8a5a2b');
  house(ctx, 470, 338, 64, 56, '#ffe9c9', '#c94f38');
  tree(ctx, 90, 366, 1, '#57a64b');
  tree(ctx, 540, 392, 0.9, '#7ab648');
  // winding path + fence
  ctx.strokeStyle = '#ecd29a'; ctx.lineWidth = 20; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(250, PH);
  ctx.quadraticCurveTo(300, 392, 238, 356); ctx.stroke();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4;
  for (let x = 24; x < PW - 10; x += 44) {
    ctx.beginPath(); ctx.moveTo(x, 420); ctx.lineTo(x, 396); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(16, 406); ctx.lineTo(PW - 16, 406); ctx.stroke();
  scatterFlowers(ctx, 37, 44, 344, 448, ['#ff7d9c', '#ffd23f', '#ffffff', '#8a6fd6', '#e85d8a']);
}

function paintHarbor(ctx) {
  sky(ctx, [[0, '#8fd8f7'], [0.5, '#d9f6fd'], [0.7, '#fff3cf'], [1, '#ffe9b8']]);
  sun(ctx, 516, 60, 25);
  cloud(ctx, 180, 52, 0.8); cloud(ctx, 430, 130, 0.6);
  scatterBirds(ctx, 41, 9, 38, 150);
  ridge(ctx, 42, 240, 66, '#8fc7a8');
  // harbor town
  const walls = ['#fff1d6', '#ffd9c2', '#d9f0ff', '#ffe9f2', '#fff6e0'];
  const roofs = ['#c94f38', '#2e7d9c', '#e8a13c', '#3f8f6f', '#8a6fd6'];
  for (let i = 0; i < 7; i++) {
    house(ctx, 52 + i * 82, 292 - (i % 2) * 12, 66, 66 + (i % 3) * 12, walls[i % 5], roofs[i % 5]);
  }
  // lighthouse
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(540, 292); ctx.lineTo(550, 196); ctx.lineTo(570, 196); ctx.lineTo(578, 292);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e84a3c';
  ctx.fillRect(545, 232, 29, 17); ctx.fillRect(548, 262, 27, 17);
  ctx.fillRect(546, 182, 28, 15);
  sun(ctx, 560, 189, 6, '#fff2c4');
  water(ctx, 292, '#55bcd8', '#20779e', 43);
  boat(ctx, 360, 330, 0.8, '#c94f38', '#ffffff');
  boat(ctx, 120, 392, 0.66, '#2e7d9c', '#fff6e0');
  boat(ctx, 500, 396, 0.6, '#e8a13c', '#ffffff');
  // dock + crates + barrels
  ctx.fillStyle = '#a9713d';
  ctx.fillRect(0, 428, PW, 24);
  ctx.fillStyle = '#8a5a2b';
  for (let x = 8; x < PW; x += 46) ctx.fillRect(x, 428, 5, 24);
  const r = rng(44);
  for (let i = 0; i < 12; i++) {
    const x = 24 + r() * (PW - 48);
    ctx.fillStyle = ['#c98a5a', '#a9713d', '#e0aa6e'][(r() * 3) | 0];
    ctx.fillRect(x, 404 + r() * 10, 22, 20);
  }
  lamp(ctx, 70, 428, 0.85); lamp(ctx, 330, 428, 0.85);
  scatterFlowers(ctx, 45, 18, 404, 446, ['#ff7d9c', '#ffd23f', '#ffffff']);
  dabs(ctx, 46, ['#ffffff', '#ffe9a8'], 70, 300, 420, 7);
}

function paintWaterfall(ctx) {
  sky(ctx, [[0, '#9fe0f5'], [0.5, '#dcf7e8'], [1, '#eaffd9']]);
  sun(ctx, 70, 58, 23);
  cloud(ctx, 300, 52, 0.75); cloud(ctx, 500, 140, 0.6);
  scatterBirds(ctx, 51, 7, 40, 130);
  ridge(ctx, 52, 220, 92, '#6fae8e');
  // cliffs
  ctx.fillStyle = '#8fa3ad';
  ctx.beginPath();
  ctx.moveTo(196, 150); ctx.lineTo(392, 150); ctx.lineTo(420, 340); ctx.lineTo(168, 340);
  ctx.closePath(); ctx.fill();
  dabs(ctx, 53, ['#7d939f', '#aebfc7', '#6f8a94'], 110, 156, 336, 11);
  // falls
  const g = ctx.createLinearGradient(0, 150, 0, 352);
  g.addColorStop(0, '#eafcff'); g.addColorStop(1, '#7fd0e8');
  ctx.fillStyle = g;
  ctx.fillRect(258, 150, 72, 202);
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const r = rng(54);
  for (let i = 0; i < 22; i++) {
    const x = 264 + r() * 60, y = 156 + r() * 150;
    ctx.globalAlpha = 0.4 + r() * 0.55;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 26 + r() * 30); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // rainbow mist
  for (const [rr, c] of [[86, 'rgba(232,74,60,.35)'], [74, 'rgba(242,165,65,.35)'],
    [62, 'rgba(255,210,63,.4)'], [50, 'rgba(87,166,75,.35)'], [38, 'rgba(46,156,202,.35)']]) {
    ctx.strokeStyle = c; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(294, 356, rr, Math.PI, 0); ctx.stroke();
  }
  water(ctx, 338, '#6fd3c9', '#2b8a9e', 55);
  // bamboo groves
  for (const bx of [36, 66, 96, 500, 532, 560]) {
    for (let i = 0; i < 4; i++) {
      const x = bx + i * 9 - 14, h = 190 + ((bx * (i + 3)) % 70);
      ctx.strokeStyle = i % 2 ? '#4f9e57' : '#6fbf6a';
      ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, 352); ctx.lineTo(x + 6, 352 - h); ctx.stroke();
      ctx.strokeStyle = '#3f8f4f'; ctx.lineWidth = 4;
      for (let j = 0; j < 5; j++) {
        const y = 352 - h + j * 34;
        ctx.beginPath(); ctx.moveTo(x + 5, y);
        ctx.quadraticCurveTo(x + 26, y - 12, x + 38, y + 2); ctx.stroke();
      }
    }
  }
  tree(ctx, 150, 330, 1, '#3f9e57');
  tree(ctx, 452, 336, 0.9, '#57a64b');
  rock(ctx, 120, 420, 1.15); rock(ctx, 500, 428, 1);
  scatterFlowers(ctx, 56, 34, 352, 448, ['#ff7d9c', '#ffffff', '#ffd23f', '#e85d8a']);
  dabs(ctx, 57, ['#ffffff', '#d9ffe9'], 80, 340, PH, 7);
}

function paintOasis(ctx) {
  sky(ctx, [[0, '#ffd98a'], [0.42, '#ffe9b8'], [0.72, '#fff3cf'], [1, '#ffe3ae']]);
  cloud(ctx, 220, 58, 0.72, 'rgba(255,250,235,.95)');
  cloud(ctx, 440, 140, 0.58, 'rgba(255,240,214,.9)');
  scatterBirds(ctx, 61, 7, 42, 140);
  // dunes
  ridge(ctx, 62, 268, 62, '#f0c078');
  ridge(ctx, 63, 322, 44, '#e8a95c');
  ctx.fillStyle = '#f4cf8e';
  ctx.fillRect(0, 330, PW, PH - 330);
  dabs(ctx, 64, ['#e0aa6e', '#ffe3ae', '#d99a4e'], 160, 250, PH, 10);
  // oasis pool
  ctx.fillStyle = '#4fc3d9';
  ctx.beginPath(); ctx.ellipse(300, 392, 168, 44, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7fd8e8';
  ctx.beginPath(); ctx.ellipse(286, 384, 128, 30, 0, 0, 7); ctx.fill();
  const r = rng(65);
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 160 + r() * 280, y = 362 + r() * 56;
    ctx.globalAlpha = 0.3 + r() * 0.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14 + r() * 24, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // palms around the pool
  for (const [x, y, s] of [[128, 372, 1], [472, 366, 0.95], [196, 338, 0.75], [412, 334, 0.7]]) {
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 12 * s, y - 52 * s, x + 28 * s, y - 84 * s); ctx.stroke();
    ctx.strokeStyle = '#3f9e57'; ctx.lineWidth = 5.5 * s;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.05 + i * 0.15);
      ctx.beginPath(); ctx.moveTo(x + 28 * s, y - 84 * s);
      ctx.quadraticCurveTo(
        x + 28 * s + Math.cos(a) * 40 * s, y - 84 * s - Math.sin(a) * 30 * s,
        x + 28 * s + Math.cos(a) * 60 * s, y - 84 * s - Math.sin(a) * 8 * s + 16 * s);
      ctx.stroke();
    }
    ctx.fillStyle = '#c98a5a';
    ctx.beginPath(); ctx.arc(x + 22 * s, y - 78 * s, 6 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 34 * s, y - 76 * s, 6 * s, 0, 7); ctx.fill();
  }
  house(ctx, 250, 316, 76, 62, '#fff3d9', '#c98a5a');
  house(ctx, 486, 306, 62, 54, '#ffe9c9', '#a9713d');
  // grass tufts + stones
  const r2 = rng(66);
  ctx.strokeStyle = '#57a64b'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (let i = 0; i < 60; i++) {
    const x = 14 + r2() * (PW - 28), y = 338 + r2() * 104;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 13);
    ctx.moveTo(x + 4, y); ctx.lineTo(x + 8, y - 15);
    ctx.stroke();
  }
  scatterFlowers(ctx, 67, 22, 350, 446, ['#ff7d9c', '#ffd23f', '#ffffff']);
}

export function paintPanel(ctx, idx, side) {
  const scene = SCENES[idx];
  ctx.clearRect(0, 0, PW, PH);
  scene.paint(ctx);
  for (const d of scene.diffs) {
    const v = side === 0 ? d.a : d.b;
    if (v.hide) continue;
    ctx.save();
    ctx.beginPath();
    ctx.arc(d.x, d.y, DIFF_R - 1.5, 0, 7); // inset: clip antialias stays inside radius
    ctx.clip();
    diffObject(ctx, d.kind, d.x + (v.dx || 0), d.y + (v.dy || 0),
      d.s * (v.scale || 1), v.color, v.flip || 1);
    ctx.restore();
  }
  grain(ctx, 900 + idx);
}
