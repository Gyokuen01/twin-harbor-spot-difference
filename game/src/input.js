// Mouse + keyboard input. Clicking either panel marks a guess; the brass
// reticle gives full keyboard play (arrows/WASD, Tab, Enter), Z or Shift
// holds the magnifier lens over the cursor.

import { LEFT_X, RIGHT_X, PANEL_Y, VIEW_W, VIEW_H } from "./render.js";
import { PANEL_W, PANEL_H } from "./scenes.js";
import { clamp } from "./rng.js";

export function panelAt(viewX, viewY) {
  if (viewY < PANEL_Y || viewY > PANEL_Y + PANEL_H) return null;
  if (viewX >= LEFT_X && viewX <= LEFT_X + PANEL_W) return { panel: 0, x: viewX - LEFT_X, y: viewY - PANEL_Y };
  if (viewX >= RIGHT_X && viewX <= RIGHT_X + PANEL_W) return { panel: 1, x: viewX - RIGHT_X, y: viewY - PANEL_Y };
  return null;
}

export class InputController {
  constructor(canvas, game, onAction) {
    this.canvas = canvas;
    this.game = game;
    this.onAction = onAction;
    this.view = {
      mouse: { panel: 0, x: 300, y: 175, inside: false },
      reticle: { panel: 0, x: 300, y: 175 },
      reticleVisible: false,
      magnifier: false,
    };
    this.keysDown = new Set();
    canvas.addEventListener("pointermove", (e) => this.onMove(e));
    canvas.addEventListener("pointerdown", (e) => this.onDown(e));
    canvas.addEventListener("pointerleave", () => { this.view.mouse.inside = false; this.game.hoverButton = null; });
    window.addEventListener("keydown", (e) => this.onKeyDown(e));
    window.addEventListener("keyup", (e) => this.keysDown.delete(e.key.toLowerCase()));
  }

  toViewCoords(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  buttonAt(x, y) {
    return this.game.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
  }

  onMove(event) {
    const { x, y } = this.toViewCoords(event);
    const hit = panelAt(x, y);
    if (hit) this.view.mouse = { ...hit, inside: true };
    else this.view.mouse.inside = false;
    const btn = this.buttonAt(x, y);
    this.game.hoverButton = btn ? btn.id : null;
    this.canvas.style.cursor = btn ? "pointer" : hit ? "crosshair" : "default";
  }

  onDown(event) {
    this.canvas.focus();
    this.game.audio.ensureContext();
    const { x, y } = this.toViewCoords(event);
    const btn = this.buttonAt(x, y);
    if (btn) { this.onAction(btn.id); return; }
    const hit = panelAt(x, y);
    if (hit && this.game.screen === "playing") {
      this.view.reticle = { panel: hit.panel, x: hit.x, y: hit.y };
      this.game.guess(hit.panel, hit.x, hit.y);
    }
  }

  onKeyDown(event) {
    const key = event.key.toLowerCase();
    this.keysDown.add(key);
    const game = this.game;
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "tab"].includes(key)) event.preventDefault();
    game.audio.ensureContext();
    if (key === "m") { this.onAction("mute"); return; }
    if (game.screen === "menu") {
      if (key === "enter" || key === " ") this.onAction("play");
      else if (key === "d") this.onAction("difficulty");
      else if (key >= "1" && key <= "6") this.onAction("level-" + (Number(key) - 1));
      else if (key === "h" || key === "?") this.onAction("help");
      else if (key === "escape" && game.helpOpen) this.onAction("close-help");
      return;
    }
    if (key === "escape") {
      if (game.helpOpen) this.onAction("close-help");
      else this.onAction("pause");
      return;
    }
    if (key === "p") { this.onAction("pause"); return; }
    if (key === "h") { game.useHint(); return; }
    if (key === "r" && game.screen !== "playing") { this.onAction("retry"); return; }
    if (key === "enter" && game.screen !== "playing") {
      this.onAction(game.screen === "complete" ? "next" : "retry");
      return;
    }
    if (game.screen !== "playing" || game.paused) return;
    const step = event.shiftKey ? 26 : 13;
    const r = this.view.reticle;
    if (key === "tab") {
      r.panel = r.panel === 0 ? 1 : 0;
      this.view.reticleVisible = true;
      game.audio.playTick();
    } else if (key === "arrowleft" || key === "a") { r.x = clamp(r.x - step, 4, PANEL_W - 4); this.view.reticleVisible = true; }
    else if (key === "arrowright" || key === "d") { r.x = clamp(r.x + step, 4, PANEL_W - 4); this.view.reticleVisible = true; }
    else if (key === "arrowup" || key === "w") { r.y = clamp(r.y - step, 4, PANEL_H - 4); this.view.reticleVisible = true; }
    else if (key === "arrowdown" || key === "s") { r.y = clamp(r.y + step, 4, PANEL_H - 4); this.view.reticleVisible = true; }
    else if (key === "enter" || key === " ") {
      this.view.reticleVisible = true;
      game.guess(r.panel, r.x, r.y);
    }
  }

  // Smooth reticle glide while a direction key is held, magnifier state.
  update(dt) {
    const speed = 340 * dt;
    const r = this.view.reticle;
    let moved = false;
    if (this.keysDown.has("arrowleft") || this.keysDown.has("a")) { r.x -= speed; moved = true; }
    if (this.keysDown.has("arrowright") || this.keysDown.has("d")) { r.x += speed; moved = true; }
    if (this.keysDown.has("arrowup") || this.keysDown.has("w")) { r.y -= speed; moved = true; }
    if (this.keysDown.has("arrowdown") || this.keysDown.has("s")) { r.y += speed; moved = true; }
    if (moved && this.game.screen === "playing") {
      r.x = clamp(r.x, 4, PANEL_W - 4);
      r.y = clamp(r.y, 4, PANEL_H - 4);
      this.view.reticleVisible = true;
    }
    this.view.magnifier = this.keysDown.has("z") || this.keysDown.has("shift");
  }
}
