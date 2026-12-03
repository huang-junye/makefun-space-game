// Heads-up display: objective banner, fuel and hull gauges, score, discovery
// log, sector minimap, discovery toast and the title / win / lose screens.
import { COLORS, RUN, VIEW, WORLD } from "./config.js";
import { finalScore, formatTime, SCREEN_LOSE, SCREEN_TITLE, SCREEN_WIN } from "./state.js";

function panel(ctx, x, y, width, height) {
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fill();
  ctx.stroke();
}

function gauge(ctx, x, y, width, label, value, color) {
  ctx.font = "800 13px 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(label, x, y);
  ctx.textAlign = "right";
  ctx.fillText(`${Math.ceil(value)}`, x + width, y);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.beginPath();
  ctx.roundRect(x, y + 6, width, 13, 6);
  ctx.fill();
  ctx.fillStyle = value <= 25 ? COLORS.red : color;
  ctx.beginPath();
  ctx.roundRect(x, y + 6, Math.max(0, (width * value) / 100), 13, 6);
  ctx.fill();
}

export function drawHud(ctx, game) {
  panel(ctx, VIEW.width / 2 - 330, 12, 660, 46);
  ctx.font = "800 17px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.amber;
  const objective = game.discoveries >= RUN.discoveriesToWin
    ? "OBJECTIVE: Return to Haven Ring — dock slowly inside the ring"
    : `OBJECTIVE: Chart ${RUN.discoveriesToWin} discoveries (${game.discoveries}/${RUN.discoveriesToWin}), then dock at Haven Ring`;
  ctx.fillText(objective, VIEW.width / 2, 41);

  panel(ctx, 14, 14, 252, 196);
  gauge(ctx, 30, 42, 220, "⛽ FUEL", game.fuel, COLORS.cyan);
  gauge(ctx, 30, 86, 220, "🛡 HULL", game.hull, COLORS.green);
  ctx.font = "800 15px 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(`★ DATA ${game.discoveries}/${RUN.discoveriesToWin}`, 30, 140);
  ctx.fillText(`SCORE ${game.score}`, 140, 140);
  ctx.font = "700 13px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(`TIME ${formatTime(game.time)}`, 30, 164);
  const speed = Math.round(Math.hypot(game.ship.vx, game.ship.vy));
  ctx.fillText(`SPEED ${speed}`, 140, 164);
  if (game.inRadiation) {
    ctx.fillStyle = COLORS.red;
    ctx.font = "800 13px 'Segoe UI', sans-serif";
    ctx.fillText("⚠ RADIATION — HULL DRAINING", 30, 192);
  }

  panel(ctx, VIEW.width - 332, 14, 318, 196);
  ctx.font = "800 14px 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.cyan;
  ctx.fillText("📜 DISCOVERY LOG", VIEW.width - 316, 38);
  ctx.font = "12px 'Segoe UI', sans-serif";
  let lineY = 62;
  for (const entry of game.log.slice(0, 4)) {
    ctx.fillStyle = COLORS.ink;
    ctx.font = "700 12.5px 'Segoe UI', sans-serif";
    ctx.fillText(`[${formatTime(entry.time)}] ${entry.title}`, VIEW.width - 316, lineY);
    ctx.fillStyle = COLORS.dim;
    ctx.font = "11.5px 'Segoe UI', sans-serif";
    wrapText(ctx, entry.body, VIEW.width - 316, lineY + 15, 288, 13, 2);
    lineY += 38;
  }

  drawMinimap(ctx, game);

  panel(ctx, 14, VIEW.height - 44, 560, 32);
  ctx.font = "700 12.5px 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("WASD / hold mouse: thrust · SHIFT: boost · SPACE: brake · E: scan · P: pause · R: restart", 26, VIEW.height - 23);

  if (game.toast && game.time < game.toast.until) drawToast(ctx, game);
  if (game.paused) {
    ctx.fillStyle = "rgba(3,6,16,0.55)";
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.font = "900 42px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.ink;
    ctx.fillText("PAUSED — press P to resume", VIEW.width / 2, VIEW.height / 2);
  }
}

function drawMinimap(ctx, game) {
  const width = 190;
  const height = 128;
  const x = VIEW.width - width - 14;
  const y = VIEW.height - height - 14;
  panel(ctx, x, y, width, height);
  ctx.font = "800 11px 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.cyan;
  ctx.fillText("SECTOR MAP", x + 10, y + 17);
  const dot = (point, color, size) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + 8 + (point.x / WORLD.width) * (width - 16), y + 24 + (point.y / WORLD.height) * (height - 32), size, 0, Math.PI * 2);
    ctx.fill();
  };
  for (const planet of game.sector.planets) dot(planet, planet.scanned ? COLORS.green : `hsl(${planet.hue},85%,65%)`, 3.4);
  for (const anomaly of game.sector.anomalies) dot(anomaly, anomaly.scanned ? COLORS.green : "#ff8df5", 3);
  for (const depot of game.sector.depots) if (!depot.taken) dot(depot, COLORS.green, 2.2);
  dot(game.sector.station, COLORS.amber, 4);
  dot(game.ship, "#ffffff", 3.6);
}

