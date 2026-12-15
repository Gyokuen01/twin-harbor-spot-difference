// Twin Harbor — boot, main loop, screen actions, screenshot staging.
// A spot-the-difference voyage through six procedurally painted chapters:
// harbor dawn, lantern market, observatory hill, glasshouse, clockwork
// library and the last tram through snow. Fully offline, no assets.

import { HarborAudio } from "./audio.js";
import { SpotDifferenceGame, LEVELS } from "./engine.js";
import { InputController } from "./input.js";
import { renderFrame } from "./render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const audio = new HarborAudio();
const game = new SpotDifferenceGame(audio);
if (game.save.muted) audio.muted = true;

function handleAction(id) {
  audio.ensureContext();
  if (id.startsWith("level-")) {
    const index = Number(id.slice(6));
    if (index + 1 <= game.save.unlocked) { game.startLevel(index); audio.playTick(); }
    return;
  }
  switch (id) {
    case "play": {
      const next = Math.min(game.save.unlocked, LEVELS.length) - 1;
      game.startLevel(next);
      audio.playTick();
      break;
    }
    case "difficulty": game.cycleDifficulty(); break;
    case "help": game.helpOpen = true; audio.playTick(); break;
    case "close-help": game.helpOpen = false; audio.playTick(); break;
    case "hint": game.useHint(); break;
    case "pause":
      if (game.screen === "playing") { game.paused = !game.paused; audio.playTick(); }
      break;
    case "resume": game.paused = false; audio.playTick(); break;
    case "mute": {
      const muted = audio.toggleMute();
      game.save.muted = muted;
      try { localStorage.setItem("twin-harbor-save-v1", JSON.stringify(game.save)); } catch { /* ignore */ }
      break;
    }
    case "retry": game.startLevel(game.levelIndex); audio.playTick(); break;
    case "next": game.startLevel(Math.min(LEVELS.length - 1, game.levelIndex + 1)); audio.playTick(); break;
    case "menu": game.screen = "menu"; game.paused = false; game.helpOpen = false; audio.playTick(); break;
    default: break;
  }
}

const input = new InputController(canvas, game, handleAction);

// Screenshot staging via URL hash, e.g. index.html#shot=market — renders a
// frozen mid-game moment with found markers, a live counter and a hint ring.
function stageFromHash() {
  const match = /shot=([a-z]+)/.exec(location.hash || "");
  if (!match) return;
  document.body.style.padding = "0"; // exact 1280x480 stage for screenshots
  const scenes = {
    cover:     { level: 0, found: 3, time: 107, score: 825, hint: false },
    market:    { level: 1, found: 4, time: 96,  score: 1175, hint: true },
    observatory: { level: 2, found: 5, time: 121, score: 1425, hint: false },
    library:   { level: 4, found: 4, time: 88,  score: 1100, hint: true },
    snow:      { level: 5, found: 5, time: 134, score: 1550, hint: false },
    menu:      null,
  };
  const scene = scenes[match[1]];
  if (scene === null) { game.screen = "menu"; game.save.unlocked = LEVELS.length; return; }
  if (scene) game.stageShot(scene.level, scene.found, scene.time, scene.score, scene.hint);
}
stageFromHash();
window.addEventListener("hashchange", stageFromHash);

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  input.update(dt);
  game.tick(dt);
  renderFrame(game, ctx, input.view, nowMs / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
canvas.focus();

// Exposed for local play-testing in devtools; harmless in production.
window.twinHarbor = { game, audio, LEVELS };
