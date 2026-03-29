/**
 * LiveRateBadge.jsx
 *
 * Shows the current grid electricity rate used by the simulation.
 * When the EIA API call succeeds the badge reads "LIVE · EIA" with a
 * pulsing green dot. When falling back to the static constant it shows
 * "STATIC" in slate.
 *
 * Props:
 *   gridRate   number          $/kWh currently in use
 *   rateInfo   { period, source, live } | null
 *   isLoading  boolean
 */

export default function LiveRateBadge({ gridRate, rateInfo, isLoading }) {
  const isLive = rateInfo?.live === true;

  // Format period "YYYY-MM" → "Jan 2026"
  function fmtPeriod(p) {
    if (!p) return null;
    const [y, m] = p.split("-");
    const month = new Date(+y, +m - 1).toLocaleString("en-US", { month: "short" });
    return `${month} ${y}`;
  }

  const period = fmtPeriod(rateInfo?.period);

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono"
      style={{
        background:   isLive ? "rgba(16,185,129,0.08)" : "rgba(100,116,139,0.10)",
        borderColor:  isLive ? "rgba(16,185,129,0.35)" : "rgba(100,116,139,0.25)",
      }}
      title={
        isLive
          ? `Live US residential average from EIA${period ? ` · ${period}` : ""}`
          : "Static fallback rate — EIA data unavailable"
      }
    >
      {/* Status dot */}
      <span className="relative flex h-2 w-2 shrink-0">
        {isLive && !isLoading && (
          <span
            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
            style={{ background: "#10B981" }}
          />
        )}
        <span
          className="relative inline-flex rounded-full h-2 w-2"
          style={{ background: isLoading ? "#64748B" : isLive ? "#10B981" : "#64748B" }}
        />
      </span>

      {/* Rate value */}
      <span style={{ color: isLive ? "#10B981" : "#94A3B8" }}>
        {isLoading
          ? "—¢/kWh"
          : `${(gridRate * 100).toFixed(1)}¢/kWh`}
      </span>

      {/* Source label */}
      <span
        className="uppercase tracking-widest"
        style={{
          fontSize: "0.6rem",
          color: isLive ? "rgba(16,185,129,0.7)" : "rgba(148,163,184,0.6)",
        }}
      >
        {isLoading
          ? "loading"
          : isLive
            ? `live · EIA${period ? ` · ${period}` : ""}`
            : "static · fallback"}
      </span>
    </div>
  );
}
