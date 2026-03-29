/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom brand colors for the dashboard
        solar: "#f59e0b",     // amber — solar energy
        battery: "#10b981",   // emerald — battery power
        grid: "#ef4444",      // red — grid fallback
        surface: {
          DEFAULT: "#0f172a", // slate-900 background
          card: "#1e293b",    // slate-800 cards
          border: "#334155",  // slate-700 borders
        },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};
