// Deterministic screenshot staging (?shot=cover|hint|lens|atlas).
// The cover marks the conspicuous differences and leaves the subtle ones
// hiding, so the frame reads coherently: found rings, a few LEFT, a hot
// timer and a live streak.

export function stageShot(game, name) {
  if (name === 'cover') {
    game.loadScene(2); // Toymaker's: the brightest, densest cabinet
    const obvious = game.st.built.diffs.filter((d) => d.obvious);
    const subtle = game.st.built.diffs.filter((d) => !d.obvious);
    const mark = [...obvious, ...subtle].slice(0, 5);
    mark.forEach((d) => game.st.found.add(d.id));
    game.st.score = 2840;
    game.st.streak = 4;
    game.st.mistakes = 1;
    game.st.timeLeft = 47;
    game.st.hints = 2;
  } else if (name === 'hint') {
    game.loadScene(1);
    game.st.built.diffs.slice(0, 3).forEach((d) => game.st.found.add(d.id));
    const next = game.st.built.diffs.find((d) => !game.st.found.has(d.id));
    game.st.hintId = next.id;
    game.st.score = 1620;
    game.st.streak = 3;
    game.st.timeLeft = 96;
    game.st.hints = 2;
  } else if (name === 'lens') {
    game.loadScene(5);
    game.st.built.diffs.slice(0, 6).forEach((d) => game.st.found.add(d.id));
    game.st.score = 3910;
    game.st.streak = 5;
    game.st.timeLeft = 74;
    game.st.lensOn = true;
    const target = game.st.built.diffs.find((d) => !game.st.found.has(d.id));
    game.st.lensAt = { x: target.x, y: target.y };
    game.st.hoverAt = { x: target.x, y: target.y };
  } else if (name === 'atlas') {
    game.st.mode = 'atlas';
    game.st.unlocked = 5;
    game.st.stars = [3, 3, 2, 3, 2, 1];
  }
  game.st.staged = true;
}
