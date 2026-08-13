"use client";
import dynamic from "next/dynamic";

const OperationsMapContent = dynamic(() => import("@/components/OperationsMapContent"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-96 bg-slate-900 rounded-xl border border-slate-800">
      <p className="text-slate-500">Loading emergency map...</p>
    </div>
  )
});

export default function OperationsMap() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-white">Emergency Map</h1>
        <p className="text-slate-400 text-sm">Live view of incidents, hospitals, and responders across all zones.</p>
      </div>
      <OperationsMapContent />
    </div>
  );
}
