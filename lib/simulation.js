/**
 * simulation.js — Core simulation engine (pure functions, no side effects)
 *
 * Energy priority:
 *   1. Solar  → homes (direct)
 *   2. Excess → battery (charge)
 *   3. Battery → homes (when solar insufficient)
 *   4. Grid   → fallback (when battery empty / reserved)
 */

import {
  BATTERY_CAPACITY,
  BATTERY_INITIAL,
  BATTERY_UNIT_CAPACITY,
  DAY_START_HOUR,
  DAY_END_HOUR,
  HOUSE_CONSUMPTION_MIN,
  HOUSE_CONSUMPTION_MAX,
  PANEL_OUTPUT_KW,
  PANEL_SUN_HOURS,
  GRID_COST_PER_KWH,
  GRID_SELL_RATE,
  HOUSE_NAMES,
  WEATHER_MULTIPLIERS,
  BATTERY_STRATEGIES,
  HEATWAVE_CONSUMPTION_MULTIPLIER,
  WHAT_IF_DEFAULTS,
} from "./constants";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function clamp(val, min, max) { return Math.min(Math.max(val, min), max); }

/**
 * Solar bell-curve multiplier peaking at solar noon.
 * Returns 0 at night, 0–1 during the day.
 */
function solarMultiplier(hour) {
  if (hour < DAY_START_HOUR || hour >= DAY_END_HOUR) return 0;
  const mid  = (DAY_START_HOUR + DAY_END_HOUR) / 2;
  const span = (DAY_END_HOUR - DAY_START_HOUR) / 2;
  return Math.max(0, 1 - Math.pow((hour - mid) / span, 2));
}

/**
 * Pre-computed sum of solarMultiplier() over every half-hour tick of the day.
 * Used to normalise per-tick output so the daily total equals
 *   totalPanels × PANEL_OUTPUT_KW × PANEL_SUN_HOURS (before weather).
 */
const SOLAR_BELL_CURVE_SUM = (() => {
  let s = 0;
  for (let h = DAY_START_HOUR; h < DAY_END_HOUR; h += 0.5) s += solarMultiplier(h);
  return s; // ≈ 17.64
})();

// ─── Initial State ────────────────────────────────────────────────────────────

/**
 * Build the initial simulation state.
 * @param {object} whatIf  — optional overrides from the what-if panel
 */
export function createInitialState(whatIf = {}) {
  const hour       = 10;
  const houseCount = whatIf.houseCount ?? WHAT_IF_DEFAULTS.houseCount;
  const battCap    = (whatIf.batteryUnits ?? 1) * BATTERY_UNIT_CAPACITY;

  const houses = Array.from({ length: houseCount }, (_, i) => ({
    id: i + 1,
    name: HOUSE_NAMES[i % HOUSE_NAMES.length],
    consumption:    Math.random() * (HOUSE_CONSUMPTION_MAX - HOUSE_CONSUMPTION_MIN) + HOUSE_CONSUMPTION_MIN,
    solarProduction: 0,
    status: "grid",
    netDraw: 0,
  }));

  return {
    tick: 0,
    hour,
    isDay: hour >= DAY_START_HOUR && hour < DAY_END_HOUR,
    weather: "sunny",
    batteryLevel:    Math.min(BATTERY_INITIAL, battCap),
    batteryCapacity: battCap,
    gridDraw:        0,
    gridExport:      0,
    totalSolar:      0,
    totalConsumption: 0,
    costSaved:       0,
    gridIndependence: 100,
    houses,
    history: [],
    // Cumulative accumulators for ComparisonPanel (community vs individual)
    communityGridTotal:   0,
    communityExportTotal: 0,
    indivGridTotal:       0,
    indivExportTotal:     0,
    // Total solar generated (community) — used for carbon credit tracking
    cumulativeSolar:      0,
  };
}

// ─── Tick ─────────────────────────────────────────────────────────────────────

/**
 * Advance the simulation by one tick.
 * Returns a new state object (immutable — no mutations).
 *
 * @param {object} prev          — previous simState
 * @param {number} historyLength — chart history cap
 * @param {object} config        — runtime controls from the UI
 *   config.weather          "sunny"|"cloudy"|"rainy"
 *   config.strategy         "balanced"|"max-savings"|"max-independence"
 *   config.heatwave         boolean
 *   config.whatIf           { houseCount, solarCapacity, batteryCapacity }
 *   config.gridRate         number | undefined — live $/kWh from EIA (overrides constant)
 */
