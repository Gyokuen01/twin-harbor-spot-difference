// All drawing: header HUD, the twin framed panels, found markers, hint
// pulse, magnifier lens, keyboard reticle, menus and end-of-level cards.

import { LEVELS, paintScenePanel, PANEL_W, PANEL_H } from "./scenes.js";
import { fillRound, circle, line, roundedRect, glow } from "./paint.js";
import { clamp, easeOutBack, formatClock } from "./rng.js";
import { DIFFICULTIES } from "./engine.js";

export const VIEW_W = 1280;
export const VIEW_H = 480;
export const PANEL_Y = 76;
export const LEFT_X = 24;
export const RIGHT_X = 656;

const panelCache = new Map();

export function panelCanvases(levelIndex) {
  if (!panelCache.has(levelIndex)) {
    const level = LEVELS[levelIndex];
    panelCache.set(levelIndex, {
      original: paintScenePanel(level, new Set()),
      twin: paintScenePanel(level, new Set(level.differences.map((d) => d.id))),
    });
  }
  return panelCache.get(levelIndex);
}

function text(ctx, value, x, y, size, color, align = "left", weight = "bold", family = "Georgia, serif") {
  ctx.fillStyle = color;
  ctx.font = weight + " " + size + "px " + family;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

function button(game, ctx, id, x, y, w, h, label, opts = {}) {
  const hover = game.hoverButton === id;
  fillRound(ctx, x, y, w, h, 9, opts.primary ? (hover ? "#e8a84e" : "#d98a2e") : hover ? "#3d4666" : "#2b3250");
  ctx.strokeStyle = opts.primary ? "#ffd98a" : "rgba(255,214,140,0.45)";
  ctx.lineWidth = 1.6;
  roundedRect(ctx, x, y, w, h, 9); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 15, opts.primary ? "#2a1c10" : "#f3e5c3", "center");
  game.buttons.push({ id, x, y, w, h });
}

function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, "#1b2138"); g.addColorStop(0.6, "#171b2c"); g.addColorStop(1, "#121524");
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  glow(ctx, 640, 30, 420, "rgba(255,205,130,0.10)");
}

function drawHeader(game, ctx, now) {
  text(ctx, "⚓ TWIN HARBOR", 24, 24, 23, "#ffd98a");
  text(ctx, game.level.place + " — " + game.level.title, 25, 50, 14.5, "#b9c2dd", "left", "normal");
  // the remaining counter: the heart of the HUD
  const urgent = game.remaining > 0 && game.remaining <= 2;
  const pulse = urgent ? 1 + Math.sin(now * 6) * 0.04 : 1;
  ctx.save(); ctx.translate(640, 34); ctx.scale(pulse, pulse);
  fillRound(ctx, -104, -27, 208, 54, 27, urgent ? "#7a2e35" : "#232a47");
  ctx.strokeStyle = urgent ? "#ff9a8a" : "#ffd68c"; ctx.lineWidth = 2.4;
  roundedRect(ctx, -104, -27, 208, 54, 27); ctx.stroke();
  text(ctx, game.remaining + " LEFT", 0, -6, 27, "#fff3d6", "center");
  text(ctx, game.foundCount + " of " + game.total + " differences found", 0, 16, 12, "#c9d2ea", "center", "normal", "Verdana, sans-serif");
  ctx.restore();
  // timer + score
  const lowTime = game.timeLeft <= 20 && game.screen === "playing";
  text(ctx, "⏱ " + formatClock(game.timeLeft), 786, 26, 24, lowTime ? "#ff9a8a" : "#f3e5c3");
  const frac = clamp(game.timeLeft / (game.level.seconds * game.difficulty.timeScale), 0, 1);
  fillRound(ctx, 786, 44, 118, 8, 4, "#2b3250");
  fillRound(ctx, 786, 44, Math.max(8, 118 * frac), 8, 4, lowTime ? "#e85454" : "#57b06a");
  text(ctx, "SCORE", 928, 18, 11, "#8f9bbd", "left", "bold", "Verdana, sans-serif");
  text(ctx, String(game.score), 928, 40, 24, "#ffd98a");
  button(game, ctx, "hint", 1032, 12, 104, 44, "💡 Hint ×" + game.hintsLeft, { size: 15 });
  button(game, ctx, "pause", 1146, 12, 52, 44, game.paused ? "▶" : "❚❚", { size: 15 });
  button(game, ctx, "mute", 1206, 12, 52, 44, game.audio.muted ? "🔇" : "🔊", { size: 16 });
}

