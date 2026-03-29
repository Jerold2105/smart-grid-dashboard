/**
 * verify-simulation.mjs
 *
 * Standalone verification script — no React, no browser.
 * Runs the simulation for 48 ticks (24 simulated hours) and validates:
 *
 *   ✓ Solar = 0 at night
 *   ✓ Battery never exceeds capacity
 *   ✓ Battery never goes below 0
 *   ✓ Grid only used when battery is empty / insufficient
 *   ✓ Every house has a valid status
 *   ✓ Cost saved grows monotonically
 *   ✓ Grid independence stays in [0, 100]
 *   ✓ History length is capped correctly
 *
 * Run with: node lib/verify-simulation.mjs
 */

// ─── Inline constants (mirrors constants.js without ESM imports) ──────────────

const HOUSE_COUNT = 12;
const BATTERY_CAPACITY = 1000;
const BATTERY_INITIAL = 400;
const DAY_START_HOUR = 6;
const DAY_END_HOUR = 20;
const HOUSE_CONSUMPTION_MIN = 2;
const HOUSE_CONSUMPTION_MAX = 8;
const HOUSE_SOLAR_MIN = 1;
const HOUSE_SOLAR_MAX = 5;
const GRID_COST_PER_KWH = 0.15;
const HISTORY_LENGTH = 30;
const HOUSE_NAMES = [
  "Oak Cottage","Maple House","Birch Villa","Cedar Home","Pine Residence",
  "Elm Place","Willow Nest","Aspen Lodge","Spruce Manor","Hazel Den",
  "Alder Flat","Rowan Terrace",
];

// ─── Inline simulation logic (mirrors simulation.js) ─────────────────────────

function rand(min, max) { return Math.random() * (max - min) + min; }
function clamp(val, min, max) { return Math.min(Math.max(val, min), max); }

function solarMultiplier(hour) {
  if (hour < DAY_START_HOUR || hour >= DAY_END_HOUR) return 0;
  const mid = (DAY_START_HOUR + DAY_END_HOUR) / 2;
  const span = (DAY_END_HOUR - DAY_START_HOUR) / 2;
  return Math.max(0, 1 - Math.pow((hour - mid) / span, 2));
}

