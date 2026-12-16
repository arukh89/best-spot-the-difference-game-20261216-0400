// scenes.js — six painterly places, each dense with small things.
// A scene is a painted backdrop plus a field of object slots. The twin
// panel repaints the same backdrop and slots; registered differences
// change exactly one slot each, clipped inside its radius.

import { rng, wash, blob, dabs, grain, paintObject, PW, PH } from './paint-kit.js';

export const DIFF_R = 38; // registered containment radius, panel pixels

const KINDS = ['recoloured', 'removed', 'resized', 'flipped', 'moved', 'added'];

export const SCENES = [
  {
    name: "Rainy Bookshop", sub: 'Easy', diffs: 7, seed: 1103,
    types: ['book', 'book', 'jar', 'cup', 'teapot', 'mushroom'],
    colors: ['#b84a39', '#3e6b8a', '#c98a2d', '#5d7a4a', '#7a4a72', '#a8642f', '#46617a'],
    alt: '#2e8a7a',
  },
  {
    name: 'Coral Reef Nook', sub: 'Easy', diffs: 8, seed: 2207,
    types: ['fish', 'coral', 'shell', 'star', 'fish', 'coral'],
    colors: ['#e8734a', '#e8a13c', '#d65a7a', '#3fa8a0', '#f2d06b', '#b85a9e', '#5a9ec9'],
    alt: '#7ac74f',
  },
  {
    name: 'Mountain Tea Garden', sub: 'Medium', diffs: 9, seed: 3313,
    types: ['shrub', 'flower', 'bird', 'cup', 'mushroom', 'shrub'],
    colors: ['#5d8a3c', '#7aa84f', '#e87a9e', '#f2b84b', '#c95a4a', '#8ab86b', '#d98ab8'],
    alt: '#4a7ac9',
  },
  {
    name: 'Spice Bazaar', sub: 'Medium', diffs: 10, seed: 4421,
    types: ['jar', 'crate', 'teapot', 'cup', 'jar', 'flower'],
    colors: ['#c96a2d', '#a83a2e', '#d9a441', '#7a8a3c', '#8a4a6b', '#b85a2e', '#c98a5a'],
    alt: '#3a7a8a',
  },
  {
    name: 'Snowy Pine Village', sub: 'Hard', diffs: 11, seed: 5531,
    types: ['pine', 'house', 'pine', 'bird', 'star', 'mushroom'],
    colors: ['#2e5a44', '#3a6b52', '#b84a39', '#c98a2d', '#5a7a9e', '#7a4a3a', '#466b5a'],
    alt: '#d95a7a',
  },
  {
    name: 'Autumn Orchard', sub: 'Expert', diffs: 12, seed: 6641,
    types: ['apple', 'crate', 'bird', 'flower', 'mushroom', 'apple'],
    colors: ['#c93a2e', '#d98a2d', '#a8642f', '#b85a3c', '#8a6b3c', '#d95a4a', '#7a8a3c'],
    alt: '#5a4a9e',
  },
];

