// World rendering: parallax starfield, nebulae, planets with rings and shading,
// the station, asteroids, depots, scan rings, particles and the survey ship.
import { COLORS, RUN, VIEW, WORLD } from "./config.js";
import { distance } from "./random.js";

export function updateCamera(game) {
  const ship = game.ship;
  game.camera.x = Math.max(0, Math.min(WORLD.width - VIEW.width, ship.x - VIEW.width / 2));
  game.camera.y = Math.max(0, Math.min(WORLD.height - VIEW.height, ship.y - VIEW.height / 2));
}

export function toScreen(game, point) {
  return { x: point.x - game.camera.x, y: point.y - game.camera.y };
}

export function drawWorld(ctx, game) {
  drawBackdrop(ctx, game);
  drawNebulae(ctx, game);
  drawStars(ctx, game);
  drawDepots(ctx, game);
  drawAsteroids(ctx, game);
  drawPlanets(ctx, game);
  drawAnomalies(ctx, game);
  drawStation(ctx, game);
  drawNavArrow(ctx, game);
  drawParticles(ctx, game);
  drawShip(ctx, game);
  drawScanRing(ctx, game);
}

function drawBackdrop(ctx, game) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, "#070b1d");
  gradient.addColorStop(0.55, "#0a1230");
  gradient.addColorStop(1, "#05070f");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.strokeStyle = "rgba(87,230,255,0.05)";
  ctx.lineWidth = 1;
  const grid = 160;
  const offsetX = -(game.camera.x % grid);
  const offsetY = -(game.camera.y % grid);
  ctx.beginPath();
  for (let x = offsetX; x < VIEW.width; x += grid) { ctx.moveTo(x, 0); ctx.lineTo(x, VIEW.height); }
  for (let y = offsetY; y < VIEW.height; y += grid) { ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); }
  ctx.stroke();
}

function drawNebulae(ctx, game) {
  for (const nebula of game.sector.nebulae) {
    const point = toScreen(game, nebula);
    const gradient = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, nebula.radius);
    gradient.addColorStop(0, `hsla(${nebula.hue}, 85%, 60%, 0.30)`);
    gradient.addColorStop(0.6, `hsla(${nebula.hue}, 80%, 45%, 0.13)`);
    gradient.addColorStop(1, "hsla(0, 0%, 0%, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(point.x, point.y, nebula.radius, 0, Math.PI * 2);
    ctx.fill();
    if (nebula.radiation) {
      ctx.fillStyle = "rgba(255,107,107,0.9)";
      ctx.font = "700 13px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⚠ RADIATION", point.x, point.y + nebula.radius * 0.6);
    }
  }
}

