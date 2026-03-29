"use client";

/**
 * WhatIfPanel.jsx
 * Three sliders that let the user reconfigure the simulation live:
 *   – Number of houses       (4 – 20)
 *   – Solar panel capacity   (0.5× – 3×)
 *   – Shared battery size    (200 – 3000 kWh)
 *
 * Changing houseCount triggers a sim rebuild (houses array recreated).
 * Solar/battery changes take effect on next tick with no rebuild.
 *
 * Props:
 *   whatIf    — { houseCount, solarCapacity, batteryCapacity }
 *   onWhatIf  — (partial: object) => void
 */
import { WHAT_IF_BOUNDS, PANEL_OUTPUT_KW, PANEL_SUN_HOURS, BATTERY_UNIT_CAPACITY, HOUSE_DAILY_KWH } from "../../lib/constants";

export default function WhatIfPanel({ whatIf, onWhatIf }) {
  // Solar derived stats — display only
  const totalCapKW   = Math.round(whatIf.totalPanels * PANEL_OUTPUT_KW);
  const dailyKWh     = Math.round(whatIf.totalPanels * PANEL_OUTPUT_KW * PANEL_SUN_HOURS);
  const perHome      = Math.round(whatIf.totalPanels / whatIf.houseCount);

  // Battery derived stats — display only
  const totalBattKwh  = whatIf.batteryUnits * BATTERY_UNIT_CAPACITY;
  const dailyDemandKwh = whatIf.houseCount * HOUSE_DAILY_KWH;
  const daysOfBackup  = (dailyDemandKwh > 0 ? totalBattKwh / dailyDemandKwh : 0).toFixed(1);

  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          What-If Simulator
        </h3>
        <span className="text-[9px] text-slate-600 italic">changes apply live</span>
      </div>

      <SliderRow
        label="Houses"
        icon="🏘️"
        value={whatIf.houseCount}
        min={WHAT_IF_BOUNDS.houseCount.min}
        max={WHAT_IF_BOUNDS.houseCount.max}
        step={WHAT_IF_BOUNDS.houseCount.step}
        display={`${whatIf.houseCount} homes`}
        onChange={(v) => onWhatIf({ houseCount: v })}
        accent="accent-sky-400"
        note="Rebuilds sim"
      />

      {/* ── Solar panels slider ───────────────────────────────────────────── */}
      <div className="flex flex-col gap-2">
        <SliderRow
          label="Neighbourhood Solar Panels"
          icon="☀️"
          value={whatIf.totalPanels}
          min={WHAT_IF_BOUNDS.totalPanels.min}
          max={WHAT_IF_BOUNDS.totalPanels.max}
          step={WHAT_IF_BOUNDS.totalPanels.step}
          display={`${whatIf.totalPanels} panels`}
          onChange={(v) => onWhatIf({ totalPanels: v })}
          accent="accent-amber-400"
          note="Distributed across homes by available roof space"
        />
        {/* Derived real-world stats */}
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: "Capacity",   value: `${totalCapKW} kW`      },
            { label: "Daily est.", value: `${dailyKWh} kWh/day`   },
            { label: "Per home",   value: `~${perHome} panels`     },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col items-center bg-slate-700/40 rounded-lg px-2 py-1.5">
              <span className="text-[8px] text-slate-500 uppercase tracking-wide">{label}</span>
              <span className="text-[11px] font-bold text-amber-400 tabular-nums">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Battery units slider ──────────────────────────────────────────── */}
      <div className="flex flex-col gap-2">
        <SliderRow
          label="Battery Packs"
          icon="🔋"
          value={whatIf.batteryUnits}
          min={WHAT_IF_BOUNDS.batteryUnits.min}
          max={WHAT_IF_BOUNDS.batteryUnits.max}
          step={WHAT_IF_BOUNDS.batteryUnits.step}
          display={`${whatIf.batteryUnits} pack${whatIf.batteryUnits > 1 ? "s" : ""}`}
          onChange={(v) => onWhatIf({ batteryUnits: v })}
          accent="accent-emerald-400"
          note="1 pack = 232 kWh AC"
        />
        {/* Derived battery stats */}
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: "Total Cap.",    value: `${totalBattKwh.toLocaleString()} kWh` },
            { label: "Days backup",   value: `${daysOfBackup} days`                 },
            { label: "Chemistry",     value: "LiFePO₄"                              },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col items-center bg-slate-700/40 rounded-lg px-2 py-1.5">
              <span className="text-[8px] text-slate-500 uppercase tracking-wide">{label}</span>
              <span className="text-[11px] font-bold text-emerald-400 tabular-nums">{value}</span>
            </div>
          ))}
        </div>
        {/* Model spec strip */}
        <div className="flex items-center justify-between bg-slate-700/20 rounded-lg px-3 py-1.5 border border-slate-700/40">
          <span className="text-[9px] text-slate-500">232 kWh AC · LiFePO₄</span>
          <span className="text-[9px] text-slate-500">10,000 cycle life</span>
        </div>
      </div>
    </div>
  );
}

function SliderRow({ label, icon, value, min, max, step, display, onChange, accent, note }) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="flex flex-col gap-2">
      {/* Label row */}
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-slate-300">
          <span>{icon}</span>
          <span className="font-medium">{label}</span>
          {note && (
            <span className="text-[9px] text-slate-600 italic ml-1">{note}</span>
          )}
        </span>
        <span className="text-xs font-bold text-slate-200 tabular-nums">{display}</span>
      </div>

      {/* Slider */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          const raw = parseFloat(e.target.value);
          // Round to step precision
          const precision = step < 1 ? 2 : 0;
          onChange(parseFloat(raw.toFixed(precision)));
        }}
        className={`w-full h-1.5 rounded-full appearance-none bg-slate-700 cursor-pointer ${accent}`}
        style={{
          // Show fill via a CSS background trick
          background: `linear-gradient(to right, currentColor ${pct}%, #334155 ${pct}%)`,
        }}
      />

      {/* Min / max hint */}
      <div className="flex justify-between text-[9px] text-slate-600">
        <span>{min}{typeof min === "number" && min < 2 ? "×" : ""}</span>
        <span>{max}{typeof max === "number" && max < 10 ? "×" : ""}</span>
      </div>
    </div>
  );
}
