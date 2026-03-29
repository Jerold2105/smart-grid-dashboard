/**
 * HouseGrid.jsx
 * Responsive grid of HouseCards with a summary header.
 * Props: { houses }
 */
import HouseCard from "./HouseCard";

export default function HouseGrid({ houses = [] }) {
  // Quick status counts for the header
  const counts = houses.reduce(
    (acc, h) => {
      acc[h.status] = (acc[h.status] || 0) + 1;
      return acc;
    },
    { solar: 0, battery: 0, grid: 0 }
  );

  return (
    <section>
      {/* Section header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Homes — {houses.length} units
        </h2>
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Solar: {counts.solar}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Battery: {counts.battery}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-400" />
            Grid: {counts.grid}
          </span>
        </div>
      </div>

      {/* Card grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {houses.map((house) => (
          <HouseCard key={house.id} house={house} />
        ))}
      </div>
    </section>
  );
}
