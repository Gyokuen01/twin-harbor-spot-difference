// Six hand-built procedural scenes. Each level lists its differences with
// the exact spot a player must click; the painter receives the set of
// difference ids that are "changed" on the right-hand panel and alters
// exactly those details. The left panel is always painted with an empty set.

import {
  PANEL_W, PANEL_H, verticalGradient, fillRound, circle, ellipse, line, poly, glow,
  paintStars, paintCloud, paintMoon, paintBird, paintPineTree, paintRoundTree,
  paintLampPost, paintWindow, paintHouse, paintCat, paintPerson, paintBunting,
  paintLanternString, paintCrate, paintBarrel, paintBookRow, paintSign,
  paintButterfly, paintOwl, paintVignette, roundedRect,
} from "./paint.js";
import { makeRng, rngRange } from "./rng.js";

const has = (changed, id) => changed.has(id);

/* ---------------------------------------------------------- 1 · Harbor */
function paintBoat(ctx, x, waterY, scale, hull, sail, flagColor) {
  line(ctx, x, waterY - 6 * scale, x, waterY - 78 * scale, "#4a3626", 3.4 * scale);
  poly(ctx, [[x + 4 * scale, waterY - 74 * scale], [x + 4 * scale, waterY - 16 * scale], [x + 40 * scale, waterY - 16 * scale]], sail);
  poly(ctx, [[x - 4 * scale, waterY - 66 * scale], [x - 4 * scale, waterY - 16 * scale], [x - 30 * scale, waterY - 16 * scale]], "#f2e7d3");
  if (flagColor) poly(ctx, [[x, waterY - 78 * scale], [x + 20 * scale, waterY - 72 * scale], [x, waterY - 66 * scale]], flagColor);
  poly(ctx, [[x - 42 * scale, waterY - 12 * scale], [x + 46 * scale, waterY - 12 * scale],
             [x + 32 * scale, waterY + 8 * scale], [x - 28 * scale, waterY + 8 * scale]], hull);
  line(ctx, x - 42 * scale, waterY - 12 * scale, x + 46 * scale, waterY - 12 * scale, "#ffe2ae", 3 * scale);
  ellipse(ctx, x, waterY + 14 * scale, 46 * scale, 5 * scale, "rgba(255,255,255,0.22)");
}

function paintHarbor(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, 0, 230, [[0, "#2c3a63"], [0.45, "#7a5a7e"], [0.78, "#e08a5a"], [1, "#f7bd7a"]]);
  ctx.fillRect(0, 0, PANEL_W, 232);
  glow(ctx, 452, 196, 120, "rgba(255,190,110,0.65)");
  circle(ctx, 452, 196, 30, "#ffd98f");
  paintCloud(ctx, 96, 52, 1, "rgba(255,205,180,0.75)");
  paintCloud(ctx, 300, 38, 0.8, "rgba(255,190,175,0.6)");
  paintCloud(ctx, 520, 66, 0.9, "rgba(255,215,190,0.65)");
  paintBird(ctx, 150, 88, 1, "#3a3350"); paintBird(ctx, 182, 74, 0.8, "#3a3350");
  paintBird(ctx, 392, 58, 0.9, "#3a3350");
  if (!has(changed, "gull")) paintBird(ctx, 238, 104, 1.05, "#332c48");
  poly(ctx, [[0, 212], [120, 168], [250, 206], [380, 176], [600, 214], [600, 240], [0, 240]], "#4c4468");
  // harbour houses
  paintHouse(ctx, 14, 232, 74, 92, "#e8c39a", "#9c4a44", true, 11);
  paintHouse(ctx, 96, 232, 84, 112, "#d9a0a6", "#6d4a63", true, 23);
  paintHouse(ctx, 188, 232, 70, 84, "#a8c3b8", "#49655e", true, 37);
  paintWindow(ctx, 131, 132, 16, 21, !has(changed, "dormer-window")); // the watched window
  // sea
  ctx.fillStyle = verticalGradient(ctx, 228, PANEL_H, [[0, "#e8975f"], [0.25, "#7d6a8a"], [1, "#2e3d63"]]);
  ctx.fillRect(0, 228, PANEL_W, PANEL_H - 228);
  const rng = makeRng(99);
  for (let i = 0; i < 46; i++) {
    const y = rngRange(rng, 238, 338), w = rngRange(rng, 12, 44);
    const nearSun = Math.abs(rngRange(rng, 0, 600) - 452) < 90;
    line(ctx, rng() * 580, y, rng() * 580 + w, y, nearSun ? "rgba(255,205,130,0.55)" : "rgba(220,230,255,0.28)", 2);
  }
  paintBoat(ctx, 330, 262, 1, "#8a4a3a", "#f7ecd8", has(changed, "boat-flag") ? null : "#d64545");
  paintBoat(ctx, 150, 292, 0.72, "#3f6d6a", has(changed, "sail-stripe") ? "#f7ecd8" : "#f2c14e", "#3f7ab5");
  paintBoat(ctx, 468, 300, 0.6, "#5b4a7a", "#efe3f2", "#e08a3c");
  // lighthouse on its rock
  poly(ctx, [[486, 252], [512, 214], [548, 214], [574, 252], [560, 268], [500, 268]], "#4a4258");
  const band = has(changed, "lighthouse-band") ? "#2e8f86" : "#c64545";
  poly(ctx, [[512, 216], [548, 216], [544, 150], [516, 150]], "#f4ead8");
  poly(ctx, [[514, 196], [546, 196], [545, 176], [515, 176]], band);
  poly(ctx, [[516, 158], [544, 158], [543, 142], [517, 142]], band);
  fillRound(ctx, 514, 122, 32, 22, 3, "#332c48");
  glow(ctx, 530, 133, 40, "rgba(255,220,140,0.8)");
  circle(ctx, 530, 133, 8, "#ffe9a8");
  poly(ctx, [[508, 124], [552, 124], [530, 104]], "#332c48");
  paintWindow(ctx, 524, 204, 11, 15, true);
  // foreground pier
  ctx.fillStyle = "#5d4633"; ctx.fillRect(0, 318, PANEL_W, 32);
  for (let x = 6; x < PANEL_W; x += 42) line(ctx, x, 320, x - 8, 350, "rgba(40,26,16,0.5)", 3);
  line(ctx, 0, 318, PANEL_W, 318, "#8a6a4a", 4);
  paintCrate(ctx, 52, 284, 34, has(changed, "crate") ? "#3f7ab5" : "#b07a45");
  paintCrate(ctx, 88, 292, 26, "#9c6a3d");
  paintCrate(ctx, 62, 256, 28, "#c08a52");
  paintBarrel(ctx, 132, 320, 38, "#7a5636");
  paintBarrel(ctx, 162, 320, 30, "#8a6540");
  paintLampPost(ctx, 268, 322, 74, !has(changed, "pier-lamp"));
  paintBunting(ctx, 268, 252, 470, 268, 30, ["#d64545", "#f2c14e", "#3f9d8a", "#e8e3d5"], 7);
  line(ctx, 470, 322, 470, 268, "#4a3626", 4);
  if (!has(changed, "pier-cat")) paintCat(ctx, 424, 312, 1.05, "#2e2a3a");
  paintPerson(ctx, 512, 322, 62, "#44548f", "#c64545");
  paintVignette(ctx);
}

