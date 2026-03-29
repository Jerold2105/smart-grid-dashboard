/**
 * PortfolioPanel.jsx
 *
 * Portfolio-scale business model financials:
 *   • Per-neighbourhood unit economics (subscription + grid export)
 *   • 5-year scaling trajectory (1 → 3 → 6 → 10 → 15 neighbourhoods)
 *   • Live grid export revenue derived from the running simulation
 *
 * Assumptions (from portfolio financial model):
 *   Revenue:    30 × $135 + 15 × $220 + 5 × $400 = $9,350/mo subscription
 *               + $420/mo grid export (500 panels, 50 homes, sunny baseline)
 *   OPEX:       $3,800/mo Y1-2  →  $3,000/mo Y4+ (scale savings)
 *   CAPEX:      $945K effective after 30% ITC  (70% debt @ 6%, 20 yr)
 *   Debt svc:   ≈ $57,672/yr per neighbourhood (PMT formula)
 *
 * Props: { simState, whatIf }
 */

import {
  PORTFOLIO_DIST,
  PORTFOLIO_MONTHLY_REV,
  PORTFOLIO_SCALING,
  PORTFOLIO_OPEX_BASE,
  PORTFOLIO_OPEX_SCALE,
  PORTFOLIO_CAPEX_EFF,
  PORTFOLIO_EQUITY_RATIO,
  PORTFOLIO_DEBT_RATE,
  PORTFOLIO_DEBT_TERM,
  GRID_EXPORT_MONTHLY_KWH,
  GRID_EXPORT_MONTHLY_INCOME,
  GRID_SELL_RATE,
  WHAT_IF_DEFAULTS,
  PANEL_DAILY_KWH,
  HOUSE_DAILY_KWH,
} from "../../lib/constants";
import { fmtCost } from "../../lib/utils";

// ─── Constants ────────────────────────────────────────────────────────────────

const TICKS_PER_MONTH = 30 * 48; // 1440

// Annual debt service per neighbourhood (PMT @ 6%, 20 yr)
const DEBT_AMOUNT    = PORTFOLIO_CAPEX_EFF * (1 - PORTFOLIO_EQUITY_RATIO); // 70% debt
const DEBT_SERVICE_ANNUAL = DEBT_AMOUNT * PORTFOLIO_DEBT_RATE /
  (1 - Math.pow(1 + PORTFOLIO_DEBT_RATE, -PORTFOLIO_DEBT_TERM)); // ≈ $57,672

// ─── Build 5-year table ───────────────────────────────────────────────────────