// Backdrops: layered washes, silhouettes, warm light, dense dabs.
// Painted identically for both panels (seeded), so they never leak a diff.
function backdrop(ctx, idx) {
  const r = rng(SCENES[idx].seed * 7 + 1);
  if (idx === 0) { // bookshop: warm wall, shelf bands, window glow
    wash(ctx, [[0, '#4a3226'], [.55, '#5d4030'], [1, '#3a281e']]);
    blob(ctx, 470, 90, 150, 110, '#f2c98a', .35, r);
    blob(ctx, 90, 380, 170, 90, '#2e1e14', .5, r);
    for (let i = 0; i < 6; i++) {
      const y = 66 + i * 66;
      ctx.fillStyle = 'rgba(30,18,10,.55)'; ctx.fillRect(0, y + 30, PW, 9);
      ctx.fillStyle = 'rgba(255,205,140,.16)'; ctx.fillRect(0, y + 28, PW, 3);
    }
    dabs(ctx, 91, ['#8a5a3a', '#c98a5a', '#5d4030', '#e8b87a'], 700, 0, PH, 7);
  } else if (idx === 1) { // reef: deep water, light rays, sandy floor, rocks
    wash(ctx, [[0, '#1d5a74'], [.5, '#17506b'], [1, '#0f3a52']]);
    for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.globalAlpha = .10; ctx.fillStyle = '#bfeaf2';
      ctx.beginPath();
      const x = 60 + i * 120;
      ctx.moveTo(x, 0); ctx.lineTo(x + 46, 0); ctx.lineTo(x + 110, PH); ctx.lineTo(x + 20, PH);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    blob(ctx, 80, 430, 220, 70, '#d9c08a', .8, r);
    blob(ctx, 520, 440, 230, 76, '#cbb27e', .8, r);
    blob(ctx, 300, 452, 260, 60, '#e2cc96', .7, r);
    for (let i = 0; i < 14; i++) blob(ctx, r() * PW, 330 + r() * 110, 34 + r() * 40, 22 + r() * 26, '#3a5a66', .55, r);
    dabs(ctx, 92, ['#7ac9d9', '#3a8aa8', '#bfeaf2', '#2e6b84'], 800, 0, PH, 5);
  } else if (idx === 2) { // tea garden: misty peaks, terrace bands
    wash(ctx, [[0, '#9ec4ae'], [.45, '#6f9e7e'], [1, '#47755a']]);
    blob(ctx, 480, 66, 130, 80, '#fff2cf', .55, r);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = `rgba(70,110,90,${.35 + i * .14})`;
      ctx.beginPath();
      ctx.moveTo(0, 120 + i * 26);
      for (let x = 0; x <= PW; x += 74) ctx.lineTo(x, 92 + i * 26 + ((x * (i + 3)) % 53));
      ctx.lineTo(PW, 190 + i * 26); ctx.lineTo(0, 190 + i * 26); ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 6; i++) {
      const y = 208 + i * 42;
      ctx.fillStyle = i % 2 ? 'rgba(93,138,60,.55)' : 'rgba(122,168,79,.55)';
      ctx.beginPath(); ctx.ellipse(PW / 2, y + 30, PW * .62, 34, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(240,255,220,.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(PW / 2, y + 30, PW * .62, 34, 0, .15, Math.PI - .15); ctx.stroke();
    }
    dabs(ctx, 93, ['#a8cc8a', '#5d8a3c', '#e8f2cf', '#7aa84f'], 850, 120, PH, 6);
  } else if (idx === 3) { // bazaar: dusk wall, awning stripes, stall counters
    wash(ctx, [[0, '#6b3a2e'], [.5, '#7a4636'], [1, '#4a2a20']]);
    blob(ctx, 110, 70, 160, 90, '#f2b87a', .4, r);
    for (let i = 0; i < 3; i++) {
      const y = 34 + i * 138;
      for (let x = -20; x < PW + 20; x += 44) {
        ctx.fillStyle = ((x / 44 + i) % 2 + 2) % 2 ? 'rgba(168,58,46,.75)' : 'rgba(242,220,180,.75)';
        ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x + 44, y); ctx.lineTo(x + 36, y + 34); ctx.lineTo(x + 8, y + 34);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(40,22,14,.6)'; ctx.fillRect(0, y + 104, PW, 12);
    }
    dabs(ctx, 94, ['#c98a5a', '#8a4a3a', '#f2c98a', '#5d3226'], 750, 0, PH, 7);
  } else if (idx === 4) { // snow village: pale sky, hills, falling snow dabs
    wash(ctx, [[0, '#a8c4dd'], [.5, '#c9dcee'], [1, '#eef4fa']]);
    blob(ctx, 90, 64, 110, 70, '#fff2cf', .6, r);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['rgba(150,180,210,.6)', 'rgba(190,214,235,.75)', 'rgba(240,247,252,.95)'][i];
      ctx.beginPath(); ctx.ellipse(PW / 2 + (i - 1) * 130, 300 + i * 78, PW * .66, 105, 0, 0, 7); ctx.fill();
    }
    for (let i = 0; i < 16; i++) blob(ctx, r() * PW, 130 + r() * 90, 26 + r() * 30, 40 + r() * 30, '#3a5a52', .5, r);
    dabs(ctx, 95, ['#ffffff', '#d9e8f5', '#a8c4dd'], 900, 0, PH, 4);
  } else { // orchard: amber sky, tree canopy blobs, grass rows
    wash(ctx, [[0, '#e8b87a'], [.42, '#d98a5a'], [.62, '#a86b3c'], [1, '#6b7a3c']]);
    blob(ctx, 500, 70, 130, 84, '#fff0c0', .65, r);
    for (let i = 0; i < 22; i++) {
      blob(ctx, r() * PW, 60 + r() * 190, 44 + r() * 52, 34 + r() * 40,
        ['#b85a2e', '#c9762d', '#9e6b2e', '#7a8a3c'][i % 4], .5, r);
    }
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(93,110,52,.6)' : 'rgba(122,138,60,.6)';
      ctx.beginPath(); ctx.ellipse(PW / 2, 300 + i * 40, PW * .64, 30, 0, 0, 7); ctx.fill();
    }
    dabs(ctx, 96, ['#e8a85a', '#8a9e4f', '#c9762d', '#f2d9a0'], 850, 40, PH, 6);
  }
  // Warm light pool, same on both panels.
  const lg = ctx.createRadialGradient(PW * .72, PH * .16, 30, PW * .72, PH * .16, 420);
  lg.addColorStop(0, 'rgba(255,214,150,.28)');
  lg.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, PW, PH);
}

