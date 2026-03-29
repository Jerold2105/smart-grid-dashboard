"use client";
/**
 * ConceptAnimation.jsx
 *
 * Auto-playing animated explainer embedded in the dashboard.
 * 6 scenes, each ~3.5 s, cycling continuously:
 *   0 — Solar Generation
 *   1 — Energy Distribution
 *   2 — Battery Storage
 *   3 — Grid Export
 *   4 — Revenue Model
 *   5 — Portfolio Scaling
 */

import { useEffect, useState, useRef } from "react";
import {
  PORTFOLIO_MONTHLY_REV,
  GRID_EXPORT_MONTHLY_INCOME,
  PORTFOLIO_SCALING,
} from "../../lib/constants";
import { fmtCost } from "../../lib/utils";

// ─── Scene config ─────────────────────────────────────────────────────────────

const SCENE_MS   = 3800;
const TOTAL      = 6;
const TICK_MS    = 50;

const SCENES = [
  {
    id: "solar",
    label: "☀️ Solar Generation",
    color: "#fbbf24",
    flows: ["sun-panel"],
    highlights: ["sun", "panels"],
    stat1: { label: "Daily generation", value: "1,789 kWh" },
    stat2: { label: "500 panels × 3.58 kWh", value: "" },
    body: "500 solar panels capture sunlight and convert it to clean electricity — enough to power all 50 homes and charge the battery.",
  },
  {
    id: "distribute",
    label: "🏡 Direct to Homes",
    color: "#34d399",
    flows: ["panel-homes"],
    highlights: ["panels", "houses"],
    stat1: { label: "Direct solar supply", value: "43,155 kWh/mo" },
    stat2: { label: "50 homes × 28.8 kWh/day", value: "" },
    body: "During daylight hours solar powers every home directly — no battery needed, no grid draw, maximum efficiency.",
  },
  {
    id: "battery",
    label: "🔋 Battery Storage",
    color: "#60a5fa",
    flows: ["panel-battery", "battery-homes"],
    highlights: ["panels", "battery", "houses"],
    stat1: { label: "Tesla Powerpack", value: "~1,000 kWh" },
    stat2: { label: "Surplus stored for night", value: "" },
    body: "Excess solar that exceeds home demand charges a Tesla Powerpack. At night, the battery discharges to keep homes off the grid.",
  },
  {
    id: "export",
    label: "⚡ Grid Export",
    color: "#a78bfa",
    flows: ["panel-grid"],
    highlights: ["panels", "battery", "grid"],
    stat1: { label: "Monthly surplus", value: "10,507 kWh" },
    stat2: { label: "Grid income", value: `${fmtCost(GRID_EXPORT_MONTHLY_INCOME)}/mo` },
    body: "When the battery is full and homes are satisfied, surplus electricity flows back to the utility grid — earning $420/month.",
  },
  {
    id: "revenue",
    label: "💰 Revenue Model",
    color: "#f472b6",
    flows: ["homes-money"],
    highlights: ["houses", "money"],
    stat1: { label: "Subscription revenue", value: fmtCost(PORTFOLIO_MONTHLY_REV) + "/mo" },
    stat2: { label: "+ Grid export", value: `${fmtCost(GRID_EXPORT_MONTHLY_INCOME)}/mo` },
    body: `Homeowners subscribe to tiered plans ($135–$400/mo). Combined with $420 grid export, each neighbourhood earns ${fmtCost(PORTFOLIO_MONTHLY_REV + GRID_EXPORT_MONTHLY_INCOME)}/month.`,
  },
  {
    id: "scale",
    label: "📈 Portfolio Scale",
    color: "#fb923c",
    flows: [],
    highlights: ["scale"],
    stat1: { label: "Year 5 target", value: "15 neighbourhoods" },
    stat2: { label: "DSCR clears 1.20×", value: "✅ Lender approved" },
    body: "One proven neighbourhood becomes 15. Debt/equity financing (70/30) at 6% makes each deployment repeatable and bankable.",
  },
];

// ─── SVG paths (viewBox 420 × 280) ───────────────────────────────────────────

