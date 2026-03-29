"use client";

/**
 * EnergyFlowChart.jsx
 * Recharts AreaChart showing Solar, Consumption, Battery, and Grid over time.
 * Props: { history } — array of { label, solar, consumption, battery, grid }
 */
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// Series config — single source of truth for colors + keys
const SERIES = [
  { key: "solar",       label: "Solar",       color: "#f59e0b", fill: "#f59e0b" },
  { key: "consumption", label: "Consumption", color: "#60a5fa", fill: "#60a5fa" },
  { key: "battery",     label: "Battery",     color: "#10b981", fill: "#10b981" },
  { key: "grid",        label: "Grid",        color: "#f87171", fill: "#f87171" },
];

// Custom dark tooltip
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-xl text-xs">
      <p className="text-slate-400 mb-2 font-semibold">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
            <span className="w-2 h-2 rounded-full inline-block" style={{ background: entry.color }} />
            {entry.name}
          </span>
          <span className="font-bold text-slate-200">{entry.value} kWh</span>
        </div>
      ))}
    </div>
  );
}

export default function EnergyFlowChart({ history = [] }) {
  if (history.length < 2) {
    return (
      <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex items-center justify-center h-64">
        <p className="text-slate-500 text-sm">Collecting data…</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Energy Flow — Last {history.length} ticks
        </h3>
        {/* Legend pills */}
        <div className="hidden sm:flex gap-3">
          {SERIES.map((s) => (
            <span key={s.key} className="flex items-center gap-1 text-[10px] text-slate-400">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={history} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            {SERIES.map((s) => (
              <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={s.color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={s.color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />

          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 10, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            unit=" kWh"
          />

          <Tooltip content={<CustomTooltip />} />

          {SERIES.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              fill={`url(#grad-${s.key})`}
              dot={false}
              activeDot={{ r: 4, fill: s.color, strokeWidth: 0 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
