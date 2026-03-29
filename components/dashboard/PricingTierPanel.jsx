/**
 * PricingTierPanel.jsx
 *
 * Neighbourhood billing tier breakdown.
 *
 * Reference table columns:
 *   Tier | kWh/month | Bill at $0.15/kWh | Flat Tier Rate ($/mo)
 *
 * The flat tier rate (column 4) is the primary billing figure shown in the
 * live before/after cards and savings callout.
 *
 * Props: { simState, whatIf }
 */

import {
  CONSUMPTION_TIERS,
  HOUSE_DAILY_KWH,
  WHAT_IF_DEFAULTS,
  PORTFOLIO_DIST,
  PORTFOLIO_MONTHLY_REV,
} from "../../lib/constants";
import { fmtCost } from "../../lib/utils";

// ─── Constants ────────────────────────────────────────────────────────────────

const DAYS_PER_MONTH  = 30;
const TICKS_PER_DAY   = 48;
const TICKS_PER_MONTH = DAYS_PER_MONTH * TICKS_PER_DAY; // 1440

// "Grid Surplus" pseudo-tier for homes below 500 kWh/month net grid draw
const BELOW_ESSENTIAL = {
  name:      "Grid Surplus",
  range:     [0, 500],
  billRange: [0, 95],
  flatRate:  95,
  color:     "violet",
  desc:      "Solar covers all — connection fee only",
};

const ALL_TIERS = [BELOW_ESSENTIAL, ...CONSUMPTION_TIERS];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getTier(kwhPerMonth) {
  return (
    ALL_TIERS.find((t) => kwhPerMonth >= t.range[0] && kwhPerMonth < t.range[1])
    ?? CONSUMPTION_TIERS[CONSUMPTION_TIERS.length - 1]
  );
}

