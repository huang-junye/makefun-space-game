// STARWARD tuning: world size, ship handling, scan rules and the win target.
export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 2800, height: 1900 };
export const STEP = 1 / 60;

export const SHIP = {
  radius: 14,
  thrust: 260,
  boostThrust: 430,
  maxSpeed: 330,
  driftDamping: 0.22,
  brakeDamping: 3.2,
  turnRate: 9,
};

export const RUN = {
  startFuel: 100,
  startHull: 100,
  thrustFuelPerSecond: 3.4,
  boostFuelPerSecond: 8.5,
  scanSeconds: 2.2,
  scanRange: 210,
  discoveriesToWin: 5,
  dockRadius: 120,
  dockMaxSpeed: 70,
  stationRepairPerSecond: 14,
  radiationHullPerSecond: 7,
  asteroidHullHit: 9,
  depotFuel: 30,
};

export const COLORS = {
  ink: "#eaf6ff",
  dim: "#9db8d2",
  cyan: "#57e6ff",
  amber: "#ffc857",
  green: "#7dff9a",
  red: "#ff6b6b",
  panel: "rgba(8, 18, 38, 0.97)",
  panelEdge: "rgba(87, 230, 255, 0.45)",
};
