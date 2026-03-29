/**
 * OverviewCards.jsx
 * Four top-level KPI cards: Solar / Consumption / Battery / Grid
 * Props: { totalSolar, totalConsumption, batteryLevel, batteryCapacity, gridDraw }
 */
import MetricCard from "../ui/MetricCard";
import { fmtKwh, fmtPct } from "../../lib/utils";

export default function OverviewCards({
  totalSolar = 0,
  totalConsumption = 0,
  batteryLevel = 0,
  batteryCapacity = 1000,
  gridDraw = 0,
}) {
  const batteryPct = (batteryLevel / batteryCapacity) * 100;
  const isCharging = totalSolar > totalConsumption;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Solar Generation */}
      <MetricCard
        title="Solar Generation"
        value={fmtKwh(totalSolar)}
        subtitle="Total across all panels"
        icon="☀️"
        accent="border-amber-400"
      />

      {/* Total Consumption */}
      <MetricCard
        title="Total Consumption"
        value={fmtKwh(totalConsumption)}
        subtitle="Neighborhood demand"
        icon="🏠"
        accent="border-blue-400"
      />

      {/* Battery Level */}
      <MetricCard
        title="Battery Level"
        value={fmtPct(batteryPct)}
        subtitle={
          isCharging
            ? `Charging · ${fmtKwh(batteryLevel)} stored`
            : `Discharging · ${fmtKwh(batteryLevel)} stored`
        }
        icon={isCharging ? "🔋" : "⚡"}
        accent={batteryPct > 50 ? "border-emerald-400" : batteryPct > 20 ? "border-amber-400" : "border-red-400"}
        trend={isCharging ? "up" : "down"}
      />

      {/* Grid Draw */}
      <MetricCard
        title="Grid Draw"
        value={fmtKwh(gridDraw)}
        subtitle={gridDraw < 0.1 ? "Grid not in use ✓" : "Fallback active"}
        icon="🔌"
        accent={gridDraw < 0.1 ? "border-slate-600" : "border-red-400"}
      />
    </div>
  );
}
