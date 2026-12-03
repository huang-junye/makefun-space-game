// Sector generation: the station, planets worth scanning, anomalies, fuel depots,
// asteroid clusters and radiation nebulae, all placed from one seed.
import { WORLD } from "./config.js";
import { makeRandom } from "./random.js";

const PLANET_LORE = [
  { name: "Vesperine", kind: "Ocean world", hue: 199, note: "Warm seas under a violet sky. Life signs: strong.", bonus: { hull: 12, text: "+12 HULL (bio-sealant)" } },
  { name: "Cindral", kind: "Ember desert", hue: 22, note: "Glass dunes ring like bells in the wind.", bonus: { fuel: 16, text: "+16 FUEL (solar skimming)" } },
  { name: "Thalume", kind: "Ice giant", hue: 222, note: "Methane auroras braid the night side.", bonus: { score: 150, text: "+150 SCORE (rare spectra)" } },
  { name: "Ondara", kind: "Jungle moon", hue: 138, note: "Canopy oceans breathe in slow green tides.", bonus: { hull: 18, text: "+18 HULL (resin patch)" } },
  { name: "Sable Verge", kind: "Ringed giant", hue: 272, note: "A ring of black ice, silent and perfect.", bonus: { score: 200, text: "+200 SCORE (ring survey)" } },
  { name: "Pellucid", kind: "Crystal shore", hue: 176, note: "Shores of singing quartz, clear as glass.", bonus: { fuel: 20, text: "+20 FUEL (ice harvest)" } },
  { name: "Marisol", kind: "Storm world", hue: 45, note: "One endless hurricane, calm at the eye.", bonus: { score: 120, text: "+120 SCORE (storm chart)" } },
];

const ANOMALY_LORE = [
  { name: "The Listening Dark", note: "Something out there is counting. Now it knows your name.", bonus: { score: 250, text: "+250 SCORE (signal decoded)" } },
  { name: "Wreck of the Alabaster", note: "A colony ship, gardens still green behind glass.", bonus: { fuel: 26, text: "+26 FUEL (salvaged tanks)" } },
  { name: "Choir of Comets", note: "Nine comets in harmony. No natural orbit does this.", bonus: { hull: 20, text: "+20 HULL (comet ice shield)" } },
];

function farFromAll(point, placed, gap) {
  return placed.every((other) => Math.hypot(point.x - other.x, point.y - other.y) > gap);
}

export function generateSector(seed) {
  const rng = makeRandom(seed);
  const station = { x: 330, y: WORLD.height / 2, radius: 46, name: "Haven Ring Station" };
  const placed = [station];

  const planets = PLANET_LORE.map((lore, index) => {
    let spot = { x: 0, y: 0 };
    for (let tries = 0; tries < 80; tries += 1) {
      spot = { x: rng.range(650, WORLD.width - 220), y: rng.range(180, WORLD.height - 180) };
      if (farFromAll(spot, placed, 340)) break;
    }
    placed.push(spot);
    return {
      id: `planet-${index}`, ...lore, x: spot.x, y: spot.y,
      radius: rng.range(38, 62), ringed: lore.name === "Sable Verge",
      scanned: false, scanProgress: 0, spin: rng.range(0, Math.PI * 2),
    };
  });

  const anomalies = ANOMALY_LORE.map((lore, index) => {
    let spot = { x: 0, y: 0 };
    for (let tries = 0; tries < 80; tries += 1) {
      spot = { x: rng.range(900, WORLD.width - 200), y: rng.range(160, WORLD.height - 160) };
      if (farFromAll(spot, placed, 300)) break;
    }
    placed.push(spot);
    return { id: `anomaly-${index}`, ...lore, kind: "Anomaly", x: spot.x, y: spot.y, radius: 26, scanned: false, scanProgress: 0, pulse: rng.range(0, 6) };
  });

  const depots = [];
  for (let index = 0; index < 4; index += 1) {
    let spot = { x: 0, y: 0 };
    for (let tries = 0; tries < 60; tries += 1) {
      spot = { x: rng.range(500, WORLD.width - 160), y: rng.range(140, WORLD.height - 140) };
      if (farFromAll(spot, placed, 200)) break;
    }
    placed.push(spot);
    depots.push({ id: `depot-${index}`, x: spot.x, y: spot.y, radius: 16, taken: false, bob: rng.range(0, 6) });
  }

  const asteroids = [];
  for (let cluster = 0; cluster < 5; cluster += 1) {
    const cx = rng.range(700, WORLD.width - 300);
    const cy = rng.range(220, WORLD.height - 220);
    const count = rng.int(5, 9);
    for (let index = 0; index < count; index += 1) {
      asteroids.push({
        x: cx + rng.range(-130, 130), y: cy + rng.range(-110, 110),
        radius: rng.range(11, 26), spin: rng.range(0, 6), drift: rng.range(-4, 4),
        shapeSeed: rng.int(1, 99999),
      });
    }
  }

  const nebulae = [
    { x: WORLD.width * 0.55, y: WORLD.height * 0.3, radius: 300, hue: 285, radiation: true },
    { x: WORLD.width * 0.78, y: WORLD.height * 0.72, radius: 260, hue: 190, radiation: true },
    { x: WORLD.width * 0.35, y: WORLD.height * 0.78, radius: 220, hue: 330, radiation: false },
  ];

  const stars = [];
  for (let index = 0; index < 340; index += 1) {
    stars.push({ x: rng.range(0, WORLD.width), y: rng.range(0, WORLD.height), size: rng.range(0.6, 2.4), layer: rng.int(0, 2), twinkle: rng.range(0, 6) });
  }

  return { station, planets, anomalies, depots, asteroids, nebulae, stars, seed };
}

export function scannables(sector) {
  return [...sector.planets, ...sector.anomalies];
}
