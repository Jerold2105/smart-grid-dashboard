/**
 * MetricCard.jsx
 * Reusable stat card used by OverviewCards.
 * Props:
 *   title       — label above the value
 *   value       — big displayed number/string
 *   subtitle    — small line below value
 *   icon        — emoji or char for top-left
 *   accent      — Tailwind color class for top border  e.g. "border-amber-400"
 *   trend       — optional: "up" | "down" | null (shows a small arrow)
 */
export default function MetricCard({ title, value, subtitle, icon, accent = "border-slate-600", trend }) {
  return (
    <div className={`bg-slate-800 rounded-xl border-t-2 ${accent} p-5 flex flex-col gap-2 shadow-lg`}>
      {/* Header row */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          {title}
        </span>
        <span className="text-2xl">{icon}</span>
      </div>

      {/* Main value */}
      <div className="flex items-end gap-2">
        <span className="text-3xl font-bold text-slate-100 leading-none">
          {value}
        </span>
        {trend === "up" && (
          <span className="text-emerald-400 text-sm mb-0.5">↑</span>
        )}
        {trend === "down" && (
          <span className="text-red-400 text-sm mb-0.5">↓</span>
        )}
      </div>

      {/* Subtitle */}
      {subtitle && (
        <p className="text-xs text-slate-500 leading-snug">{subtitle}</p>
      )}
    </div>
  );
}