// Node centres
const POS = {
  sun:     { x: 60,  y: 38  },
  panels:  { x: 60,  y: 112 },
  battery: { x: 340, y: 112 },
  h1:      { x: 90,  y: 212 },
  h2:      { x: 165, y: 212 },
  h3:      { x: 240, y: 212 },
  h4:      { x: 315, y: 212 },
  grid:    { x: 390, y: 212 },
  money:   { x: 210, y: 212 },
};

const PATHS = {
  "sun-panel":     `M ${POS.sun.x} ${POS.sun.y + 14} L ${POS.panels.x} ${POS.panels.y - 18}`,
  "panel-homes":   `M ${POS.panels.x} ${POS.panels.y + 18} C ${POS.panels.x} 170 ${POS.h1.x} 170 ${POS.h1.x} ${POS.h1.y - 18}
                    M ${POS.panels.x} ${POS.panels.y + 18} C ${POS.panels.x} 170 ${POS.h2.x} 170 ${POS.h2.x} ${POS.h2.y - 18}
                    M ${POS.panels.x} ${POS.panels.y + 18} C ${POS.panels.x} 170 ${POS.h3.x} 170 ${POS.h3.x} ${POS.h3.y - 18}
                    M ${POS.panels.x} ${POS.panels.y + 18} C ${POS.panels.x} 170 ${POS.h4.x} 170 ${POS.h4.x} ${POS.h4.y - 18}`,
  "panel-battery": `M ${POS.panels.x + 18} ${POS.panels.y} L ${POS.battery.x - 20} ${POS.battery.y}`,
  "battery-homes": `M ${POS.battery.x} ${POS.battery.y + 18} C ${POS.battery.x} 170 ${POS.h4.x} 170 ${POS.h4.x} ${POS.h4.y - 18}
                    M ${POS.battery.x} ${POS.battery.y + 18} C ${POS.battery.x} 170 ${POS.h3.x} 170 ${POS.h3.x} ${POS.h3.y - 18}`,
  "panel-grid":    `M ${POS.panels.x + 18} ${POS.panels.y} C 200 ${POS.panels.y} 200 60 ${POS.battery.x} ${POS.battery.y}
                    M ${POS.battery.x} ${POS.battery.y + 18} C ${POS.battery.x} 170 ${POS.grid.x} 170 ${POS.grid.x} ${POS.grid.y - 18}`,
  "homes-money":   `M ${POS.h1.x} ${POS.h1.y + 18} C ${POS.h1.x} 250 ${POS.money.x} 250 ${POS.money.x} 250
                    M ${POS.h2.x} ${POS.h2.y + 18} C ${POS.h2.x} 250 ${POS.money.x} 250 ${POS.money.x} 250
                    M ${POS.h3.x} ${POS.h3.y + 18} C ${POS.h3.x} 250 ${POS.money.x} 250 ${POS.money.x} 250
                    M ${POS.h4.x} ${POS.h4.y + 18} C ${POS.h4.x} 250 ${POS.money.x} 250 ${POS.money.x} 250`,
};

// ─── Particle engine ──────────────────────────────────────────────────────────

function Particles({ pathId, color, active }) {
  const COUNT = 4;
  if (!active) return null;
  return (
    <>
      {Array.from({ length: COUNT }, (_, i) => (
        <circle key={i} r="3" fill={color} opacity="0.85">
          <animateMotion
            dur={`${1.2 + i * 0.35}s`}
            begin={`${i * (1.2 / COUNT)}s`}
            repeatCount="indefinite"
            path={PATHS[pathId]?.split("\n")[0] ?? "M0 0"}
          />
        </circle>
      ))}
    </>
  );
}

// ─── SVG diagram elements ─────────────────────────────────────────────────────

function SunEl({ glow }) {
  return (
    <g transform={`translate(${POS.sun.x},${POS.sun.y})`}>
      {glow && <circle r="22" fill="#fbbf2430" />}
      <circle r="14" fill={glow ? "#fbbf24" : "#78716c"} />
      {[0,45,90,135,180,225,270,315].map(a => (
        <line key={a}
          x1={Math.cos(a*Math.PI/180)*16} y1={Math.sin(a*Math.PI/180)*16}
          x2={Math.cos(a*Math.PI/180)*22} y2={Math.sin(a*Math.PI/180)*22}
          stroke={glow ? "#fde68a" : "#57534e"} strokeWidth="2" strokeLinecap="round"
        />
      ))}
    </g>
  );
}