/* ---------------------------------------------------------- 2 · Market */
function paintStall(ctx, x, awningA, awningB, seed) {
  fillRound(ctx, x, 252, 172, 66, 4, "#6b4a34");                 // counter
  fillRound(ctx, x - 4, 246, 180, 12, 4, "#8a6540");
  line(ctx, x + 8, 318, x + 8, 168, "#4a3626", 5);
  line(ctx, x + 164, 318, x + 164, 168, "#4a3626", 5);
  for (let i = 0; i < 8; i++) {                                   // striped awning
    const sx = x - 8 + i * 23.5;
    poly(ctx, [[sx, 168], [sx + 23.5, 168], [sx + 18, 138], [sx + 5, 138]], i % 2 ? awningA : awningB);
    ellipse(ctx, sx + 11.75, 168, 11.75, 7, i % 2 ? awningA : awningB);
  }
  const rng = makeRng(seed);                                      // hanging goods silhouettes
  for (let i = 0; i < 5; i++) {
    const hx = x + 24 + i * 32;
    line(ctx, hx, 176, hx, 190, "rgba(30,24,30,0.7)", 1.6);
    circle(ctx, hx, 198, rngRange(rng, 6, 9), ["#c98a2d", "#a63d40", "#3f7a3a"][i % 3]);
  }
}

function paintMarket(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, 0, PANEL_H, [[0, "#141a38"], [0.55, "#33254e"], [1, "#4a2c44"]]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  paintStars(ctx, 41, 90, 150);
  paintMoon(ctx, 536, 52, 24, has(changed, "moon-phase"));
  poly(ctx, [[0, 150], [70, 104], [150, 142], [240, 96], [330, 140], [430, 100], [520, 138], [600, 108], [600, 190], [0, 190]], "#1d1c38");
  for (let i = 0; i < 26; i++) {
    const rng = makeRng(300 + i);
    paintWindow(ctx, 12 + rng() * 560, 118 + rng() * 44, 9, 12, rng() > 0.3, "#14122a");
  }
  paintLanternString(ctx, 6, 62, 594, 62, 44, ["#e85454", "#f2a03c", "#f7d154", "#e87ab0"], 5,
    has(changed, "lantern") ? 4 : -1);
  paintBunting(ctx, 20, 118, 300, 106, 26, ["#3f9d8a", "#f2c14e", "#d64545"], 13,
    has(changed, "bunting-flag") ? 5 : -1);
  paintSign(ctx, 262, 96, 76, 34, "#5d3428", has(changed, "stall-sign") ? "★" : "魚");
  paintStall(ctx, 18, "#c64545", "#f2e3c8", 21);
  paintStall(ctx, 214, has(changed, "awning") ? "#7a4a9e" : "#2e8f86", "#f2e3c8", 22);
  paintStall(ctx, 410, "#e08a3c", "#f2e3c8", 23);
  // fruit stall: pyramids of oranges, apples, and the watched melons
  const fruit = (cx, cy, color, rows) => {
    for (let r = 0; r < rows; r++) for (let i = 0; i < rows - r; i++)
      circle(ctx, cx + (i - (rows - r - 1) / 2) * 17, cy - r * 13, 8.5, color);
  };
  fruit(58, 238, "#f08a2e", 4); fruit(122, 238, "#c63d4a", 3); fruit(162, 240, "#a8c256", 3);
  if (!has(changed, "melons")) { ellipse(ctx, 92, 224, 17, 12, "#3f7a4a"); ellipse(ctx, 92, 224, 12, 8, "#57a05e"); }
  else { ellipse(ctx, 92, 230, 17, 10, "#8a6540"); }
  // jar stall
  const jarColors = ["#3f7ab5", "#c98a2d", "#7a4a7e", "#2e8f86", "#a63d40"];
  jarColors.forEach((c, i) => {
    const jx = 244 + i * 30, color = i === 2 && has(changed, "jar") ? "#e85454" : c;
    ellipse(ctx, jx, 228, 12, 15, color);
    fillRound(ctx, jx - 6, 208, 12, 8, 3, color);
    ellipse(ctx, jx - 4, 222, 3.4, 6, "rgba(255,255,255,0.35)");
  });
  // fabric stall: hanging bolts of cloth
  ["#7a4a9e", "#2e8f86", "#e08a3c", "#c64545", "#44548f"].forEach((c, i) => {
    const fx = 434 + i * 30;
    fillRound(ctx, fx, 196, 22, 52, 3, c);
    line(ctx, fx + 6, 200, fx + 6, 244, "rgba(255,255,255,0.3)", 3);
    line(ctx, fx + 15, 200, fx + 15, 244, "rgba(0,0,0,0.18)", 3);
  });
  paintPerson(ctx, 104, 318, 66, "#7a4a2e", has(changed, "vendor-hat") ? "#2e8f86" : "#f2c14e");
  paintPerson(ctx, 492, 318, 62, "#44548f", "#e8e3d5");
  paintCat(ctx, 330, 306, 0.95, "#d98a4a", !has(changed, "cat-tail"));
  paintCrate(ctx, 196, 292, 28, "#9c6a3d");
  paintBarrel(ctx, 392, 320, 36, "#6b4a34");
  ctx.fillStyle = "#2a2138"; ctx.fillRect(0, 318, PANEL_W, 32);
  const rng = makeRng(77);
  for (let i = 0; i < 30; i++) ellipse(ctx, rng() * 600, rngRange(rng, 324, 344), rngRange(rng, 8, 20), 3, "rgba(255,220,170,0.10)");
  paintVignette(ctx);
}