function drawPanel(game, ctx, canvas, originX, label, panelIndex, now) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  fillRound(ctx, originX - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 12, "#3a2f22");
  ctx.restore();
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 2.4;
  roundedRect(ctx, originX - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 12); ctx.stroke();
  ctx.save();
  roundedRect(ctx, originX, PANEL_Y, PANEL_W, PANEL_H, 8); ctx.clip();
  ctx.drawImage(canvas, originX, PANEL_Y);
  drawMarkers(game, ctx, originX, panelIndex, now);
  ctx.restore();
  fillRound(ctx, originX + 12, PANEL_Y + 10, label === "ORIGINAL" ? 104 : 66, 24, 12, "rgba(18,20,36,0.78)");
  text(ctx, label, originX + 12 + (label === "ORIGINAL" ? 52 : 33), PANEL_Y + 23, 12.5, "#ffd98a", "center", "bold", "Verdana, sans-serif");
}

function drawMarkers(game, ctx, originX, panelIndex, now) {
  let order = 0;
  for (const diff of game.level.differences) {
    if (!game.found.has(diff.id)) continue;
    order += 1;
    const age = now - (game.foundAt.get(diff.id) ?? now - 2);
    const pop = easeOutBack(clamp(age / 0.45, 0, 1));
    const r = Math.max(23, diff.r * 0.78) * pop;
    const cx = originX + diff.x, cy = PANEL_Y + diff.y;
    ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(20,16,30,0.55)"; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffd94e"; ctx.lineWidth = 4.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.92)"; ctx.lineWidth = 2; ctx.stroke();
    const bx = cx + r * 0.72, by = cy - r * 0.72;
    circle(ctx, bx, by, 12, "#57b06a");
    ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.4; ctx.stroke();
    text(ctx, "✓", bx, by + 1, 15, "#ffffff", "center");
    fillRound(ctx, cx - 11, cy + r - 4, 22, 18, 9, "rgba(18,20,36,0.85)");
    text(ctx, String(order), cx, cy + r + 6, 12, "#ffd98a", "center", "bold", "Verdana, sans-serif");
  }
  if (game.hintTarget && now < game.hintTarget.until) {
    const diff = game.hintTarget.diff;
    const cx = originX + diff.x, cy = PANEL_Y + diff.y;
    const r = 46 + Math.sin(now * 5.2) * 9;
    ctx.save();
    ctx.setLineDash([10, 8]); ctx.lineDashOffset = -now * 34;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#7fd4ff"; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    text(ctx, "?", cx, cy - r - 14, 22, "#bfe9ff", "center");
  }
  for (const mark of game.wrongMarks) {
    if (mark.panel !== panelIndex) continue;
    const age = now - mark.at;
    if (age > 0.95) continue;
    const a = 1 - age / 0.95, cx = originX + mark.x, cy = PANEL_Y + mark.y, s = 13;
    ctx.globalAlpha = a;
    line(ctx, cx - s, cy - s, cx + s, cy + s, "#ff5a5a", 5);
    line(ctx, cx + s, cy - s, cx - s, cy + s, "#ff5a5a", 5);
    ctx.globalAlpha = 1;
  }
}

