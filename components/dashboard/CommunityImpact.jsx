/**
 * CommunityImpact.jsx
 * Neighbourhood-level impact stats: live sim metrics + daily reference figures.
 *
 * Props:
 *   state        — full simState from useSimulation
 *   whatIf       — { houseCount, totalPanels, batteryCapacity }
 *   weather      — "sunny" | "cloudy" | "rainy"
 *   heatwaveMode — boolean
 */
import { fmtKwh, fmtCost } from "../../lib/utils";
import {
  GRID_COST_PER_KWH,
  GRID_SELL_RATE,
  WEATHER_MULTIPLIERS,
  HEATWAVE_CONSUMPTION_MULTIPLIER,
  PANEL_DAILY_KWH,
  HOUSE_DAILY_KWH,
  WHAT_IF_DEFAULTS,
} from "../../lib/constants";

// CO₂ emission factor — UK grid average (kg CO₂ per kWh)
const CO2_KG_PER_KWH = 0.233;

export default function CommunityImpact({ state, whatIf = WHAT_IF_DEFAULTS, weather = "sunny", heatwaveMode = false }) {
  const {
    houses,
    totalSolar,
    totalConsumption,
    gridDraw,
    gridExport,
    tick,
  } = state;

  // Live derived metrics
  const gridAvoided      = Math.max(0, totalConsumption - gridDraw);
  const co2Saved         = gridAvoided * CO2_KG_PER_KWH;
  // Monthly saving = cost avoided from not buying grid power + revenue from selling surplus
  const monthlyCostSaved = tick > 0
    ? ((gridAvoided * GRID_COST_PER_KWH + gridExport * GRID_SELL_RATE) / tick) * 720
    : 0;

  // Daily reference figures (based on what-if config + current weather/heatwave)
  const weatherFactor    = WEATHER_MULTIPLIERS[weather] ?? 1.0;
  const demandMultiplier = heatwaveMode ? HEATWAVE_CONSUMPTION_MULTIPLIER : 1.0;
  const dailySolarKwh    = Math.round(whatIf.totalPanels * PANEL_DAILY_KWH * weatherFactor);
  const dailyDemandKwh   = Math.round(whatIf.houseCount  * HOUSE_DAILY_KWH * demandMultiplier);

  const stats = [
    {
      icon:  "🏘️",
      label: "Homes Connected",
      value: `${houses.length}`,
      sub:   "in the microgrid",
      color: "text-sky-400",
    },
    {
      icon:  "☀️",
      label: "Solar Generated",
      value: fmtKwh(totalSolar),
      sub:   "this tick",
      color: "text-amber-400",
    },
    {
      icon:  "🔌",
      label: "Grid Energy Avoided",
      value: fmtKwh(gridAvoided),
      sub:   "powered locally",
      color: "text-emerald-400",
    },
    {
      icon:  "🌿",
      label: "CO₂ Avoided",
      value: `${co2Saved.toFixed(2)} kg`,
      sub:   "vs. grid equivalent",
      color: "text-green-400",
    },
    {
      icon:  "💸",
      label: "Monthly Saving",
      value: fmtCost(monthlyCostSaved),
      sub:   "est. from current rate",
      color: "text-emerald-400",
    },
    {
      icon:  "📤",
      label: "Grid Export",
      value: fmtKwh(gridExport),
      sub:   gridExport > 0.5
               ? `+${fmtCost(gridExport * GRID_SELL_RATE)} revenue`
               : "none this tick",
      color: gridExport > 0.5 ? "text-emerald-400" : "text-slate-500",
    },
  ];

  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex flex-col gap-4">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        Community Impact
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="flex items-start gap-2.5">
            <span className="text-lg mt-0.5 shrink-0">{s.icon}</span>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-widest text-slate-500 leading-tight truncate">
                {s.label}
              </p>
              <p className={`text-base font-bold tabular-nums leading-tight ${s.color}`}>
                {s.value}
              </p>
              <p className="text-[9px] text-slate-600 leading-tight">{s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Daily reference row — neighbourhood-scale physics */}
      <div className="border-t border-slate-700/50 pt-3 grid grid-cols-2 gap-2">
        <div className="flex items-center gap-2 bg-slate-700/30 rounded-lg px-3 py-2">
          <span className="text-sm">☀️</span>
          <div>
            <p className="text-[9px] text-slate-500 uppercase tracking-wide">Daily Solar Est.</p>
            <p className="text-xs font-bold text-amber-400 tabular-nums">
              {dailySolarKwh.toLocaleString()} kWh/day
            </p>
            <p className="text-[9px] text-slate-600">{whatIf.totalPanels} panels · {weather}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-slate-700/30 rounded-lg px-3 py-2">
          <span className="text-sm">🏠</span>
          <div>
            <p className="text-[9px] text-slate-500 uppercase tracking-wide">Daily Demand Est.</p>
            <p className="text-xs font-bold text-sky-400 tabular-nums">
              {dailyDemandKwh.toLocaleString()} kWh/day
            </p>
            <p className="text-[9px] text-slate-600">{whatIf.houseCount} homes{heatwaveMode ? " · heatwave ×1.6" : ""}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
