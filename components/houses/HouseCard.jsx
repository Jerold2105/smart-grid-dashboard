/**
 * HouseCard.jsx
 * Individual house card showing its energy production, consumption, and status.
 * Props: { house: { id, name, consumption, solarProduction, status, netDraw } }
 */
import StatusBadge from "../ui/StatusBadge";
import { fmtKwh } from "../../lib/utils";

export default function HouseCard({ house }) {
  const { name, consumption, solarProduction, status, netDraw } = house;

  // Self-sufficiency bar: how much of their need is covered by own solar
  const selfPct = consumption > 0
    ? Math.min(100, (solarProduction / consumption) * 100)
    : 0;

  return (
    <div className="bg-slate-800 border border-slate-700 hover:border-slate-500 rounded-xl p-4 flex flex-col gap-3 transition-colors">
      {/* Name + badge */}
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm font-semibold text-slate-200 leading-tight">{name}</span>
        <StatusBadge status={status} />
      </div>

      {/* Solar vs consumption mini-bars */}
      <div className="flex flex-col gap-1.5">
        <MiniBar
          label="Solar"
          value={solarProduction}
          max={8}
          color="bg-amber-400"
        />
        <MiniBar
          label="Usage"
          value={consumption}
          max={8}
          color="bg-blue-400"
        />
      </div>

      {/* Self-sufficiency indicator */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-widest text-slate-500">
            Self-Sufficient
          </span>
          <span className="text-[10px] font-semibold text-slate-400">
            {Math.round(selfPct)}%
          </span>
        </div>
        <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-500"
            style={{ width: `${selfPct}%` }}
          />
        </div>
      </div>

      {/* Net draw */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-700">
        <span className="text-[10px] uppercase tracking-widest text-slate-500">Net Draw</span>
        <span className={`text-xs font-bold ${netDraw > 0 ? "text-red-400" : "text-emerald-400"}`}>
          {netDraw > 0 ? `+${fmtKwh(netDraw)}` : "Surplus"}
        </span>
      </div>
    </div>
  );
}

function MiniBar({ label, value, max, color }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="flex items-center gap-2">
      <span className="w-8 text-[10px] text-slate-500 uppercase tracking-wide shrink-0">
        {label}
      </span>
      <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-12 text-right text-[10px] text-slate-400 tabular-nums">
        {value.toFixed(1)}
      </span>
    </div>
  );
}