/* ----------------------------------------------------- 3 · Observatory */
function paintObservatory(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, 0, PANEL_H, [[0, "#0c1230"], [0.6, "#1d2a52"], [1, "#2c3a5e"]]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  paintStars(ctx, 123, 170, 240);
  // ringed planet
  glow(ctx, 92, 66, 58, "rgba(190,170,255,0.4)");
  circle(ctx, 92, 66, 21, "#c9a86a");
  ellipse(ctx, 92, 60, 21, 7, "#dcbd84");
  if (!has(changed, "planet-ring")) {
    ctx.beginPath(); ctx.ellipse(92, 66, 40, 11, -0.28, 0, Math.PI * 2);
    ctx.strokeStyle = "#e8d9ae"; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(92, 66, 40, 11, -0.28, Math.PI * 0.05, Math.PI * 0.95);
    ctx.strokeStyle = "rgba(232,217,174,0.45)"; ctx.lineWidth = 2.4; ctx.stroke();
  }
  paintMoon(ctx, 548, 48, 17, false);
  // constellation
  const stars = [[210, 52], [248, 78], [292, 62], [330, 92], [372, 70]];
  stars.forEach(([x, y], i) => {
    if (i > 0 && !(has(changed, "constellation") && i === 3)) line(ctx, stars[i - 1][0], stars[i - 1][1], x, y, "rgba(200,220,255,0.45)", 1.4);
    if (!(has(changed, "constellation") && i === 3)) circle(ctx, x, y, 3, "#fff3cf");
  });
  poly(ctx, [[0, 268], [140, 216], [300, 252], [460, 208], [600, 250], [600, 350], [0, 350]], "#1c2b3a");
  poly(ctx, [[0, 300], [200, 262], [420, 292], [600, 272], [600, 350], [0, 350]], "#16242f");
  // cabin
  paintHouse(ctx, 52, 296, 96, 76, "#7a5a44", "#4a3428", true, 55);
  paintWindow(ctx, 118, 240, 15, 19, !has(changed, "cabin-window"));
  line(ctx, 74, 206, 74, 188, "#4a3428", 5); // chimney smoke
  paintCloud(ctx, 82, 176, 0.42, "rgba(220,225,245,0.5)");
  paintCloud(ctx, 104, 162, 0.34, "rgba(220,225,245,0.38)");
  // observatory dome + telescope
  fillRound(ctx, 356, 232, 150, 84, 5, "#8a93ad");
  for (let i = 0; i < 4; i++) line(ctx, 362, 252 + i * 18, 500, 252 + i * 18, "rgba(50,58,84,0.35)", 2);
  paintWindow(ctx, 382, 262, 15, 20, true); paintWindow(ctx, 462, 262, 15, 20, true);
  fillRound(ctx, 418, 272, 26, 44, 10, has(changed, "dome-door") ? "#c64545" : "#44548f");
  ctx.beginPath(); ctx.arc(431, 234, 76, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = "#c7cede"; ctx.fill();
  ctx.beginPath(); ctx.arc(431, 234, 76, Math.PI, 0);
  ctx.strokeStyle = "rgba(70,82,110,0.6)"; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 1; i < 5; i++) {
    const a = Math.PI + (i / 5) * Math.PI;
    line(ctx, 431, 234, 431 + Math.cos(a) * 76, 234 + Math.sin(a) * 76, "rgba(70,82,110,0.4)", 2);
  }
  poly(ctx, [[414, 234], [448, 234], [442, 162], [420, 162]], "#232c48"); // dome slit
  const tilt = has(changed, "telescope") ? 0.5 : -0.62;
  ctx.save(); ctx.translate(431, 196); ctx.rotate(tilt);
  fillRound(ctx, -9, -62, 18, 74, 7, "#d9a84e");
  fillRound(ctx, -12, -70, 24, 14, 5, "#8a6a2e");
  circle(ctx, 0, -63, 6, "#bfe3ff");
  ctx.restore();
  if (!has(changed, "dome-flag")) {
    line(ctx, 431, 158, 431, 138, "#8a93ad", 3);
    poly(ctx, [[431, 138], [452, 143], [431, 149]], "#e85454");
  }
  // pines, fence, path lanterns, owl
  paintPineTree(ctx, 196, 302, 96, "#1e4636", "#2c5f47");
  paintPineTree(ctx, 238, 310, 74, "#1e4636", "#2c5f47");
  if (!has(changed, "pine")) paintPineTree(ctx, 322, 306, 62, "#1e4636", "#2c5f47");
  paintPineTree(ctx, 540, 308, 88, "#1e4636", "#2c5f47");
  paintPineTree(ctx, 576, 314, 66, "#1e4636", "#2c5f47");
  for (let x = 160; x <= 350; x += 26) fillRound(ctx, x, 312, 5, 22, 2, "#5d4633");
  line(ctx, 158, 320, 356, 320, "#5d4633", 4);
  poly(ctx, [[250, 350], [330, 350], [420, 318], [392, 318]], "#3d4a5a");
  paintLampPost(ctx, 300, 338, 40, true);
  paintLampPost(ctx, 368, 330, 36, !has(changed, "path-lamp"));
  line(ctx, 196, 232, 252, 222, "#3a2c20", 6);
  paintOwl(ctx, 232, 208, 1, !has(changed, "owl-eyes"));
  ellipse(ctx, 128, 330, 26, 6, "rgba(190,215,255,0.16)");
  paintVignette(ctx);
}

