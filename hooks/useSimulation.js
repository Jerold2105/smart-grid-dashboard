"use client";

/**
 * useSimulation.js — Central simulation hook.
 *
 * Exposes:
 *   state            — simState (output)
 *   isRunning / speedMultiplier / weather / batteryStrategy / heatwaveMode / whatIf
 *   controls         — { pause, resume, reset, setSpeed,
 *                        setWeather, setStrategy, toggleHeatwave, setWhatIf,
 *                        applyPreset }   ← new
 */

import { useEffect, useRef, useCallback, useReducer } from "react";
import { createInitialState, tick } from "../lib/simulation";
import { TICK_INTERVAL_MS, HISTORY_LENGTH, WHAT_IF_DEFAULTS, BATTERY_UNIT_CAPACITY } from "../lib/constants";

// ─── Actions ──────────────────────────────────────────────────────────────────

const A = {
  TICK:            "TICK",
  PAUSE:           "PAUSE",
  RESUME:          "RESUME",
  RESET:           "RESET",
  SET_SPEED:       "SET_SPEED",
  SET_WEATHER:     "SET_WEATHER",
  SET_STRATEGY:    "SET_STRATEGY",
  TOGGLE_HEATWAVE: "TOGGLE_HEATWAVE",
  SET_WHAT_IF:     "SET_WHAT_IF",
  APPLY_PRESET:    "APPLY_PRESET",
  SET_GRID_RATE:   "SET_GRID_RATE",  // live EIA rate injection
};

// ─── Reducer ──────────────────────────────────────────────────────────────────

function buildConfig(store) {
  return {
    weather:  store.weather,
    strategy: store.batteryStrategy,
    heatwave: store.heatwaveMode,
    whatIf:   store.whatIf,
    gridRate: store.gridRate,   // live EIA $/kWh — undefined until fetched
  };
}

function reducer(store, action) {
  switch (action.type) {

    case A.TICK:
      return { ...store, simState: tick(store.simState, HISTORY_LENGTH, buildConfig(store)) };

    case A.PAUSE:   return { ...store, isRunning: false };
    case A.RESUME:  return { ...store, isRunning: true  };

    case A.RESET:
      return { ...store, simState: createInitialState(store.whatIf), isRunning: true, speedMultiplier: 1 };

    case A.SET_SPEED:    return { ...store, speedMultiplier: action.payload };
    case A.SET_WEATHER:  return { ...store, weather: action.payload };
    case A.SET_STRATEGY: return { ...store, batteryStrategy: action.payload };
    case A.TOGGLE_HEATWAVE: return { ...store, heatwaveMode: !store.heatwaveMode };

    case A.SET_GRID_RATE:   return { ...store, gridRate: action.payload };

    case A.SET_WHAT_IF: {
      const newWhatIf = { ...store.whatIf, ...action.payload };
      const needsRebuild = action.payload.houseCount !== undefined &&
                           action.payload.houseCount !== store.whatIf.houseCount;
      const newBattCap = (newWhatIf.batteryUnits ?? 1) * BATTERY_UNIT_CAPACITY;
      const newSimState = needsRebuild
        ? createInitialState(newWhatIf)
        : { ...store.simState, batteryCapacity: newBattCap };
      return { ...store, whatIf: newWhatIf, simState: newSimState };
    }

    // APPLY_PRESET — atomic: update all controls + directly set battery level
    case A.APPLY_PRESET: {
      const { weather, heatwaveMode, whatIf, batteryPct } = action.payload;
      const newWhatIf  = { ...WHAT_IF_DEFAULTS, ...whatIf };
      // Always rebuild houses when applying a preset (clean slate)
      const freshState = createInitialState(newWhatIf);
      // Apply battery level from preset percentage
      const battLevel  = Math.round(freshState.batteryCapacity * batteryPct);
      return {
        ...store,
        weather:         weather,
        heatwaveMode:    heatwaveMode,
        whatIf:          newWhatIf,
        simState:        { ...freshState, batteryLevel: battLevel },
      };
    }

    default: return store;
  }
}

// ─── Initial store ────────────────────────────────────────────────────────────

function createInitialStore() {
  const whatIf = { ...WHAT_IF_DEFAULTS };
  return {
    simState:        createInitialState(whatIf),
    isRunning:       true,
    speedMultiplier: 1,
    weather:         "sunny",
    batteryStrategy: "balanced",
    heatwaveMode:    false,
    whatIf,
    gridRate:        undefined,   // undefined until EIA fetch resolves
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useSimulation() {
  const [store, dispatch] = useReducer(reducer, undefined, createInitialStore);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    if (!store.isRunning) return;
    const interval = Math.floor(TICK_INTERVAL_MS / store.speedMultiplier);
    intervalRef.current = setInterval(() => dispatch({ type: A.TICK }), interval);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [store.isRunning, store.speedMultiplier]);

  const pause          = useCallback(() => dispatch({ type: A.PAUSE }),                       []);
  const resume         = useCallback(() => dispatch({ type: A.RESUME }),                      []);
  const reset          = useCallback(() => dispatch({ type: A.RESET }),                       []);
  const setSpeed       = useCallback((v) => dispatch({ type: A.SET_SPEED,    payload: v }),   []);
  const setWeather     = useCallback((v) => dispatch({ type: A.SET_WEATHER,  payload: v }),   []);
  const setStrategy    = useCallback((v) => dispatch({ type: A.SET_STRATEGY, payload: v }),   []);
  const toggleHeatwave = useCallback(() => dispatch({ type: A.TOGGLE_HEATWAVE }),             []);
  const setWhatIf      = useCallback((v) => dispatch({ type: A.SET_WHAT_IF,  payload: v }),   []);
  const applyPreset    = useCallback((v) => dispatch({ type: A.APPLY_PRESET,  payload: v }),  []);
  const setGridRate    = useCallback((v) => dispatch({ type: A.SET_GRID_RATE, payload: v }),  []);

  return {
    state:           store.simState,
    isRunning:       store.isRunning,
    speedMultiplier: store.speedMultiplier,
    weather:         store.weather,
    batteryStrategy: store.batteryStrategy,
    heatwaveMode:    store.heatwaveMode,
    whatIf:          store.whatIf,
    controls: { pause, resume, reset, setSpeed, setWeather, setStrategy, toggleHeatwave, setWhatIf, applyPreset, setGridRate },
  };
}
