// Pointer + keyboard input. The game exposes handlers; this module only
// translates raw events into panel-local coordinates and named actions.

import { PANEL } from './scenes.js';
import { BUTTONS, W, H } from './hud.js';

export function attachInput(canvas, game) {
  const toGame = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (W / rect.width),
      y: (e.clientY - rect.top) * (H / rect.height),
    };
  };
  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    game.hover(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    for (const [key, b] of Object.entries(BUTTONS)) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        game.button(key);
        return;
      }
    }
    for (const [side, px] of [[0, PANEL.leftX], [1, PANEL.rightX]]) {
      if (p.x >= px && p.x <= px + PANEL.w && p.y >= PANEL.y && p.y <= PANEL.y + PANEL.h) {
        game.clickPanel(side, p.x - px, p.y - PANEL.y);
        return;
      }
    }
    game.clickElsewhere(p.x, p.y);
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) {
      e.preventDefault();
    }
    game.key(k);
  });
}
