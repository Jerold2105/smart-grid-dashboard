/**
 * utils.js — Formatting and helper utilities
 */

/**
 * Format a kWh number for display (1 decimal place)
 * @param {number} val
 */
export function fmtKwh(val) {
  return `${val.toFixed(1)} kWh`;
}

/**
 * Format a USD cost
 * @param {number} val
 */
export function fmtCost(val) {
  return `$${val.toFixed(2)}`;
}

/**
 * Format a percentage (0–100)
 * @param {number} val
 */
export function fmtPct(val) {
  return `${Math.round(val)}%`;
}

/**
 * Map a house status to its Tailwind color classes
 * @param {"solar"|"battery"|"grid"} status
 * @returns {{ text: string, bg: string, border: string, dot: string }}
 */
export function statusColors(status) {
  switch (status) {
    case "solar":
      return {
        text: "text-amber-400",
        bg: "bg-amber-400/10",
        border: "border-amber-400/30",
        dot: "bg-amber-400",
        label: "Solar",
      };
    case "battery":
      return {
        text: "text-emerald-400",
        bg: "bg-emerald-400/10",
        border: "border-emerald-400/30",
        dot: "bg-emerald-400",
        label: "Battery",
      };
    case "grid":
    default:
      return {
        text: "text-red-400",
        bg: "bg-red-400/10",
        border: "border-red-400/30",
        dot: "bg-red-400",
        label: "Grid",
      };
  }
}

/**
 * Battery level → color class
 * @param {number} pct  0–100
 */
export function batteryColor(pct) {
  if (pct > 60) return "bg-emerald-500";
  if (pct > 25) return "bg-amber-500";
  return "bg-red-500";
}

/**
 * Clamp a number between min and max
 */
export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}