export function tick(prev, historyLength = 30, config = {}) {
  const {
    weather  = "sunny",
    strategy = "balanced",
    heatwave = false,
    whatIf   = {},
    gridRate,             // live $/kWh from EIA — falls back to constant if undefined
  } = config;

  // Effective grid cost — uses live EIA rate when available, static constant otherwise
  const effectiveGridRate = (typeof gridRate === "number" && gridRate > 0)
    ? gridRate
    : GRID_COST_PER_KWH;

  // ── Resolve config values ─────────────────────────────────────────────────
  const weatherMult  = WEATHER_MULTIPLIERS[weather] ?? 1.0;
  const heatwaveMult = heatwave ? HEATWAVE_CONSUMPTION_MULTIPLIER : 1.0;
  const totalPanels  = whatIf.totalPanels    ?? WHAT_IF_DEFAULTS.totalPanels;
  const battCap      = (whatIf.batteryUnits ?? 1) * BATTERY_UNIT_CAPACITY;
  const stratCfg     = BATTERY_STRATEGIES[strategy] ?? BATTERY_STRATEGIES.balanced;
  // Panel output distributed evenly across houses (roof space proportional)
  const panelsPerHouse = totalPanels / prev.houses.length;

  // ── 1. Advance time ──────────────────────────────────────────────────────
  const newTick = prev.tick + 1;
  const hour    = (prev.hour + 0.5) % 24;
  const isDay   = hour >= DAY_START_HOUR && hour < DAY_END_HOUR;
  const solMult = solarMultiplier(hour);

  // ── 2. Update each house ─────────────────────────────────────────────────
  const houses = prev.houses.map((house) => {
    // Consumption: slow random walk ± 3 % variance, scaled by heatwave.
    // Drift is proportional to the consumption range so the walk stays smooth
    // at any scale (old: ±0.2 on 2–8 range; new: ±0.015 on 0.45–0.75 range).
    const drift       = (Math.random() - 0.5) * (HOUSE_CONSUMPTION_MAX - HOUSE_CONSUMPTION_MIN) * 0.1;
    const baseConsump = clamp(
      house.consumption + drift,
      HOUSE_CONSUMPTION_MIN,
      HOUSE_CONSUMPTION_MAX
    );
    const consumption = baseConsump * heatwaveMult;

    // Solar: panel-based model.
    // Daily output = panels × PANEL_OUTPUT_KW × PANEL_SUN_HOURS × weatherMult.
    // Distribute across ticks proportional to bell-curve (solMult), normalised
    // by SOLAR_BELL_CURVE_SUM so the per-day total matches the formula above.
    const solarProduction = isDay
      ? panelsPerHouse * PANEL_OUTPUT_KW * PANEL_SUN_HOURS * (solMult / SOLAR_BELL_CURVE_SUM) * weatherMult
      : 0;

    return { ...house, consumption, solarProduction };
  });

  // ── 3. Compute totals ─────────────────────────────────────────────────────
  const totalSolar       = houses.reduce((s, h) => s + h.solarProduction, 0);
  const totalConsumption = houses.reduce((s, h) => s + h.consumption,     0);
  const solarBalance     = totalSolar - totalConsumption; // + = surplus, - = deficit

  // ── 4. Battery strategy: compute effective reserve threshold ─────────────
  //   max-savings: holds reserve until peak hours, then releases it
  //   balanced: always keeps a small buffer (never fully drained)
  //   max-independence: no reserve — drain to zero before touching grid
  const isPeakHour = stratCfg.peakHourStart != null && hour >= stratCfg.peakHourStart;
  const effectiveReserve = isPeakHour ? 0 : battCap * stratCfg.reserveRatio;

  // ── 5. Battery & grid logic ───────────────────────────────────────────────
  let battery    = clamp(prev.batteryLevel, 0, battCap); // cap if battCap changed
  let gridDraw   = 0;
  let gridExport = 0;

  if (solarBalance >= 0) {
    // Solar surplus → charge battery first, overflow exported to grid
    const canAbsorb = battCap - battery;
    const charged   = Math.min(solarBalance, canAbsorb);
    gridExport      = Math.max(0, solarBalance - canAbsorb); // sold to grid when battery full
    battery         = battery + charged;
  } else {
    // Deficit → discharge battery (respecting strategy reserve)
    const deficit    = Math.abs(solarBalance);
    const available  = Math.max(0, battery - effectiveReserve);

    if (available >= deficit) {
      battery = battery - deficit;
    } else {
      // Battery partially covers — remainder from grid
      gridDraw = deficit - available;
      battery  = Math.max(0, battery - available);
    }
  }

  // ── 6. Per-house status ───────────────────────────────────────────────────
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

  // ── 7. Savings metrics ────────────────────────────────────────────────────
  const selfSupplied    = totalConsumption - gridDraw;
  const costSaved       = prev.costSaved + selfSupplied * effectiveGridRate;
  const gridIndependence = totalConsumption > 0
    ? clamp(((totalConsumption - gridDraw) / totalConsumption) * 100, 0, 100)
    : 100;

  // ── 8. Cumulative comparison accumulators ────────────────────────────────
  //   individual: each house fends for itself with its own solar, no battery sharing
  let tickIndivGrid   = 0;
  let tickIndivExport = 0;
  for (const h of updatedHouses) {
    if (h.consumption > h.solarProduction) {
      tickIndivGrid   += h.consumption - h.solarProduction;
    } else {
      tickIndivExport += h.solarProduction - h.consumption; // surplus sold to grid
    }
  }

  const communityGridTotal   = (prev.communityGridTotal   ?? 0) + gridDraw;
  const communityExportTotal = (prev.communityExportTotal ?? 0) + gridExport;
  const indivGridTotal       = (prev.indivGridTotal       ?? 0) + tickIndivGrid;
  const indivExportTotal     = (prev.indivExportTotal     ?? 0) + tickIndivExport;
  const cumulativeSolar      = (prev.cumulativeSolar      ?? 0) + totalSolar;

  // ── 9. History entry ──────────────────────────────────────────────────────
  const newEntry = {
    tick:        newTick,
    label:       formatHour(hour),
    solar:       parseFloat(totalSolar.toFixed(1)),
    consumption: parseFloat(totalConsumption.toFixed(1)),
    battery:     parseFloat(battery.toFixed(1)),
    grid:        parseFloat(gridDraw.toFixed(1)),
  };
  const history = [...prev.history, newEntry].slice(-historyLength);

  return {
    tick: newTick,
    hour,
    isDay,
    weather,
    gridRate: effectiveGridRate,   // $/kWh used this tick (live EIA or static fallback)
    batteryLevel:    battery,
    batteryCapacity: battCap,
    gridDraw,
    gridExport,
    totalSolar,
    totalConsumption,
    costSaved,
    gridIndependence,
    houses:   updatedHouses,
    history,
    communityGridTotal,
    communityExportTotal,
    indivGridTotal,
    indivExportTotal,
    cumulativeSolar,
  };
}