function drawFooter(game, ctx, now) {
  text(ctx, "Click either picture · Arrows/WASD + Enter · Tab switches picture · H hint · Z magnifier · P pause",
    24, 452, 13, "#8f9bbd", "left", "normal", "Verdana, sans-serif");
  // progress dots
  const total = game.total, gap = 26, startX = 640 - ((total - 1) * gap) / 2;
  for (let i = 0; i < total; i++) {
    const found = i < game.foundCount;
    circle(ctx, startX + i * gap, 470, found ? 8 : 6.4, found ? "#57b06a" : "#39415f");
    if (found) text(ctx, "✓", startX + i * gap, 471, 10, "#ffffff", "center");
  }
  const streakText = game.streak >= 2 ? "🔥 Streak ×" + game.streak + "   " : "";
  text(ctx, streakText + "Mistakes " + game.mistakes + " · " + game.difficulty.name,
    1256, 452, 13.5, "#c9d2ea", "right", "normal", "Verdana, sans-serif");
  if (game.message && now < game.messageUntil) {
    const w = Math.min(760, 34 + game.message.length * 7.6);
    fillRound(ctx, 640 - w / 2, 430, w, 30, 15, "rgba(24,28,48,0.92)");
    ctx.strokeStyle = "rgba(255,214,140,0.6)"; ctx.lineWidth = 1.6;
    roundedRect(ctx, 640 - w / 2, 430, w, 30, 15); ctx.stroke();
    text(ctx, game.message, 640, 446, 15, "#fff3d6", "center", "normal");
  }
}

function drawReticle(ctx, view) {
  if (!view.reticleVisible) return;
  const originX = view.reticle.panel === 0 ? LEFT_X : RIGHT_X;
  const cx = originX + view.reticle.x, cy = PANEL_Y + view.reticle.y;
  glow(ctx, cx, cy, 44, "rgba(255,214,140,0.22)");
  ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd68c"; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(20,16,30,0.6)"; ctx.lineWidth = 6; ctx.globalCompositeOperation = "destination-over"; ctx.stroke();
  ctx.globalCompositeOperation = "source-over";
  line(ctx, cx - 36, cy, cx - 14, cy, "#ffd68c", 3);
  line(ctx, cx + 14, cy, cx + 36, cy, "#ffd68c", 3);
  line(ctx, cx, cy - 36, cx, cy - 14, "#ffd68c", 3);
  line(ctx, cx, cy + 14, cx, cy + 36, "#ffd68c", 3);
  circle(ctx, cx, cy, 3.2, "#ffd68c");
}

function drawMagnifier(game, ctx, view) {
  if (!view.magnifier || !view.mouse.inside) return;
  const { original, twin } = panelCanvases(game.levelIndex);
  const source = view.mouse.panel === 0 ? original : twin;
  const originX = view.mouse.panel === 0 ? LEFT_X : RIGHT_X;
  const cx = originX + view.mouse.x, cy = PANEL_Y + view.mouse.y;
  const R = 92, zoom = 1.9, srcR = R / zoom;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(source, view.mouse.x - srcR, view.mouse.y - srcR, srcR * 2, srcR * 2, cx - R, cy - R, R * 2, R * 2);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R - 5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2; ctx.stroke();
  line(ctx, cx + R * 0.72, cy + R * 0.72, cx + R * 1.12, cy + R * 1.12, "#8a6a44", 13);
  circle(ctx, cx, cy, 3, "#ffd94e");
}

