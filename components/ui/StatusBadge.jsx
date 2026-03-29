/**
 * StatusBadge.jsx
 * Colored pill showing a house's current energy source.
 * Props:
 *   status — "solar" | "battery" | "grid"
 *   size   — "sm" (default) | "md"
 */
import { statusColors } from "../../lib/utils";

export default function StatusBadge({ status, size = "sm" }) {
  const c = statusColors(status);
  const padding = size === "md" ? "px-3 py-1 text-xs" : "px-2 py-0.5 text-[10px]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold uppercase tracking-wide
        ${padding} ${c.bg} ${c.text} border ${c.border}`}
    >
      {/* Pulsing dot */}
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot} animate-pulse-slow`} />
      {c.label}
    </span>
  );
}
