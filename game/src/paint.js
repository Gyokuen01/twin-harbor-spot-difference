// Procedural painting primitives. Every scene is drawn from code with a
// fixed seed, so the left and right panels are pixel-twins except for the
// deliberate differences a level declares. No image assets anywhere.

import { makeRng, rngRange } from "./rng.js";

export const PANEL_W = 600;
export const PANEL_H = 350;

export function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function roundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function fillRound(ctx, x, y, w, h, r, color) {
  roundedRect(ctx, x, y, w, h, r); ctx.fillStyle = color; ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.stroke();
}

export function poly(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(255,220,150,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function paintStars(ctx, seed, count, maxY, color = "rgba(255,246,214,") {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const x = rng() * PANEL_W, y = rng() * maxY, r = rngRange(rng, 0.6, 1.9);
    circle(ctx, x, y, r, color + rngRange(rng, 0.35, 0.95).toFixed(2) + ")");
    if (r > 1.55) { // four-point sparkle on the brightest stars
      line(ctx, x - 4, y, x + 4, y, color + "0.5)", 1);
      line(ctx, x, y - 4, x, y + 4, color + "0.5)", 1);
    }
  }
}

export function paintCloud(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 22], [24, 4, 17], [-25, 5, 16], [8, -9, 15], [-10, -7, 13]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * scale, y + dy * scale, r * scale * 1.35, r * scale * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintMoon(ctx, x, y, r, crescent) {
  glow(ctx, x, y, r * 3.1, "rgba(255,240,190,0.35)");
  circle(ctx, x, y, r, "#f7ead0");
  circle(ctx, x - r * 0.35, y - r * 0.2, r * 0.16, "#e8d5ae");
  circle(ctx, x + r * 0.3, y + r * 0.35, r * 0.12, "#e8d5ae");
  circle(ctx, x + r * 0.45, y - r * 0.4, r * 0.09, "#e8d5ae");
  if (crescent) circle(ctx, x + r * 0.55, y - r * 0.25, r * 0.88, "rgba(24,28,54,0.92)");
}

export function paintBird(ctx, x, y, scale, color) {
  ctx.beginPath();
  ctx.moveTo(x - 9 * scale, y);
  ctx.quadraticCurveTo(x - 4 * scale, y - 6 * scale, x, y);
  ctx.quadraticCurveTo(x + 4 * scale, y - 6 * scale, x + 9 * scale, y);
  ctx.strokeStyle = color; ctx.lineWidth = 2 * scale; ctx.lineCap = "round"; ctx.stroke();
}

export function paintPineTree(ctx, x, baseY, h, dark, light) {
  fillRound(ctx, x - 3, baseY - h * 0.16, 6, h * 0.16, 2, "#5a4030");
  for (let i = 0; i < 4; i++) {
    const w = h * (0.52 - i * 0.1), topY = baseY - h * (0.32 + i * 0.19);
    poly(ctx, [[x - w / 2, topY + h * 0.3], [x + w / 2, topY + h * 0.3], [x, topY]], i % 2 ? light : dark);
  }
}

export function paintRoundTree(ctx, x, baseY, h, dark, light, fruitColor) {
  ctx.beginPath();
  ctx.moveTo(x - 5, baseY); ctx.quadraticCurveTo(x - 2, baseY - h * 0.45, x - 14, baseY - h * 0.62);
  ctx.lineTo(x - 8, baseY - h * 0.66); ctx.quadraticCurveTo(x, baseY - h * 0.5, x + 12, baseY - h * 0.7);
  ctx.lineTo(x + 17, baseY - h * 0.64); ctx.quadraticCurveTo(x + 4, baseY - h * 0.42, x + 5, baseY);
  ctx.closePath(); ctx.fillStyle = "#5d4230"; ctx.fill();
  const blobs = [[0, -0.82, 0.34], [-0.24, -0.68, 0.26], [0.24, -0.7, 0.27], [0, -0.6, 0.3]];
  blobs.forEach(([dx, dy, r], i) => circle(ctx, x + dx * h, baseY + dy * h, r * h, i % 2 ? light : dark));
  if (fruitColor) {
    const rng = makeRng(Math.floor(x * 7 + baseY));
    for (let i = 0; i < 9; i++) {
      circle(ctx, x + rngRange(rng, -0.3, 0.3) * h, baseY - rngRange(rng, 0.55, 0.95) * h, 3.2, fruitColor);
    }
  }
}

export function paintLampPost(ctx, x, baseY, h, lit) {
  line(ctx, x, baseY, x, baseY - h, "#2c2f3d", 4);
  line(ctx, x - 8, baseY, x + 8, baseY, "#2c2f3d", 4);
  if (lit) glow(ctx, x, baseY - h - 6, 34, "rgba(255,205,110,0.55)");
  poly(ctx, [[x - 9, baseY - h + 2], [x + 9, baseY - h + 2], [x + 6, baseY - h - 14], [x - 6, baseY - h - 14]], lit ? "#ffd98a" : "#4a4f63");
  poly(ctx, [[x - 11, baseY - h - 14], [x + 11, baseY - h - 14], [x, baseY - h - 23]], "#23263a");
  circle(ctx, x, baseY - h - 24, 2.6, "#23263a");
}

export function paintWindow(ctx, x, y, w, h, lit, frame = "#3a2f2a") {
  fillRound(ctx, x - 2, y - 2, w + 4, h + 4, 3, frame);
  fillRound(ctx, x, y, w, h, 2, lit ? "#ffd98a" : "#33415e");
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 1.5, "rgba(255,205,110,0.28)");
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 2);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 2);
}