/* ------------------------------------------------------ 4 · Glasshouse */
function paintMonstera(ctx, x, baseY, scale, color) {
  for (let i = -2; i <= 2; i++) {
    const lx = x + i * 26 * scale, ly = baseY - (86 - Math.abs(i) * 14) * scale;
    line(ctx, x, baseY, lx, ly, "#2c5f3a", 3.4 * scale);
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(i * 0.42);
    ellipse(ctx, 0, -16 * scale, 17 * scale, 26 * scale, color);
    line(ctx, 0, 8 * scale, 0, -40 * scale, "rgba(20,60,34,0.55)", 2.4 * scale);
    ctx.restore();
  }
}

function paintGlasshouse(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, 0, PANEL_H, [[0, "#bfe0d8"], [0.5, "#e9f2d8"], [1, "#cfe3c0"]]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  glow(ctx, 500, 58, 90, "rgba(255,240,180,0.8)");
  circle(ctx, has(changed, "glass-sun") ? 452 : 500, 58, 24, "#fff0b0");
  paintCloud(ctx, 130, 56, 0.9, "rgba(255,255,255,0.8)");
  paintCloud(ctx, 330, 40, 0.7, "rgba(255,255,255,0.65)");
  // arched glass ribs
  ctx.strokeStyle = "rgba(70,110,100,0.55)"; ctx.lineWidth = 5;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(30 + i * 135, 350);
    ctx.quadraticCurveTo(30 + i * 135, 30, 300, 14);
    ctx.quadraticCurveTo(570 - (4 - i) * 0, 30, 570, 350);
    if (i === 0) ctx.stroke();
  }
  for (const x of [30, 165, 300, 435, 570]) line(ctx, x, 350, x, 96, "rgba(70,110,100,0.4)", 4);
  ctx.beginPath(); ctx.arc(300, 350, 272, Math.PI, 0); ctx.strokeStyle = "rgba(70,110,100,0.6)"; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(300, 350, 196, Math.PI, 0); ctx.strokeStyle = "rgba(70,110,100,0.35)"; ctx.lineWidth = 4; ctx.stroke();
  line(ctx, 28, 196, 572, 196, "rgba(70,110,100,0.35)", 4);
  // floor tiles
  ctx.fillStyle = "#a8bfa0"; ctx.fillRect(0, 300, PANEL_W, 50);
  for (let x = 0; x < 600; x += 50) line(ctx, x, 300, x - 16, 350, "rgba(70,100,70,0.4)", 2);
  line(ctx, 0, 322, 600, 322, "rgba(70,100,70,0.4)", 2);
  if (!has(changed, "floor-diamond")) poly(ctx, [[300, 306], [322, 322], [300, 338], [278, 322]], "#c97a4a");
  else poly(ctx, [[300, 306], [322, 322], [300, 338], [278, 322]], "#7a9e8a");
  // plants
  paintMonstera(ctx, 84, 316, 1.15, "#2e7a4a");
  paintMonstera(ctx, 520, 316, 1.05, has(changed, "monstera") ? "#7ab54a" : "#2e7a4a");
  paintRoundTree(ctx, 196, 318, 150, "#2c6e44", "#3f9455", "#e87ab0");
  paintRoundTree(ctx, 428, 318, 132, "#2c6e44", "#3f9455", null);
  // hanging pots
  const hanging = [[150, 128], [300, 104], [452, 128]];
  hanging.forEach(([hx, hy], i) => {
    if (i === 1 && has(changed, "hanging-pot")) return;
    line(ctx, hx, hy - 52, hx, hy, "rgba(70,90,70,0.8)", 2);
    poly(ctx, [[hx - 17, hy], [hx + 17, hy], [hx + 12, hy + 22], [hx - 12, hy + 22]], "#b0622f");
    for (let v = -2; v <= 2; v++) {
      ctx.beginPath(); ctx.moveTo(hx + v * 6, hy + 4);
      ctx.quadraticCurveTo(hx + v * 11, hy + 26, hx + v * 9, hy + 40 + Math.abs(v) * -4);
      ctx.strokeStyle = "#3f9455"; ctx.lineWidth = 3; ctx.stroke();
      circle(ctx, hx + v * 9, hy + 38, 4.4, "#57b06a");
    }
  });
  // fountain
  ellipse(ctx, 300, 300, 74, 17, "#7fa8b8");
  ellipse(ctx, 300, 295, 74, 17, "#a8cdd8");
  ellipse(ctx, 300, 295, 58, 12, "#cfeaf2");
  fillRound(ctx, 292, 252, 16, 44, 5, "#8aa8b4");
  ellipse(ctx, 300, 252, 34, 9, "#a8cdd8");
  circle(ctx, 300, 238, 9, "#8aa8b4");
  ctx.strokeStyle = "rgba(150,210,235,0.9)"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(300, 234); ctx.quadraticCurveTo(258, 252, 252, 292); ctx.stroke();
  if (!has(changed, "fountain-arc")) {
    ctx.beginPath(); ctx.moveTo(300, 234); ctx.quadraticCurveTo(342, 252, 348, 292); ctx.stroke();
  }
  // orchid pots on a bench
  fillRound(ctx, 96, 300, 120, 10, 3, "#7a5a40");
  [118, 156, 194].forEach((px, i) => {
    poly(ctx, [[px - 13, 300], [px + 13, 300], [px + 9, 278], [px - 9, 278]], "#c97a4a");
    line(ctx, px, 278, px + (i - 1) * 8, 248, "#2c6e44", 3);
    const bloom = i === 1 && has(changed, "orchid") ? "#f2f2f2" : ["#e87ab0", "#b06ac9", "#e85454"][i];
    for (let f = 0; f < 4; f++) circle(ctx, px + (i - 1) * 8 + (f % 2) * 11 - 5, 240 + Math.floor(f / 2) * 11, 6.4, bloom);
    circle(ctx, px + (i - 1) * 8, 246, 3.4, "#ffe9a8");
  });
  // watering can, butterfly, bird
  const can = has(changed, "watering-can") ? "#c64545" : "#3f7ab5";
  fillRound(ctx, 452, 292, 40, 28, 6, can);
  poly(ctx, [[452, 300], [428, 282], [434, 276], [454, 292]], can);
  ctx.beginPath(); ctx.arc(472, 292, 15, Math.PI, 0); ctx.strokeStyle = can; ctx.lineWidth = 5; ctx.stroke();
  paintButterfly(ctx, 238, 150, 1.15, has(changed, "butterfly") ? "#f28a2e" : "#7a6ae0");
  paintButterfly(ctx, 392, 178, 0.8, "#e87ab0");
  if (!has(changed, "glass-bird")) {
    line(ctx, 428, 196, 486, 186, "#5d4633", 5);
    ellipse(ctx, 462, 180, 13, 9, "#3f7ab5", -0.3);
    circle(ctx, 473, 172, 7, "#5b97cc");
    poly(ctx, [[479, 172], [488, 175], [479, 178]], "#e0a33e");
    poly(ctx, [[450, 184], [436, 194], [452, 192]], "#2e5a86");
    circle(ctx, 475, 170, 1.8, "#1c2438");
  }
  paintVignette(ctx);
}

