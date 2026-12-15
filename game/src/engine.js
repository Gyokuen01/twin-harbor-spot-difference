// Game rules and state: levels, timer, scoring, streaks, hints, mistakes,
// difficulty, campaign unlocks and best-score persistence.

import { LEVELS } from "./scenes.js";
import { clamp, distance } from "./rng.js";

export const DIFFICULTIES = [
  { id: "relaxed", name: "Relaxed", timeScale: 1.5, hints: 5, penaltySeconds: 3, radiusBonus: 9, scoreScale: 1,
    blurb: "More time, five hints, gentle penalties." },
  { id: "standard", name: "Standard", timeScale: 1, hints: 3, penaltySeconds: 5, radiusBonus: 0, scoreScale: 1.5,
    blurb: "The harbor master's rules: three hints, −5s per mistake." },
  { id: "expert", name: "Expert", timeScale: 0.7, hints: 1, penaltySeconds: 10, radiusBonus: -6, scoreScale: 2.5,
    blurb: "Tight clock, one hint, −10s per mistake, double glory." },
];

const SAVE_KEY = "twin-harbor-save-v1";

export function loadSave() {
  const fallback = { unlocked: 1, stars: {}, best: {}, difficulty: 1, muted: false };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch { return fallback; }
}

export function storeSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* private mode */ }
}

export class SpotDifferenceGame {
  constructor(audio) {
    this.audio = audio;
    this.save = loadSave();
    this.difficultyIndex = clamp(this.save.difficulty ?? 1, 0, DIFFICULTIES.length - 1);
    this.screen = "menu";            // menu | playing | complete | timeup | campaign
    this.paused = false;
    this.helpOpen = false;
    this.levelIndex = 0;
    this.buttons = [];
    this.message = "";
    this.messageUntil = 0;
    this.shotMode = false;
    this.resetLevelState();
  }

  get level() { return LEVELS[this.levelIndex]; }
  get difficulty() { return DIFFICULTIES[this.difficultyIndex]; }
  get total() { return this.level.differences.length; }
  get foundCount() { return this.found.size; }
  get remaining() { return this.total - this.foundCount; }

  resetLevelState() {
    this.found = new Set();
    this.foundAt = new Map();       // diff id -> timestamp for marker pop-in
    this.wrongMarks = [];           // {panel,x,y,at}
    this.hintTarget = null;         // {diff, until}
    this.hintsLeft = this.difficulty.hints;
    this.mistakes = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.score = 0;
    this.timeLeft = this.level.seconds * this.difficulty.timeScale;
    this.elapsed = 0;
    this.starsEarned = 0;
    this.lastFoundLabel = "";
  }

  startLevel(index) {
    this.levelIndex = clamp(index, 0, LEVELS.length - 1);
    this.resetLevelState();
    this.screen = "playing";
    this.paused = false;
    this.helpOpen = false;
    this.say(this.level.title + " — find " + this.total + " differences.", 3.2);
  }

  cycleDifficulty() {
    this.difficultyIndex = (this.difficultyIndex + 1) % DIFFICULTIES.length;
    this.save.difficulty = this.difficultyIndex;
    storeSave(this.save);
    this.audio.playTick();
  }

  say(text, seconds = 2.6) {
    this.message = text;
    this.messageUntil = performance.now() / 1000 + seconds;
  }

