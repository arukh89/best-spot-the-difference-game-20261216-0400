// paint-kit.js — bright painterly helpers for Valley Twins.
// Every helper is deterministic: the same seed paints the same panel, so
// the two twins differ ONLY where a registered difference is drawn.

export const PW = 588, PH = 452;

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PH);
  for (const [p, c] of stops) g.addColorStop(p, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PW, PH);
}

export function sun(ctx, x, y, r, core = '#fff3b0', halo = 'rgba(255,214,110,.55)') {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.2);
  g.addColorStop(0, halo); g.addColorStop(1, 'rgba(255,214,110,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, 7); ctx.fill();
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}

export function cloud(ctx, x, y, s, color = 'rgba(255,255,255,.92)') {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 19], [30, 7, 20], [-12, -10, 18], [16, -8, 16]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.58 * s, 0, 0, 7);
    ctx.fill();
  }
}

// A rolling hill / mountain silhouette from a seeded ridge line.
export function ridge(ctx, seed, baseY, amp, color, snow = false) {
  const r = rng(seed);
  const pts = [];
  for (let x = -20; x <= PW + 20; x += 36) pts.push([x, baseY - r() * amp]);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-20, PH);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(PW + 20, PH);
  ctx.closePath(); ctx.fill();
  if (snow) {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i];
      if (y < pts[i - 1][1] && y < pts[i + 1][1]) {
        ctx.beginPath();
        ctx.moveTo(x - 17, y + 20); ctx.lineTo(x, y); ctx.lineTo(x + 17, y + 20);
        ctx.lineTo(x + 6, y + 13); ctx.lineTo(x, y + 19); ctx.lineTo(x - 7, y + 12);
        ctx.closePath(); ctx.fill();
      }
    }
  }
  return pts;
}

// Painterly dabs: short translucent strokes scattered in a band.
export function dabs(ctx, seed, colors, n, y0, y1, size = 7) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = 0.16 + r() * 0.3;
    ctx.fillStyle = colors[(r() * colors.length) | 0];
    const x = r() * PW, y = y0 + r() * (y1 - y0);
    ctx.beginPath();
    ctx.ellipse(x, y, size * (0.6 + r()), size * 0.36, (r() - 0.5) * 0.7, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function grain(ctx, seed) {
  const r = rng(seed);
  for (let i = 0; i < 900; i++) {
    ctx.globalAlpha = 0.05 + r() * 0.07;
    ctx.fillStyle = r() > 0.5 ? '#ffffff' : '#3a2c18';
    ctx.fillRect(r() * PW, r() * PH, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
  const v = ctx.createRadialGradient(PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PH * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(43,26,8,.20)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PW, PH);
}

export function tree(ctx, x, y, s, leaf, trunk = '#7a4a26') {
  ctx.fillStyle = trunk;
  ctx.fillRect(x - 3 * s, y - 26 * s, 6 * s, 28 * s);
  ctx.fillStyle = leaf;
  for (const [dx, dy, r] of [[0, -44, 24], [-18, -30, 17], [18, -30, 17], [0, -26, 19]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,.20)';
  ctx.beginPath(); ctx.arc(x - 8 * s, y - 50 * s, 11 * s, 0, 7); ctx.fill();
}

export function pine(ctx, x, y, s, color = '#2e7d5b') {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 3 * s, y - 14 * s, 6 * s, 16 * s);
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s, top = y - (58 - i * 16) * s;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, top + 26 * s); ctx.lineTo(x, top); ctx.lineTo(x + w / 2, top + 26 * s);
    ctx.closePath(); ctx.fill();
  }
}

export function house(ctx, x, y, w, h, wall, roof) {
  ctx.fillStyle = wall;
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 8, y - h); ctx.lineTo(x, y - h - w * 0.42); ctx.lineTo(x + w / 2 + 8, y - h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  const cols = Math.max(2, Math.round(w / 26));
  for (let i = 0; i < cols; i++) {
    ctx.fillRect(x - w / 2 + 8 + i * ((w - 16) / cols), y - h + 12, 11, 14);
    if (h > 52) ctx.fillRect(x - w / 2 + 8 + i * ((w - 16) / cols), y - h + 38, 11, 14);
  }
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(x - 7, y - 24, 14, 24);
}

export function boat(ctx, x, y, s, hull, sail) {
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(x - 30 * s, y); ctx.lineTo(x + 30 * s, y);
  ctx.lineTo(x + 19 * s, y + 13 * s); ctx.lineTo(x - 19 * s, y + 13 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 46 * s); ctx.stroke();
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(x + 3 * s, y - 44 * s); ctx.lineTo(x + 3 * s, y - 4 * s); ctx.lineTo(x + 26 * s, y - 4 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.beginPath();
  ctx.moveTo(x - 3 * s, y - 40 * s); ctx.lineTo(x - 3 * s, y - 4 * s); ctx.lineTo(x - 20 * s, y - 4 * s);
  ctx.closePath(); ctx.fill();
}

export function flower(ctx, x, y, s, petal, center = '#ffd23f') {
  ctx.strokeStyle = '#3f8f4f'; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 14 * s); ctx.stroke();
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 7 * s, y - 18 * s + Math.sin(a) * 7 * s, 6 * s, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = center;
  ctx.beginPath(); ctx.arc(x, y - 18 * s, 4.6 * s, 0, 7); ctx.fill();
}

export function bird(ctx, x, y, s, color = '#35506e') {
  ctx.strokeStyle = color; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y);
  ctx.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  ctx.stroke();
}

