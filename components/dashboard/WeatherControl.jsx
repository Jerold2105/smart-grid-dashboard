"use client";

/**
 * WeatherControl.jsx
 * Weather picker (Sunny / Cloudy / Rainy) + Heatwave demand-spike toggle.
 *
 * Props:
 *   weather        — current weather string
 *   heatwaveMode   — boolean
 *   onWeather      — (weather: string) => void
 *   onHeatwave     — () => void
 */
import { WEATHER_LABELS } from "../../lib/constants";

const WEATHERS = ["sunny", "cloudy", "rainy"];

export default function WeatherControl({ weather, heatwaveMode, onWeather, onHeatwave }) {
  return (
    <div className="bg-slate-800 rounded-xl p-5 shadow-lg flex flex-col gap-4">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        Weather Conditions
      </h3>

      {/* Weather buttons */}
      <div className="grid grid-cols-3 gap-2">
        {WEATHERS.map((w) => {
          const { icon, label, description } = WEATHER_LABELS[w];
          const active = weather === w;
          return (
            <button
              key={w}
              onClick={() => onWeather(w)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border text-center transition-all ${
                active
                  ? "bg-sky-500/15 border-sky-400/50 text-sky-300"
                  : "bg-slate-700/40 border-slate-600/40 text-slate-400 hover:border-slate-500 hover:text-slate-200"
              }`}
            >
              <span className="text-xl">{icon}</span>
              <span className="text-xs font-semibold">{label}</span>
              <span className="text-[9px] text-slate-500 leading-tight">{description}</span>
            </button>
          );
        })}
      </div>

      {/* Heatwave toggle */}
      <button
        onClick={onHeatwave}
        className={`flex items-center justify-between w-full px-4 py-3 rounded-lg border transition-all ${
          heatwaveMode
            ? "bg-orange-500/15 border-orange-400/50 text-orange-300"
            : "bg-slate-700/40 border-slate-600/40 text-slate-400 hover:border-slate-500 hover:text-slate-200"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🌡️</span>
          <div className="text-left">
            <p className="text-xs font-semibold">Heatwave Mode</p>
            <p className="text-[9px] text-slate-500">+60% consumption demand</p>
          </div>
        </div>
        {/* Toggle pill */}
        <div className={`w-9 h-5 rounded-full transition-colors relative ${
          heatwaveMode ? "bg-orange-500" : "bg-slate-600"
        }`}>
          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
            heatwaveMode ? "left-4" : "left-0.5"
          }`} />
        </div>
      </button>
    </div>
  );
}