function PanelEl({ glow }) {
  const g = glow ? "#10b981" : "#374151";
  const t = glow ? "#34d399" : "#6b7280";
  return (
    <g transform={`translate(${POS.panels.x - 22},${POS.panels.y - 18})`}>
      {glow && <rect x="-4" y="-4" width="52" height="44" rx="5" fill="#10b98118" />}
      {[0,1,2].map(row => [0,1,2,3].map(col => (
        <rect key={`${row}-${col}`} x={col*11} y={row*11} width="9" height="9"
          rx="1.5" fill={g} stroke={t} strokeWidth="0.5" />
      )))}
      <text x="22" y="46" textAnchor="middle" fill={t} fontSize="8" fontWeight="bold">
        ×500
      </text>
    </g>
  );
}

function BatteryEl({ glow, charge = 0.7 }) {
  const col = glow ? "#60a5fa" : "#374151";
  const fill = glow ? "#3b82f6" : "#4b5563";
  return (
    <g transform={`translate(${POS.battery.x - 18},${POS.battery.y - 18})`}>
      {glow && <rect x="-4" y="-4" width="44" height="44" rx="6" fill="#3b82f618" />}
      <rect width="36" height="36" rx="5" fill={col} stroke={fill} strokeWidth="1.5" />
      <rect x="2" y={2 + (1 - charge) * 32} width="32" height={charge * 32} rx="3" fill={fill} />
      <rect x="12" y="-4" width="12" height="5" rx="1" fill={col} />
      <text x="18" y="22" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">
        {Math.round(charge * 100)}%
      </text>
    </g>
  );
}

function HouseEl({ x, y, glow }) {
  const col = glow ? "#34d399" : "#374151";
  const win = glow ? "#fbbf24" : "#6b7280";
  return (
    <g transform={`translate(${x - 16},${y - 18})`}>
      {glow && <rect x="-3" y="-3" width="38" height="42" rx="5" fill="#10b98118" />}
      <polygon points="16,0 32,14 0,14" fill={col} />
      <rect x="4" y="14" width="24" height="18" fill={col} />
      <rect x="9" y="18" width="6" height="6" rx="1" fill={win} opacity="0.8" />
      <rect x="17" y="18" width="6" height="6" rx="1" fill={win} opacity="0.8" />
      <rect x="12" y="25" width="8" height="7" rx="1" fill="#1f2937" />
    </g>
  );
}

function GridEl({ glow }) {
  const col = glow ? "#a78bfa" : "#374151";
  return (
    <g transform={`translate(${POS.grid.x},${POS.grid.y - 20})`}>
      {glow && <circle r="20" fill="#a78bfa18" />}
      <line x1="0" y1="-14" x2="0" y2="20" stroke={col} strokeWidth="3" />
      <line x1="-12" y1="-10" x2="12" y2="-10" stroke={col} strokeWidth="2.5" />
      <circle cx="-12" cy="-10" r="2" fill={col} />
      <circle cx="12" cy="-10" r="2" fill={col} />
      <text x="0" y="32" textAnchor="middle" fill={col} fontSize="7" fontWeight="bold">GRID</text>
    </g>
  );
}

function MoneyEl({ glow }) {
  if (!glow) return null;
  return (
    <g transform={`translate(${POS.money.x},260)`}>
      <circle r="16" fill="#f472b620" stroke="#f472b6" strokeWidth="1.5" />
      <text x="0" y="5" textAnchor="middle" fill="#f9a8d4" fontSize="14" fontWeight="bold">$</text>
    </g>
  );
}

// ─── Scale scene (neighbourhood bubbles) ─────────────────────────────────────