export function lamp(ctx, x, y, s, glow = '#ffd98a') {
  ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 52 * s); ctx.stroke();
  const g = ctx.createRadialGradient(x, y - 58 * s, 2, x, y - 58 * s, 26 * s);
  g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,217,138,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y - 58 * s, 26 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff2c4';
  ctx.beginPath(); ctx.arc(x, y - 58 * s, 8 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a3520';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y - 64 * s); ctx.lineTo(x, y - 76 * s); ctx.lineTo(x + 11 * s, y - 64 * s);
  ctx.closePath(); ctx.fill();
}

export function rock(ctx, x, y, s, color = '#9aa5ad') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 22 * s, y); ctx.lineTo(x - 12 * s, y - 16 * s);
  ctx.lineTo(x + 4 * s, y - 22 * s); ctx.lineTo(x + 20 * s, y - 9 * s);
  ctx.lineTo(x + 24 * s, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y - 16 * s); ctx.lineTo(x + 4 * s, y - 22 * s);
  ctx.lineTo(x + 8 * s, y - 8 * s); ctx.lineTo(x - 4 * s, y - 6 * s);
  ctx.closePath(); ctx.fill();
}

// Small registered-difference objects. Drawn inside a clip circle by the
// scene painter, so a variant can never leak pixels outside its radius.
export function diffObject(ctx, kind, x, y, s, color, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.translate(-x, -y);
  if (kind === 'flower') flower(ctx, x, y + 16 * s, s, color);
  else if (kind === 'bird') bird(ctx, x, y, s * 1.15, color);
  else if (kind === 'boat') boat(ctx, x, y + 8 * s, s, color, '#ffffff');
  else if (kind === 'tree') tree(ctx, x, y + 30 * s, s, color);
  else if (kind === 'pine') pine(ctx, x, y + 30 * s, s, color);
  else if (kind === 'house') house(ctx, x, y + 26 * s, 52 * s, 46 * s, '#fff6e0', color);
  else if (kind === 'lamp') lamp(ctx, x, y + 34 * s, s, color);
  else if (kind === 'rock') rock(ctx, x, y + 14 * s, s, color);
  else if (kind === 'sun') sun(ctx, x, y, 17 * s, color);
  else if (kind === 'cloud') cloud(ctx, x, y, s, color);
  else if (kind === 'kite') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - 26 * s); ctx.lineTo(x + 18 * s, y); ctx.lineTo(x, y + 30 * s); ctx.lineTo(x - 18 * s, y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,20,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + 30 * s);
    ctx.quadraticCurveTo(x + 12 * s, y + 44 * s, x - 4 * s, y + 56 * s); ctx.stroke();
  } else if (kind === 'balloon') {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y - 12 * s, 19 * s, 24 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.beginPath(); ctx.ellipse(x - 7 * s, y - 20 * s, 6 * s, 10 * s, -0.4, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,20,.8)'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x - 8 * s, y + 10 * s); ctx.lineTo(x - 6 * s, y + 24 * s);
    ctx.moveTo(x + 8 * s, y + 10 * s); ctx.lineTo(x + 6 * s, y + 24 * s);
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x - 8 * s, y + 24 * s, 16 * s, 11 * s);
  } else if (kind === 'fish') {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, 24 * s, 12 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 20 * s, y); ctx.lineTo(x + 36 * s, y - 12 * s); ctx.lineTo(x + 36 * s, y + 12 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#17324a';
    ctx.beginPath(); ctx.arc(x - 13 * s, y - 3 * s, 3 * s, 0, 7); ctx.fill();
  } else if (kind === 'turtle') {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, 25 * s, 16 * s, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(x - 25 * s, y - 2 * s, 50 * s, 5 * s);
    ctx.beginPath(); ctx.arc(x - 29 * s, y - 4 * s, 7 * s, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.ellipse(x - 4 * s, y - 9 * s, 12 * s, 6 * s, -0.2, 0, 7); ctx.fill();
  } else if (kind === 'cactus') {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y - 16 * s, 10 * s, 26 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - 17 * s, y - 22 * s, 6 * s, 13 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 17 * s, y - 28 * s, 6 * s, 15 * s, 0, 0, 7); ctx.fill();
    flower(ctx, x, y - 40 * s, 0.55 * s, '#ff7d9c');
  } else if (kind === 'umbrella') {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, 30 * s, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.arc(x, y, 30 * s, Math.PI * 1.25, Math.PI * 1.5); ctx.lineTo(x, y); ctx.fill();
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3.4 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 34 * s); ctx.stroke();
  } else if (kind === 'flag') {
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3.6 * s;
    ctx.beginPath(); ctx.moveTo(x - 14 * s, y + 34 * s); ctx.lineTo(x - 14 * s, y - 34 * s); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 14 * s, y - 34 * s);
    ctx.quadraticCurveTo(x + 8 * s, y - 40 * s, x + 30 * s, y - 30 * s);
    ctx.quadraticCurveTo(x + 8 * s, y - 20 * s, x - 14 * s, y - 14 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
