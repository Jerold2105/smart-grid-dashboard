/**
 * CarbonCreditPanel.jsx
 *
 * Tracks CO₂ avoided by the neighbourhood's solar generation and converts
 * it to carbon credits on the voluntary market.
 *
 * Physics:
 *   Solar kWh × 0.4 kg CO₂/kWh (US grid avg) = kg of CO₂ displaced
 *   Every 1,000 kg CO₂ = 1 carbon credit (1 metric tonne)
 *   1 credit ≈ $15 on the voluntary carbon market
 *
 * Annual reference (50 homes, 500 panels, sunny):
 *   ~650,000–1,300,000 kWh → 260–520 tonnes CO₂ → 260–520 credits/year
 *
 * Props: { simState, whatIf }
 */

import {
  CO2_KG_PER_KWH_US,
  CO2_KG_PER_CREDIT,
  CARBON_CREDIT_VALUE_USD,
  WHAT_IF_DEFAULTS,
  PANEL_DAILY_KWH,
} from "../../lib/constants";
import { fmtCost } from "../../lib/utils";

// ─── Constants ────────────────────────────────────────────────────────────────

// Ticks per year under the sim's 720-ticks/month projection (720 × 12)
const TICKS_PER_YEAR = 8640;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtKg(kg) {
  if (kg >= 1000) return `${(kg / 1000).toFixed(2)} t`;
  return `${kg.toFixed(1)} kg`;
}

