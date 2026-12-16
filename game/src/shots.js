// shots.js — deterministic screenshot states (?shot=cover|hint|lens|atlas).
// Poses the game mid-play so the dossier frames show real pressure:
// found markers, a low amber timer, a streak, the lens, the atlas.

export function applyShot(game, name) {
  if (!name) return false;
  game.frozen = true;
  if (name === 'cover') {
    game.gotoScene(3);
    game.pose({ found: [0, 2, 4, 6], score: 2840, streak: 4, misses: 1, timeLeft: 42 });
  } else if (name === 'hint') {
    game.gotoScene(1);
    game.pose({ found: [1, 3], score: 1240, streak: 2, misses: 0, timeLeft: 68 });
    game.hintPulse = game.built.diffs[0];
  } else if (name === 'lens') {
    game.gotoScene(5);
    game.pose({ found: [0, 5], score: 1690, streak: 3, misses: 1, timeLeft: 54 });
    game.lens = true;
    const d = game.built.diffs[2];
    game.cursor = { x: d.x, y: d.y };
  } else if (name === 'atlas') {
    game.stars = [3, 3, 2, 0, 0, 0];
    game.unlocked = 4;
    game.gotoScene(2);
    game.pose({ found: [0, 2, 4, 6], score: 2840, streak: 4, misses: 1, timeLeft: 47 });
    game.showAtlas();
  } else return false;
  return true;
}
