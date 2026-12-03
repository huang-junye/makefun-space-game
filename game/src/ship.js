// Ship movement: thrust and drift physics, fuel burn, asteroid hits, radiation
// damage, depot pickups, station repair and the win/lose checks.
import { RUN, SHIP, WORLD } from "./config.js";
import { clamp, distance } from "./random.js";
import { addLog, SCREEN_LOSE, SCREEN_WIN } from "./state.js";
import { brakeHeld, boostHeld, thrustVector } from "./input.js";

export function updateShip(game, input, dt, shipScreen) {
  const ship = game.ship;
  const thrust = thrustVector(input, shipScreen);
  const boosting = thrust.active && boostHeld(input) && game.fuel > 0;
  ship.thrusting = thrust.active && game.fuel > 0;
  ship.boosting = boosting;

  if (ship.thrusting) {
    const power = boosting ? SHIP.boostThrust : SHIP.thrust;
    ship.vx += thrust.x * power * dt;
    ship.vy += thrust.y * power * dt;
    game.fuel = Math.max(0, game.fuel - (boosting ? RUN.boostFuelPerSecond : RUN.thrustFuelPerSecond) * dt);
    spawnExhaust(game, thrust);
  }

  const damping = brakeHeld(input) ? SHIP.brakeDamping : SHIP.driftDamping;
  const keep = Math.exp(-damping * dt);
  ship.vx *= keep;
  ship.vy *= keep;

  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  if (speed > 12) {
    const target = Math.atan2(ship.vy, ship.vx);
    let turn = target - ship.angle;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    ship.angle += clamp(turn, -SHIP.turnRate * dt, SHIP.turnRate * dt);
  }

  ship.x = clamp(ship.x + ship.vx * dt, SHIP.radius, WORLD.width - SHIP.radius);
  ship.y = clamp(ship.y + ship.vy * dt, SHIP.radius, WORLD.height - SHIP.radius);

  game.hitCooldown = Math.max(0, game.hitCooldown - dt);
  checkAsteroids(game);
  checkRadiation(game, dt);
  checkDepots(game);
  checkStation(game, dt, speed);
  checkEnd(game, speed, dt);
}

function spawnExhaust(game, thrust) {
  const ship = game.ship;
  game.particles.push({
    x: ship.x - thrust.x * 16, y: ship.y - thrust.y * 16,
    vx: -thrust.x * 90 + (Math.random() - 0.5) * 30,
    vy: -thrust.y * 90 + (Math.random() - 0.5) * 30,
    life: 0.45, maxLife: 0.45, size: ship.boosting ? 5 : 3.4,
    color: ship.boosting ? "#ffc857" : "#57e6ff",
  });
}

function checkAsteroids(game) {
  if (game.hitCooldown > 0) return;
  for (const rock of game.sector.asteroids) {
    if (distance(game.ship, rock) < SHIP.radius + rock.radius * 0.85) {
      game.hull = Math.max(0, game.hull - RUN.asteroidHullHit);
      game.hitCooldown = 0.9;
      const dx = game.ship.x - rock.x;
      const dy = game.ship.y - rock.y;
      const length = Math.hypot(dx, dy) || 1;
      game.ship.vx = (dx / length) * 150;
      game.ship.vy = (dy / length) * 150;
      burst(game, game.ship.x, game.ship.y, "#ff9d6b", 12);
      addLog(game, "Asteroid strike", `Hull −${RUN.asteroidHullHit}. Steer clear of the clusters.`);
      return;
    }
  }
}

function checkRadiation(game, dt) {
  for (const nebula of game.sector.nebulae) {
    if (nebula.radiation && distance(game.ship, nebula) < nebula.radius * 0.82) {
      game.hull = Math.max(0, game.hull - RUN.radiationHullPerSecond * dt);
      game.inRadiation = true;
      return;
    }
  }
  game.inRadiation = false;
}

function checkDepots(game) {
  for (const depot of game.sector.depots) {
    if (!depot.taken && distance(game.ship, depot) < SHIP.radius + depot.radius + 8) {
      depot.taken = true;
      game.fuel = Math.min(100, game.fuel + RUN.depotFuel);
      burst(game, depot.x, depot.y, "#7dff9a", 16);
      addLog(game, "Fuel depot collected", `+${RUN.depotFuel} FUEL. The route home just got kinder.`);
    }
  }
}

function checkStation(game, dt, speed) {
  const station = game.sector.station;
  const near = distance(game.ship, station) < RUN.dockRadius;
  game.nearStation = near;
  if (!near) return;
  if (game.hull < 100) game.hull = Math.min(100, game.hull + RUN.stationRepairPerSecond * dt);
  if (game.discoveries >= RUN.discoveriesToWin && speed < RUN.dockMaxSpeed) {
    game.screen = SCREEN_WIN;
    game.endReason = "You charted the Veil and brought the star charts home.";
  }
}

function checkEnd(game, speed, dt) {
  if (game.screen !== "play") return;
  if (game.hull <= 0) {
    game.screen = SCREEN_LOSE;
    game.endReason = "The hull gave way. The Veil keeps its charts — this time.";
    burst(game, game.ship.x, game.ship.y, "#ff6b6b", 40);
    return;
  }
  if (game.fuel <= 0) {
    if (speed < 14) {
      game.strandedTimer += dt;
      if (game.strandedTimer > 2.5) {
        game.screen = SCREEN_LOSE;
        game.endReason = "Tanks dry, drifting silent. A depot was one burn too far.";
      }
    } else {
      game.strandedTimer = 0;
    }
  }
}

export function burst(game, x, y, color, count) {
  for (let index = 0; index < count; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 160;
    game.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 0.8, maxLife: 0.8, size: 2 + Math.random() * 3, color,
    });
  }
}

export function updateParticles(game, dt) {
  for (const particle of game.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
  }
  game.particles = game.particles.filter((particle) => particle.life > 0);
}
