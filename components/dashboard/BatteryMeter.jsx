/**
 * BatteryMeter.jsx
 * Large visual battery indicator with animated fill, percentage, and charge state.
 * Props: { batteryLevel, batteryCapacity, isCharging }
 */
import { batteryColor, fmtKwh, fmtPct } from "../../lib/utils";
import { BATTERY_UNIT_CAPACITY } from "../../lib/constants";

export default function BatteryMeter({ batteryLevel = 0, batteryCapacity = 3760, isCharging = false }) {
  const pct   = Math.min(100, Math.max(0, (batteryLevel / batteryCapacity) * 100));
  const fillColor = batteryColor(pct);
  const units = Math.max(1, Math.round(batteryCapacity / BATTERY_UNIT_CAPACITY));

  // Segment thresholds for visual blocks
  const segments = [75, 50, 25, 0];

  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Shared Battery
          </h3>
          <p className="text-[9px] text-slate-600 mt-0.5">
            {units} × EticaAG Legion C20 · {(units * BATTERY_UNIT_CAPACITY).toLocaleString()} kWh
          </p>
        </div>
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
            isCharging
              ? "bg-emerald-400/10 text-emerald-400 border border-emerald-400/30"
              : "bg-amber-400/10 text-amber-400 border border-amber-400/30"
          }`}
        >
          {isCharging ? "⬆ Charging" : "⬇ Discharging"}
        </span>
      </div>

      {/* Battery shell */}
      <div className="flex items-center gap-3">
        {/* Horizontal battery body */}
        <div className="flex-1 relative h-10 bg-slate-700 rounded-lg border border-slate-600 overflow-hidden">
          {/* Fill bar */}
          <div
            className={`h-full rounded-lg transition-all duration-700 ease-out ${fillColor}`}
            style={{ width: `${pct}%` }}
          />
          {/* Segment dividers (purely decorative) */}
          {segments.map((s) => (
            <div
              key={s}
              className="absolute top-0 bottom-0 w-px bg-slate-900/50"
              style={{ left: `${s}%` }}
            />
          ))}
          {/* Percentage label centred over fill */}
          <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white drop-shadow">
            {fmtPct(pct)}
          </span>
        </div>

        {/* Battery terminal nub */}
        <div className="w-2 h-5 bg-slate-600 rounded-r" />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 divide-x divide-slate-700">
        <Stat label="Stored"    value={fmtKwh(batteryLevel)}   />
        <Stat label="Capacity"  value={fmtKwh(batteryCapacity)} />
        <Stat label="Available" value={fmtPct(pct)}             />
        <Stat label="Units"     value={`${units} unit${units > 1 ? "s" : ""}`} accent />
      </div>
    </div>
  );
}

function Stat({ label, value, accent = false }) {
  return (
    <div className="flex flex-col items-center gap-0.5 px-2">
      <span className="text-[10px] uppercase tracking-widest text-slate-500">{label}</span>
      <span className={`text-sm font-semibold ${accent ? "text-emerald-400" : "text-slate-200"}`}>{value}</span>
    </div>
  );
}
