// paint-kit.js — painterly primitives: seeded rng, layered washes, soft
// blobs, grain, and the small-object painters every scene shares.
// Everything is deterministic from a seed so both panels render identically
// except where a registered difference changes one slot.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PW = 588, PH = 452; // one panel, internal pixels

export function wash(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PH);
  for (const [p, c] of stops) g.addColorStop(p, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PW, PH);
}

// A soft painterly blob: several offset translucent ellipses, no hard edge.
export function blob(ctx, x, y, rx, ry, color, alpha, r) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const ox = (r() - 0.5) * rx * 0.7, oy = (r() - 0.5) * ry * 0.7;
    ctx.beginPath();
    ctx.ellipse(x + ox, y + oy, rx * (0.55 + r() * 0.5), ry * (0.55 + r() * 0.5), r() * 3, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

// Dense background texture: hundreds of tiny dabs so no area reads empty.
export function dabs(ctx, seed, colors, n, y0, y1, size) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * PW, y = y0 + r() * (y1 - y0);
    ctx.save();
    ctx.globalAlpha = 0.10 + r() * 0.22;
    ctx.fillStyle = colors[(r() * colors.length) | 0];
    ctx.beginPath();
    ctx.ellipse(x, y, size * (0.5 + r()), size * (0.3 + r() * 0.6), r() * 3, 0, 7);
    ctx.fill();
    ctx.restore();
  }
}