function formatHour(hour) {
  const h = Math.floor(hour) % 24;
  const m = Math.round((hour % 1) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function createInitialState() {
  const hour = 10;
  const houses = Array.from({ length: HOUSE_COUNT }, (_, i) => ({
    id: i + 1,
    name: HOUSE_NAMES[i],
    consumption: rand(HOUSE_CONSUMPTION_MIN, HOUSE_CONSUMPTION_MAX),
    solarProduction: 0,
    status: "grid",
    netDraw: 0,
  }));
  return {
    tick: 0, hour, isDay: true,
    batteryLevel: BATTERY_INITIAL, batteryCapacity: BATTERY_CAPACITY,
    gridDraw: 0, totalSolar: 0, totalConsumption: 0,
    costSaved: 0, gridIndependence: 100,
    houses, history: [],
  };
}

function tick(prev, historyLength = 30) {
  const newTick = prev.tick + 1;
  const hour = (prev.hour + 0.5) % 24;
  const isDay = hour >= DAY_START_HOUR && hour < DAY_END_HOUR;
  const solMult = solarMultiplier(hour);

  const houses = prev.houses.map((house) => {
    const consumptionDrift = (Math.random() - 0.5) * 0.4;
    const consumption = clamp(house.consumption + consumptionDrift, HOUSE_CONSUMPTION_MIN, HOUSE_CONSUMPTION_MAX);
    const solarProduction = isDay ? rand(HOUSE_SOLAR_MIN, HOUSE_SOLAR_MAX) * solMult : 0;
    return { ...house, consumption, solarProduction };
  });

  const totalSolar = houses.reduce((s, h) => s + h.solarProduction, 0);
  const totalConsumption = houses.reduce((s, h) => s + h.consumption, 0);
  const solarBalance = totalSolar - totalConsumption;

  let battery = prev.batteryLevel;
  let gridDraw = 0;

  if (solarBalance >= 0) {
    battery = clamp(battery + solarBalance, 0, BATTERY_CAPACITY);
  } else {
    const deficit = Math.abs(solarBalance);
    if (battery >= deficit) {
      battery = battery - deficit;
    } else {
      gridDraw = deficit - battery;
      battery = 0;
    }
  }

  const updatedHouses = houses.map((house) => {
    const netDraw = house.consumption - house.solarProduction;
    let status;
    if (house.solarProduction >= house.consumption) {
      status = "solar";
    } else if (battery > 0 && gridDraw === 0) {
      status = "battery";
    } else if (battery > 0 && gridDraw > 0) {
      status = netDraw / house.consumption > 0.5 ? "grid" : "battery";
    } else {
      status = "grid";
    }
    return { ...house, netDraw: Math.max(0, netDraw), status };
  });

  const selfSupplied = totalConsumption - gridDraw;
  const costSaved = prev.costSaved + selfSupplied * GRID_COST_PER_KWH;
  const gridIndependence = totalConsumption > 0
    ? clamp(((totalConsumption - gridDraw) / totalConsumption) * 100, 0, 100)
    : 100;

  const newEntry = {
    tick: newTick, label: formatHour(hour),
    solar: parseFloat(totalSolar.toFixed(1)),
    consumption: parseFloat(totalConsumption.toFixed(1)),
    battery: parseFloat(battery.toFixed(1)),
    grid: parseFloat(gridDraw.toFixed(1)),
  };
  const history = [...prev.history, newEntry].slice(-historyLength);

  return {
    tick: newTick, hour, isDay, batteryLevel: battery,
    batteryCapacity: BATTERY_CAPACITY, gridDraw, totalSolar,
    totalConsumption, costSaved, gridIndependence,
    houses: updatedHouses, history,
  };
}

// ─── Test runner ──────────────────────────────────────────────────────────────

const VALID_STATUSES = new Set(["solar", "battery", "grid"]);
let state = createInitialState();
let passed = 0;
let failed = 0;
const errors = [];

function assert(condition, message) {
  if (condition) {
    passed++;
  } else {
    failed++;
    errors.push(`  ✗ ${message}`);
  }
}

console.log("═══════════════════════════════════════════════════");
console.log("  Smart Grid Simulation — Verification (48 ticks)  ");
console.log("═══════════════════════════════════════════════════\n");

console.log("Tick  Time   IsDay  Solar    Cons     Battery   Grid    Independence");
console.log("────  ─────  ─────  ───────  ───────  ────────  ──────  ────────────");

let prevCostSaved = state.costSaved;

for (let i = 0; i < 48; i++) {
  state = tick(state, HISTORY_LENGTH);

  const { tick: t, hour, isDay, totalSolar, totalConsumption,
          batteryLevel, gridDraw, costSaved, gridIndependence, houses, history } = state;

  // ── Rule 1: Solar = 0 at night ──────────────────────────────────────────
  if (!isDay) {
    assert(
      totalSolar < 0.001,
      `Tick ${t} (${formatHour(hour)}): isDay=false but totalSolar=${totalSolar.toFixed(2)}`
    );
  }

  // ── Rule 2: Battery within bounds ───────────────────────────────────────
  assert(
    batteryLevel >= -0.001 && batteryLevel <= BATTERY_CAPACITY + 0.001,
    `Tick ${t}: batteryLevel=${batteryLevel.toFixed(2)} out of [0, ${BATTERY_CAPACITY}]`
  );

  // ── Rule 3: Grid only when battery is empty ──────────────────────────────
  // (gridDraw > 0 implies battery should be ~0)
  if (gridDraw > 0.01) {
    assert(
      batteryLevel < 0.01,
      `Tick ${t}: gridDraw=${gridDraw.toFixed(2)} but battery=${batteryLevel.toFixed(2)} (should be ~0)`
    );
  }

  // ── Rule 4: Every house has valid status ─────────────────────────────────
  for (const h of houses) {
    assert(
      VALID_STATUSES.has(h.status),
      `Tick ${t}: house "${h.name}" has invalid status "${h.status}"`
    );
  }

  // ── Rule 5: Cost saved is monotonically non-decreasing ───────────────────
  assert(
    costSaved >= prevCostSaved - 0.001,
    `Tick ${t}: costSaved decreased from ${prevCostSaved.toFixed(4)} to ${costSaved.toFixed(4)}`
  );
  prevCostSaved = costSaved;

  // ── Rule 6: Grid independence in [0, 100] ────────────────────────────────
  assert(
    gridIndependence >= 0 && gridIndependence <= 100,
    `Tick ${t}: gridIndependence=${gridIndependence.toFixed(1)} out of [0, 100]`
  );

  // ── Rule 7: History length is capped ─────────────────────────────────────
  assert(
    history.length <= HISTORY_LENGTH,
    `Tick ${t}: history.length=${history.length} exceeds cap of ${HISTORY_LENGTH}`
  );

  // ── Console row ──────────────────────────────────────────────────────────
  const dayIcon = isDay ? "☀️ " : "🌙";
  console.log(
    `${String(t).padStart(4)}  ${formatHour(hour)}  ${dayIcon}  ` +
    `${totalSolar.toFixed(1).padStart(6)}   ${totalConsumption.toFixed(1).padStart(6)}   ` +
    `${batteryLevel.toFixed(0).padStart(7)}   ${gridDraw.toFixed(1).padStart(5)}   ` +
    `${gridIndependence.toFixed(0).padStart(3)}%`
  );
}

// ─── Summary ─────────────────────────────────────────────────────────────────

console.log("\n═══════════════════════════════════════════════════");
console.log(`  Results: ${passed} passed, ${failed} failed`);
if (errors.length > 0) {
  console.log("\n  Failures:");
  errors.forEach((e) => console.log(e));
} else {
  console.log("  All rules satisfied ✓");
}
console.log("\n  Final state snapshot:");
console.log(`    Tick:           ${state.tick}`);
console.log(`    Time:           ${formatHour(state.hour)} (${state.isDay ? "Day" : "Night"})`);
console.log(`    Battery:        ${state.batteryLevel.toFixed(1)} / ${BATTERY_CAPACITY} kWh`);
console.log(`    Total saved:    $${state.costSaved.toFixed(2)}`);
console.log(`    Grid indep.:    ${state.gridIndependence.toFixed(1)}%`);
console.log(`    History len:    ${state.history.length} entries`);
console.log("═══════════════════════════════════════════════════\n");
