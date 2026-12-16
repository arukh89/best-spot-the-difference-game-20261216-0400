// hud.js — DOM chrome around the two panels: title bar, counter, timer
// bar, buttons, atlas overlay, clear card. No game rules live here.

export function buildHud(root, game) {
  root.innerHTML = `
  <header>
    <div class="brand">Painterly Pairs</div>
    <div class="scene-title"><div id="sceneName"></div><div id="sceneSub"></div></div>
    <div class="stat"><label>SCORE</label><div id="score">0</div></div>
    <div class="stat"><label>STREAK</label><div id="streak">x0</div></div>
  </header>
  <main>
    <section class="panel-wrap"><div class="tag">ORIGINAL</div><canvas id="panel0" width="588" height="452"></canvas></section>
    <section class="panel-wrap"><div class="tag">TWIN</div><canvas id="panel1" width="588" height="452"></canvas></section>
  </main>
  <footer>
    <div class="left"><span id="leftCount"></span><span id="pips"></span></div>
    <div class="timer-box">
      <div id="missNote"></div>
      <div class="timer-track"><div id="timerBar"></div></div>
      <div id="timerText"></div>
    </div>
    <div class="buttons">
      <button id="hintBtn">HINT</button>
      <button id="lensBtn">LENS</button>
      <button id="atlasBtn">ATLAS</button>
    </div>
  </footer>
  <div id="toast"></div>
  <div id="overlay" hidden></div>`;

  const $ = id => root.querySelector('#' + id);
  $('hintBtn').onclick = () => game.hint();
  $('lensBtn').onclick = () => game.toggleLens();
  $('atlasBtn').onclick = () => game.showAtlas();

  let toastTimer = 0;
  return {
    panels: [$('panel0'), $('panel1')],
    update(s) {
      $('sceneName').textContent = s.sceneName;
      $('sceneSub').textContent = `Scene ${s.sceneIdx + 1} of 6 · ${s.sub} · ${s.total} differences`;
      $('score').textContent = s.score;
      $('streak').textContent = 'x' + s.streak;
      $('leftCount').textContent = `${s.left} LEFT`;
      $('pips').innerHTML = Array.from({ length: s.total }, (_, i) =>
        `<span class="pip${i < s.found ? ' on' : ''}">${i < s.found ? '✓' : ''}</span>`).join('');
      $('missNote').textContent = s.misses ? `${s.misses} miss${s.misses > 1 ? 'es' : ''} · -5s each` : 'wrong click · -5s';
      const frac = Math.max(0, s.timeLeft / s.timeTotal);
      const bar = $('timerBar');
      bar.style.width = (frac * 100) + '%';
      bar.className = s.timeLeft <= 15 ? 'red' : s.timeLeft <= 45 ? 'amber' : '';
      const tt = $('timerText');
      tt.textContent = `${Math.floor(s.timeLeft / 60)}:${String(Math.floor(s.timeLeft % 60)).padStart(2, '0')}`;
      tt.className = s.timeLeft <= 15 ? 'red' : s.timeLeft <= 45 ? 'amber' : '';
      $('hintBtn').textContent = `HINT x${s.hints}`;
      $('lensBtn').classList.toggle('active', s.lens);
    },
    toast(text) {
      const t = $('toast');
      t.textContent = text;
      t.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => t.classList.remove('show'), 1600);
    },
    overlay(html) {
      const o = $('overlay');
      if (!html) { o.hidden = true; o.innerHTML = ''; return; }
      o.hidden = false;
      o.innerHTML = html;
    },
    overlayEl: $('overlay'),
  };
}