function drawStars(ctx, game) {
  for (const star of game.sector.stars) {
    const parallax = 0.35 + star.layer * 0.3;
    const x = star.x - game.camera.x * parallax;
    const y = star.y - game.camera.y * parallax;
    if (x < -4 || x > VIEW.width + 4 || y < -4 || y > VIEW.height + 4) continue;
    const twinkle = 0.65 + 0.35 * Math.sin(game.time * 2 + star.twinkle);
    ctx.fillStyle = `rgba(230,245,255,${0.35 + star.layer * 0.22 * twinkle})`;
    ctx.beginPath();
    ctx.arc(x, y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlanets(ctx, game) {
  for (const planet of game.sector.planets) {
    const point = toScreen(game, planet);
    if (point.x < -140 || point.x > VIEW.width + 140 || point.y < -140 || point.y > VIEW.height + 140) continue;
    const glow = ctx.createRadialGradient(point.x, point.y, planet.radius * 0.4, point.x, point.y, planet.radius * 2.1);
    glow.addColorStop(0, `hsla(${planet.hue}, 90%, 65%, 0.35)`);
    glow.addColorStop(1, "hsla(0,0%,0%,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(point.x, point.y, planet.radius * 2.1, 0, Math.PI * 2);
    ctx.fill();

    const body = ctx.createRadialGradient(point.x - planet.radius * 0.35, point.y - planet.radius * 0.35, planet.radius * 0.1, point.x, point.y, planet.radius);
    body.addColorStop(0, `hsl(${planet.hue}, 85%, 78%)`);
    body.addColorStop(0.55, `hsl(${planet.hue}, 75%, 52%)`);
    body.addColorStop(1, `hsl(${planet.hue}, 80%, 26%)`);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(point.x, point.y, planet.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(point.x, point.y, planet.radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    for (let band = -2; band <= 2; band += 1) {
      ctx.fillRect(point.x - planet.radius, point.y + band * planet.radius * 0.34 - 4, planet.radius * 2, 7);
    }
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.arc(point.x + planet.radius * 0.45, point.y + planet.radius * 0.3, planet.radius * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (planet.ringed) {
      ctx.strokeStyle = "rgba(220,200,255,0.75)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(point.x, point.y, planet.radius * 1.7, planet.radius * 0.42, -0.3, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.font = "700 15px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = planet.scanned ? COLORS.green : COLORS.ink;
    ctx.fillText(planet.scanned ? `✓ ${planet.name}` : planet.name, point.x, point.y - planet.radius - 14);
    ctx.font = "12px 'Segoe UI', sans-serif";
    ctx.fillStyle = COLORS.dim;
    ctx.fillText(planet.scanned ? "charted" : planet.kind, point.x, point.y - planet.radius + 2);
  }
}

function drawAnomalies(ctx, game) {
  for (const anomaly of game.sector.anomalies) {
    const point = toScreen(game, anomaly);
    if (point.x < -100 || point.x > VIEW.width + 100 || point.y < -100 || point.y > VIEW.height + 100) continue;
    const pulse = 1 + 0.18 * Math.sin(game.time * 3 + anomaly.pulse);
    ctx.strokeStyle = anomaly.scanned ? COLORS.green : "#ff8df5";
    ctx.lineWidth = 2.5;
    for (let ring = 0; ring < 3; ring += 1) {
      ctx.beginPath();
      ctx.arc(point.x, point.y, (anomaly.radius + ring * 9) * pulse, game.time * (0.6 + ring * 0.3), game.time * (0.6 + ring * 0.3) + Math.PI * 1.4);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffd7fb";
    ctx.beginPath();
    ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "700 14px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = anomaly.scanned ? COLORS.green : "#ffb7f8";
    ctx.fillText(anomaly.scanned ? `✓ ${anomaly.name}` : `✦ ${anomaly.name}`, point.x, point.y - anomaly.radius - 22);
  }
}

function drawStation(ctx, game) {
  const station = game.sector.station;
  const point = toScreen(game, station);
  ctx.strokeStyle = game.discoveries >= RUN.discoveriesToWin ? COLORS.green : "rgba(87,230,255,0.5)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.arc(point.x, point.y, RUN.dockRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = "#bfe9ff";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(point.x, point.y, station.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let spoke = 0; spoke < 4; spoke += 1) {
    const angle = (spoke / 4) * Math.PI * 2 + game.time * 0.05;
    ctx.beginPath();
    ctx.moveTo(point.x, point.y);
    ctx.lineTo(point.x + Math.cos(angle) * station.radius, point.y + Math.sin(angle) * station.radius);
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.amber;
  ctx.beginPath();
  ctx.arc(point.x, point.y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "700 15px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("HAVEN RING STATION", point.x, point.y - RUN.dockRadius - 12);
  ctx.font = "12px 'Segoe UI', sans-serif";
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(game.discoveries >= RUN.discoveriesToWin ? "dock slowly inside the ring to win" : "repairs hull while you stay near", point.x, point.y + RUN.dockRadius + 20);
}

function drawAsteroids(ctx, game) {
  for (const rock of game.sector.asteroids) {
    const point = toScreen(game, rock);
    if (point.x < -40 || point.x > VIEW.width + 40 || point.y < -40 || point.y > VIEW.height + 40) continue;
    ctx.fillStyle = "#8a7f74";
    ctx.strokeStyle = "#5d5348";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let vertex = 0; vertex < 8; vertex += 1) {
      const angle = (vertex / 8) * Math.PI * 2 + rock.spin;
      const wobble = 0.75 + ((rock.shapeSeed >> vertex) % 5) * 0.09;
      const x = point.x + Math.cos(angle) * rock.radius * wobble;
      const y = point.y + Math.sin(angle) * rock.radius * wobble;
      if (vertex === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawDepots(ctx, game) {
  for (const depot of game.sector.depots) {
    if (depot.taken) continue;
    const point = toScreen(game, depot);
    const bob = Math.sin(game.time * 2.4 + depot.bob) * 4;
    ctx.fillStyle = COLORS.green;
    ctx.strokeStyle = "#dfffe8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(point.x - 13, point.y - 10 + bob, 26, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#07351a";
    ctx.font = "900 13px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("F", point.x, point.y + 5 + bob);
    ctx.fillStyle = COLORS.green;
    ctx.font = "700 11px 'Segoe UI', sans-serif";
    ctx.fillText("+FUEL", point.x, point.y + 28 + bob);
  }
}

function drawNavArrow(ctx, game) {
  if (game.screen !== "play" || game.scanTarget) return;
  const goal = game.discoveries >= RUN.discoveriesToWin
    ? game.sector.station
    : nearestUnscanned(game);
  if (!goal) return;
  const range = distance(game.ship, goal);
  const shipPoint = toScreen(game, game.ship);
  const angle = Math.atan2(goal.y - game.ship.y, goal.x - game.ship.x);
  const x = shipPoint.x + Math.cos(angle) * 58;
  const y = shipPoint.y + Math.sin(angle) * 58;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = game.discoveries >= RUN.discoveriesToWin ? COLORS.green : COLORS.amber;
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-8, -7);
  ctx.lineTo(-8, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.font = "700 12px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(`${goal.name} · ${Math.round(range)}m`, x, y - 16);
}

function nearestUnscanned(game) {
  let best = null;
  let bestRange = Infinity;
  for (const target of [...game.sector.planets, ...game.sector.anomalies]) {
    if (target.scanned) continue;
    const range = distance(game.ship, target);
    if (range < bestRange) { best = target; bestRange = range; }
  }
  return best;
}

function drawParticles(ctx, game) {
  for (const particle of game.particles) {
    const point = toScreen(game, particle);
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(point.x, point.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawShip(ctx, game) {
  const ship = game.ship;
  const point = toScreen(game, ship);
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flame = ship.boosting ? 30 : 19;
    const flicker = flame + Math.sin(game.time * 40) * 4;
    ctx.fillStyle = ship.boosting ? "#ffc857" : "#57e6ff";
    ctx.beginPath();
    ctx.moveTo(-13, -6);
    ctx.lineTo(-13 - flicker, 0);
    ctx.lineTo(-13, 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#eaf6ff";
  ctx.strokeStyle = "#57e6ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-8, -11);
  ctx.lineTo(-14, -17);
  ctx.lineTo(-11, 0);
  ctx.lineTo(-14, 17);
  ctx.lineTo(-8, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#0a2a4a";
  ctx.beginPath();
  ctx.arc(5, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (game.hitCooldown > 0.55) {
    ctx.strokeStyle = "rgba(255,107,107,0.8)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawScanRing(ctx, game) {
  if (!game.scanTarget) return;
  const target = game.scanTarget;
  const point = toScreen(game, target);
  const shipPoint = toScreen(game, game.ship);
  ctx.strokeStyle = "rgba(87,230,255,0.55)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(shipPoint.x, shipPoint.y);
  ctx.lineTo(point.x, point.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(point.x, point.y, target.radius + 18, -Math.PI / 2, -Math.PI / 2 + target.scanProgress * Math.PI * 2);
  ctx.stroke();
  ctx.font = "800 16px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.cyan;
  const label = target.scanProgress > 0.02 ? `SCANNING ${Math.round(target.scanProgress * 100)}%` : "HOLD E TO SCAN";
  ctx.fillText(label, point.x, point.y + target.radius + 42);
}