/* ------------------------------------------------------- 5 · Library */
function paintLibrary(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, 0, PANEL_H, [[0, "#3a2c3e"], [1, "#241c2e"]]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // arched window with night sky
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(252, 262); ctx.lineTo(252, 110); ctx.arc(300, 110, 48, Math.PI, 0); ctx.lineTo(348, 262); ctx.closePath();
  ctx.clip();
  ctx.fillStyle = verticalGradient(ctx, 40, 262, [[0, "#16204a"], [1, "#3a4a7e"]]);
  ctx.fillRect(244, 40, 112, 230);
  paintStars(ctx, 9, 40, 200);
  paintMoon(ctx, 322, 96, 17, has(changed, "window-moon"));
  poly(ctx, [[244, 262], [292, 214], [330, 240], [356, 222], [356, 262]], "#1c2b3a");
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(252, 262); ctx.lineTo(252, 110); ctx.arc(300, 110, 48, Math.PI, 0); ctx.lineTo(348, 262); ctx.closePath();
  ctx.strokeStyle = "#8a6a44"; ctx.lineWidth = 7; ctx.stroke();
  line(ctx, 300, 62, 300, 262, "#8a6a44", 5);
  line(ctx, 252, 168, 348, 168, "#8a6a44", 5);
  // clock above the window
  glow(ctx, 300, 40, 44, "rgba(255,220,160,0.35)");
  circle(ctx, 300, 40, 27, "#f2e7d3");
  ctx.beginPath(); ctx.arc(300, 40, 27, 0, Math.PI * 2); ctx.strokeStyle = "#8a6a44"; ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 300 + Math.cos(a) * 21, 40 + Math.sin(a) * 21, 300 + Math.cos(a) * 24, 40 + Math.sin(a) * 24, "#5d4633", 2);
  }
  const hourA = has(changed, "clock-hands") ? -Math.PI / 2 + 3.6 : -Math.PI / 2 + 0.9;
  line(ctx, 300, 40, 300 + Math.cos(hourA) * 13, 40 + Math.sin(hourA) * 13, "#33283a", 4);
  line(ctx, 300, 40, 300 + Math.cos(-Math.PI / 2 + 2.2) * 19, 40 + Math.sin(-Math.PI / 2 + 2.2) * 19, "#33283a", 3);
  circle(ctx, 300, 40, 3.4, "#c64545");
  // bookshelves
  for (const sx of [18, 392]) {
    fillRound(ctx, sx, 44, 190, 262, 5, "#4a3428");
    for (let shelf = 0; shelf < 4; shelf++) {
      const sy = 104 + shelf * 58;
      paintBookRow(ctx, sx + 10, sy, 170, sx * 3 + shelf * 17,
        sx === 18 && shelf === 1 && has(changed, "missing-book") ? 4 : -1);
      fillRound(ctx, sx + 4, sy, 182, 7, 2, "#6b4a34");
    }
  }
  // ladder against the right shelves
  line(ctx, 398, 316, 448, 74, "#8a6a44", 6);
  line(ctx, 428, 316, 478, 74, "#8a6a44", 6);
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    line(ctx, 402 + t * 48, 296 - t * 208, 432 + t * 48, 296 - t * 208, "#a8845c", 4);
  }
  // rug, armchair, globe, candles, cat
  ellipse(ctx, 300, 326, 168, 24, "#7a3040");
  ellipse(ctx, 300, 326, 132, 17, "#8f3d4e");
  poly(ctx, [[300, 312], [326, 326], [300, 340], [274, 326]], has(changed, "rug-diamond") ? "#3f7ab5" : "#e0b45e");
  fillRound(ctx, 96, 252, 66, 58, 14, "#5d4a7a");
  fillRound(ctx, 88, 232, 82, 44, 16, "#6d5a8e");
  fillRound(ctx, 84, 262, 20, 44, 9, "#5d4a7a");
  fillRound(ctx, 154, 262, 20, 44, 9, "#5d4a7a");
  fillRound(ctx, 104, 282, 50, 18, 7, "#c9a86a");
  const globeLand = has(changed, "globe") ? "#e08a3c" : "#57a05e";
  line(ctx, 516, 316, 516, 272, "#8a6a44", 6);
  ellipse(ctx, 516, 318, 26, 6, "#6b4a34");
  circle(ctx, 516, 238, 34, "#3f7ab5");
  ellipse(ctx, 502, 226, 15, 10, globeLand, -0.5);
  ellipse(ctx, 530, 252, 13, 9, globeLand, 0.4);
  ellipse(ctx, 522, 218, 8, 6, globeLand, 0.2);
  ctx.beginPath(); ctx.ellipse(516, 238, 38, 38, 0.42, 0, Math.PI * 2);
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 3; ctx.stroke();
  fillRound(ctx, 196, 292, 56, 8, 3, "#6b4a34"); // candle table
  line(ctx, 204, 300, 204, 320, "#6b4a34", 5); line(ctx, 244, 300, 244, 320, "#6b4a34", 5);
  [208, 224, 240].forEach((cx, i) => {
    fillRound(ctx, cx - 4, 272 - (i % 2) * 6, 8, 20 + (i % 2) * 6, 3, "#f2e7d3");
    if (!(i === 1 && has(changed, "candle"))) {
      glow(ctx, cx, 264 - (i % 2) * 6, 17, "rgba(255,200,110,0.7)");
      ellipse(ctx, cx, 264 - (i % 2) * 6, 3.6, 6.4, "#ffcf7a");
    }
  });
  if (!has(changed, "library-cat")) paintCat(ctx, 352, 318, 1, "#3a3348");
  // reading lamp
  line(ctx, 196, 320, 196, 236, "#8a6a44", 5);
  poly(ctx, [[176, 236], [216, 236], [206, 208], [186, 208]], has(changed, "lamp-shade") ? "#2e8f86" : "#e0a33e");
  glow(ctx, 196, 240, 46, "rgba(255,205,120,0.4)");
  paintVignette(ctx);
}