export function paintHouse(ctx, x, baseY, w, h, wall, roof, litWindows, seed) {
  fillRound(ctx, x, baseY - h, w, h, 3, wall);
  poly(ctx, [[x - 7, baseY - h], [x + w + 7, baseY - h], [x + w / 2, baseY - h - h * 0.42]], roof);
  fillRound(ctx, x + w * 0.68, baseY - h - h * 0.34, 9, h * 0.3, 2, "#8a6a58"); // chimney
  const rng = makeRng(seed);
  const cols = Math.max(2, Math.floor(w / 30)), rows = Math.max(1, Math.floor(h / 42));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x + 9 + c * ((w - 18) / Math.max(1, cols - 1)) - 7;
    const wy = baseY - h + 12 + r * 40;
    if (wy + 20 > baseY - 26) continue;
    paintWindow(ctx, wx, wy, 14, 19, litWindows && rng() > 0.35);
  }
  fillRound(ctx, x + w / 2 - 9, baseY - 30, 18, 30, 7, "#4a3428"); // arched door
  circle(ctx, x + w / 2 + 5, baseY - 15, 2, "#ffd98a");
}

export function paintCat(ctx, x, y, scale, color, tailUp = true) {
  ellipse(ctx, x, y, 13 * scale, 8 * scale, color);                    // body
  circle(ctx, x + 11 * scale, y - 7 * scale, 7 * scale, color);        // head
  poly(ctx, [[x + 6 * scale, y - 12 * scale], [x + 8 * scale, y - 19 * scale], [x + 11 * scale, y - 12 * scale]], color);
  poly(ctx, [[x + 12 * scale, y - 12 * scale], [x + 16 * scale, y - 18 * scale], [x + 17 * scale, y - 11 * scale]], color);
  ctx.beginPath();                                                      // tail
  ctx.moveTo(x - 12 * scale, y - 2 * scale);
  if (tailUp) ctx.quadraticCurveTo(x - 20 * scale, y - 16 * scale, x - 14 * scale, y - 24 * scale);
  else ctx.quadraticCurveTo(x - 22 * scale, y + 4 * scale, x - 26 * scale, y + 6 * scale);
  ctx.strokeStyle = color; ctx.lineWidth = 4 * scale; ctx.lineCap = "round"; ctx.stroke();
  circle(ctx, x + 13.5 * scale, y - 8 * scale, 1.3 * scale, "#ffe9a8"); // eye glint
  line(ctx, x - 6 * scale, y + 7 * scale, x - 6 * scale, y + 11 * scale, color, 3.4 * scale);
  line(ctx, x + 7 * scale, y + 7 * scale, x + 7 * scale, y + 11 * scale, color, 3.4 * scale);
}

