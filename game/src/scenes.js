// Pocket Curio Cabinets — scene registry.
// Six dense cabinets, each a 4x8 shelf grid of small curios. A difference
// always lives in one shelf slot and changes exactly one thing about the
// curio sitting there, so every hunt is fair: the twin cabinet differs
// only where a difference is registered below.

export const COLS = 8;
export const ROWS = 4;
export const PANEL = { w: 576, h: 500, y: 92, leftX: 36, rightX: 668 };

// Deterministic RNG so both panels (and every screenshot) agree byte for byte.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const KINDS = ['jar', 'bottle', 'book', 'clock', 'plant', 'cup', 'shell', 'key',
  'orb', 'box', 'candle', 'boat', 'star', 'mushroom', 'teapot', 'gear'];

export const SCENES = [
  {
    name: "Clockmaker's Cabinet", level: 'Warm-up', diffs: 7, time: 150,
    wall: ['#3b2a4a', '#241a33'], wood: '#6b4226', woodDark: '#4a2c17',
    trim: '#e8b34b', glow: '#ffd98a',
    palette: ['#e8b34b', '#2ec4b6', '#e4572e', '#f2e8cf', '#7fb069', '#c1666b'],
    kinds: ['clock', 'gear', 'key', 'jar', 'candle', 'book', 'orb', 'box'],
  },
  {
    name: "Botanist's Cabinet", level: 'Easy', diffs: 8, time: 150,
    wall: ['#1e4034', '#12261e'], wood: '#5d4037', woodDark: '#3e2723',
    trim: '#d9c27a', glow: '#fff3b0',
    palette: ['#7fb069', '#f2e8cf', '#e9c46a', '#2a9d8f', '#e76f51', '#a7c957'],
    kinds: ['plant', 'mushroom', 'jar', 'bottle', 'book', 'cup', 'shell', 'box'],
  },
  {
    name: "Toymaker's Cabinet", level: 'Medium', diffs: 9, time: 165,
    wall: ['#27356b', '#161f42'], wood: '#7a4a21', woodDark: '#54300f',
    trim: '#ffd166', glow: '#ffe8a3',
    palette: ['#ef476f', '#ffd166', '#06d6a0', '#4cc9f0', '#f78c6b', '#c77dff'],
    kinds: ['boat', 'star', 'orb', 'box', 'cup', 'clock', 'key', 'candle'],
  },
  {
    name: "Baker's Pantry", level: 'Tricky', diffs: 10, time: 165,
    wall: ['#5a3428', '#38201a'], wood: '#8a5a33', woodDark: '#5f3c1e',
    trim: '#f4d58d', glow: '#ffdf9e',
    palette: ['#f4d58d', '#e07a5f', '#81b29a', '#f2cc8f', '#bc6c25', '#fefae0'],
    kinds: ['teapot', 'cup', 'jar', 'bottle', 'box', 'candle', 'book', 'plant'],
  },
  {
    name: "Seafarer's Cabinet", level: 'Hard', diffs: 11, time: 180,
    wall: ['#123a52', '#0a2436'], wood: '#5b3a29', woodDark: '#3d2517',
    trim: '#e9c46a', glow: '#ffe5b4',
    palette: ['#e9c46a', '#2a9d8f', '#e76f51', '#f4f1de', '#457b9d', '#e5989b'],
    kinds: ['shell', 'boat', 'bottle', 'key', 'orb', 'star', 'jar', 'clock'],
  },
  {
    name: "Astronomer's Cabinet", level: 'Expert', diffs: 12, time: 180,
    wall: ['#2b2350', '#171233'], wood: '#4e342e', woodDark: '#33201c',
    trim: '#f0c75e', glow: '#fff0b3',
    palette: ['#f0c75e', '#8ecae6', '#e07a5f', '#cdb4db', '#90e0a8', '#f4f1de'],
    kinds: ['star', 'orb', 'clock', 'gear', 'bottle', 'book', 'candle', 'key'],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs, 0); // 57

// Slot geometry inside one panel (panel-local coordinates).
export function slotRect(col, row) {
  const innerX = 34, innerY = 46, innerW = PANEL.w - 68, rowH = 106;
  const slotW = innerW / COLS;
  return {
    x: innerX + col * slotW, y: innerY + row * rowH,
    w: slotW, h: rowH, cx: innerX + col * slotW + slotW / 2,
    base: innerY + row * rowH + rowH - 14,
  };
}

// Build the shelf contents for a scene: one curio per slot, ~88% filled,
// plus the registered differences. Pure function of the scene index.
export function buildScene(index) {
  const scene = SCENES[index];
  const rand = rng(0x9e3779b9 ^ (index * 2654435761));
  const slots = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const filled = rand() < 0.97;
      let kind = scene.kinds[Math.floor(rand() * scene.kinds.length)];
      const left = slots[slots.length - 1];
      if (left && left.row === row && left.kind === kind) {
        kind = scene.kinds[(scene.kinds.indexOf(kind) + 3) % scene.kinds.length];
      }
      slots.push({
        col, row, filled, kind,
        color: scene.palette[Math.floor(rand() * scene.palette.length)],
        accent: scene.palette[Math.floor(rand() * scene.palette.length)],
        scale: 1.08 + rand() * 0.34,
        flip: rand() < 0.5 ? 1 : -1,
        detail: Math.floor(rand() * 3), // 0 plain, 1 stripe, 2 dots
      });
    }
  }
  // Choose difference slots spread across the cabinet, never neighbours.
  const order = slots.map((s, i) => i).filter((i) => slots[i].filled);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const picked = [];
  for (const i of order) {
    if (picked.length >= scene.diffs) break;
    const s = slots[i];
    if (picked.some((p) => Math.abs(p.col - s.col) + Math.abs(p.row - s.row) < 2)) continue;
    picked.push(s);
  }
  const changes = ['recolor', 'missing', 'shrink', 'detail', 'swap', 'shift'];
  const detailKinds = ['jar', 'bottle', 'plant', 'cup', 'candle', 'teapot'];
  const diffs = picked.map((slot, n) => {
    let change = changes[(n + index) % changes.length];
    // a pattern change must be visible: kinds that paint no pattern
    // fall back to a colour change instead of an invisible difference
    if (change === 'detail' && !detailKinds.includes(slot.kind)) change = 'recolor';
    const rect = slotRect(slot.col, slot.row);
    const far = scene.palette.find((c) => c !== slot.color && c !== slot.accent)
      || scene.palette[0];
    const twin = { ...slot };
    let label = '';
    if (change === 'recolor') { twin.color = far; label = `${slot.kind} changed colour`; }
    if (change === 'missing') { twin.filled = false; label = `${slot.kind} is missing`; }
    if (change === 'shrink') { twin.scale = slot.scale * 0.62; label = `${slot.kind} shrank`; }
    if (change === 'detail') { twin.detail = (slot.detail + 1) % 3; label = `${slot.kind} pattern changed`; }
    if (change === 'swap') {
      twin.kind = KINDS.find((k) => k !== slot.kind && scene.kinds.includes(k)) || 'orb';
      label = `${slot.kind} became a ${twin.kind}`;
    }
    if (change === 'shift') { twin.flip = -slot.flip; twin.shiftX = 13; label = `${slot.kind} slid sideways`; }
    return {
      id: n, slot, twin, change, label,
      x: rect.cx, y: rect.base - 30, r: 34,
      obvious: change === 'recolor' || change === 'missing' || change === 'swap',
    };
  });
  return { scene, slots, diffs };
}