function drawToast(ctx, game) {
  const width = 560;
  const x = VIEW.width / 2 - width / 2;
  const y = VIEW.height - 168;
  panel(ctx, x, y, width, 104);
  ctx.strokeStyle = COLORS.amber;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, width, 104, 10);
  ctx.stroke();
  ctx.font = "900 20px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.amber;
  ctx.fillText(game.toast.title, VIEW.width / 2, y + 32);
  ctx.font = "14px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.ink;
  wrapText(ctx, game.toast.body, VIEW.width / 2, y + 56, width - 48, 17, 2, true);
  ctx.font = "800 14px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.green;
  ctx.fillText(game.toast.bonusText, VIEW.width / 2, y + 92);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines, centered = false) {
  const words = text.split(" ");
  let line = "";
  let drawn = 0;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + drawn * lineHeight);
      drawn += 1;
      if (drawn >= maxLines) return;
      line = word;
    } else {
      line = trial;
    }
  }
  if (line && drawn < maxLines) ctx.fillText(line, x, y + drawn * lineHeight);
  void centered;
}

export function drawScreens(ctx, game) {
  if (game.screen === SCREEN_TITLE) drawTitle(ctx, game);
  else if (game.screen === SCREEN_WIN) drawEnd(ctx, game, true);
  else if (game.screen === SCREEN_LOSE) drawEnd(ctx, game, false);
}

function drawTitle(ctx, game) {
  ctx.fillStyle = "rgba(3,6,16,0.62)";
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = "center";
  ctx.font = "900 76px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("STARWARD", VIEW.width / 2, 150);
  ctx.font = "700 24px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.cyan;
  ctx.fillText("— Chart the Veil —", VIEW.width / 2, 188);
  ctx.font = "17px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("Pilot a survey ship out of Haven Ring. Scan planets and anomalies,", VIEW.width / 2, 238);
  ctx.fillText("mind your fuel and hull, then bring 5 star charts home.", VIEW.width / 2, 264);

  panel(ctx, VIEW.width / 2 - 330, 292, 660, 196);
  ctx.font = "800 16px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.amber;
  ctx.fillText("HOW TO PLAY", VIEW.width / 2, 322);
  ctx.font = "15px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.ink;
  const lines = [
    "WASD / arrows or hold mouse — thrust (you drift: plan burns)",
    "SHIFT boost · SPACE brake · hold E to scan in range",
    "Fuel depots (F) refill tanks · asteroids & radiation hurt hull",
    "Station repairs you. Chart 5 discoveries, dock slowly to WIN.",
    "Run dry or lose the hull and the Veil keeps you. R restart · P pause",
  ];
  lines.forEach((line, index) => ctx.fillText(line, VIEW.width / 2, 352 + index * 27));

  ctx.fillStyle = COLORS.green;
  ctx.beginPath();
  ctx.roundRect(VIEW.width / 2 - 130, 516, 260, 56, 12);
  ctx.fill();
  ctx.font = "900 22px 'Segoe UI', sans-serif";
  ctx.fillStyle = "#062b16";
  ctx.fillText("▶ LAUNCH", VIEW.width / 2, 552);
  ctx.font = "13px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.dim;
  ctx.fillText("click LAUNCH or press ENTER · seed " + game.seed, VIEW.width / 2, 600);
}

function drawEnd(ctx, game, won) {
  ctx.fillStyle = "rgba(3,6,16,0.66)";
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = "center";
  ctx.font = "900 58px 'Segoe UI', sans-serif";
  ctx.fillStyle = won ? COLORS.green : COLORS.red;
  ctx.fillText(won ? "★ CHARTS DELIVERED ★" : "✦ LOST IN THE VEIL ✦", VIEW.width / 2, 190);
  ctx.font = "17px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.ink;
  wrapText(ctx, game.endReason, VIEW.width / 2, 232, 640, 22, 2, true);

  panel(ctx, VIEW.width / 2 - 280, 280, 560, 210);
  ctx.font = "800 16px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.cyan;
  ctx.fillText("EXPEDITION RECORD", VIEW.width / 2, 312);
  ctx.font = "16px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.ink;
  const rows = [
    `Discoveries charted: ${game.discoveries}/${RUN.discoveriesToWin}`,
    `Time in the Veil: ${formatTime(game.time)}`,
    `Fuel remaining: ${Math.ceil(game.fuel)} · Hull: ${Math.ceil(game.hull)}`,
    `Discovery score: ${game.score}`,
  ];
  rows.forEach((row, index) => ctx.fillText(row, VIEW.width / 2, 346 + index * 28));
  ctx.font = "900 24px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.amber;
  ctx.fillText(`FINAL SCORE ${won ? finalScore(game) : game.score}`, VIEW.width / 2, 468);

  ctx.fillStyle = COLORS.green;
  ctx.beginPath();
  ctx.roundRect(VIEW.width / 2 - 150, 520, 300, 54, 12);
  ctx.fill();
  ctx.font = "900 20px 'Segoe UI', sans-serif";
  ctx.fillStyle = "#062b16";
  ctx.fillText("↻ FLY AGAIN (R)", VIEW.width / 2, 554);
}
