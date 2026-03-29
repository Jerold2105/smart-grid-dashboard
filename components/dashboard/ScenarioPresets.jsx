"use client";

/**
 * ScenarioPresets.jsx
 * One-click demo scenarios. Each button atomically sets weather, heatwave,
 * whatIf config, and battery level via a single applyPreset dispatch.
 *
 * Props:
 *   activePreset  — name of the currently active preset (or null)
 *   onPreset      — (preset object) => void  (controls.applyPreset)
 */
import { WHAT_IF_DEFAULTS } from "../../lib/constants";

// ─── Preset definitions ───────────────────────────────────────────────────────

export const PRESETS = [
  {
    name:        "Normal Day",
    icon:        "🌤️",
    description: "Typical sunny day, balanced load",
    color:       "sky",
    weather:     "sunny",
    heatwaveMode: false,
    whatIf:      { ...WHAT_IF_DEFAULTS },
    batteryPct:  0.4,
  },
  {
    name:        "Cloudy Afternoon",
    icon:        "⛅",
    description: "Reduced solar, battery covers gap",
    color:       "slate",
    weather:     "cloudy",
    heatwaveMode: false,
    whatIf:      { ...WHAT_IF_DEFAULTS },
    batteryPct:  0.55,
  },
  {
    name:        "Heatwave Peak",
    icon:        "🌡️",
    description: "Demand spike +60%, grid stress test",
    color:       "orange",
    weather:     "sunny",
    heatwaveMode: true,
    whatIf:      { ...WHAT_IF_DEFAULTS },
    batteryPct:  0.3,
  },
  {
    name:        "Battery Full",
    icon:        "🔋",
    description: "Solar surplus stored, grid-free mode",
    color:       "emerald",
    weather:     "sunny",
    heatwaveMode: false,
    whatIf:      { ...WHAT_IF_DEFAULTS },
    batteryPct:  1.0,
  },
  {
    name:        "Battery Depleted",
    icon:        "⚡",
    description: "Empty reserves, grid dependency high",
    color:       "red",
    weather:     "rainy",
    heatwaveMode: false,
    whatIf:      { ...WHAT_IF_DEFAULTS },
    batteryPct:  0.02,
  },
  {
    name:        "Expansion Scenario",
    icon:        "🏘️",
    description: "100 homes, 1200 panels, 2 × Legion C20",
    color:       "violet",
    weather:     "sunny",
    heatwaveMode: false,
    whatIf:      { houseCount: 100, totalPanels: 1200, batteryUnits: 2 },
    batteryPct:  0.5,
  },
];

// color → Tailwind class maps (must be complete strings for Tailwind JIT)
const COLOR_MAP = {
  sky:     { idle: "border-sky-500/30 text-sky-400 hover:bg-sky-500/10",     active: "bg-sky-500/15 border-sky-400 text-sky-300"     },
  slate:   { idle: "border-slate-500/30 text-slate-400 hover:bg-slate-600/20", active: "bg-slate-600/30 border-slate-400 text-slate-200" },
  orange:  { idle: "border-orange-500/30 text-orange-400 hover:bg-orange-500/10", active: "bg-orange-500/15 border-orange-400 text-orange-300" },
  emerald: { idle: "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10", active: "bg-emerald-500/15 border-emerald-400 text-emerald-300" },
  red:     { idle: "border-red-500/30 text-red-400 hover:bg-red-500/10",     active: "bg-red-500/15 border-red-400 text-red-300"     },
  violet:  { idle: "border-violet-500/30 text-violet-400 hover:bg-violet-500/10", active: "bg-violet-500/15 border-violet-400 text-violet-300" },
};

export default function ScenarioPresets({ activePreset, onPreset }) {
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl px-5 py-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Demo Scenarios
        </span>
        <span className="text-[10px] text-slate-600 italic">click to apply instantly</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {PRESETS.map((preset) => {
          const isActive = activePreset === preset.name;
          const c = COLOR_MAP[preset.color];
          return (
            <button
              key={preset.name}
              onClick={() => onPreset(preset)}
              className={`relative flex flex-col items-center gap-1.5 px-3 py-3 rounded-lg border text-center transition-all duration-200 ${
                isActive ? c.active : `bg-slate-800 ${c.idle}`
              }`}
            >
              {isActive && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              )}
              <span className="text-xl leading-none">{preset.icon}</span>
              <span className="text-[10px] font-bold leading-tight">{preset.name}</span>
              <span className="text-[9px] text-slate-500 leading-tight hidden sm:block">
                {preset.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
