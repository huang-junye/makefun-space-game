// Scanning: hold E in range to chart a planet or anomaly. A finished scan pays
// score, writes the discovery log and often changes the route with a bonus.
import { RUN } from "./config.js";
import { distance } from "./random.js";
import { addLog, showToast } from "./state.js";
import { burst } from "./ship.js";
import { scannables } from "./world.js";

export function nearestScannable(game) {
  let best = null;
  let bestDistance = Infinity;
  for (const target of scannables(game.sector)) {
    if (target.scanned) continue;
    const range = distance(game.ship, target);
    if (range < bestDistance) { best = target; bestDistance = range; }
  }
  return best ? { target: best, range: bestDistance } : null;
}

export function updateScan(game, scanning, dt) {
  const found = nearestScannable(game);
  game.scanTarget = found && found.range < RUN.scanRange + found.target.radius ? found.target : null;
  if (!game.scanTarget) {
    for (const target of scannables(game.sector)) target.scanProgress = Math.max(0, target.scanProgress - dt * 0.6);
    return;
  }
  const target = game.scanTarget;
  if (scanning) {
    target.scanProgress += dt / RUN.scanSeconds;
    if (target.scanProgress >= 1) completeDiscovery(game, target);
  } else {
    target.scanProgress = Math.max(0, target.scanProgress - dt * 0.4);
  }
}

function completeDiscovery(game, target) {
  target.scanned = true;
  target.scanProgress = 0;
  game.discoveries += 1;
  game.score += 300;
  const bonus = target.bonus ?? {};
  if (bonus.fuel) game.fuel = Math.min(100, game.fuel + bonus.fuel);
  if (bonus.hull) game.hull = Math.min(100, game.hull + bonus.hull);
  if (bonus.score) game.score += bonus.score;
  burst(game, target.x, target.y, "#57e6ff", 26);
  addLog(game, `Charted: ${target.name}`, target.note);
  showToast(game, `DISCOVERY ${game.discoveries}/${RUN.discoveriesToWin} — ${target.name}`, target.note, bonus.text ?? "+300 SCORE");
  if (game.discoveries >= RUN.discoveriesToWin) {
    addLog(game, "Star charts complete", "Return to Haven Ring and dock slowly to win.");
  }
}