const TIER_COLORS = {
  violet:  { ring: "ring-violet-400/50",  bg: "bg-violet-500/10",  text: "text-violet-300",  dot: "bg-violet-400",  bar: "bg-violet-500/30"  },
  emerald: { ring: "ring-emerald-400/50", bg: "bg-emerald-500/10", text: "text-emerald-300", dot: "bg-emerald-400", bar: "bg-emerald-500/30" },
  sky:     { ring: "ring-sky-400/50",     bg: "bg-sky-500/10",     text: "text-sky-300",     dot: "bg-sky-400",     bar: "bg-sky-500/30"     },
  amber:   { ring: "ring-amber-400/50",   bg: "bg-amber-500/10",   text: "text-amber-300",   dot: "bg-amber-400",   bar: "bg-amber-500/30"   },
  red:     { ring: "ring-red-400/50",     bg: "bg-red-500/10",     text: "text-red-300",     dot: "bg-red-400",     bar: "bg-red-500/30"     },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function PricingTierPanel({ simState, whatIf = WHAT_IF_DEFAULTS }) {
  const { tick = 0, communityGridTotal = 0, gridDraw = 0 } = simState;
  const houseCount = whatIf.houseCount ?? WHAT_IF_DEFAULTS.houseCount;

  // ── Baseline: without solar ───────────────────────────────────────────────
  const grossMonthlyPerHome = HOUSE_DAILY_KWH * DAYS_PER_MONTH;   // ≈ 863 kWh
  const grossTier           = getTier(grossMonthlyPerHome);
  const grossFlatRate       = grossTier.flatRate ?? 0;

  // ── With microgrid: projected monthly net grid draw per home ─────────────
  const avgGridDrawPerTick  = tick > 0 ? communityGridTotal / tick : gridDraw;
  const netMonthlyPerHome   = (avgGridDrawPerTick / houseCount) * TICKS_PER_MONTH;
  const netTier             = getTier(netMonthlyPerHome);
  const netFlatRate         = netTier.flatRate ?? 0;

  // ── Savings ───────────────────────────────────────────────────────────────
  const savingPerHome       = Math.max(0, grossFlatRate - netFlatRate);
  const savingNeighbourhood = savingPerHome * houseCount;
  const tierMoved           = grossTier.name !== netTier.name;

  const grossClr = TIER_COLORS[grossTier.color];
  const netClr   = TIER_COLORS[netTier.color];

  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex flex-col gap-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Neighbourhood Billing Tiers
        </h3>
        <span className="text-[10px] text-slate-600 italic">@ $0.15/kWh grid rate</span>
      </div>

      {/* Portfolio distribution strip */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-700/40 border border-slate-600/30">
        <span className="text-[9px] uppercase tracking-widest text-slate-500 whitespace-nowrap">Portfolio mix</span>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[10px] text-emerald-300 font-semibold">
            {PORTFOLIO_DIST.essential}× <span className="text-slate-400 font-normal">Essential</span>
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-[10px] text-sky-300 font-semibold">
            {PORTFOLIO_DIST.plus}× <span className="text-slate-400 font-normal">Plus</span>
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-[10px] text-amber-300 font-semibold">
            {PORTFOLIO_DIST.premium}× <span className="text-slate-400 font-normal">Premium</span>
          </span>
        </div>
        <div className="ml-auto text-right flex-shrink-0">
          <span className="text-[11px] font-bold text-white tabular-nums">
            {fmtCost(PORTFOLIO_MONTHLY_REV)}
          </span>
          <span className="text-[9px] text-slate-500">/mo</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        {/* ── Left: tier reference table ──────────────────────────────────── */}
        <div className="flex flex-col gap-1.5">
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-3 px-3 mb-0.5">
            <span className="text-[8px] uppercase tracking-widest text-slate-600">Tier</span>
            <span className="text-[8px] uppercase tracking-widest text-slate-600 text-right">kWh/mo</span>
            <span className="text-[8px] uppercase tracking-widest text-slate-600 text-right">$/kWh bill</span>
            <span className="text-[8px] uppercase tracking-widest text-slate-500 text-right font-bold">Rate/mo</span>
          </div>

          {/* Grid Surplus pseudo-tier */}
          <TierRow
            tier={BELOW_ESSENTIAL}
            active={netTier.name === BELOW_ESSENTIAL.name}
            label={netTier.name === BELOW_ESSENTIAL.name ? "WITH SOLAR" : ""}
          />

          {CONSUMPTION_TIERS.map((tier) => {
            const isGross = tier.name === grossTier.name;
            const isNet   = tier.name === netTier.name;
            const label   = isGross && isNet ? "BOTH" : isGross ? "BEFORE" : isNet ? "WITH SOLAR" : "";
            return (
              <TierRow
                key={tier.name}
                tier={tier}
                active={isGross || isNet}
                label={label}
              />
            );
          })}
        </div>

        {/* ── Right: before vs after cards ───────────────────────────────── */}
        <div className="flex flex-col gap-3">

          <ScenarioCard
            icon="🏚️"
            heading="Without Solar"
            tier={grossTier}
            clr={grossClr}
            kwhMonth={grossMonthlyPerHome}
            flatRate={grossFlatRate}
            sub="grid-only baseline"
          />

          <ScenarioCard
            icon="☀️"
            heading="With Smart Microgrid"
            tier={netTier}
            clr={netClr}
            kwhMonth={netMonthlyPerHome}
            flatRate={netFlatRate}
            sub={tick > 0 ? "live sim average" : "starting…"}
          />

          {savingPerHome > 0 && (
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <span className="text-xl">💰</span>
              <div>
                <p className="text-sm font-bold text-emerald-300">
                  {fmtCost(savingPerHome)}
                  <span className="text-[10px] font-normal text-slate-400">/home/mo flat rate saving</span>
                </p>
                <p className="text-[9px] text-slate-500">
                  {fmtCost(savingNeighbourhood)}/mo neighbourhood-wide
                  {tierMoved && ` · ${grossTier.name} → ${netTier.name}`}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Gauge bar */}
      <TierGauge
        grossKwh={grossMonthlyPerHome}
        netKwh={netMonthlyPerHome}
        houseCount={houseCount}
      />
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TierRow({ tier, active, label }) {
  const clr = TIER_COLORS[tier.color];
  return (
    <div className={`grid grid-cols-[1fr_auto_auto_auto] gap-x-3 items-center px-3 py-1.5 rounded-lg transition-colors ${
      active ? `${clr.bg} ring-1 ${clr.ring}` : "bg-slate-700/20"
    }`}>
      {/* Name + dot */}
      <div className="flex items-center gap-2 min-w-0">
        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${active ? clr.dot : "bg-slate-600"}`} />
        <div className="min-w-0">
          <span className={`text-[10px] font-bold ${active ? clr.text : "text-slate-400"}`}>
            {tier.name}
          </span>
          {label && (
            <span className={`ml-1.5 text-[8px] font-bold uppercase px-1 py-0.5 rounded ${clr.bg} ${clr.text}`}>
              {label}
            </span>
          )}
          <p className="text-[8px] text-slate-600 leading-tight truncate">
            {tier.range[0].toLocaleString()}–{tier.range[1].toLocaleString()} kWh
          </p>
        </div>
      </div>

      {/* $/kWh bill range (col 3 — greyed out) */}
      <span className="text-[8px] text-slate-600 text-right tabular-nums">
        ${tier.billRange[0]}–${tier.billRange[1]}
      </span>

      {/* Flat rate (col 4 — highlighted) */}
      <span className={`text-[11px] font-bold tabular-nums text-right ${active ? clr.text : "text-slate-500"}`}>
        ${tier.flatRate ?? 0}
      </span>
    </div>
  );
}

function ScenarioCard({ icon, heading, tier, clr, kwhMonth, flatRate, sub }) {
  return (
    <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ring-1 ${clr.bg} ${clr.ring}`}>
      <span className="text-2xl">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[9px] text-slate-500 uppercase tracking-wide">{heading}</p>
        <p className={`text-xs font-bold ${clr.text}`}>{tier.name}</p>
        <p className="text-[9px] text-slate-500">{sub}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <p className={`text-sm font-bold tabular-nums ${clr.text}`}>
          {Math.round(kwhMonth).toLocaleString()}
          <span className="text-[9px] text-slate-500 font-normal"> kWh</span>
        </p>
        {/* Flat tier rate — primary billing figure */}
        <p className={`text-base font-black tabular-nums ${clr.text}`}>
          {fmtCost(flatRate)}
          <span className="text-[9px] text-slate-400 font-normal">/mo</span>
        </p>
      </div>
    </div>
  );
}

function TierGauge({ grossKwh, netKwh, houseCount }) {
  const MAX_KWH = 1500;

  function posOf(kwh) {
    return `${Math.min(100, (Math.max(0, kwh) / MAX_KWH) * 100).toFixed(1)}%`;
  }

  const segments = [
    { color: "violet",  end: 500  },
    { color: "emerald", end: 1200 },
    { color: "sky",     end: MAX_KWH },
  ];

  const bgMap = {
    violet:  "bg-violet-500/30",
    emerald: "bg-emerald-500/30",
    sky:     "bg-sky-500/30",
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-[9px] text-slate-500 uppercase tracking-wide">
          Monthly grid draw per home (0–1,500 kWh)
        </p>
        <p className="text-[9px] text-slate-600">{houseCount} homes</p>
      </div>

      <div className="relative h-6 rounded-full overflow-hidden flex">
        {segments.map((seg, i) => {
          const start = i === 0 ? 0 : segments[i - 1].end;
          const width = ((Math.min(seg.end, MAX_KWH) - start) / MAX_KWH * 100).toFixed(1);
          return (
            <div key={seg.color} className={`h-full ${bgMap[seg.color]}`} style={{ width: `${width}%` }} />
          );
        })}

        {/* Tier boundary lines */}
        {[500, 1200].map((kwh) => (
          <div
            key={kwh}
            className="absolute top-0 bottom-0 w-px bg-slate-600/60"
            style={{ left: posOf(kwh) }}
          />
        ))}

        {/* Gross marker (before solar) */}
        <div
          className="absolute top-0 bottom-0 flex items-center"
          style={{ left: posOf(grossKwh), transform: "translateX(-50%)" }}
        >
          <div className="w-3 h-3 rounded-full bg-slate-400 border-2 border-slate-800 shadow-md" />
        </div>

        {/* Net marker (with solar) */}
        <div
          className="absolute top-0 bottom-0 flex items-center"
          style={{ left: posOf(netKwh), transform: "translateX(-50%)" }}
        >
          <div className="w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-800 shadow-md" />
        </div>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-400 border border-slate-600" />
          <span className="text-[9px] text-slate-500">
            Before solar ({Math.round(grossKwh).toLocaleString()} kWh)
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="text-[9px] text-slate-500">
            With microgrid ({Math.round(netKwh).toLocaleString()} kWh)
          </span>
        </div>
        <div className="ml-auto flex items-center gap-3 text-[9px] text-slate-600">
          <span className="flex items-center gap-1">
            <span className="w-4 h-1.5 rounded bg-violet-500/30 inline-block" />Grid Surplus
          </span>
          <span className="flex items-center gap-1">
            <span className="w-4 h-1.5 rounded bg-emerald-500/30 inline-block" />Essential
          </span>
          <span className="flex items-center gap-1">
            <span className="w-4 h-1.5 rounded bg-sky-500/30 inline-block" />Plus+
          </span>
        </div>
      </div>
    </div>
  );
}