function ScaleScene({ progress }) {
  const nbhds = [1, 3, 6, 10, 15];
  const years  = ["Y1", "Y2", "Y3", "Y4", "Y5"];
  const colors = ["#34d399","#60a5fa","#fbbf24","#f472b6","#fb923c"];
  const step   = Math.floor(progress * 5);  // 0-4

  return (
    <g>
      {nbhds.map((n, i) => {
        const visible = i <= step;
        const cx = 40 + i * 80;
        const cy = 140;
        const r  = 8 + n * 2.2;
        return visible ? (
          <g key={i}>
            <circle cx={cx} cy={cy} r={r} fill={colors[i]} opacity="0.25" />
            <circle cx={cx} cy={cy} r={r * 0.55} fill={colors[i]} opacity="0.9" />
            <text x={cx} y={cy + 4} textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">{n}</text>
            <text x={cx} y={cy + r + 14} textAnchor="middle" fill={colors[i]} fontSize="9">{years[i]}</text>
            {i > 0 && (
              <line x1={cx - r - 4} y1={cy} x2={cx - 80 + (8 + nbhds[i-1]*2.2) + 4} y2={cy}
                stroke={colors[i]} strokeWidth="1" strokeDasharray="3 2" opacity="0.5" />
            )}
          </g>
        ) : null;
      })}
      <text x="210" y="210" textAnchor="middle" fill="#94a3b8" fontSize="9">
        Neighbourhoods deployed (50 homes each)
      </text>
    </g>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ConceptAnimation() {
  const [scene,    setScene]    = useState(0);
  const [progress, setProgress] = useState(0);   // 0–1 within current scene
  const [paused,   setPaused]   = useState(false);
  const tickRef = useRef(null);
  const elapsed = useRef(0);

  // Advance scene timer
  useEffect(() => {
    if (paused) return;
    elapsed.current = 0;
    tickRef.current = setInterval(() => {
      elapsed.current += TICK_MS;
      setProgress(Math.min(elapsed.current / SCENE_MS, 1));
      if (elapsed.current >= SCENE_MS) {
        elapsed.current = 0;
        setScene(s => (s + 1) % TOTAL);
      }
    }, TICK_MS);
    return () => clearInterval(tickRef.current);
  }, [scene, paused]);

  const s       = SCENES[scene];
  const hl      = s.highlights;
  const battery = scene === 2 ? 0.85 : scene === 3 ? 0.95 : 0.60;

  // Build flow path animations
  const activeFlows = new Set(s.flows);

  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex flex-col gap-4 select-none">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          How It Works
        </h3>
        <button
          onClick={() => setPaused(p => !p)}
          className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors px-2 py-1 rounded border border-slate-700 hover:border-slate-500"
        >
          {paused ? "▶ Play" : "⏸ Pause"}
        </button>
      </div>

      {/* Main content */}
      <div className="flex gap-5">

        {/* ── SVG diagram ────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          <svg viewBox="0 0 420 280" className="w-full" style={{ maxHeight: 280 }}>
            <defs>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            {/* Background grid */}
            <rect width="420" height="280" fill="#0f172a" rx="8" />
            {Array.from({ length: 9 }, (_, i) => (
              <line key={`hg-${i}`} x1="0" y1={i * 35} x2="420" y2={i * 35}
                stroke="#1e293b" strokeWidth="0.5" />
            ))}
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`vg-${i}`} x1={i * 35} y1="0" x2={i * 35} y2="280"
                stroke="#1e293b" strokeWidth="0.5" />
            ))}

            {/* Static dim connection lines */}
            <path d={PATHS["sun-panel"]}    fill="none" stroke="#1e293b" strokeWidth="2" />
            <path d={PATHS["panel-battery"]} fill="none" stroke="#1e293b" strokeWidth="2" />
            {[0,1,2,3].map(i => (
              <path key={i} d={`M ${POS.panels.x} ${POS.panels.y + 18} C ${POS.panels.x} 170 ${[POS.h1,POS.h2,POS.h3,POS.h4][i].x} 170 ${[POS.h1,POS.h2,POS.h3,POS.h4][i].x} ${POS.h1.y - 18}`}
                fill="none" stroke="#1e293b" strokeWidth="1.5" />
            ))}
            <path d={`M ${POS.battery.x} ${POS.battery.y + 18} C ${POS.battery.x} 170 ${POS.grid.x} 170 ${POS.grid.x} ${POS.grid.y - 18}`}
              fill="none" stroke="#1e293b" strokeWidth="1.5" />

            {/* Active animated flow paths (dashed overlay) */}
            {Object.entries(PATHS).map(([key, d]) =>
              activeFlows.has(key) ? (
                <path key={key} d={d.split("\n")[0]} fill="none"
                  stroke={s.color} strokeWidth="2" strokeDasharray="6 4" opacity="0.4">
                  <animate attributeName="stroke-dashoffset"
                    from="100" to="0" dur="1.5s" repeatCount="indefinite" />
                </path>
              ) : null
            )}

            {/* Particles */}
            {["sun-panel","panel-homes","panel-battery","battery-homes","panel-grid","homes-money"].map(pid => (
              <Particles key={pid} pathId={pid} color={s.color} active={activeFlows.has(pid)} />
            ))}

            {/* Scale scene overlay */}
            {scene === 5 ? (
              <ScaleScene progress={progress} />
            ) : (
              <>
                <SunEl      glow={hl.includes("sun")}     />
                <PanelEl    glow={hl.includes("panels")}  />
                <BatteryEl  glow={hl.includes("battery")} charge={battery} />
                <HouseEl    x={POS.h1.x} y={POS.h1.y} glow={hl.includes("houses")} />
                <HouseEl    x={POS.h2.x} y={POS.h2.y} glow={hl.includes("houses")} />
                <HouseEl    x={POS.h3.x} y={POS.h3.y} glow={hl.includes("houses")} />
                <HouseEl    x={POS.h4.x} y={POS.h4.y} glow={hl.includes("houses")} />
                <GridEl     glow={hl.includes("grid")}    />
                <MoneyEl    glow={hl.includes("money")}   />
              </>
            )}

            {/* Scene label overlay */}
            <rect x="4" y="4" width="180" height="20" rx="4" fill="#0f172acc" />
            <text x="12" y="17" fill={s.color} fontSize="10" fontWeight="bold">
              {s.label}
            </text>
          </svg>
        </div>

        {/* ── Info panel ─────────────────────────────────────────────── */}
        <div className="w-44 flex-shrink-0 flex flex-col gap-3 justify-center">

          {/* Stats */}
          <div className="flex flex-col gap-2">
            <div className="rounded-xl px-3 py-2.5" style={{ background: `${s.color}18`, border: `1px solid ${s.color}40` }}>
              <p className="text-[9px] text-slate-500 uppercase tracking-wide mb-0.5">{s.stat1.label}</p>
              <p className="text-base font-bold tabular-nums" style={{ color: s.color }}>{s.stat1.value}</p>
            </div>
            {s.stat2.value && (
              <div className="rounded-xl px-3 py-2.5 bg-slate-700/30 border border-slate-600/30">
                <p className="text-[9px] text-slate-500 uppercase tracking-wide mb-0.5">{s.stat2.label}</p>
                <p className="text-sm font-semibold text-slate-200 tabular-nums">{s.stat2.value}</p>
              </div>
            )}
            {!s.stat2.value && s.stat2.label && (
              <p className="text-[10px] text-slate-500 italic px-1">{s.stat2.label}</p>
            )}
          </div>

          {/* Body text */}
          <p className="text-[10px] text-slate-400 leading-relaxed">{s.body}</p>
        </div>
      </div>

      {/* Progress bar + scene dots */}
      <div className="flex flex-col gap-2">
        {/* Thin progress bar for current scene */}
        <div className="h-0.5 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-none"
            style={{ width: `${progress * 100}%`, background: s.color }}
          />
        </div>

        {/* Scene dots */}
        <div className="flex items-center justify-center gap-2">
          {SCENES.map((sc, i) => (
            <button
              key={i}
              onClick={() => { setScene(i); setProgress(0); elapsed.current = 0; }}
              className="flex items-center gap-1.5 transition-opacity"
              style={{ opacity: i === scene ? 1 : 0.35 }}
              title={sc.label}
            >
              <span
                className="block rounded-full transition-all duration-300"
                style={{
                  width:  i === scene ? 20 : 6,
                  height: 6,
                  background: i === scene ? sc.color : "#64748b",
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
