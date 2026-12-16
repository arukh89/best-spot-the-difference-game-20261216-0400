// main.js — Painterly Pairs game state and rendering.
// Two painted panels, one set of registered differences. Find them all
// before the timer runs out; wrong clicks cost five seconds.

import { SCENES, buildScene, paintPanel, DIFF_R } from './scenes.js';
import { PW, PH } from './paint-kit.js';
import { buildHud } from './hud.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

const TIME_TOTAL = 120;

class Game {
  constructor(root) {
    this.hud = buildHud(root, this);
    this.sceneIdx = 0;
    this.score = 0;
    this.stars = [0, 0, 0, 0, 0, 0];
    this.unlocked = 1;
    this.cursor = { x: PW / 2, y: PH / 2 };
    this.cursorSide = 0;
    this.lens = false;
    this.atlasOpen = false;
    this.frozen = false;
    this.base = [document.createElement('canvas'), document.createElement('canvas')];
    this.base.forEach(c => { c.width = PW; c.height = PH; });
    attachInput(this, this.hud.panels);
    this.gotoScene(0);
    applyShot(this, new URLSearchParams(location.search).get('shot'));
    this.last = performance.now();
    requestAnimationFrame(t => this.frame(t));
  }

  gotoScene(idx) {
    this.sceneIdx = idx;
    this.built = buildScene(idx);
    this.found = new Set();
    this.streak = 0;
    this.misses = 0;
    this.hints = 2;
    this.timeLeft = TIME_TOTAL;
    this.cleared = false;
    this.hintPulse = null;
    this.shakeUntil = 0;
    this.atlasOpen = false;
    this.hud.overlay(null);
    this.base.forEach((c, side) => paintPanel(c.getContext('2d'), idx, side, this.built));
    this.syncHud();
  }

  pose({ found, score, streak, misses, timeLeft }) {
    this.found = new Set(found);
    this.score = score;
    this.streak = streak;
    this.misses = misses;
    this.timeLeft = timeLeft;
    this.syncHud();
  }

  syncHud() {
    const sc = SCENES[this.sceneIdx];
    this.hud.update({
      sceneName: sc.name, sceneIdx: this.sceneIdx, sub: sc.sub,
      total: this.built.diffs.length, found: this.found.size,
      left: this.built.diffs.length - this.found.size,
      score: this.score, streak: this.streak, misses: this.misses,
      timeLeft: this.timeLeft, timeTotal: TIME_TOTAL,
      hints: this.hints, lens: this.lens,
    });
  }

  pick(x, y) {
    if (this.cleared || this.atlasOpen || this.timeLeft <= 0) return;
    const i = this.built.diffs.findIndex((d, j) =>
      !this.found.has(j) && (d.x - x) ** 2 + (d.y - y) ** 2 <= (DIFF_R + 6) ** 2);
    if (i >= 0) {
      this.found.add(i);
      this.streak++;
      this.score += 100 + this.streak * 20;
      this.hintPulse = null;
      sfx.found(this.streak);
      if (this.streak >= 3) this.hud.toast(`Streak x${this.streak} — keep going`);
      if (this.found.size === this.built.diffs.length) this.clear();
    } else {
      this.misses++;
      this.streak = 0;
      this.timeLeft = Math.max(0, this.timeLeft - 5);
      this.shakeUntil = performance.now() + 320;
      sfx.wrong();
      this.hud.toast('Not there — minus 5 seconds');
    }
    this.syncHud();
  }

  clear() {
    this.cleared = true;
    const stars = this.misses === 0 && this.timeLeft > 40 ? 3 : this.misses <= 2 ? 2 : 1;
    this.stars[this.sceneIdx] = Math.max(this.stars[this.sceneIdx], stars);
    this.unlocked = Math.max(this.unlocked, Math.min(6, this.sceneIdx + 2));
    this.score += Math.round(this.timeLeft) * 5;
    sfx.clear();
    const last = this.sceneIdx === 5;
    this.hud.overlay(`
      <div class="card">
        <h2>${SCENES[this.sceneIdx].name} clear</h2>
        <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <p>All ${this.built.diffs.length} differences found · ${this.misses} misses · ${Math.ceil(this.timeLeft)}s to spare</p>
        <button id="nextBtn">${last ? 'Open the atlas' : 'Next scene (N)'}</button>
      </div>`);
    this.hud.overlayEl.querySelector('#nextBtn').onclick = () => this.next();
  }

  next() {
    if (!this.cleared && !this.atlasOpen) return;
    if (this.sceneIdx < 5) this.gotoScene(this.sceneIdx + 1);
    else this.showAtlas();
  }

  hint() {
    if (this.hints <= 0 || this.cleared) { this.hud.toast('No hints left'); return; }
    const i = this.built.diffs.findIndex((_, j) => !this.found.has(j));
    if (i < 0) return;
    this.hints--;
    this.hintPulse = this.built.diffs[i];
    sfx.hint();
    this.syncHud();
  }

  toggleLens() {
    this.lens = !this.lens;
    this.syncHud();
  }

