"use client";

/**
 * page.js — Client Component shell
 *
 * Must be a Client Component because next/dynamic with ssr:false is only
 * allowed inside Client Components (Next.js 15+).
 *
 * The entire dashboard is dynamically imported with ssr:false so that
 * Math.random()-based simulation initialisation never runs on the server,
 * preventing the React hydration mismatch: "Text content does not match
 * server-rendered HTML."
 */

import dynamic from "next/dynamic";

const DashboardClient = dynamic(
  () => import("../components/DashboardClient"),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm tracking-widest uppercase">
            Initialising Smart Grid…
          </p>
        </div>
      </div>
    ),
  }
);

export default function Page() {
  return <DashboardClient />;
}
