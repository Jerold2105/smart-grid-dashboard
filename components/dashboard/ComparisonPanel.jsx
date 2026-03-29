/**
 * ComparisonPanel.jsx  (polished)
 * Side-by-side: Smart Neighbourhood Microgrid vs Individual Solar vs Utility Only.
 * Best metric = green ▲   Worst metric = red ▼   Middle = neutral
 * All values derived from simState via computeComparison() — zero extra state.
 *
 * Props: { simState }
 */
import { computeComparison } from "../../lib/simulation";
import { fmtKwh, fmtCost, fmtPct } from "../../lib/utils";

// ─── Column config ────────────────────────────────────────────────────────────

const COLUMNS = [
  {
    key:         "community",
    label:       "Smart Microgrid",
    sublabel:    "Shared solar + battery",
    icon:        "🏘️",
    winBg:       "bg-emerald-500/10",
    winBorder:   "border-emerald-400/40",
    winHeading:  "text-emerald-300",
    badge:       "BEST",
    badgeCls:    "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30",
  },
  {
    key:         "individual",
    label:       "Individual Solar",
    sublabel:    "Own panels, no sharing",
    icon:        "🏠",
    winBg:       "bg-slate-700/30",
    winBorder:   "border-slate-600/40",
    winHeading:  "text-slate-300",
    badge:       null,
  },
  {
    key:         "utilityOnly",
    label:       "Utility Only",
    sublabel:    "100% grid — no solar",
    icon:        "🔌",
    winBg:       "bg-red-500/5",
    winBorder:   "border-red-400/20",
    winHeading:  "text-red-300",
    badge:       "WORST",
    badgeCls:    "bg-red-500/20 text-red-300 border border-red-500/30",
  },
];

const METRICS = [
  { key: "gridKwh",         label: "Grid Draw",             fmt: fmtKwh,  lowerIsBetter: true  },
  { key: "gridExportKwh",   label: "Grid Export",           fmt: fmtKwh,  lowerIsBetter: false }, // higher = more revenue = better
  { key: "monthlyCost",     label: "Est. Monthly Cost",     fmt: fmtCost, lowerIsBetter: true  },
  { key: "independencePct", label: "Grid Independence",     fmt: fmtPct,  lowerIsBetter: false },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function rank(results, key, lowerIsBetter) {
  const vals = COLUMNS.map((c) => results[c.key][key]);
  const sorted = [...vals].sort((a, b) => lowerIsBetter ? a - b : b - a);
  return vals.map((v) => sorted.indexOf(v)); // 0 = best, 2 = worst
}

export default function ComparisonPanel({ simState }) {
  const results = computeComparison(simState);

  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex flex-col gap-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Energy Strategy Comparison
        </h3>
        <span className="text-[10px] text-slate-600 italic">
          ▲ best value &nbsp;·&nbsp; ▼ worst value
        </span>
      </div>

      {/* Column grid */}
      <div className="grid grid-cols-3 gap-3">
        {COLUMNS.map((col) => (
          <div
            key={col.key}
            className={`rounded-xl border p-4 flex flex-col gap-4 ${col.winBg} ${col.winBorder}`}
          >
            {/* Column header */}
            <div className="flex flex-col items-center gap-1.5 text-center">
              <span className="text-2xl">{col.icon}</span>
              <p className={`text-xs font-bold leading-tight ${col.winHeading}`}>
                {col.label}
              </p>
              <p className="text-[9px] text-slate-500 leading-tight">{col.sublabel}</p>
              {col.badge && (
                <span className={`text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${col.badgeCls}`}>
                  {col.badge}
                </span>
              )}
            </div>

            {/* Metric rows */}
            <div className="flex flex-col gap-3">
              {METRICS.map((m) => {
                const ranks    = rank(results, m.key, m.lowerIsBetter);
                const colIndex = COLUMNS.findIndex((c) => c.key === col.key);
                const r        = ranks[colIndex];
                const isBest   = r === 0;
                const isWorst  = r === 2;

                return (
                  <div key={m.key} className="flex flex-col gap-0.5">
                    <span className="text-[9px] uppercase tracking-widest text-slate-500">
                      {m.label}
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className={`text-sm font-bold tabular-nums leading-tight ${
                        isBest  ? "text-emerald-400" :
                        isWorst ? "text-red-400"     :
                                  "text-slate-300"
                      }`}>
                        {m.fmt(results[col.key][m.key])}
                      </span>
                      {isBest  && <span className="text-[9px] text-emerald-400 font-bold">▲</span>}
                      {isWorst && <span className="text-[9px] text-red-400    font-bold">▼</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Savings callout */}
      <SavingsCallout results={results} />

      <p className="text-[9px] text-slate-600 text-center">
        Values projected to monthly equivalent from cumulative sim data · Grid Export = surplus solar sold back to the grid at $0.04/kWh
      </p>
    </div>
  );
}

// ─── Callout banner ───────────────────────────────────────────────────────────

function SavingsCallout({ results }) {
  const saving        = results.utilityOnly.monthlyCost - results.community.monthlyCost;
  const exportRevenue = results.community.exportRevenue;
  if (saving <= 0) return null;

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <Callout
        icon="💰"
        color="emerald"
        headline={fmtCost(saving) + "/mo saved"}
        sub="Smart Microgrid vs Utility Only"
      />
      {exportRevenue > 0.5 && (
        <Callout
          icon="📤"
          color="sky"
          headline={fmtCost(exportRevenue) + "/mo export revenue"}
          sub="Surplus solar sold to grid"
        />
      )}
    </div>
  );
}

function Callout({ icon, color, headline, sub }) {
  const cls = color === "emerald"
    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
    : "bg-sky-500/10 border-sky-500/20 text-sky-300";
  return (
    <div className={`flex-1 flex items-center gap-3 px-4 py-2.5 rounded-lg border ${cls}`}>
      <span className="text-xl">{icon}</span>
      <div>
        <p className="text-sm font-bold">{headline}</p>
        <p className="text-[10px] text-slate-500">{sub}</p>
      </div>
    </div>
  );
}