// ─── Comparison helpers ───────────────────────────────────────────────────────

/**
 * Derive comparison metrics for the three scenarios directly from simState.
 * Pure computation — no state mutation.
 *
 * Returns: { community, individual, utilityOnly }
 *   Each: { gridKwh, gridExportKwh, exportRevenue, monthlyCost, independencePct }
 */
export function computeComparison(simState) {
  const {
    tick: tickCount,
    totalConsumption,
    communityGridTotal   = 0,
    communityExportTotal = 0,
    indivGridTotal       = 0,
    indivExportTotal     = 0,
  } = simState;

  // Guard against division by zero at tick 0
  if (tickCount === 0) {
    const zero = { gridKwh: 0, gridExportKwh: 0, exportRevenue: 0, monthlyCost: 0, independencePct: 0 };
    return { community: { ...zero, independencePct: 100 }, individual: { ...zero, independencePct: 100 }, utilityOnly: zero };
  }

  // Monthly projection: 720 ticks ≈ 1 month (tick every 2 s ≈ 1 hr sim-time every ~12 real-s)
  const monthlyScale = 720 / tickCount;

  // ── Community Microgrid ─ cumulative, projected to monthly ───────────────
  const communityGridMo   = communityGridTotal   * monthlyScale;
  const communityExportMo = communityExportTotal * monthlyScale;
  // Independence = fraction of cumulative consumption NOT drawn from grid
  const totalConsumpTotal = totalConsumption * tickCount; // rough proxy (varies each tick)
  const communityIndep = totalConsumpTotal > 0
    ? clamp(((totalConsumpTotal - communityGridTotal) / totalConsumpTotal) * 100, 0, 100)
    : 100;

  const community = {
    gridKwh:         communityGridMo,
    gridExportKwh:   communityExportMo,
    exportRevenue:   communityExportMo * GRID_SELL_RATE,
    monthlyCost:     communityGridMo * GRID_COST_PER_KWH,
    independencePct: communityIndep,
  };

  // ── Individual Solar ─ cumulative, projected to monthly ─────────────────
  //   Each house uses only its own panels — no battery sharing between houses.
  //   Surplus that can't be shared is exported (but less efficiently than community).
  const indivGridMo   = indivGridTotal   * monthlyScale;
  const indivExportMo = indivExportTotal * monthlyScale;
  const indivIndep = totalConsumpTotal > 0
    ? clamp(((totalConsumpTotal - indivGridTotal) / totalConsumpTotal) * 100, 0, 100)
    : 100;

  const individual = {
    gridKwh:         indivGridMo,
    gridExportKwh:   indivExportMo,
    exportRevenue:   indivExportMo * GRID_SELL_RATE,
    monthlyCost:     indivGridMo * GRID_COST_PER_KWH,
    independencePct: indivIndep,
  };

  // ── Utility Only (100 % grid, no solar/battery) ──────────────────────────
  const utilityMo = totalConsumpTotal * monthlyScale;
  const utilityOnly = {
    gridKwh:         utilityMo,
    gridExportKwh:   0,
    exportRevenue:   0,
    monthlyCost:     utilityMo * GRID_COST_PER_KWH,
    independencePct: 0,
  };

  return { community, individual, utilityOnly };
}

// ─── Utility ──────────────────────────────────────────────────────────────────

/** Format decimal hour as "HH:MM" */
export function formatHour(hour) {
  const h = Math.floor(hour) % 24;
  const m = Math.round((hour % 1) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
