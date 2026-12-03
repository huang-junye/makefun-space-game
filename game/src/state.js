// Game state: the ship, resources, discovery log, score and screen flow.
import { RUN } from "./config.js";
import { generateSector } from "./world.js";

export const SCREEN_TITLE = "title";
export const SCREEN_PLAY = "play";
export const SCREEN_WIN = "win";
export const SCREEN_LOSE = "lose";

export function createGame(seed) {
  const sector = generateSector(seed);
  return {
    seed,
    sector,
    screen: SCREEN_TITLE,
    paused: false,
    time: 0,
    ship: {
      x: sector.station.x + 130, y: sector.station.y,
      vx: 0, vy: 0, angle: 0, thrusting: false, boosting: false,
    },
    fuel: RUN.startFuel,
    hull: RUN.startHull,
    discoveries: 0,
    score: 0,
    log: [{ time: 0, title: "Launched from Haven Ring", body: "Chart 5 discoveries, then dock home." }],
    toast: null,
    particles: [],
    scanTarget: null,
    navTarget: null,
    strandedTimer: 0,
    hitCooldown: 0,
    endReason: "",
    camera: { x: 0, y: 0 },
  };
}

export function addLog(game, title, body) {
  game.log.unshift({ time: game.time, title, body });
  game.log = game.log.slice(0, 6);
}

export function showToast(game, title, body, bonusText) {
  game.toast = { title, body, bonusText, until: game.time + 4.2 };
}

export function formatTime(seconds) {
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function finalScore(game) {
  return game.score + Math.round(game.fuel) * 2 + Math.round(game.hull) * 3;
}
