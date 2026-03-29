/**
 * HeroKPI.jsx
 * Large headline metrics — the first thing a judge sees.
 * Combines feature 2 (Hero KPI strip) + feature 4 (Time-of-Day context).
 *
 * Props:
 *   gridIndependence  — 0–100 (%)
 *   costSaved         — cumulative $ saved
 *   tick              — sim tick count (used to project monthly savings)
 *   totalSolar        — kWh this tick
 *   totalConsumption  — kWh this tick
 *   hour              — decimal sim hour
 *   isDay             — boolean
 */
import { fmtPct, fmtCost } from "../../lib/utils";
import { GRID_COST_PER_KWH } from "../../lib/constants";

// ─── Time-of-day label ────────────────────────────────────────────────────────

function getTimeOfDay(hour) {
  if (hour >= 6  && hour < 9)  return { label: "Morning",       icon: "🌅", color: "text-amber-300"  };
  if (hour >= 9  && hour < 15) return { label: "Solar Peak",    icon: "☀️",  color: "text-amber-400"  };
  if (hour >= 15 && hour < 17) return { label: "Afternoon",     icon: "🌤️", color: "text-sky-400"    };
  if (hour >= 17 && hour < 20) return { label: "Evening Peak",  icon: "⚡",  color: "text-orange-400" };
  return                               { label: "Night",         icon: "🌙",  color: "text-indigo-400" };
}

// ─── Color thresholds ─────────────────────────────────────────────────────────

function independenceColor(pct) {
  if (pct >= 70) return "text-emerald-400";
  if (pct >= 35) return "text-amber-400";
  return "text-red-400";
}

function independenceBg(pct) {
  if (pct >= 70) return "from-emerald-500/10 to-transparent border-emerald-500/20";
  if (pct >= 35) return "from-amber-500/10 to-transparent border-amber-500/20";
  return "from-red-500/10 to-transparent border-red-500/20";
}

export default function HeroKPI({
  gridIndependence = 0,
  costSaved = 0,
  tick = 1,
  totalSolar = 0,
  totalConsumption = 0,
  hour = 10,
  isDay = true,
}) {
  // Projected monthly savings: extrapolate from accumulated costSaved per tick
  const monthlySavings = tick > 0 ? (costSaved / tick) * 720 : 0;

  // Local energy % — how much of demand is covered by local solar
  const localEnergyPct = totalConsumption > 0
    ? Math.min(100, (totalSolar / totalConsumption) * 100)
    : 0;

  const tod = getTimeOfDay(hour);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-800/80">
      {/* Subtle top-edge glow */}
      <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent ${
        isDay ? "via-amber-400/40" : "via-indigo-400/30"
      } to-transparent`} />

      <div className="px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-0">

        {/* Time-of-day badge — left anchor */}
        <div className="flex items-center gap-2 sm:w-48 shrink-0">
          <span className="text-3xl">{tod.icon}</span>
          <div>
            <p className={`text-sm font-bold ${tod.color}`}>{tod.label}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">
              {isDay ? "Generating" : "Storing"}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-12 bg-slate-700 mx-6" />

        {/* KPI 1 — Grid Independence */}
        <div className={`flex-1 flex flex-col px-5 py-3 rounded-xl bg-gradient-to-b border ${independenceBg(gridIndependence)}`}>
          <span className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">
            Grid Independence
          </span>
          <span className={`text-5xl font-black leading-none tabular-nums ${independenceColor(gridIndependence)}`}>
            {Math.round(gridIndependence)}
            <span className="text-2xl font-bold">%</span>
          </span>
          <span className="text-[10px] text-slate-600 mt-1">
            {gridIndependence >= 70 ? "✓ Running on clean local energy"
             : gridIndependence >= 35 ? "▲ Mix of local + grid"
             : "▼ High grid dependency"}
          </span>
        </div>

        <div className="hidden sm:block w-px h-12 bg-slate-700 mx-6" />

        {/* KPI 2 — Monthly Savings */}
        <div className="flex-1 flex flex-col px-5 py-3 rounded-xl bg-gradient-to-b from-emerald-500/10 to-transparent border border-emerald-500/20">
          <span className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">
            Est. Monthly Savings
          </span>
          <span className="text-5xl font-black leading-none tabular-nums text-emerald-400">
            {fmtCost(monthlySavings)}
          </span>
          <span className="text-[10px] text-slate-600 mt-1">
            vs. utility-only @ ${GRID_COST_PER_KWH}/kWh
          </span>
        </div>

        <div className="hidden sm:block w-px h-12 bg-slate-700 mx-6" />

        {/* KPI 3 — Local Energy */}
        <div className="flex-1 flex flex-col px-5 py-3 rounded-xl bg-gradient-to-b from-sky-500/10 to-transparent border border-sky-500/20">
          <span className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">
            Local Energy Share
          </span>
          <span className="text-5xl font-black leading-none tabular-nums text-sky-400">
            {Math.round(localEnergyPct)}
            <span className="text-2xl font-bold">%</span>
          </span>
          <span className="text-[10px] text-slate-600 mt-1">
            of demand met by neighbourhood solar
          </span>
        </div>

      </div>
    </div>
  );
}
