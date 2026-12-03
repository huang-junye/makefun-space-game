// Deterministic screenshot scenes (?shot=title|explore|scan|win). Each scene sets
// the real game state the way a short expedition would reach it, then the normal
// renderer draws it: a staged frame, never a mock-up.
import { RUN } from "./config.js";
import { addLog, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from "./state.js";

export function stageShot(name, game) {
  if (name === "explore") return stageExplore(game);
  if (name === "scan") return stageScan(game);
  if (name === "win") return stageWin(game);
  game.screen = SCREEN_TITLE;
  game.time = 3;
  return game;
}

function placeNear(game, target, offsetX, offsetY) {
  game.ship.x = target.x + offsetX;
  game.ship.y = target.y + offsetY;
  game.ship.vx = 40;
  game.ship.vy = -12;
  game.ship.angle = Math.atan2(target.y - game.ship.y, target.x - game.ship.x);
  game.ship.thrusting = true;
  game.frozen = true;
}

function stageExplore(game) {
  const first = game.sector.planets[0];
  first.scanned = true;
  game.discoveries = 1;
  game.score = 300;
  game.fuel = 78;
  game.hull = 88;
  game.time = 52;
  addLog(game, `Charted: ${first.name}`, first.note);
  game.time = 96;
  addLog(game, "Fuel depot collected", "+30 FUEL. The route home just got kinder.");
  const next = game.sector.planets[6];
  placeNear(game, next, -200, -235);
  game.screen = SCREEN_PLAY;
  return game;
}

function stageScan(game) {
  const first = game.sector.planets[0];
  const second = game.sector.planets[1];
  first.scanned = true;
  second.scanned = true;
  game.discoveries = 2;
  game.score = 750;
  game.fuel = 61;
  game.hull = 92;
  game.time = 88;
  addLog(game, `Charted: ${first.name}`, first.note);
  game.time = 214;
  addLog(game, `Charted: ${second.name}`, second.note);
  const target = game.sector.anomalies[0];
  target.scanProgress = 0.68;
  game.scanTarget = target;
  placeNear(game, target, -150, -40);
  game.screen = SCREEN_PLAY;
  return game;
}

function stageWin(game) {
  const charted = [...game.sector.planets.slice(0, 4), game.sector.anomalies[1]];
  for (const target of charted) target.scanned = true;
  game.discoveries = RUN.discoveriesToWin;
  game.score = 1850;
  game.fuel = 34;
  game.hull = 71;
  game.time = 402;
  addLog(game, "Star charts complete", "Returned to Haven Ring and docked. The Veil is charted.");
  addLog(game, `Charted: ${charted[4].name}`, charted[4].note);
  game.ship.x = game.sector.station.x + 40;
  game.ship.y = game.sector.station.y - 30;
  game.ship.vx = 0;
  game.ship.vy = 0;
  game.screen = SCREEN_WIN;
  game.frozen = true;
  game.endReason = "You charted the Veil and brought the star charts home.";
  return game;
}
