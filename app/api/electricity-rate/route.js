/**
 * /api/electricity-rate — Server-side proxy for EIA electricity price data.
 *
 * Source: U.S. Energy Information Administration (EIA) Open Data API v2
 * Dataset: Retail Electricity Sales — Residential sector, US average
 * URL: https://api.eia.gov/v2/electricity/retail-sales/data/
 * Auth: Free API key — set EIA_API_KEY in .env.local (or uses DEMO_KEY fallback)
 *
 * Returns:
 *   { rate: number, period: string, source: string, live: boolean }
 *
 * rate   — $/kWh (EIA reports cents/kWh; we divide by 100)
 * period — "YYYY-MM" of the most recent monthly average
 * source — "EIA" if live, "fallback" if the request failed
 * live   — true when data came from EIA, false on fallback
 *
 * Cached for 1 hour server-side (revalidate: 3600) — EIA data is monthly,
 * so more frequent fetches add no value for a hackfest demo.
 */

import { NextResponse } from "next/server";

// EIA API v2 base — retail electricity sales
const EIA_ENDPOINT =
  "https://api.eia.gov/v2/electricity/retail-sales/data/";

// Free key: register at https://www.eia.gov/opendata/register.php
// DEMO_KEY works for ~30 req/hr — sufficient for a hackfest demo
const API_KEY = process.env.EIA_API_KEY ?? "DEMO_KEY";

// Hardcoded fallback: US avg residential rate as of early 2026
// Source: EIA Electric Power Monthly Table 5.6.a (Dec 2025 release)
const FALLBACK_RATE   = 0.165; // $/kWh
const FALLBACK_PERIOD = "2025-10";

export async function GET() {
  try {
    // Build query — EIA v2 uses bracket-notation params
    const params = new URLSearchParams();
    params.set("api_key",                  API_KEY);
    params.set("frequency",                "monthly");
    params.set("data[0]",                  "price");
    params.set("facets[sectorName][]",     "residential");
    params.set("facets[stateid][]",        "US");   // national average
    params.set("sort[0][column]",          "period");
    params.set("sort[0][direction]",       "desc");
    params.set("length",                   "1");

    const url = `${EIA_ENDPOINT}?${params.toString()}`;

    const res = await fetch(url, {
      next: { revalidate: 3600 }, // cache for 1 hour
      headers: { "Accept": "application/json" },
    });

    if (!res.ok) {
      throw new Error(`EIA responded with HTTP ${res.status}`);
    }

    const json = await res.json();
    const record = json?.response?.data?.[0];

    if (!record || record.price == null) {
      throw new Error("EIA response missing price field");
    }

    // EIA reports cents/kWh → convert to $/kWh
    const rate   = Number(record.price) / 100;
    const period = record.period; // "YYYY-MM"

    return NextResponse.json(
      { rate, period, source: "EIA", live: true },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" } }
    );

  } catch (err) {
    // Always return a usable response — simulation continues with fallback rate
    console.warn("[electricity-rate] EIA fetch failed:", err.message);
    return NextResponse.json(
      {
        rate:   FALLBACK_RATE,
        period: FALLBACK_PERIOD,
        source: "fallback",
        live:   false,
        error:  err.message,
      },
      {
        status:  200,   // 200 — client doesn't need to know it's a fallback
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
