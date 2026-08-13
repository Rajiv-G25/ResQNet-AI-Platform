"use client";
import dynamic from "next/dynamic";

const CitizenMapContent = dynamic(() => import("@/components/CitizenMapContent"), { ssr: false, loading: () => (
  <div className="flex items-center justify-center h-64 bg-slate-100 rounded-xl">
    <p className="text-slate-500">Loading map...</p>
  </div>
)});

export default function CitizenMap() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Emergency Map</h1>
      <p className="text-slate-500 text-sm">Nearby emergency facilities and public incident locations</p>
      <CitizenMapContent />
    </div>
  );
}