function fmtNumber(n, decimals = 1) {
  return n.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function CarbonCreditPanel({ simState, whatIf = WHAT_IF_DEFAULTS }) {
  const { tick = 0, cumulativeSolar = 0 } = simState;
  const totalPanels = whatIf.totalPanels ?? WHAT_IF_DEFAULTS.totalPanels;
  const houseCount  = whatIf.houseCount  ?? WHAT_IF_DEFAULTS.houseCount;

  // ── Cumulative values from simulation ─────────────────────────────────────
  const co2AvoidedKg    = cumulativeSolar * CO2_KG_PER_KWH_US;
  const creditsEarned   = co2AvoidedKg / CO2_KG_PER_CREDIT; // decimal credits
  const creditRevenue   = creditsEarned * CARBON_CREDIT_VALUE_USD;

  // ── Annual projections ────────────────────────────────────────────────────
  const annualScale     = tick > 0 ? TICKS_PER_YEAR / tick : 0;
  const annualCo2Kg     = co2AvoidedKg   * annualScale;
  const annualCredits   = creditsEarned  * annualScale;
  const annualRevenue   = creditRevenue  * annualScale;

  // Physical reference: annual solar from panel count (sunny baseline)
  const annualSolarRef    = totalPanels * PANEL_DAILY_KWH * 365;     // kWh/year
  const annualCo2Ref      = annualSolarRef * CO2_KG_PER_KWH_US;      // kg CO₂/year
  const annualCreditsRef  = annualCo2Ref / CO2_KG_PER_CREDIT;        // credits/year
  const annualRevenueRef  = annualCreditsRef * CARBON_CREDIT_VALUE_USD;

  // ── Progress to next credit ───────────────────────────────────────────────
  const creditsFloor      = Math.floor(creditsEarned);
  const progressToNext    = creditsEarned - creditsFloor;          // 0–1
  const kgToNext          = CO2_KG_PER_CREDIT - (co2AvoidedKg % CO2_KG_PER_CREDIT);
  const kgToNextClamped   = kgToNext >= CO2_KG_PER_CREDIT ? 0 : kgToNext;

  // Per-home split
  const creditsPerHome    = annualCreditsRef / houseCount;
  const revenuePerHome    = annualRevenueRef / houseCount;

  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex flex-col gap-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Carbon Credit Tracker
        </h3>
        <span className="text-[10px] text-slate-600 italic">1 credit = 1 tonne CO₂</span>
      </div>

      {/* ── Big 3 stats ── */}
      <div className="grid grid-cols-3 gap-3">
        <StatBox
          icon="🌿"
          label="CO₂ Avoided"
          value={fmtKg(co2AvoidedKg)}
          sub="from sim start"
          color="text-green-400"
        />
        <StatBox
          icon="🏅"
          label="Credits Earned"
          value={fmtNumber(creditsEarned, 3)}
          sub="metric tonnes"
          color="text-amber-400"
        />
        <StatBox
          icon="💵"
          label="Credit Revenue"
          value={fmtCost(creditRevenue)}
          sub={`@ $${CARBON_CREDIT_VALUE_USD}/credit`}
          color="text-emerald-400"
        />
      </div>

      {/* ── Progress to next credit ── */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-slate-400">
            Credit #{creditsFloor + 1} progress
          </p>
          <p className="text-[10px] text-slate-500 tabular-nums">
            {progressToNext < 0.001 && tick === 0
              ? "—"
              : `${fmtKg(co2AvoidedKg % CO2_KG_PER_CREDIT || 0)} / ${(CO2_KG_PER_CREDIT / 1000).toFixed(0)} t`}
          </p>
        </div>
        <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-600 to-emerald-400 rounded-full transition-all duration-500"
            style={{ width: `${(progressToNext * 100).toFixed(1)}%` }}
          />
        </div>
        {kgToNextClamped > 0 && tick > 0 && (
          <p className="text-[9px] text-slate-600">
            {fmtKg(kgToNextClamped)} more CO₂ to unlock the next credit
          </p>
        )}
      </div>

      {/* ── Annual projections ── */}
      <div className="border-t border-slate-700/50 pt-4 flex flex-col gap-3">
        <p className="text-[9px] uppercase tracking-widest text-slate-500">Annual Projection</p>
        <div className="grid grid-cols-2 gap-3">

          {/* From sim extrapolation */}
          <ProjectionCard
            icon="📈"
            label="From live data"
            active={tick > 5}
            rows={[
              { k: "CO₂ avoided", v: annualScale > 0 ? fmtKg(annualCo2Kg) : "—" },
              { k: "Credits/yr",  v: annualScale > 0 ? fmtNumber(annualCredits, 1) : "—" },
              { k: "Revenue/yr",  v: annualScale > 0 ? fmtCost(annualRevenue) : "—" },
            ]}
          />

          {/* From physical panel model */}
          <ProjectionCard
            icon="☀️"
            label={`${totalPanels} panels (sunny ref.)`}
            active
            rows={[
              { k: "CO₂ avoided", v: fmtKg(annualCo2Ref)     },
              { k: "Credits/yr",  v: fmtNumber(annualCreditsRef, 0) },
              { k: "Revenue/yr",  v: fmtCost(annualRevenueRef)  },
            ]}
          />
        </div>

        {/* Per-home split */}
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-700/30">
          <span className="text-[9px] text-slate-500">Per home (sunny year ref.)</span>
          <div className="flex items-center gap-4">
            <span className="text-[10px] text-amber-300 tabular-nums">
              {fmtNumber(creditsPerHome, 1)} credits
            </span>
            <span className="text-[10px] text-emerald-300 tabular-nums">
              {fmtCost(revenuePerHome)}/yr
            </span>
          </div>
        </div>
      </div>

      {/* Footer note */}
      <p className="text-[9px] text-slate-600 text-center">
        US grid avg 0.4 kg CO₂/kWh · Voluntary market @ ${CARBON_CREDIT_VALUE_USD}/tonne · 1 tonne = 1 credit
      </p>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatBox({ icon, label, value, sub, color }) {
  return (
    <div className="flex flex-col gap-1 bg-slate-700/30 rounded-xl px-3 py-3">
      <span className="text-lg">{icon}</span>
      <p className="text-[9px] uppercase tracking-widest text-slate-500 leading-tight">{label}</p>
      <p className={`text-base font-bold tabular-nums leading-tight ${color}`}>{value}</p>
      <p className="text-[9px] text-slate-600 leading-tight">{sub}</p>
    </div>
  );
}

function ProjectionCard({ icon, label, rows, active }) {
  return (
    <div className={`flex flex-col gap-2 rounded-lg px-3 py-2.5 ${
      active ? "bg-slate-700/40 border border-slate-600/30" : "bg-slate-700/20 border border-slate-700/20 opacity-50"
    }`}>
      <div className="flex items-center gap-1.5">
        <span className="text-sm">{icon}</span>
        <p className="text-[9px] text-slate-400 font-medium leading-tight">{label}</p>
      </div>
      {rows.map((r) => (
        <div key={r.k} className="flex items-center justify-between">
          <span className="text-[9px] text-slate-600">{r.k}</span>
          <span className="text-[10px] font-mono text-slate-300 tabular-nums">{r.v}</span>
        </div>
      ))}
    </div>
  );
}