  tick(dt) {
    if (this.screen !== "playing" || this.paused || this.helpOpen || this.shotMode) return;
    this.elapsed += dt;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.screen = "timeup";
      this.audio.playTimeUp();
    }
  }

  // panel: 0 = left/original, 1 = right/twin. x,y in panel coordinates.
  guess(panel, x, y) {
    if (this.screen !== "playing" || this.paused || this.helpOpen) return null;
    const now = performance.now() / 1000;
    let best = null, bestDist = Infinity;
    for (const diff of this.level.differences) {
      if (this.found.has(diff.id)) continue;
      const d = distance(x, y, diff.x, diff.y);
      if (d < bestDist) { bestDist = d; best = diff; }
    }
    const reach = best ? best.r + this.difficulty.radiusBonus : 0;
    if (best && bestDist <= reach) {
      this.found.add(best.id);
      this.foundAt.set(best.id, now);
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const gained = Math.round((100 + (this.streak - 1) * 25) * this.difficulty.scoreScale);
      this.score += gained;
      this.lastFoundLabel = best.label;
      if (this.hintTarget && this.hintTarget.diff.id === best.id) this.hintTarget = null;
      this.audio.playFound(this.streak);
      if (this.remaining === 0) this.completeLevel();
      else this.say("Found it! " + best.label + "  (+" + gained + ")", 2.8);
      return { hit: true, diff: best, gained };
    }
    this.mistakes += 1;
    this.streak = 0;
    this.timeLeft = Math.max(0, this.timeLeft - this.difficulty.penaltySeconds);
    this.score = Math.max(0, this.score - 50);
    this.wrongMarks.push({ panel, x, y, at: now });
    this.audio.playWrong();
    this.say("Nothing there — −" + this.difficulty.penaltySeconds + "s. Look again, detective.", 2.2);
    if (this.timeLeft <= 0) { this.screen = "timeup"; this.audio.playTimeUp(); }
    return { hit: false };
  }

  useHint() {
    if (this.screen !== "playing" || this.paused) return false;
    if (this.hintsLeft <= 0) { this.say("No hints left. Trust your eyes.", 2); return false; }
    const unfound = this.level.differences.filter((d) => !this.found.has(d.id));
    if (!unfound.length) return false;
    // Deterministic-ish choice: the unfound difference nearest the centre
    // of the picture, so a hint never feels like it wasted itself on a corner.
    const diff = unfound.slice().sort((a, b) =>
      distance(a.x, a.y, 300, 175) - distance(b.x, b.y, 300, 175))[0];
    this.hintsLeft -= 1;
    this.score = Math.max(0, this.score - 75);
    this.hintTarget = { diff, until: performance.now() / 1000 + 4 };
    this.audio.playHint();
    this.say("The brass compass trembles… (−75)", 2.4);
    return true;
  }

  completeLevel() {
    const timeBonus = Math.round(this.timeLeft) * 5;
    this.score += timeBonus;
    const flawless = this.mistakes === 0 && this.hintsLeft === this.difficulty.hints;
    this.starsEarned = flawless && this.timeLeft > this.level.seconds * 0.25 ? 3
      : this.mistakes <= 2 ? 2 : 1;
    this.screen = this.levelIndex === LEVELS.length - 1 ? "campaign" : "complete";
    this.save.unlocked = Math.max(this.save.unlocked, Math.min(LEVELS.length, this.levelIndex + 2));
    this.save.stars[this.level.id] = Math.max(this.save.stars[this.level.id] || 0, this.starsEarned);
    this.save.best[this.level.id] = Math.max(this.save.best[this.level.id] || 0, this.score);
    storeSave(this.save);
    this.audio.playLevelComplete(this.starsEarned);
  }

  totalStars() {
    return LEVELS.reduce((sum, l) => sum + (this.save.stars[l.id] || 0), 0);
  }

  totalBestScore() {
    return LEVELS.reduce((sum, l) => sum + (this.save.best[l.id] || 0), 0);
  }

  // Screenshot staging: freeze a believable mid-game moment.
  stageShot(levelIndex, foundCount, timeLeft, score, withHint) {
    this.shotMode = true;
    this.startLevel(levelIndex);
    this.shotMode = true;
    const now = performance.now() / 1000;
    this.level.differences.slice(0, foundCount).forEach((diff, i) => {
      this.found.add(diff.id);
      this.foundAt.set(diff.id, now - 2 - i);
    });
    this.streak = foundCount;
    this.bestStreak = foundCount;
    this.timeLeft = timeLeft;
    this.score = score;
    this.hintsLeft = Math.max(0, this.difficulty.hints - (withHint ? 1 : 0));
    if (withHint) {
      const next = this.level.differences[foundCount];
      if (next) this.hintTarget = { diff: next, until: now + 999 };
    }
    this.message = "";
    this.messageUntil = 0;
  }
}

export { LEVELS };