function buildYearlyRows(exportIncome) {
  const totalMonthlyRev = PORTFOLIO_MONTHLY_REV + exportIncome;
  const rows = [];

  for (let y = 0; y < 5; y++) {
    const nbhds    = PORTFOLIO_SCALING[y];
    const opex     = y < 3 ? PORTFOLIO_OPEX_BASE : PORTFOLIO_OPEX_SCALE; // $/mo per nbhd
    const annRev   = totalMonthlyRev * 12 * nbhds;
    const annOpex  = opex * 12 * nbhds;
    const annNOI   = annRev - annOpex;
    const annDebt  = DEBT_SERVICE_ANNUAL * nbhds;
    const annFCFE  = annNOI - annDebt;

    rows.push({ year: y + 1, nbhds, annRev, annNOI, annDebt, annFCFE });
  }
  return rows;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PortfolioPanel({ simState, whatIf = WHAT_IF_DEFAULTS }) {
  const {
    tick = 0,
    communityExportTotal = 0,
    gridExport = 0,
  } = simState;

  const totalPanels = whatIf.totalPanels ?? WHAT_IF_DEFAULTS.totalPanels;
  const houseCount  = whatIf.houseCount  ?? WHAT_IF_DEFAULTS.houseCount;

  // ── Live grid export revenue ───────────────────────────────────────────────
  // Cumulative export income from this sim run
  const liveExportRevenue = communityExportTotal * GRID_SELL_RATE;

  // Projected monthly export (from running average OR physical model for what-if panels)
  const avgExportPerTick  = tick > 0 ? communityExportTotal / tick : 0;
  const projMonthlyKwh    = avgExportPerTick * TICKS_PER_MONTH;
  const projMonthlyIncome = projMonthlyKwh * GRID_SELL_RATE;

  // Physical reference for current panel count (sunny baseline)
  const refMonthlyGen     = totalPanels * PANEL_DAILY_KWH * 30;   // kWh generated
  const refMonthlyDemand  = houseCount  * HOUSE_DAILY_KWH * 30;   // kWh consumed
  const refSurplus        = Math.max(0, refMonthlyGen - refMonthlyDemand);
  const refExportIncome   = refSurplus * GRID_SELL_RATE;

  // Use live projection if sim has run >20 ticks, else physical reference
  const displayExportIncome = tick > 20 ? projMonthlyIncome : refExportIncome;

  // ── Unit economics per neighbourhood ──────────────────────────────────────
  const monthlyRev   = PORTFOLIO_MONTHLY_REV + displayExportIncome;
  const monthlyOpex  = PORTFOLIO_OPEX_BASE;
  const monthlyNOI   = monthlyRev - monthlyOpex;
  const annualNOI    = monthlyNOI * 12;
  const annualFCFE   = annualNOI - DEBT_SERVICE_ANNUAL;
  const dscr         = annualNOI / DEBT_SERVICE_ANNUAL;

  // ── 5-year table ──────────────────────────────────────────────────────────
  const yearRows = buildYearlyRows(displayExportIncome);

  // Break-even year (first year FCFE > 0)
  const breakevenYear = yearRows.find(r => r.annFCFE > 0)?.year ?? null;

  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex flex-col gap-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Portfolio Business Model
        </h3>
        <span className="text-[10px] text-slate-600 italic">
          70/30 debt/equity · 6% · 20 yr
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── Col 1: Grid Export Revenue ──────────────────────────────── */}
        <div className="flex flex-col gap-3">
          <p className="text-[9px] uppercase tracking-widest text-slate-500">
            Grid Export Revenue
          </p>

          {/* Live cumulative */}
          <div className="flex flex-col gap-1 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
            <span className="text-[9px] text-slate-500 uppercase tracking-wide">
              Cumulative (this sim)
            </span>
            <span className="text-xl font-bold text-emerald-300 tabular-nums">
              {fmtCost(liveExportRevenue)}
            </span>
            <span className="text-[9px] text-slate-500">
              {communityExportTotal.toFixed(1)} kWh exported @ ${GRID_SELL_RATE}/kWh
            </span>
          </div>

          {/* Projected monthly */}
          <div className="flex flex-col gap-2 bg-slate-700/30 rounded-xl px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-slate-500">Projected/month</span>
              <span className="text-sm font-bold text-emerald-400 tabular-nums">
                {fmtCost(displayExportIncome)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-slate-500">Surplus kWh/mo</span>
              <span className="text-[10px] text-slate-300 tabular-nums">
                {(tick > 20 ? projMonthlyKwh : refSurplus).toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-slate-500">Annual income</span>
              <span className="text-[10px] text-emerald-300 font-semibold tabular-nums">
                {fmtCost(displayExportIncome * 12)}/yr
              </span>
            </div>
          </div>

          {/* Reference badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-700/20">
            <span className="text-[9px] text-slate-600">
              {totalPanels} panels · {houseCount} homes · {fmtCost(GRID_EXPORT_MONTHLY_INCOME)}/mo reference
            </span>
          </div>
        </div>

        {/* ── Col 2: Unit Economics ─────────────────────────────────────── */}
        <div className="flex flex-col gap-3">
          <p className="text-[9px] uppercase tracking-widest text-slate-500">
            Per-Neighbourhood (50 homes)
          </p>

          <div className="flex flex-col gap-1.5">
            <UnitRow
              label="Subscription revenue"
              value={fmtCost(PORTFOLIO_MONTHLY_REV)}
              sub="/mo"
              color="text-sky-300"
            />
            <UnitRow
              label="Grid export income"
              value={fmtCost(displayExportIncome)}
              sub="/mo"
              color="text-emerald-300"
            />
            <div className="h-px bg-slate-700/60 my-0.5" />
            <UnitRow
              label="Total revenue"
              value={fmtCost(monthlyRev)}
              sub="/mo"
              color="text-white"
              bold
            />
            <UnitRow
              label="OPEX (Y1)"
              value={`-${fmtCost(monthlyOpex)}`}
              sub="/mo"
              color="text-red-300"
            />
            <div className="h-px bg-slate-700/60 my-0.5" />
            <UnitRow
              label="Net Operating Income"
              value={fmtCost(monthlyNOI)}
              sub="/mo"
              color="text-amber-300"
              bold
            />
            <UnitRow
              label="Annual NOI"
              value={fmtCost(annualNOI)}
              sub="/yr"
              color="text-amber-300"
            />
            <UnitRow
              label="Debt service"
              value={`-${fmtCost(DEBT_SERVICE_ANNUAL)}`}
              sub="/yr"
              color="text-red-300"
            />
            <div className="h-px bg-slate-700/60 my-0.5" />
            <UnitRow
              label="Free Cash to Equity"
              value={annualFCFE >= 0 ? fmtCost(annualFCFE) : `-${fmtCost(Math.abs(annualFCFE))}`}
              sub="/yr"
              color={annualFCFE >= 0 ? "text-emerald-300" : "text-red-300"}
              bold
            />
          </div>

          {/* DSCR badge */}
          <div className={`flex items-center justify-between px-3 py-2 rounded-lg ${
            dscr >= 1.2 ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-amber-500/10 border border-amber-500/20"
          }`}>
            <span className="text-[9px] text-slate-400">DSCR (need ≥ 1.20×)</span>
            <span className={`text-sm font-bold tabular-nums ${dscr >= 1.2 ? "text-emerald-300" : "text-amber-300"}`}>
              {dscr.toFixed(2)}×
            </span>
          </div>
        </div>

        {/* ── Col 3: 5-Year Scaling Trajectory ─────────────────────────── */}
        <div className="flex flex-col gap-3">
          <p className="text-[9px] uppercase tracking-widest text-slate-500">
            5-Year Portfolio Scaling
          </p>

          {/* Table */}
          <div className="flex flex-col gap-0.5">
            {/* Column headers */}
            <div className="grid grid-cols-[auto_auto_1fr_auto] gap-x-2 px-2 mb-1">
              <span className="text-[8px] text-slate-600 uppercase tracking-wide w-6">Yr</span>
              <span className="text-[8px] text-slate-600 uppercase tracking-wide w-10">Nbhds</span>
              <span className="text-[8px] text-slate-600 uppercase tracking-wide text-right">Annual Rev</span>
              <span className="text-[8px] text-slate-600 uppercase tracking-wide text-right">FCFE</span>
            </div>

            {yearRows.map((row) => (
              <ScalingRow key={row.year} row={row} breakevenYear={breakevenYear} />
            ))}
          </div>

          {/* Break-even callout */}
          {breakevenYear ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <span className="text-base">🎯</span>
              <div>
                <p className="text-[10px] font-bold text-emerald-300">
                  Cash-flow positive in Year {breakevenYear}
                </p>
                <p className="text-[9px] text-slate-500">
                  FCFE turns positive with {PORTFOLIO_SCALING[breakevenYear - 1]} neighbourhoods deployed
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <span className="text-base">⚠️</span>
              <p className="text-[10px] text-amber-300">
                Adjust tier mix or panel count to reach positive FCFE
              </p>
            </div>
          )}

          {/* Equity + capex note */}
          <div className="flex flex-col gap-1 px-3 py-2 rounded-lg bg-slate-700/20">
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-slate-500">Effective CAPEX / nbhd</span>
              <span className="text-[10px] font-semibold text-slate-300">
                {fmtCost(PORTFOLIO_CAPEX_EFF)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-slate-500">Equity required (30%)</span>
              <span className="text-[10px] font-semibold text-amber-300">
                {fmtCost(PORTFOLIO_CAPEX_EFF * PORTFOLIO_EQUITY_RATIO)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-slate-500">Debt (70% @ 6%, 20yr)</span>
              <span className="text-[10px] font-semibold text-sky-300">
                {fmtCost(DEBT_AMOUNT)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function UnitRow({ label, value, sub, color, bold = false }) {
  return (
    <div className="flex items-center justify-between">
      <span className={`text-[9px] ${bold ? "text-slate-300 font-semibold" : "text-slate-500"}`}>
        {label}
      </span>
      <span className={`text-[10px] tabular-nums ${bold ? "font-bold" : "font-medium"} ${color}`}>
        {value}
        <span className="text-[8px] text-slate-600 font-normal ml-0.5">{sub}</span>
      </span>
    </div>
  );
}

function ScalingRow({ row, breakevenYear }) {
  const isBreakeven = row.year === breakevenYear;
  const fcfePositive = row.annFCFE >= 0;
  const opexNote = row.year >= 4 ? " ★" : "";  // marks scale-savings years

  return (
    <div className={`grid grid-cols-[auto_auto_1fr_auto] gap-x-2 items-center px-2 py-1.5 rounded-lg transition-colors ${
      isBreakeven
        ? "bg-emerald-500/10 border border-emerald-500/20"
        : row.year % 2 === 0
        ? "bg-slate-700/20"
        : "bg-slate-700/10"
    }`}>
      <span className="text-[9px] text-slate-400 w-6 tabular-nums">Y{row.year}{opexNote}</span>
      <span className="text-[9px] text-slate-300 w-10 tabular-nums text-center">
        {row.nbhds}
      </span>
      <span className="text-[10px] text-slate-300 text-right tabular-nums">
        {fmtCost(row.annRev)}
      </span>
      <span className={`text-[10px] font-bold text-right tabular-nums w-16 ${
        fcfePositive ? "text-emerald-300" : "text-red-400"
      }`}>
        {fcfePositive ? "+" : ""}{fmtCost(row.annFCFE)}
      </span>
    </div>
  );
}