function drawMenu(game, ctx) {
  drawBackdrop(ctx);
  text(ctx, "⚓ TWIN HARBOR", 640, 52, 46, "#ffd98a", "center");
  text(ctx, "Spot the lies between two near-identical pictures — six chapters, one sharp eye.",
    640, 88, 17, "#c9d2ea", "center", "normal");
  text(ctx, "★ " + game.totalStars() + " / 18 stars   ·   Best total " + game.totalBestScore(),
    640, 114, 14.5, "#8f9bbd", "center", "normal", "Verdana, sans-serif");
  LEVELS.forEach((level, i) => {
    const x = 36 + i * 204, y = 136, w = 188, h = 216;
    const locked = i + 1 > game.save.unlocked;
    const hover = game.hoverButton === "level-" + i;
    fillRound(ctx, x, y, w, h, 14, hover && !locked ? "#2e3757" : "#232a47");
    ctx.strokeStyle = locked ? "rgba(140,150,180,0.35)" : "#c9a86a"; ctx.lineWidth = 2;
    roundedRect(ctx, x, y, w, h, 14); ctx.stroke();
    const { original } = panelCanvases(i);
    ctx.save(); roundedRect(ctx, x + 10, y + 10, w - 20, 98, 9); ctx.clip();
    ctx.drawImage(original, x + 10, y + 10, w - 20, 98);
    if (locked) { ctx.fillStyle = "rgba(16,18,32,0.72)"; ctx.fillRect(x + 10, y + 10, w - 20, 98); }
    ctx.restore();
    if (locked) text(ctx, "🔒", x + w / 2, y + 60, 30, "#ffffff", "center");
    text(ctx, level.place.split("·")[0].trim(), x + w / 2, y + 128, 12, "#8f9bbd", "center", "bold", "Verdana, sans-serif");
    text(ctx, level.title, x + w / 2, y + 150, 16.5, locked ? "#8f9bbd" : "#fff3d6", "center");
    text(ctx, level.differences.length + " differences · " + formatClock(level.seconds),
      x + w / 2, y + 174, 13, "#c9d2ea", "center", "normal", "Verdana, sans-serif");
    const stars = game.save.stars[level.id] || 0;
    text(ctx, "★".repeat(stars) + "☆".repeat(3 - stars), x + w / 2, y + 198, 18, "#ffd94e", "center");
    if (!locked) game.buttons.push({ id: "level-" + i, x, y, w, h });
  });
  button(game, ctx, "difficulty", 356, 378, 250, 46,
    "Difficulty: " + game.difficulty.name + "  ⇄", { size: 16 });
  button(game, ctx, "help", 626, 378, 150, 46, "How to play", { size: 16 });
  button(game, ctx, "play", 796, 378, 170, 46, "▶  Set sail", { size: 17, primary: true });
  text(ctx, game.difficulty.blurb, 640, 448, 14.5, "#8f9bbd", "center", "normal");
  if (game.helpOpen) drawHelp(game, ctx);
}

function drawHelp(game, ctx) {
  ctx.fillStyle = "rgba(10,12,24,0.78)"; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  fillRound(ctx, 290, 52, 700, 376, 18, "#232a47");
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 2.4; roundedRect(ctx, 290, 52, 700, 376, 18); ctx.stroke();
  text(ctx, "How to play", 640, 92, 32, "#ffd98a", "center");
  const lines = [
    "Two pictures, almost twins. Click every detail that differs —",
    "on either picture. The counter up top shows how many remain.",
    "",
    "🖱  Mouse: click a difference. Hold Z (or Shift) for the magnifier.",
    "⌨  Keyboard: arrows / WASD move the brass reticle, Enter marks,",
    "     Tab jumps between pictures, H spends a hint, P pauses, M mutes.",
    "",
    "Correct finds build a streak and score more. A wrong click costs",
    "time and breaks the streak. Finish fast, clean and hint-free for ★★★.",
    "Clear a chapter to unlock the next of the six.",
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 136 + i * 27, 16.5, "#e8ecf8", "center", "normal"));
  button(game, ctx, "close-help", 540, 376, 200, 42, "Back", { primary: true, size: 16 });
}

