"use client";

/**
 * StrategySelector.jsx
 * Battery strategy mode picker.
 *
 * Props:
 *   strategy    — current strategy string
 *   onStrategy  — (strategy: string) => void
 */
import { BATTERY_STRATEGIES } from "../../lib/constants";

const MODES = ["balanced", "max-independence", "max-savings"];

export default function StrategySelector({ strategy, onStrategy }) {
  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex flex-col gap-4">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        Battery Strategy
      </h3>

      <div className="flex flex-col gap-2">
        {MODES.map((mode) => {
          const { icon, label, description } = BATTERY_STRATEGIES[mode];
          const active = strategy === mode;

          return (
            <button
              key={mode}
              onClick={() => onStrategy(mode)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-all ${
                active
                  ? "bg-emerald-500/10 border-emerald-400/40 text-emerald-300"
                  : "bg-slate-700/40 border-slate-600/40 text-slate-400 hover:border-slate-500 hover:text-slate-200"
              }`}
            >
              {/* Radio circle */}
              <span className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 flex items-center justify-center ${
                active ? "border-emerald-400" : "border-slate-500"
              }`}>
                {active && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
              </span>

              <span className="text-lg">{icon}</span>

              <div className="min-w-0">
                <p className={`text-xs font-semibold ${active ? "text-emerald-300" : ""}`}>
                  {label}
                </p>
                <p className="text-[9px] text-slate-500 leading-snug">{description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
