/**
 * SavingsPanel.jsx
 * Savings metrics + live energy source breakdown.
 *
 * Props:
 *   costSaved        — cumulative $ saved vs full-grid
 *   gridIndependence — current tick's independence %
 *   totalSolar       — kWh from solar this tick
 *   totalConsumption — kWh total this tick
 *   batteryLevel     — current battery kWh
 *   batteryCapacity  — max battery kWh
 *   gridDraw         — kWh from grid this tick
 */
import { fmtCost, fmtPct, fmtKwh } from "../../lib/utils";
import { GRID_COST_PER_KWH } from "../../lib/constants";

export default function SavingsPanel({
  costSaved = 0,
  gridIndependence = 100,
  totalSolar = 0,
  totalConsumption = 1,
  batteryLevel = 0,
  batteryCapacity = 1000,
  gridDraw = 0,
}) {
  // Energy source share for this tick
  const safeDemand = Math.max(totalConsumption, 0.01);
  const solarShare   = Math.min(100, (Math.min(totalSolar, totalConsumption) / safeDemand) * 100);
  const gridShare    = Math.min(100, (gridDraw / safeDemand) * 100);
  const batteryShare = Math.max(0, 100 - solarShare - gridShare);

  // Cost that WOULD have been paid without solar/battery
  const wouldHavePaid = totalConsumption * GRID_COST_PER_KWH;
  const savedThisTick = (totalConsumption - gridDraw) * GRID_COST_PER_KWH;

  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex flex-col gap-5">
      {/* Header */}
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        Savings &amp; Source Breakdown
      </h3>

      {/* Top stats row */}
      <div className="grid grid-cols-2 gap-4">
        <StatBlock
          label="Total Cost Saved"
          value={fmtCost(costSaved)}
          sub="vs full grid usage"
          valueClass="text-emerald-400"
        />
        <StatBlock
          label="Grid Independence"
          value={fmtPct(gridIndependence)}
          sub="this tick"
          valueClass={
            gridIndependence > 75
              ? "text-emerald-400"
              : gridIndependence > 30
              ? "text-amber-400"
              : "text-red-400"
          }
        />
        <StatBlock
          label="Saved This Tick"
          value={fmtCost(savedThisTick)}
          sub={`of ${fmtCost(wouldHavePaid)} potential`}
          valueClass="text-sky-400"
        />
        <StatBlock
          label="Grid Rate"
          value={`$${GRID_COST_PER_KWH}/kWh`}
          sub="utility tariff"
          valueClass="text-slate-300"
        />
      </div>

      {/* Stacked source bar */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] uppercase tracking-widest text-slate-500">
          Energy Sources — this tick
        </span>

        {/* Stacked bar */}
        <div className="flex h-3 w-full rounded-full overflow-hidden gap-px">
          {solarShare > 0.5 && (
            <div
              className="bg-amber-400 transition-all duration-700"
              style={{ width: `${solarShare}%` }}
              title={`Solar: ${solarShare.toFixed(1)}%`}
            />
          )}
          {batteryShare > 0.5 && (
            <div
              className="bg-emerald-400 transition-all duration-700"
              style={{ width: `${batteryShare}%` }}
              title={`Battery: ${batteryShare.toFixed(1)}%`}
            />
          )}
          {gridShare > 0.5 && (
            <div
              className="bg-red-400 transition-all duration-700"
              style={{ width: `${gridShare}%` }}
              title={`Grid: ${gridShare.toFixed(1)}%`}
            />
          )}
        </div>

        {/* Legend */}
        <div className="flex justify-between text-[10px] text-slate-400">
          <SourceLegend color="bg-amber-400"   label="Solar"   pct={solarShare} />
          <SourceLegend color="bg-emerald-400" label="Battery" pct={batteryShare} />
          <SourceLegend color="bg-red-400"     label="Grid"    pct={gridShare} />
        </div>
      </div>

      {/* Battery utilisation */}
      <div className="flex flex-col gap-1.5 pt-1 border-t border-slate-700">
        <div className="flex justify-between text-[10px]">
          <span className="uppercase tracking-widest text-slate-500">Battery Reserve</span>
          <span className="text-slate-400 tabular-nums">
            {fmtKwh(batteryLevel)} / {fmtKwh(batteryCapacity)}
          </span>
        </div>
        <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-700"
            style={{ width: `${(batteryLevel / batteryCapacity) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatBlock({ label, value, sub, valueClass = "text-slate-100" }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] uppercase tracking-widest text-slate-500">{label}</span>
      <span className={`text-xl font-bold leading-tight ${valueClass}`}>{value}</span>
      <span className="text-[10px] text-slate-600">{sub}</span>
    </div>
  );
}

function SourceLegend({ color, label, pct }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`w-2 h-2 rounded-sm ${color}`} />
      {label}: {pct.toFixed(0)}%
    </span>
  );
}
