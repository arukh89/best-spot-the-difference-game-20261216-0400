// input.js — pointer + full keyboard play. Arrows move a shared cursor
// shown on both panels, Enter/Space picks, H hint, L lens, A atlas,
// N next scene after a clear, 1-6 jump from the atlas.

export function attachInput(game, panels) {
  panels.forEach((canvas, side) => {
    canvas.addEventListener('pointermove', e => {
      const p = toPanel(canvas, e);
      game.cursor = p;
      game.cursorSide = side;
    });
    canvas.addEventListener('pointerdown', e => {
      const p = toPanel(canvas, e);
      game.cursor = p;
      game.pick(p.x, p.y);
    });
  });
  window.addEventListener('keydown', e => {
    const step = e.shiftKey ? 6 : 22;
    const c = game.cursor;
    if (e.key === 'ArrowLeft') c.x = Math.max(8, c.x - step);
    else if (e.key === 'ArrowRight') c.x = Math.min(580, c.x + step);
    else if (e.key === 'ArrowUp') c.y = Math.max(8, c.y - step);
    else if (e.key === 'ArrowDown') c.y = Math.min(444, c.y + step);
    else if (e.key === 'Enter' || e.key === ' ') { game.pick(c.x, c.y); e.preventDefault(); }
    else if (e.key === 'h' || e.key === 'H') game.hint();
    else if (e.key === 'l' || e.key === 'L') game.toggleLens();
    else if (e.key === 'a' || e.key === 'A') game.showAtlas();
    else if (e.key === 'n' || e.key === 'N') game.next();
    else if (/^[1-6]$/.test(e.key) && game.atlasOpen) game.gotoScene(+e.key - 1);
    else return;
    if (e.key.startsWith('Arrow')) e.preventDefault();
  });
}

function toPanel(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * canvas.width / r.width,
    y: (e.clientY - r.top) * canvas.height / r.height,
  };
}
