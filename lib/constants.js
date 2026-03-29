// ─── Simulation Configuration ───────────────────────────────────────────────

export const HOUSE_COUNT = 50;

// Battery — Powerpack array
// 1 unit = 232 kWh AC (Powerpack 2 rated capacity per unit)
// Neighbourhood default: 5 units = 1,160 kWh ≈ "~1,000 kWh storage" in deck
export const BATTERY_UNIT_CAPACITY = 232;  // kWh AC per battery pack
export const BATTERY_CAPACITY      = 232;  // kWh — one pack (used as display reference)
export const BATTERY_INITIAL       = 580;  // kWh starting charge (50% of 5-unit default)

// Time
export const TICK_INTERVAL_MS = 2000; // ms between sim updates
export const DAY_START_HOUR   = 6;    // 6:00 AM
export const DAY_END_HOUR     = 20;   // 8:00 PM

// Per-house consumption (kWh per tick) — random walk
// Calibrated to 10,500 kWh/year per house:
//   28.77 kWh/day ÷ 48 ticks/day ≈ 0.60 kWh/tick  →  range 0.45 – 0.75
export const HOUSE_CONSUMPTION_MIN = 0.45;
export const HOUSE_CONSUMPTION_MAX = 0.75;

// Real-world daily reference values (used for display only — not in tick loop)
export const HOUSE_DAILY_KWH  = 28.77;  // kWh/day per home (10,500 kWh/year ÷ 365)
export const PANEL_DAILY_KWH  = 3.5775; // kWh/day per panel (0.795 kW × 4.5 sun-hours)

// Panel-based solar model
export const PANEL_OUTPUT_KW = 0.795; // rated output per panel (kW)
export const PANEL_SUN_HOURS = 4.5;   // effective peak sun-hours per day

// Economics
export const GRID_COST_PER_KWH = 0.15; // USD per kWh — cost when drawing from grid
export const GRID_SELL_RATE    = 0.04; // USD per kWh — revenue when exporting to grid

// ─── Billing tiers ────────────────────────────────────────────────────────────
// Matches the reference table (kWh/month → monthly bill at $0.15/kWh).
// "range" is [minInclusive, maxExclusive] in kWh/month.
export const CONSUMPTION_TIERS = [
  {
    name:      "Essential",
    range:     [500,  1200],
    billRange: [75,   200],
    flatRate:  135,           // $/month flat tier rate (portfolio model)
    color:     "emerald",
    desc:      "Light usage — most single-family homes",
  },
  {
    name:      "Plus",
    range:     [1200, 2000],
    billRange: [180,  300],
    flatRate:  220,
    color:     "sky",
    desc:      "Moderate usage — larger homes or EVs",
  },
  {
    name:      "Premium",
    range:     [2000, 4000],
    billRange: [300,  600],
    flatRate:  400,
    color:     "amber",
    desc:      "High usage — home office or pool",
  },
  {
    name:      "Luxury",
    range:     [4000, 7000],
    billRange: [600,  1050],
    flatRate:  700,
    color:     "red",
    desc:      "Very high usage — large estate",
  },
];

// ─── Portfolio Business Model ──────────────────────────────────────────────────
// From the 5-year portfolio financial model.

/** Target tier distribution per 50-home neighborhood (portfolio model). */
export const PORTFOLIO_DIST = {
  essential: 30,   // 30 × $135/mo
  plus:      15,   // 15 × $220/mo
  premium:    5,   //  5 × $400/mo
};

/** Monthly subscription revenue per neighborhood at target distribution. */
export const PORTFOLIO_MONTHLY_REV =
  PORTFOLIO_DIST.essential * 135 +
  PORTFOLIO_DIST.plus      * 220 +
  PORTFOLIO_DIST.premium   * 400;   // $9,350/mo

/** Monthly OPEX per neighborhood (Year 1–2 rate). */
export const PORTFOLIO_OPEX_BASE  = 3_800;   // $/mo Y1-2
export const PORTFOLIO_OPEX_SCALE = 3_000;   // $/mo Y4+ (full scale reduction)

/** Deployment plan — cumulative neighborhoods by year-end. */
export const PORTFOLIO_SCALING = [1, 3, 6, 10, 15];

/** Effective CAPEX per neighborhood after 30% ITC. */
export const PORTFOLIO_CAPEX_EFF   = 945_000;
export const PORTFOLIO_EQUITY_RATIO = 0.30;
export const PORTFOLIO_DEBT_RATE    = 0.06;
export const PORTFOLIO_DEBT_TERM    = 20;