export function paintPerson(ctx, x, baseY, h, coat, hat) {
  line(ctx, x - 4, baseY, x - 2, baseY - h * 0.42, "#2e2a33", 5);
  line(ctx, x + 5, baseY, x + 3, baseY - h * 0.42, "#2e2a33", 5);
  poly(ctx, [[x - 9, baseY - h * 0.38], [x + 9, baseY - h * 0.38], [x + 6, baseY - h * 0.78], [x - 6, baseY - h * 0.78]], coat);
  circle(ctx, x, baseY - h * 0.87, h * 0.11, "#e8b58e");
  if (hat) { fillRound(ctx, x - h * 0.17, baseY - h * 0.96, h * 0.34, 4, 2, hat); fillRound(ctx, x - h * 0.1, baseY - h * 1.08, h * 0.2, h * 0.13, 3, hat); }
  line(ctx, x - 7, baseY - h * 0.72, x - 13, baseY - h * 0.45, coat, 5);
  line(ctx, x + 7, baseY - h * 0.72, x + 13, baseY - h * 0.5, coat, 5);
}

export function paintBunting(ctx, x1, y1, x2, y2, sag, colors, seed, skipIndex = -1) {
  const rng = makeRng(seed);
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.strokeStyle = "rgba(40,34,40,0.75)"; ctx.lineWidth = 1.6; ctx.stroke();
  const flags = Math.floor(Math.hypot(x2 - x1, y2 - y1) / 26);
  for (let i = 1; i < flags; i++) {
    if (i === skipIndex) continue;
    const t = i / flags;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    poly(ctx, [[px - 7, py], [px + 7, py], [px, py + 15]], colors[Math.floor(rng() * colors.length)]);
  }
}

export function paintLanternString(ctx, x1, y1, x2, y2, sag, colors, seed, recolorIndex = -1, recolorTo = "#7fd4ff") {
  const rng = makeRng(seed);
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.strokeStyle = "rgba(20,18,30,0.8)"; ctx.lineWidth = 1.6; ctx.stroke();
  const count = Math.floor(Math.hypot(x2 - x1, y2 - y1) / 44);
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    const color = i === recolorIndex ? recolorTo : colors[Math.floor(rng() * colors.length)];
    line(ctx, px, py, px, py + 7, "rgba(20,18,30,0.8)", 1.4);
    glow(ctx, px, py + 16, 21, "rgba(255,190,100,0.32)");
    ellipse(ctx, px, py + 16, 9, 11, color);
    line(ctx, px - 9, py + 16, px + 9, py + 16, "rgba(90,40,30,0.35)", 1.2);
    line(ctx, px, py + 5, px, py + 27, "rgba(90,40,30,0.35)", 1.2);
  }
}

export function paintCrate(ctx, x, y, size, color) {
  fillRound(ctx, x, y, size, size, 3, color);
  ctx.strokeStyle = "rgba(60,38,22,0.55)"; ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
  line(ctx, x + 2, y + 2, x + size - 2, y + size - 2, "rgba(60,38,22,0.4)", 2);
  line(ctx, x + size - 2, y + 2, x + 2, y + size - 2, "rgba(60,38,22,0.4)", 2);
}

export function paintBarrel(ctx, x, baseY, h, color) {
  ctx.beginPath();
  ctx.moveTo(x - h * 0.3, baseY);
  ctx.quadraticCurveTo(x - h * 0.42, baseY - h / 2, x - h * 0.3, baseY - h);
  ctx.lineTo(x + h * 0.3, baseY - h);
  ctx.quadraticCurveTo(x + h * 0.42, baseY - h / 2, x + h * 0.3, baseY);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  line(ctx, x - h * 0.36, baseY - h * 0.72, x + h * 0.36, baseY - h * 0.72, "rgba(40,26,18,0.6)", 3);
  line(ctx, x - h * 0.38, baseY - h * 0.3, x + h * 0.38, baseY - h * 0.3, "rgba(40,26,18,0.6)", 3);
}