/* ----------------------------------------------------- 6 · Snow street */
function paintSnowStreet(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, 0, 260, [[0, "#2c3a63"], [0.7, "#7a6a96"], [1, "#d99a8a"]]);
  ctx.fillRect(0, 0, PANEL_W, 262);
  paintStars(ctx, 31, 60, 110);
  paintMoon(ctx, 66, 52, 19, false);
  paintCloud(ctx, 300, 48, 1, "rgba(230,225,245,0.55)");
  paintCloud(ctx, 510, 76, 0.85, "rgba(230,225,245,0.45)");
  paintHouse(ctx, 8, 252, 92, 138, "#8a6a7e", "#f2f0ea", true, 71);
  paintHouse(ctx, 108, 252, 84, 116, "#6a7a96", "#f2f0ea", true, 83);
  paintHouse(ctx, 412, 252, 88, 128, "#96755e", "#f2f0ea", true, 97);
  paintHouse(ctx, 506, 252, 86, 146, "#5e6e8a", "#f2f0ea", true, 103);
  paintWindow(ctx, 150, 168, 16, 21, !has(changed, "snow-window"));
  // wreath on the right house
  circle(ctx, 544, 196, 17, "#2c6e44");
  circle(ctx, 544, 196, 10, "#5e6e8a");
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    circle(ctx, 544 + Math.cos(a) * 13.5, 196 + Math.sin(a) * 13.5, 3, "#e85454");
  }
  const bow = has(changed, "wreath-bow") ? "#3f7ab5" : "#e85454";
  poly(ctx, [[544, 214], [532, 206], [534, 220]], bow);
  poly(ctx, [[544, 214], [556, 206], [554, 220]], bow);
  // snowy ground + tram tracks
  ctx.fillStyle = verticalGradient(ctx, 248, PANEL_H, [[0, "#eef2fa"], [1, "#c9d4ea"]]);
  ctx.fillRect(0, 248, PANEL_W, PANEL_H - 248);
  line(ctx, 0, 306, 600, 306, "#8a97ad", 4);
  line(ctx, 0, 320, 600, 320, "#8a97ad", 4);
  for (let x = 8; x < 600; x += 34) line(ctx, x, 302, x, 324, "#a8b4c9", 5);
  // the tram
  fillRound(ctx, 196, 158, 212, 118, 16, "#b03a3a");
  fillRound(ctx, 196, 158, 212, 34, 16, "#f2e3c8");
  fillRound(ctx, 196, 238, 212, 38, 12, "#8f2f2f");
  paintSign(ctx, 268, 164, 68, 24, "#33283a", has(changed, "tram-sign") ? "9" : "7");
  for (let i = 0; i < 4; i++) {
    const wx = 214 + i * 48;
    fillRound(ctx, wx, 202, 38, 34, 6, "#ffd98a");
    glow(ctx, wx + 19, 219, 26, "rgba(255,205,120,0.35)");
    if (i % 2 === 0) { // passenger silhouette: head and shoulders in the window
      circle(ctx, wx + 19, 218, 8, "#5a4a6e");
      ellipse(ctx, wx + 19, 238, 13, 9, "#44548f");
    }
    line(ctx, wx + 19, 202, wx + 19, 236, "#8f2f2f", 3);
  }
  line(ctx, 302, 158, 272, 122, "#33283a", 4);
  line(ctx, 302, 158, 332, 122, "#33283a", 4);
  line(ctx, 256, 120, 348, 120, "#33283a", 4);
  line(ctx, 0, 118, 600, 118, "rgba(40,40,60,0.65)", 2.4);
  circle(ctx, 228, 282, 17, "#33283a"); circle(ctx, 228, 282, 7, "#8a97ad");
  circle(ctx, 376, 282, 17, "#33283a"); circle(ctx, 376, 282, 7, "#8a97ad");
  if (!has(changed, "tram-light")) glow(ctx, 206, 256, 30, "rgba(255,230,160,0.85)");
  circle(ctx, 206, 256, 8, has(changed, "tram-light") ? "#6a7284" : "#ffe9a8");
  circle(ctx, 398, 256, 8, "#ffe9a8");
  glow(ctx, 398, 256, 30, "rgba(255,230,160,0.85)");
  // snowman, pine with star, lamps, people
  circle(ctx, 486, 308, 26, "#ffffff"); circle(ctx, 486, 268, 19, "#ffffff"); circle(ctx, 486, 240, 14, "#ffffff");
  circle(ctx, 481, 237, 2.2, "#33283a"); circle(ctx, 491, 237, 2.2, "#33283a");
  if (!has(changed, "snowman-nose")) poly(ctx, [[486, 242], [506, 246], [486, 248]], "#e08a3c");
  fillRound(ctx, 472, 220, 28, 6, 3, "#33283a"); fillRound(ctx, 478, 202, 16, 19, 3, "#33283a");
  line(ctx, 468, 266, 442, 248, "#6b4a34", 4); line(ctx, 504, 266, 528, 250, "#6b4a34", 4);
  circle(ctx, 486, 264, 3, "#33283a"); circle(ctx, 486, 278, 3, "#33283a");
  fillRound(ctx, 470, 250, 32, 9, 4, has(changed, "snowman-scarf") ? "#3f7ab5" : "#c64545");
  paintPineTree(ctx, 96, 322, 118, "#24503c", "#2f6e4e");
  if (!has(changed, "pine-star")) {
    glow(ctx, 96, 196, 26, "rgba(255,230,150,0.8)");
    ctx.fillStyle = "#ffd94e";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? 5 : 12;
      const px = 96 + Math.cos(a) * r, py = 196 + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  const rng = makeRng(64);
  for (let i = 0; i < 16; i++) circle(ctx, 96 + rngRange(rng, -34, 34), rngRange(rng, 232, 312), 3.4,
    ["#e85454", "#ffd94e", "#7fd4ff", "#e87ab0"][i % 4]);
  paintLampPost(ctx, 158, 330, 84, !has(changed, "snow-lamp"));
  paintLampPost(ctx, 442, 330, 84, true);
  paintPerson(ctx, 540, 336, 64, "#7a4a7e", "#f2e3c8");
  paintPerson(ctx, 36, 338, 58, "#2e6f6a", "#e85454");
  // footprints in the snow
  const prints = has(changed, "footprints") ? 7 : 4;
  for (let i = 0; i < prints; i++) {
    ellipse(ctx, 250 + i * 26, 338 - (i % 2) * 7, 7, 3.6, "rgba(140,160,195,0.65)", 0.2);
  }
  const snowRng = makeRng(2024);
  for (let i = 0; i < 90; i++) circle(ctx, snowRng() * 600, snowRng() * 350, rngRange(snowRng, 1, 2.6), "rgba(255,255,255,0.85)");
  paintVignette(ctx);
}