// Slot field: jittered grid, dense everywhere, deterministic per scene.
export function buildScene(idx) {
  const sc = SCENES[idx];
  const r = rng(sc.seed);
  const cols = 8, rows = 6, slots = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = 44 + col * 71.5 + (r() - .5) * 26;
      const y = 48 + row * 71 + (r() - .5) * 24;
      slots.push({
        x, y,
        s: 19 + r() * 7,
        type: sc.types[(r() * sc.types.length) | 0],
        color: sc.colors[(r() * sc.colors.length) | 0],
        flip: r() > .72,
      });
    }
  }
  // Pick diff slots spread across the panel (greedy farthest-point).
  const order = slots.map((_, i) => i).sort(() => r() - .5);
  const picked = [order[0]];
  while (picked.length < sc.diffs) {
    let best = -1, bestD = -1;
    for (const i of order) {
      if (picked.includes(i)) continue;
      const d = Math.min(...picked.map(j =>
        (slots[i].x - slots[j].x) ** 2 + (slots[i].y - slots[j].y) ** 2));
      if (d > bestD) { bestD = d; best = i; }
    }
    picked.push(best);
  }
  const SYMMETRIC = new Set(['jar', 'star', 'mushroom', 'pine', 'crate', 'shell']);
  const diffs = picked.map((slotIdx, i) => {
    const kind = KINDS[i % KINDS.length];
    // A flipped symmetric object would be invisible; give it a bird instead.
    if (kind === 'flipped' && SYMMETRIC.has(slots[slotIdx].type)) {
      slots[slotIdx].type = 'bird';
    }
    return {
      slot: slotIdx,
      x: slots[slotIdx].x, y: slots[slotIdx].y, r: DIFF_R, kind,
    };
  });
  return { slots, diffs };
}

// Paint one panel. side 0 = original, side 1 = twin with diffs applied.
// Each diff slot is clipped to its registered radius on the twin side,
// and the original slot is clipped the same way, so nothing outside the
// radius can differ between panels.
export function paintPanel(ctx, idx, side, built) {
  const sc = SCENES[idx];
  backdrop(ctx, idx);
  // Filler layer: a second, smaller crowd of objects between the slots,
  // seeded identically for both panels so it can never leak a difference.
  const fr = rng(sc.seed * 13 + 5);
  for (let i = 0; i < 84; i++) {
    paintObject(ctx, sc.types[(fr() * sc.types.length) | 0],
      26 + fr() * (PW - 52), 30 + fr() * (PH - 60), 8 + fr() * 5,
      sc.colors[(fr() * sc.colors.length) | 0], fr() > .6);
  }
  const diffBySlot = new Map(built.diffs.map(d => [d.slot, d]));
  built.slots.forEach((slot, i) => {
    const d = diffBySlot.get(i);
    ctx.save();
    if (d) {
      ctx.beginPath(); ctx.arc(slot.x, slot.y, DIFF_R, 0, 7); ctx.clip();
    }
    if (!d || side === 0) {
      if (!(d && d.kind === 'added' && side === 0)) {
        paintObject(ctx, slot.type, slot.x, slot.y, slot.s, slot.color, slot.flip);
      }
    } else if (d.kind === 'removed') {
      // twin leaves the slot empty; backdrop dabs already fill the space
    } else if (d.kind === 'recoloured') {
      paintObject(ctx, slot.type, slot.x, slot.y, slot.s, sc.alt, slot.flip);
    } else if (d.kind === 'resized') {
      paintObject(ctx, slot.type, slot.x, slot.y + 4, slot.s * .58, slot.color, slot.flip);
    } else if (d.kind === 'flipped') {
      paintObject(ctx, slot.type, slot.x, slot.y, slot.s, slot.color, !slot.flip);
    } else if (d.kind === 'moved') {
      paintObject(ctx, slot.type, slot.x + 9, slot.y - 5, slot.s, slot.color, slot.flip);
    } else if (d.kind === 'added') {
      paintObject(ctx, slot.type, slot.x, slot.y, slot.s, slot.color, slot.flip);
    }
    ctx.restore();
  });
  grain(ctx, 4242);
}
