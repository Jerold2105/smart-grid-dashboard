"use client";

/**
 * DashboardClient.jsx — client-only dashboard (no SSR)
 *
 * Imported via dynamic({ ssr: false }) in app/page.js to prevent
 * React hydration mismatches from Math.random() in simulation init.
 */

import { useState, useCallback, useEffect } from "react";
import { useSimulation }                    from "../hooks/useSimulation";
import { useGridRate }                      from "../lib/useGridRate";
import LiveRateBadge                        from "./dashboard/LiveRateBadge";

import SimControls      from "./dashboard/SimControls";
import HeroKPI          from "./dashboard/HeroKPI";
import ScenarioPresets  from "./dashboard/ScenarioPresets";
import OverviewCards    from "./dashboard/OverviewCards";
import BatteryMeter     from "./dashboard/BatteryMeter";
import EnergyFlowChart  from "./dashboard/EnergyFlowChart";
import WeatherControl   from "./dashboard/WeatherControl";
import StrategySelector from "./dashboard/StrategySelector";
import WhatIfPanel      from "./dashboard/WhatIfPanel";
import CommunityImpact   from "./dashboard/CommunityImpact";
import SavingsPanel      from "./dashboard/SavingsPanel";
import ComparisonPanel   from "./dashboard/ComparisonPanel";
import PricingTierPanel  from "./dashboard/PricingTierPanel";
import CarbonCreditPanel from "./dashboard/CarbonCreditPanel";
import PortfolioPanel    from "./dashboard/PortfolioPanel";
import ConceptAnimation  from "./dashboard/ConceptAnimation";
import HouseGrid         from "./houses/HouseGrid";

export default function DashboardClient() {
  const {
    state,
    isRunning,
    speedMultiplier,
    weather,
    batteryStrategy,
    heatwaveMode,
    whatIf,
    controls,
  } = useSimulation();

  // ── Live EIA electricity rate ───────────────────────────────────────────────
  const { gridRate, rateInfo, isLoading: rateLoading } = useGridRate();

  // Inject the live rate into the simulation as soon as it's fetched.
  // Destructure setGridRate so the dep array holds the stable useCallback ref,
  // not the controls object (which is a new literal every render → infinite loop).
  const { setGridRate } = controls;
  useEffect(() => {
    setGridRate(gridRate);
  }, [gridRate, setGridRate]);

  // Track which preset is active for the ScenarioPresets highlight
  const [activePreset, setActivePreset] = useState("Normal Day");

  const handlePreset = useCallback((preset) => {
    setActivePreset(preset.name);
    controls.applyPreset({
      weather:      preset.weather,
      heatwaveMode: preset.heatwaveMode,
      whatIf:       preset.whatIf,
      batteryPct:   preset.batteryPct,
    });
  }, [controls]);

  const {
    tick,
    hour,
    isDay,
    totalSolar,
    totalConsumption,
    batteryLevel,
    batteryCapacity,
    gridDraw,
    costSaved,
    gridIndependence,
    houses,
    history,
  } = state;

  const isCharging = totalSolar > totalConsumption;

  return (
    <main
      className={`min-h-screen px-4 py-6 sm:px-6 lg:px-8 transition-colors duration-700 ${
        isDay ? "bg-slate-900" : "bg-[#0c1220]"
      }`}
    >
      {/* Ambient glow — amber day, indigo night */}
      <div
        className={`pointer-events-none fixed top-0 left-0 right-0 h-64 opacity-5 transition-all duration-700 ${
          isDay
            ? "bg-gradient-to-b from-amber-400 to-transparent"
            : "bg-gradient-to-b from-indigo-600 to-transparent"
        }`}
      />

      <div className="relative max-w-screen-xl mx-auto flex flex-col gap-5">

        {/* ── 1. Controls bar + live rate badge ────────────── */}
        <div className="flex flex-col gap-2">
          <SimControls
            hour={hour}
            isDay={isDay}
            isRunning={isRunning}
            speedMultiplier={speedMultiplier}
            tick={tick}
            costSaved={costSaved}
            gridIndependence={gridIndependence}
            controls={controls}
          />
          {/* Live EIA rate indicator — visible proof of external data integration */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-500 font-mono">Grid rate:</span>
            <LiveRateBadge
              gridRate={gridRate}
              rateInfo={rateInfo}
              isLoading={rateLoading}
            />
            {rateInfo?.live && (
              <span className="text-xs text-slate-600 italic">
                Savings calculations use the live EIA rate above
              </span>
            )}
          </div>
        </div>

        {/* ── 2. Hero KPI strip ────────────────────────────── */}
        <HeroKPI
          gridIndependence={gridIndependence}
          costSaved={costSaved}
          tick={tick}
          totalSolar={totalSolar}
          totalConsumption={totalConsumption}
          hour={hour}
          isDay={isDay}
        />

        {/* ── 3. Scenario presets ──────────────────────────── */}
        <ScenarioPresets
          activePreset={activePreset}
          onPreset={handlePreset}
        />

        {/* ── 4. KPI detail cards ──────────────────────────── */}
        <OverviewCards
          totalSolar={totalSolar}
          totalConsumption={totalConsumption}
          batteryLevel={batteryLevel}
          batteryCapacity={batteryCapacity}
          gridDraw={gridDraw}
        />

        {/* ── 5. Battery meter + energy flow chart ─────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <BatteryMeter
            batteryLevel={batteryLevel}
            batteryCapacity={batteryCapacity}
            isCharging={isCharging}
          />
          <div className="lg:col-span-2">
            <EnergyFlowChart history={history} />
          </div>
        </div>

        {/* ── 6. Controls + impact + savings ──────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left: scenario dials */}
          <div className="flex flex-col gap-4">
            <WeatherControl
              weather={weather}
              heatwaveMode={heatwaveMode}
              onWeather={controls.setWeather}
              onHeatwave={controls.toggleHeatwave}
            />
            <StrategySelector
              strategy={batteryStrategy}
              onStrategy={controls.setStrategy}
            />
            <WhatIfPanel
              whatIf={whatIf}
              onWhatIf={controls.setWhatIf}
            />
          </div>

          {/* Right: impact + savings stacked */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <CommunityImpact
              state={state}
              whatIf={whatIf}
              weather={weather}
              heatwaveMode={heatwaveMode}
            />
            <SavingsPanel
              costSaved={costSaved}
              gridIndependence={gridIndependence}
              totalSolar={totalSolar}
              totalConsumption={totalConsumption}
              batteryLevel={batteryLevel}
              batteryCapacity={batteryCapacity}
              gridDraw={gridDraw}
            />
          </div>
        </div>

        {/* ── 7. Comparison panel ──────────────────────────── */}
        <ComparisonPanel simState={state} />

        {/* ── 8. Pricing tiers + carbon credits ─────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-3">
            <PricingTierPanel simState={state} whatIf={whatIf} />
          </div>
          <div className="lg:col-span-2">
            <CarbonCreditPanel simState={state} whatIf={whatIf} />
          </div>
        </div>

        {/* ── 9. Concept animation + portfolio business model ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <ConceptAnimation />
          </div>
          <div className="lg:col-span-3">
            <PortfolioPanel simState={state} whatIf={whatIf} />
          </div>
        </div>

        {/* ── 10. House grid ───────────────────────────────── */}
        <HouseGrid houses={houses} />

      </div>
    </main>
  );
}
