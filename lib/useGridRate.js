/**
 * useGridRate.js — Fetches the live US residential electricity rate from EIA
 * via our server-side proxy at /api/electricity-rate.
 *
 * Falls back to the static constant from constants.js if the API call fails.
 *
 * Returns:
 *   {
 *     gridRate  : number,   // $/kWh — live EIA value or static fallback
 *     rateInfo  : {
 *       period   : string | null,  // "YYYY-MM" of the data point
 *       source   : "EIA" | "fallback",
 *       live     : boolean,        // true = came from EIA, false = fallback
 *     } | null,             // null until the first fetch resolves
 *     isLoading : boolean,
 *   }
 */

import { useState, useEffect } from "react";
import { GRID_COST_PER_KWH }   from "./constants";

export function useGridRate() {
  const [gridRate,   setGridRate]   = useState(GRID_COST_PER_KWH);
  const [rateInfo,   setRateInfo]   = useState(null);
  const [isLoading,  setIsLoading]  = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/electricity-rate")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(({ rate, period, source, live }) => {
        if (cancelled) return;
        // Only update if the rate is a plausible US residential value (0.05–0.50 $/kWh)
        if (typeof rate === "number" && rate >= 0.05 && rate <= 0.50) {
          setGridRate(rate);
        }
        setRateInfo({ period, source: source ?? "EIA", live: live ?? true });
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn("[useGridRate] fetch failed, using static fallback:", err.message);
        setRateInfo({ period: null, source: "fallback", live: false });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  return { gridRate, rateInfo, isLoading };
}