export function paintBookRow(ctx, x, y, width, seed, gapAt = -1) {
  const rng = makeRng(seed);
  const palette = ["#a63d40", "#2e6f6a", "#c98a2d", "#44548f", "#7a4a7e", "#3f7a3a", "#b0622f", "#5b7fa6"];
  let cx = x, index = 0;
  while (cx < x + width - 10) {
    const bw = rngRange(rng, 9, 15), bh = rngRange(rng, 34, 48);
    if (index !== gapAt) {
      fillRound(ctx, cx, y - bh, bw, bh, 2, palette[Math.floor(rng() * palette.length)]);
      line(ctx, cx + 2, y - bh + 7, cx + bw - 2, y - bh + 7, "rgba(255,230,170,0.75)", 2);
      line(ctx, cx + 2, y - 8, cx + bw - 2, y - 8, "rgba(255,230,170,0.5)", 2);
    } else {
      rng(); rng(); // keep the seeded sequence identical on both panels
    }
    cx += bw + 2; index++;
  }
}

export function paintSign(ctx, x, y, w, h, board, symbol) {
  fillRound(ctx, x, y, w, h, 5, board);
  ctx.strokeStyle = "rgba(255,232,180,0.8)"; ctx.lineWidth = 2;
  roundedRect(ctx, x + 3, y + 3, w - 6, h - 6, 4); ctx.stroke();
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "bold " + Math.floor(h * 0.58) + "px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(symbol, x + w / 2, y + h / 2 + 1);
}

export function paintButterfly(ctx, x, y, scale, color) {
  ellipse(ctx, x - 8 * scale, y - 4 * scale, 9 * scale, 6 * scale, color, -0.6);
  ellipse(ctx, x + 8 * scale, y - 4 * scale, 9 * scale, 6 * scale, color, 0.6);
  ellipse(ctx, x - 6 * scale, y + 5 * scale, 7 * scale, 5 * scale, color, 0.5);
  ellipse(ctx, x + 6 * scale, y + 5 * scale, 7 * scale, 5 * scale, color, -0.5);
  ellipse(ctx, x, y, 2.4 * scale, 8 * scale, "#33283a");
  line(ctx, x, y - 7 * scale, x - 6 * scale, y - 14 * scale, "#33283a", 1.4);
  line(ctx, x, y - 7 * scale, x + 6 * scale, y - 14 * scale, "#33283a", 1.4);
}

export function paintOwl(ctx, x, y, scale, eyesOpen = true) {
  ellipse(ctx, x, y, 13 * scale, 16 * scale, "#7a5a42");
  ellipse(ctx, x, y + 5 * scale, 8 * scale, 10 * scale, "#c9a87c");
  poly(ctx, [[x - 11 * scale, y - 12 * scale], [x - 6 * scale, y - 20 * scale], [x - 2 * scale, y - 12 * scale]], "#7a5a42");
  poly(ctx, [[x + 11 * scale, y - 12 * scale], [x + 6 * scale, y - 20 * scale], [x + 2 * scale, y - 12 * scale]], "#7a5a42");
  circle(ctx, x - 5 * scale, y - 6 * scale, 4.6 * scale, "#f3e2c2");
  circle(ctx, x + 5 * scale, y - 6 * scale, 4.6 * scale, "#f3e2c2");
  if (eyesOpen) {
    circle(ctx, x - 5 * scale, y - 6 * scale, 2.2 * scale, "#241d2e");
    circle(ctx, x + 5 * scale, y - 6 * scale, 2.2 * scale, "#241d2e");
  } else {
    line(ctx, x - 8 * scale, y - 6 * scale, x - 2 * scale, y - 6 * scale, "#241d2e", 2);
    line(ctx, x + 2 * scale, y - 6 * scale, x + 8 * scale, y - 6 * scale, "#241d2e", 2);
  }
  poly(ctx, [[x - 2.6 * scale, y - 1 * scale], [x + 2.6 * scale, y - 1 * scale], [x, y + 3.4 * scale]], "#e0a33e");
}

export function paintVignette(ctx) {
  const g = ctx.createRadialGradient(300, 165, 190, 300, 175, 430);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(10,8,24,0.28)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