// Deterministic grain + vignette, identical on both panels (seeded once).
export function grain(ctx, seed) {
  const r = rng(seed);
  ctx.save();
  for (let i = 0; i < 2600; i++) {
    ctx.globalAlpha = 0.03 + r() * 0.06;
    ctx.fillStyle = r() > 0.5 ? '#fff6e0' : '#101018';
    ctx.fillRect(r() * PW, r() * PH, 1.6, 1.6);
  }
  const v = ctx.createRadialGradient(PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PH * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(10,6,18,0.34)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PW, PH);
  ctx.restore();
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map(v => Math.max(0, Math.min(255, Math.round(v * f))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

// Small-object painters. Each draws centred at (0,0) inside radius s,
// warm-lit from the upper left, with a soft contact shadow.
const P = {
  book(ctx, s, c) {
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-s * .62, s * .78, s * 1.24, s * .18);
    ctx.fillStyle = c; ctx.fillRect(-s * .58, -s * .85, s * 1.16, s * 1.7);
    ctx.fillStyle = shade(c, 1.35); ctx.fillRect(-s * .58, -s * .85, s * .3, s * 1.7);
    ctx.fillStyle = 'rgba(255,244,214,.85)';
    ctx.fillRect(-s * .34, -s * .55, s * .68, s * .16);
    ctx.fillRect(-s * .34, s * .28, s * .68, s * .16);
  },
  jar(ctx, s, c) {
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath(); ctx.ellipse(0, s * .85, s * .7, s * .16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-s * .45, -s * .7); ctx.lineTo(s * .45, -s * .7);
    ctx.bezierCurveTo(s * .85, -s * .2, s * .8, s * .8, 0, s * .88);
    ctx.bezierCurveTo(-s * .8, s * .8, -s * .85, -s * .2, -s * .45, -s * .7);
    ctx.fill();
    ctx.fillStyle = shade(c, 1.4);
    ctx.beginPath(); ctx.ellipse(-s * .3, -s * .1, s * .16, s * .42, .3, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a3d22'; ctx.fillRect(-s * .5, -s * .92, s, s * .24);
  },
  cup(ctx, s, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-s * .7, -s * .5); ctx.lineTo(s * .55, -s * .5);
    ctx.lineTo(s * .4, s * .75); ctx.lineTo(-s * .55, s * .75); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(c, .8); ctx.lineWidth = s * .18;
    ctx.beginPath(); ctx.arc(s * .68, s * .05, s * .34, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,210,.9)';
    ctx.beginPath(); ctx.ellipse(-s * .07, -s * .5, s * .62, s * .14, 0, 0, 7); ctx.fill();
  },
  fish(ctx, s, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-s * .95, 0);
    ctx.bezierCurveTo(-s * .3, -s * .62, s * .45, -s * .5, s * .8, 0);
    ctx.bezierCurveTo(s * .45, s * .5, -s * .3, s * .62, -s * .95, 0);
    ctx.fill();
    ctx.fillStyle = shade(c, .75);
    ctx.beginPath();
    ctx.moveTo(s * .72, 0); ctx.lineTo(s * 1.05, -s * .5); ctx.lineTo(s * 1.05, s * .5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(c, 1.35);
    ctx.beginPath(); ctx.ellipse(-s * .15, -s * .18, s * .4, s * .16, -.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#14141e';
    ctx.beginPath(); ctx.arc(-s * .62, -s * .08, s * .1, 0, 7); ctx.fill();
  },
  coral(ctx, s, c) {
    ctx.strokeStyle = c; ctx.lineCap = 'round';
    const branch = (x, y, ang, len, w, d) => {
      if (d === 0 || len < s * .18) return;
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
      branch(x2, y2, ang - .55, len * .72, w * .7, d - 1);
      branch(x2, y2, ang + .5, len * .72, w * .7, d - 1);
    };
    branch(0, s * .9, -Math.PI / 2, s * .85, s * .3, 3);
    ctx.fillStyle = shade(c, 1.45);
    for (const [x, y] of [[-s * .6, -s * .5], [s * .55, -s * .62], [0, -s * .95]]) {
      ctx.beginPath(); ctx.arc(x, y, s * .13, 0, 7); ctx.fill();
    }
  },
  shell(ctx, s, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(0, s * .35, s * .85, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(c, .72); ctx.lineWidth = s * .09;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(0, s * .35);
      ctx.lineTo(Math.sin(i * .42) * s * .85, s * .35 - Math.cos(i * .42) * s * .85); ctx.stroke();
    }
    ctx.fillStyle = shade(c, 1.3);
    ctx.beginPath(); ctx.ellipse(-s * .3, -s * .25, s * .3, s * .14, -.6, 0, 7); ctx.fill();
  },
  shrub(ctx, s, c) {
    const r = rng((s * 977) | 0);
    for (let i = 0; i < 9; i++) {
      ctx.save(); ctx.globalAlpha = .82;
      ctx.fillStyle = i % 3 ? c : shade(c, 1.4);
      ctx.beginPath();
      ctx.ellipse((r() - .5) * s * 1.1, (r() - .5) * s * .9, s * (.34 + r() * .3), s * (.28 + r() * .26), r() * 3, 0, 7);
      ctx.fill(); ctx.restore();
    }
  },
  pine(ctx, s, c) {
    ctx.fillStyle = '#4a3220'; ctx.fillRect(-s * .1, s * .55, s * .2, s * .45);
    for (let i = 0; i < 3; i++) {
      const w = s * (1.05 - i * .26), y = s * (.62 - i * .52);
      ctx.fillStyle = i % 2 ? shade(c, 1.18) : c;
      ctx.beginPath();
      ctx.moveTo(-w, y); ctx.lineTo(w, y); ctx.lineTo(0, y - s * .78); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.moveTo(-s * .3, -s * .62); ctx.lineTo(s * .3, -s * .62);
    ctx.lineTo(0, -s * 1.16); ctx.closePath(); ctx.fill();
  },
  house(ctx, s, c) {
    ctx.fillStyle = shade(c, 1.25); ctx.fillRect(-s * .78, -s * .05, s * 1.56, s * .95);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-s * .95, -s * .02); ctx.lineTo(0, -s * .88); ctx.lineTo(s * .95, -s * .02);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath();
    ctx.moveTo(-s * .95, -s * .02); ctx.lineTo(0, -s * .88); ctx.lineTo(s * .2, -s * .68);
    ctx.lineTo(-s * .55, -s * .02); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(-s * .42, s * .22, s * .34, s * .38);
    ctx.fillStyle = '#4a3220'; ctx.fillRect(s * .18, s * .18, s * .36, s * .72);
  },
  apple(ctx, s, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(-s * .3, s * .15, s * .52, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(s * .3, s * .15, s * .52, 0, 7); ctx.fill();
    ctx.fillStyle = shade(c, 1.45);
    ctx.beginPath(); ctx.ellipse(-s * .34, -s * .12, s * .2, s * .12, -.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = s * .12;
    ctx.beginPath(); ctx.moveTo(0, -s * .3); ctx.quadraticCurveTo(s * .1, -s * .7, s * .3, -s * .82); ctx.stroke();
    ctx.fillStyle = '#5d8a3c';
    ctx.beginPath(); ctx.ellipse(s * .48, -s * .72, s * .34, s * .15, -.5, 0, 7); ctx.fill();
  },
  crate(ctx, s, c) {
    ctx.fillStyle = c; ctx.fillRect(-s * .85, -s * .6, s * 1.7, s * 1.35);
    ctx.strokeStyle = shade(c, .62); ctx.lineWidth = s * .13;
    ctx.strokeRect(-s * .85, -s * .6, s * 1.7, s * 1.35);
    ctx.beginPath();
    ctx.moveTo(-s * .85, -s * .6); ctx.lineTo(s * .85, s * .75);
    ctx.moveTo(s * .85, -s * .6); ctx.lineTo(-s * .85, s * .75); ctx.stroke();
    ctx.fillStyle = shade(c, 1.3); ctx.fillRect(-s * .85, -s * .6, s * 1.7, s * .2);
  },
  flower(ctx, s, c) {
    ctx.strokeStyle = '#4e7a34'; ctx.lineWidth = s * .11;
    ctx.beginPath(); ctx.moveTo(0, s * .95); ctx.quadraticCurveTo(s * .12, s * .3, 0, -s * .1); ctx.stroke();
    ctx.fillStyle = '#5d8a3c';
    ctx.beginPath(); ctx.ellipse(-s * .34, s * .45, s * .34, s * .14, -.6, 0, 7); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ctx.fillStyle = i % 2 ? shade(c, 1.25) : c;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * .42, -s * .38 + Math.sin(a) * s * .42, s * .34, s * .2, a, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath(); ctx.arc(0, -s * .38, s * .24, 0, 7); ctx.fill();
  },
  teapot(ctx, s, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, s * .25, s * .78, s * .58, 0, 0, 7); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * .68, s * .05); ctx.lineTo(-s * 1.05, -s * .42); ctx.lineTo(-s * .45, -s * .3);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(c, .78); ctx.lineWidth = s * .16;
    ctx.beginPath(); ctx.arc(s * .82, s * .18, s * .34, -1.3, 1.3); ctx.stroke();
    ctx.fillStyle = shade(c, 1.4);
    ctx.beginPath(); ctx.ellipse(-s * .28, s * .02, s * .3, s * .16, -.4, 0, 7); ctx.fill();
    ctx.fillStyle = shade(c, .8);
    ctx.beginPath(); ctx.arc(0, -s * .42, s * .17, 0, 7); ctx.fill();
  },
  bird(ctx, s, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, s * .1, s * .72, s * .5, -.25, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-s * .58, -s * .34, s * .34, 0, 7); ctx.fill();
    ctx.fillStyle = shade(c, .7);
    ctx.beginPath(); ctx.ellipse(s * .12, s * .02, s * .46, s * .24, -.45, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(-s * .88, -s * .38); ctx.lineTo(-s * 1.18, -s * .24); ctx.lineTo(-s * .86, -s * .16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#14141e';
    ctx.beginPath(); ctx.arc(-s * .66, -s * .42, s * .08, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = s * .08;
    ctx.beginPath(); ctx.moveTo(-s * .1, s * .58); ctx.lineTo(-s * .1, s * .92);
    ctx.moveTo(s * .22, s * .55); ctx.lineTo(s * .22, s * .92); ctx.stroke();
  },
  mushroom(ctx, s, c) {
    ctx.fillStyle = '#f0e2c8';
    ctx.beginPath();
    ctx.moveTo(-s * .3, s * .9); ctx.lineTo(-s * .22, -s * .05);
    ctx.lineTo(s * .22, -s * .05); ctx.lineTo(s * .3, s * .9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(0, -s * .02, s * .92, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,224,.92)';
    for (const [x, y, rr] of [[-s * .45, -s * .42, s * .15], [s * .1, -s * .66, s * .18], [s * .55, -s * .34, s * .12]]) {
      ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill();
    }
  },
  star(ctx, s, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * .45 : s * .95;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(c, 1.4);
    ctx.beginPath(); ctx.arc(-s * .18, -s * .3, s * .16, 0, 7); ctx.fill();
  },
};

export function paintObject(ctx, type, x, y, s, color, flip) {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  (P[type] || P.jar)(ctx, s, color);
  ctx.restore();
}