/* ------------------------------------------------------------ registry */
export const LEVELS = [
  {
    id: "harbor", title: "Harbor of Small Lies", place: "Chapter I · Dawn",
    blurb: "The ferry leaves at sunrise. Eight details aboard the twin harbors do not agree.",
    seconds: 150, paint: paintHarbor,
    differences: [
      { id: "lighthouse-band", x: 530, y: 186, r: 34, label: "The lighthouse changed its stripes" },
      { id: "boat-flag", x: 340, y: 192, r: 30, label: "A red flag vanished from the mast" },
      { id: "dormer-window", x: 139, y: 142, r: 28, label: "One upstairs window went dark" },
      { id: "gull", x: 238, y: 104, r: 30, label: "A gull slipped away" },
      { id: "crate", x: 69, y: 301, r: 32, label: "A crate was repainted blue" },
      { id: "pier-lamp", x: 268, y: 240, r: 32, label: "The pier lamp burned out" },
      { id: "pier-cat", x: 424, y: 308, r: 32, label: "The harbor cat is missing" },
      { id: "sail-stripe", x: 150, y: 252, r: 34, label: "A golden sail turned plain" },
    ],
  },
  {
    id: "market", title: "The Lantern Market", place: "Chapter II · Night",
    blurb: "Nine lies are hiding between the stalls. The vendors swear they saw nothing.",
    seconds: 165, paint: paintMarket,
    differences: [
      { id: "moon-phase", x: 536, y: 52, r: 36, label: "The moon lost a bite" },
      { id: "lantern", x: 196, y: 98, r: 32, label: "One lantern burns blue" },
      { id: "stall-sign", x: 300, y: 113, r: 36, label: "The fish sign became a star" },
      { id: "awning", x: 300, y: 152, r: 40, label: "The middle awning turned violet" },
      { id: "melons", x: 92, y: 226, r: 34, label: "The melons were swapped for a crate" },
      { id: "jar", x: 304, y: 224, r: 32, label: "A violet jar turned red" },
      { id: "vendor-hat", x: 104, y: 250, r: 32, label: "The vendor changed hats" },
      { id: "cat-tail", x: 312, y: 300, r: 34, label: "The market cat lowered its tail" },
      { id: "bunting-flag", x: 160, y: 134, r: 32, label: "A bunting flag is gone" },
    ],
  },
  {
    id: "observatory", title: "Observatory Hill", place: "Chapter III · Starlight",
    blurb: "The astronomer charts nine impossibilities before the comet returns.",
    seconds: 180, paint: paintObservatory,
    differences: [
      { id: "planet-ring", x: 92, y: 66, r: 44, label: "The ringed planet lost its ring" },
      { id: "constellation", x: 330, y: 92, r: 32, label: "A constellation star went out" },
      { id: "telescope", x: 431, y: 176, r: 42, label: "The telescope swung to a new star" },
      { id: "dome-flag", x: 442, y: 143, r: 30, label: "The dome flag disappeared" },
      { id: "cabin-window", x: 125, y: 249, r: 30, label: "The cabin window went dark" },
      { id: "owl-eyes", x: 232, y: 206, r: 32, label: "The owl fell asleep" },
      { id: "pine", x: 322, y: 278, r: 36, label: "A young pine vanished" },
      { id: "dome-door", x: 431, y: 292, r: 34, label: "The observatory door turned red" },
      { id: "path-lamp", x: 368, y: 288, r: 32, label: "A path lamp burned out" },
    ],
  },
  {
    id: "glasshouse", title: "The Glasshouse", place: "Chapter IV · Morning",
    blurb: "Nine quiet changes among the orchids. Even the butterflies are suspects.",
    seconds: 180, paint: paintGlasshouse,
    differences: [
      { id: "glass-sun", x: 476, y: 58, r: 44, label: "The sun drifted across the glass" },
      { id: "hanging-pot", x: 300, y: 116, r: 38, label: "A hanging pot is missing" },
      { id: "butterfly", x: 238, y: 150, r: 34, label: "A violet butterfly turned orange" },
      { id: "glass-bird", x: 462, y: 180, r: 36, label: "The glasshouse bird flew off" },
      { id: "fountain-arc", x: 338, y: 264, r: 38, label: "One fountain arc dried up" },
      { id: "orchid", x: 156, y: 246, r: 34, label: "A violet orchid turned white" },
      { id: "monstera", x: 520, y: 244, r: 42, label: "A monstera faded to spring green" },
      { id: "watering-can", x: 466, y: 300, r: 36, label: "The watering can turned red" },
      { id: "floor-diamond", x: 300, y: 322, r: 32, label: "The floor diamond changed color" },
    ],
  },
  {
    id: "library", title: "The Clockwork Library", place: "Chapter V · Midnight",
    blurb: "Eight lies shelved between the books. The clock itself cannot be trusted.",
    seconds: 195, paint: paintLibrary,
    differences: [
      { id: "clock-hands", x: 300, y: 40, r: 36, label: "The clock jumped hours ahead" },
      { id: "window-moon", x: 322, y: 96, r: 34, label: "The window moon waned" },
      { id: "missing-book", x: 82, y: 140, r: 36, label: "A book was pulled from the shelf" },
      { id: "lamp-shade", x: 196, y: 222, r: 36, label: "The reading lamp shade turned teal" },
      { id: "candle", x: 224, y: 262, r: 32, label: "A candle flame went out" },
      { id: "globe", x: 516, y: 238, r: 42, label: "The globe's continents turned amber" },
      { id: "rug-diamond", x: 300, y: 326, r: 36, label: "The rug diamond turned blue" },
      { id: "library-cat", x: 352, y: 314, r: 34, label: "The library cat slipped away" },
    ],
  },
  {
    id: "snow", title: "Last Tram Through Snow", place: "Chapter VI · Dusk",
    blurb: "The final tram carries nine lies through the falling snow. Catch them all.",
    seconds: 210, paint: paintSnowStreet,
    differences: [
      { id: "tram-sign", x: 302, y: 176, r: 38, label: "The tram changed its route number" },
      { id: "pine-star", x: 96, y: 196, r: 34, label: "The pine lost its star" },
      { id: "snow-window", x: 158, y: 178, r: 30, label: "An upstairs window went dark" },
      { id: "wreath-bow", x: 544, y: 212, r: 34, label: "The wreath bow turned blue" },
      { id: "tram-light", x: 206, y: 256, r: 32, label: "A tram headlight died" },
      { id: "snowman-nose", x: 494, y: 244, r: 32, label: "The snowman lost its carrot nose" },
      { id: "snowman-scarf", x: 486, y: 254, r: 34, label: "The snowman's scarf turned blue" },
      { id: "snow-lamp", x: 158, y: 240, r: 34, label: "A street lamp burned out" },
      { id: "footprints", x: 352, y: 334, r: 44, label: "Extra footprints appeared in the snow" },
    ],
  },
];

export function paintScenePanel(level, changedIds) {
  const canvas = document.createElement("canvas");
  canvas.width = PANEL_W; canvas.height = PANEL_H;
  const ctx = canvas.getContext("2d");
  level.paint(ctx, changedIds);
  return canvas;
}

export { PANEL_W, PANEL_H };