function drawEndCard(game, ctx) {
  ctx.fillStyle = "rgba(10,12,24,0.72)"; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const campaign = game.screen === "campaign";
  const timeup = game.screen === "timeup";
  fillRound(ctx, 390, 74, 500, 332, 20, "#232a47");
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 2.6; roundedRect(ctx, 390, 74, 500, 332, 20); ctx.stroke();
  if (timeup) {
    text(ctx, "⏳ The tide went out…", 640, 128, 34, "#ff9a8a", "center");
    text(ctx, game.remaining + " difference" + (game.remaining === 1 ? "" : "s") + " stayed hidden in " + game.level.title + ".",
      640, 168, 16.5, "#e8ecf8", "center", "normal");
    text(ctx, "Score " + game.score + " · Mistakes " + game.mistakes + " · Best streak ×" + game.bestStreak,
      640, 202, 15.5, "#c9d2ea", "center", "normal", "Verdana, sans-serif");
    button(game, ctx, "retry", 470, 252, 160, 50, "↻ Try again", { primary: true, size: 17 });
    button(game, ctx, "menu", 650, 252, 160, 50, "Chapters", { size: 17 });
    return;
  }
  text(ctx, campaign ? "🏆 Every lie exposed!" : "✦ Chapter complete!", 640, 122, 34, "#ffd98a", "center");
  text(ctx, "★".repeat(game.starsEarned) + "☆".repeat(3 - game.starsEarned), 640, 164, 40, "#ffd94e", "center");
  text(ctx, game.level.title + " — all " + game.total + " differences found", 640, 202, 16.5, "#e8ecf8", "center", "normal");
  text(ctx, "Score " + game.score + " · Time left " + formatClock(game.timeLeft) +
    " · Mistakes " + game.mistakes + " · Best streak ×" + game.bestStreak,
    640, 232, 15, "#c9d2ea", "center", "normal", "Verdana, sans-serif");
  if (campaign) {
    text(ctx, "Campaign stars ★ " + game.totalStars() + " / 18 · Best total " + game.totalBestScore(),
      640, 262, 15.5, "#ffd98a", "center", "normal", "Verdana, sans-serif");
    button(game, ctx, "menu", 470, 296, 160, 50, "Chapters", { size: 17 });
    button(game, ctx, "retry", 650, 296, 160, 50, "↻ Replay", { primary: true, size: 17 });
  } else {
    button(game, ctx, "menu", 446, 296, 140, 50, "Chapters", { size: 16 });
    button(game, ctx, "retry", 600, 296, 130, 50, "↻ Replay", { size: 16 });
    button(game, ctx, "next", 744, 296, 140, 50, "Next ▶", { primary: true, size: 17 });
  }
}

export function renderFrame(game, ctx, view, now) {
  game.buttons = [];
  if (game.screen === "menu") { drawMenu(game, ctx); return; }
  drawBackdrop(ctx);
  const { original, twin } = panelCanvases(game.levelIndex);
  drawHeader(game, ctx, now);
  drawPanel(game, ctx, original, LEFT_X, "ORIGINAL", 0, now);
  drawPanel(game, ctx, twin, RIGHT_X, "TWIN", 1, now);
  drawMagnifier(game, ctx, view);
  drawReticle(ctx, view);
  drawFooter(game, ctx, now);
  if (game.paused && game.screen === "playing") {
    ctx.fillStyle = "rgba(10,12,24,0.72)"; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    text(ctx, "❚❚ Paused", 640, 196, 42, "#ffd98a", "center");
    text(ctx, game.level.blurb, 640, 238, 16.5, "#e8ecf8", "center", "normal");
    button(game, ctx, "resume", 480, 272, 150, 50, "▶ Resume", { primary: true, size: 17 });
    button(game, ctx, "menu", 650, 272, 150, 50, "Chapters", { size: 17 });
  }
  if (game.helpOpen) drawHelp(game, ctx);
  if (game.screen === "complete" || game.screen === "timeup" || game.screen === "campaign") drawEndCard(game, ctx);
}

export { DIFFICULTIES };
