"use client";

/**
 * SimControls.jsx
 * Header bar: current time, day/night indicator, savings metrics, and sim controls.
 * Props:
 *   hour             — decimal hour (e.g. 13.5 = 13:30)
 *   isDay            — boolean
 *   isRunning        — boolean
 *   speedMultiplier  — 1 | 2 | 4
 *   tick             — simulation tick counter (proves live updates)
 *   costSaved        — number (USD)
 *   gridIndependence — number (0–100)
 *   controls         — { pause, resume, reset, setSpeed }
 */
import { formatHour } from "../../lib/simulation";
import { fmtCost, fmtPct } from "../../lib/utils";

const SPEEDS = [1, 2, 4];

export default function SimControls({
  hour = 10,
  isDay = true,
  isRunning = true,
  speedMultiplier = 1,
  tick = 0,
  costSaved = 0,
  gridIndependence = 100,
  controls,
}) {
  const { pause, resume, reset, setSpeed } = controls;

  return (
    <div className={`bg-slate-800 border rounded-xl px-5 py-4 flex flex-wrap items-center gap-4 shadow-lg transition-colors duration-700 ${
      isDay ? "border-amber-400/20" : "border-indigo-500/20"
    }`}>
      {/* Brand + time */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <span className="text-2xl">{isDay ? "☀️" : "🌙"}</span>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-slate-100 leading-tight">
              Smart Grid Dashboard
            </h1>
            {/* Live heartbeat — only pulses when running */}
            {isRunning && (
              <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-1.5 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE
              </span>
            )}
            {!isRunning && (
              <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest text-slate-500 bg-slate-700 border border-slate-600 rounded-full px-1.5 py-0.5">
                PAUSED
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400">
            {formatHour(hour)}&nbsp;·&nbsp;
            <span className={isDay ? "text-amber-400" : "text-indigo-400"}>
              {isDay ? "Daytime" : "Nighttime"}
            </span>
            &nbsp;·&nbsp;
            <span className="text-slate-600 tabular-nums">tick {tick}</span>
          </p>
        </div>
      </div>

      {/* Savings metrics — visible on all screen sizes */}
      <div className="flex items-center gap-4 sm:gap-6">
        <Metric label="Cost Saved" value={fmtCost(costSaved)} color="text-emerald-400" />
        <Metric label="Independence" value={fmtPct(gridIndependence)} color="text-sky-400" />
      </div>

      {/* Speed selector */}
      <div className="flex items-center gap-1 bg-slate-700 rounded-lg p-1">
        {SPEEDS.map((s) => (
          <button
            key={s}
            onClick={() => setSpeed(s)}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
              speedMultiplier === s
                ? "bg-slate-500 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {s}×
          </button>
        ))}
      </div>

      {/* Play / Pause */}
      <button
        onClick={isRunning ? pause : resume}
        className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
          isRunning
            ? "bg-slate-700 hover:bg-slate-600 text-slate-200"
            : "bg-amber-500 hover:bg-amber-400 text-slate-900"
        }`}
      >
        {isRunning ? "⏸ Pause" : "▶ Resume"}
      </button>

      {/* Reset */}
      <button
        onClick={reset}
        className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
      >
        ↺ Reset
      </button>
    </div>
  );
}

function Metric({ label, value, color }) {
  return (
    <div className="flex flex-col items-end">
      <span className={`text-sm font-bold ${color}`}>{value}</span>
      <span className="text-[10px] uppercase tracking-widest text-slate-500">{label}</span>
    </div>
  );
}