  showAtlas() {
    this.atlasOpen = true;
    const cards = SCENES.map((sc, i) => `
      <button class="atlas-card" data-i="${i}" ${i >= this.unlocked ? 'disabled' : ''}>
        <canvas width="220" height="150" data-thumb="${i}"></canvas>
        <span>${i + 1}. ${sc.name}</span>
        <span class="atlas-stars">${'★'.repeat(this.stars[i])}${'☆'.repeat(3 - this.stars[i])} · ${sc.diffs} diffs</span>
      </button>`).join('');
    this.hud.overlay(`
      <div class="card wide">
        <h2>Atlas of painted places</h2>
        <div class="atlas-grid">${cards}</div>
        <button id="closeAtlas">Back to the scene (A)</button>
      </div>`);
    this.hud.overlayEl.querySelectorAll('[data-thumb]').forEach(cv => {
      const i = +cv.dataset.thumb;
      const tmp = document.createElement('canvas');
      tmp.width = PW; tmp.height = PH;
      paintPanel(tmp.getContext('2d'), i, 0, buildScene(i));
      cv.getContext('2d').drawImage(tmp, 0, 0, 220, 150);
    });
    this.hud.overlayEl.querySelectorAll('.atlas-card').forEach(b => {
      b.onclick = () => this.gotoScene(+b.dataset.i);
    });
    this.hud.overlayEl.querySelector('#closeAtlas').onclick = () => {
      this.atlasOpen = false;
      this.hud.overlay(null);
    };
  }

  frame(now) {
    const dt = Math.min(.05, (now - this.last) / 1000);
    this.last = now;
    if (!this.frozen && !this.cleared && !this.atlasOpen && this.timeLeft > 0) {
      const before = Math.ceil(this.timeLeft);
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (Math.ceil(this.timeLeft) !== before) {
        if (this.timeLeft <= 10 && this.timeLeft > 0) sfx.tick();
        this.syncHud();
      }
      if (this.timeLeft === 0) {
        this.hud.toast('Time up — press A for the atlas, or pick a scene');
        this.cleared = true;
        this.hud.overlay(`
          <div class="card"><h2>Time up</h2>
          <p>${this.found.size} of ${this.built.diffs.length} found in ${SCENES[this.sceneIdx].name}</p>
          <button id="retryBtn">Try again</button></div>`);
        this.hud.overlayEl.querySelector('#retryBtn').onclick = () => this.gotoScene(this.sceneIdx);
      }
    }
    this.draw(now);
    requestAnimationFrame(t => this.frame(t));
  }

  draw(now) {
    const shake = now < this.shakeUntil ? Math.sin(now / 18) * 4 : 0;
    this.hud.panels.forEach((canvas, side) => {
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.translate(shake, 0);
      ctx.drawImage(this.base[side], 0, 0);
      // Found markers: warm ring + check on both panels.
      for (const i of this.found) {
        const d = this.built.diffs[i];
        ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(d.x, d.y, DIFF_R - 4, 0, 7); ctx.stroke();
        ctx.strokeStyle = 'rgba(90,50,10,.65)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(d.x, d.y, DIFF_R - 1, 0, 7); ctx.stroke();
        ctx.fillStyle = '#ffd98a';
        ctx.beginPath(); ctx.arc(d.x + DIFF_R - 8, d.y - DIFF_R + 8, 11, 0, 7); ctx.fill();
        ctx.strokeStyle = '#5a320a'; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(d.x + DIFF_R - 13, d.y - DIFF_R + 8);
        ctx.lineTo(d.x + DIFF_R - 9, d.y - DIFF_R + 12);
        ctx.lineTo(d.x + DIFF_R - 3, d.y - DIFF_R + 3);
        ctx.stroke();
      }
      // Hint pulse.
      if (this.hintPulse) {
        const d = this.hintPulse, p = .5 + .5 * Math.sin(now / 220);
        ctx.strokeStyle = `rgba(255,240,190,${.45 + p * .5})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(d.x, d.y, DIFF_R + 4 + p * 7, 0, 7); ctx.stroke();
      }
      // Twin lens: 1.8x magnifier at the shared cursor, both panels.
      if (this.lens) {
        const { x, y } = this.cursor, R = 74, Z = 1.8;
        ctx.save();
        ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.clip();
        ctx.drawImage(this.base[side],
          x - R / Z, y - R / Z, 2 * R / Z, 2 * R / Z, x - R, y - R, 2 * R, 2 * R);
        ctx.restore();
        ctx.strokeStyle = '#f2d9a0'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke();
        ctx.strokeStyle = 'rgba(90,50,10,.7)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(x, y, R + 3, 0, 7); ctx.stroke();
      }
      // Keyboard / pointer cursor.
      ctx.strokeStyle = 'rgba(255,246,224,.9)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(this.cursor.x, this.cursor.y, 13, 0, 7); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(this.cursor.x - 19, this.cursor.y); ctx.lineTo(this.cursor.x - 7, this.cursor.y);
      ctx.moveTo(this.cursor.x + 7, this.cursor.y); ctx.lineTo(this.cursor.x + 19, this.cursor.y);
      ctx.moveTo(this.cursor.x, this.cursor.y - 19); ctx.lineTo(this.cursor.x, this.cursor.y - 7);
      ctx.moveTo(this.cursor.x, this.cursor.y + 7); ctx.lineTo(this.cursor.x, this.cursor.y + 19);
      ctx.stroke();
      ctx.restore();
    });
  }
}

window.game = new Game(document.getElementById('app'));