// ─── Grid Export (500-panel reference, 50 homes) ─────────────────────────────
// 500 panels × 3.5775 kWh/day × 30 days  = 53,662.5 kWh generated/month
// 50 homes × 28.77 kWh/day × 30 days     = 43,155 kWh consumed/month
// Net surplus exported                    = 10,507.5 kWh/month
// Monthly export income @ $0.04/kWh      = $420.30/month
export const GRID_EXPORT_MONTHLY_KWH    = 10_507.5;  // kWh/month surplus (500 panels, 50 homes)
export const GRID_EXPORT_MONTHLY_INCOME =   420.30;  // USD/month at $0.04/kWh

// ─── Carbon credits ───────────────────────────────────────────────────────────
// US average emission factor (EIA 2023 data).
export const CO2_KG_PER_KWH_US      = 0.4;   // kg CO₂ displaced per kWh of solar
export const CO2_KG_PER_CREDIT      = 1000;  // 1 credit = 1 metric tonne of CO₂
export const CARBON_CREDIT_VALUE_USD = 15;   // $/credit — voluntary market mid-price

// History chart — how many ticks to keep
export const HISTORY_LENGTH = 30;

// House names — 50 unique entries covers the default 50-home neighbourhood
export const HOUSE_NAMES = [
  // Row A
  "Oak Cottage",      "Maple House",      "Birch Villa",      "Cedar Home",
  "Pine Residence",   "Elm Place",        "Willow Nest",      "Aspen Lodge",
  "Spruce Manor",     "Hazel Den",
  // Row B
  "Alder Flat",       "Rowan Terrace",    "Chestnut Lane",    "Sequoia House",
  "Juniper Court",    "Hickory Way",      "Walnut Grove",     "Poplar Rise",
  "Magnolia End",     "Sycamore Park",
  // Row C
  "Beech Corner",     "Larch Mews",       "Acacia Close",     "Lime Tree Gate",
  "Silver Birch Way", "Bay Leaf Court",   "Mulberry House",   "Plum Terrace",
  "Cherry Lane",      "Pear Tree Lodge",
  // Row D
  "Apple Grove",      "Fig Tree End",     "Palm Court",       "Cypress Hill",
  "Laurel Place",     "Myrtle Cottage",   "Ivy House",        "Bramble Corner",
  "Fern Lodge",       "Heather Rise",
  // Row E
  "Lavender Row",     "Moss Stone End",   "Reed Hollow",      "Clover Mews",
  "Thistle Gate",     "Bluebell Close",   "Primrose Court",   "Daisy Lane",
  "Foxglove Way",     "Snowdrop Rise",
];

// ─── Weather ─────────────────────────────────────────────────────────────────

/** Solar output multiplier by weather condition */
export const WEATHER_MULTIPLIERS = {
  sunny:  1.0,
  cloudy: 0.6,   // 60% of rated output under overcast sky
  rainy:  0.25,  // 25% of rated output in heavy rain/dense cloud
};

export const WEATHER_LABELS = {
  sunny:  { icon: "☀️",  label: "Sunny",  description: "Full solar output"  },
  cloudy: { icon: "⛅",  label: "Cloudy", description: "60% solar output"   },
  rainy:  { icon: "🌧️", label: "Rainy",  description: "25% solar output"   },
};

// ─── Battery Strategy ─────────────────────────────────────────────────────────

/**
 * reserveRatio  — fraction of capacity to hold back from discharge
 * peakHourStart — hour to start drawing from reserve (max-savings only)
 */
export const BATTERY_STRATEGIES = {
  balanced: {
    label: "Balanced",
    description: "Hold 15% reserve, discharge the rest freely",
    reserveRatio: 0.15,  // modest buffer for unexpected demand
    peakHourStart: null,
    icon: "⚖️",
  },
  "max-independence": {
    label: "Max Independence",
    description: "Use every kWh before touching the grid — 0% reserve",
    reserveRatio: 0,     // drain completely before any grid draw
    peakHourStart: null,
    icon: "🔋",
  },
  "max-savings": {
    label: "Max Savings",
    description: "Reserve 30% battery for evening peak (after 17:00)",
    reserveRatio: 0.30,  // hold back until peak pricing window
    peakHourStart: 17,
    icon: "💰",
  },
};

// ─── Demand Spike ─────────────────────────────────────────────────────────────

export const HEATWAVE_CONSUMPTION_MULTIPLIER = 1.6; // 60% more demand

// ─── What-if slider bounds ────────────────────────────────────────────────────

export const WHAT_IF_DEFAULTS = {
  houseCount:   50,   // default neighbourhood size
  totalPanels:  500,  // 10 panels/house × 50 homes
  batteryUnits: 5,    // 5 × 232 kWh = 1,160 kWh ≈ deck "~1,000 kWh"
};

export const WHAT_IF_BOUNDS = {
  houseCount:   { min: 50,  max: 100,  step: 1  },
  totalPanels:  { min: 300, max: 2000, step: 25 },
  batteryUnits: { min: 1,   max: 10,   step: 1  },  // 232 – 2,320 kWh
};
