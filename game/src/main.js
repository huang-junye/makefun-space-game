// STARWARD entry point: wires input, ship physics, scanning and rendering into
// one fixed-step loop, and handles launch, pause, restart and screenshot scenes.
import { STEP, VIEW } from "./config.js";
import { createGame, SCREEN_PLAY, SCREEN_TITLE } from "./state.js";
import { createInput, scanHeld } from "./input.js";
import { updateParticles, updateShip } from "./ship.js";
import { updateScan } from "./scan.js";
import { drawWorld, toScreen, updateCamera } from "./render.js";
import { drawHud, drawScreens } from "./hud.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("game");
const status = document.getElementById("status");
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext("2d");
const input = createInput(canvas);

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") ?? 20261204) || 20261204;
const shotName = params.get("shot");
let game = createGame(seed);
if (shotName) stageShot(shotName, game);

function launch() {
  game.screen = SCREEN_PLAY;
  status.textContent = "Launched. Chart five discoveries, then dock at Haven Ring.";
}

function restart() {
  game = createGame(seed + Math.floor(Math.random() * 100000));
  launch();
}

function launchButtonHit() {
  return input.pointer.clicked
    && input.pointer.x > VIEW.width / 2 - 130 && input.pointer.x < VIEW.width / 2 + 130
    && input.pointer.y > 516 && input.pointer.y < 572;
}

function step(dt) {
  if (game.frozen) { updateCamera(game); return; }
  if (input.pausePressed) { game.paused = !game.paused; input.pausePressed = false; }
  if (game.screen === SCREEN_TITLE) {
    if (input.launchPressed || launchButtonHit()) launch();
    input.launchPressed = false;
    input.pointer.clicked = false;
    game.time += dt;
    updateCamera(game);
    return;
  }
  if (game.screen !== SCREEN_PLAY) {
    if (input.restartPressed || input.launchPressed || input.pointer.clicked) restart();
    input.restartPressed = false;
    input.launchPressed = false;
    input.pointer.clicked = false;
    updateCamera(game);
    return;
  }
  if (input.restartPressed) { restart(); input.restartPressed = false; return; }
  input.pointer.clicked = false;
  if (game.paused) return;
  game.time += dt;
  const shipScreen = toScreen(game, game.ship);
  updateShip(game, input, dt, shipScreen);
  updateScan(game, scanHeld(input), dt);
  updateParticles(game, dt);
  updateCamera(game);
  if (game.screen !== SCREEN_PLAY) {
    status.textContent = game.endReason;
  }
}

let last = performance.now();
let accumulator = 0;
function frame(now) {
  accumulator += Math.min(0.25, (now - last) / 1000);
  last = now;
  while (accumulator >= STEP) {
    step(STEP);
    accumulator -= STEP;
  }
  drawWorld(ctx, game);
  if (game.screen === SCREEN_PLAY) drawHud(ctx, game);
  drawScreens(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
