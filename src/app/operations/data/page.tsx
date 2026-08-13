"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Database, Table2, ChevronRight, Eye, ExternalLink } from "lucide-react";
import Link from "next/link";

const TABLES = [
  {
    name: "incidents",
    description: "Core emergency incident records",
    rows: "520+",
    color: "text-red-400",
    columns: [
      { name: "id", type: "integer", pk: true },
      { name: "incident_id", type: "text", pk: false },
      { name: "type", type: "enum", pk: false },
      { name: "severity", type: "enum", pk: false },
      { name: "status", type: "enum", pk: false },
      { name: "description", type: "text", pk: false },
      { name: "location_id", type: "integer (FK)", pk: false },
      { name: "reported_at", type: "timestamp", pk: false },
      { name: "resolved_at", type: "timestamp", pk: false },
      { name: "response_time_minutes", type: "real", pk: false },
    ],
    relations: ["locations", "deployments", "citizen_reports"],
  },
  {
    name: "locations",
    description: "Geographic zones and risk classifications",
    rows: "10",
    color: "text-blue-400",
    columns: [
      { name: "id", type: "integer", pk: true },
      { name: "zone", type: "text", pk: false },
      { name: "district", type: "text", pk: false },
      { name: "latitude", type: "real", pk: false },
      { name: "longitude", type: "real", pk: false },
      { name: "risk_level", type: "enum", pk: false },
      { name: "population", type: "integer", pk: false },
    ],
    relations: ["incidents", "responders", "hospitals", "ambulances"],
  },
  {
    name: "responders",
    description: "Emergency response teams and availability",
    rows: "55",
    color: "text-green-400",
    columns: [
      { name: "id", type: "integer", pk: true },
      { name: "responder_id", type: "text", pk: false },
      { name: "name", type: "text", pk: false },
      { name: "team_type", type: "enum", pk: false },
      { name: "location_id", type: "integer (FK)", pk: false },
      { name: "availability", type: "boolean", pk: false },
      { name: "status", type: "enum", pk: false },
    ],
    relations: ["locations", "deployments"],
  },
  {
    name: "deployments",
    description: "Incident-to-responder dispatch records",
    rows: "287",
    color: "text-yellow-400",
    columns: [
      { name: "id", type: "integer", pk: true },
      { name: "deployment_id", type: "text", pk: false },
      { name: "incident_id", type: "integer (FK)", pk: false },
      { name: "responder_id", type: "integer (FK)", pk: false },
      { name: "dispatch_time", type: "timestamp", pk: false },
      { name: "arrival_time", type: "timestamp", pk: false },
      { name: "outcome", type: "text", pk: false },
      { name: "status", type: "enum", pk: false },
    ],
    relations: ["incidents", "responders"],
  },
  {
    name: "hospitals",
    description: "Hospital capacity and occupancy tracking",
    rows: "10",
    color: "text-pink-400",
    columns: [
      { name: "id", type: "integer", pk: true },
      { name: "hospital_id", type: "text", pk: false },
      { name: "name", type: "text", pk: false },
      { name: "location_id", type: "integer (FK)", pk: false },
      { name: "icu_capacity", type: "integer", pk: false },
      { name: "icu_available", type: "integer", pk: false },
      { name: "emergency_beds", type: "integer", pk: false },
      { name: "occupancy", type: "real", pk: false },
    ],
    relations: ["locations"],
  },
  {
    name: "ambulances",
    description: "Ambulance fleet status and positioning",
    rows: "30",
    color: "text-orange-400",
    columns: [
      { name: "id", type: "integer", pk: true },
      { name: "ambulance_id", type: "text", pk: false },
      { name: "location_id", type: "integer (FK)", pk: false },
      { name: "status", type: "enum", pk: false },
      { name: "eta", type: "integer", pk: false },
      { name: "fuel_level", type: "real", pk: false },
    ],
    relations: ["locations"],
  },
  {
    name: "resources",
    description: "Emergency resources and equipment inventory",
    rows: "100",
    color: "text-purple-400",
    columns: [
      { name: "id", type: "integer", pk: true },
      { name: "resource_id", type: "text", pk: false },
      { name: "type", type: "enum", pk: false },
      { name: "quantity", type: "integer", pk: false },
      { name: "location_id", type: "integer (FK)", pk: false },
      { name: "status", type: "text", pk: false },
    ],
    relations: ["locations"],
  },
];

export default function DataExplorerPage() {
  const [selected, setSelected] = useState<string | null>(null);

  const selectedTable = TABLES.find(t => t.name === selected);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-400" />
            Data Explorer
          </h1>
          <p className="text-slate-400 text-sm">7 core operational tables · PostgreSQL via Drizzle ORM</p>
        </div>
        <Link href="/operations/investigate?q=Show+the+relationships+between+the+tables+involved"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <ExternalLink className="w-4 h-4" /> View ER Diagram
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Table list */}
        <div className="space-y-2">
          {TABLES.map((table) => (
            <button key={table.name} onClick={() => setSelected(selected === table.name ? null : table.name)}
              className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition-all ${
                selected === table.name
                  ? "bg-blue-600/10 border-blue-500/30"
                  : "bg-slate-900 border-slate-800 hover:border-slate-700"
              }`}>
              <Table2 className={`w-4 h-4 flex-shrink-0 ${table.color}`} />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium font-mono">{table.name}</p>
                <p className="text-slate-500 text-xs">{table.rows} records</p>
              </div>
              <ChevronRight className={`w-4 h-4 text-slate-600 transition-transform ${selected === table.name ? "rotate-90" : ""}`} />
            </button>
          ))}
        </div>

        {/* Table detail */}
        <div className="col-span-2">
          {!selectedTable ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center">
              <Database className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">Select a table to explore its schema</p>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-white font-bold font-mono">{selectedTable.name}</h2>
                  <p className="text-slate-400 text-sm">{selectedTable.description}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-lg bg-slate-800 ${selectedTable.color}`}>{selectedTable.rows} records</span>
              </div>

              <div className="mb-5">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Columns</h3>
                <div className="space-y-1">
                  {selectedTable.columns.map((col) => (
                    <div key={col.name} className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-slate-800 transition-colors">
                      {col.pk && <span className="text-yellow-400 text-xs">PK</span>}
                      <span className={`text-sm font-mono ${col.pk ? "text-yellow-300" : "text-white"}`}>{col.name}</span>
                      <span className="text-slate-500 text-xs">{col.type}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Relationships</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedTable.relations.map((rel) => (
                    <button key={rel} onClick={() => setSelected(rel)}
                      className="text-xs bg-slate-800 hover:bg-slate-700 text-blue-400 px-3 py-1 rounded-lg font-mono transition-colors">
                      → {rel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800">
                <Link href={`/operations/investigate?q=Show+me+data+from+the+${selectedTable.name}+table`}
                  className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300">
                  <Eye className="w-4 h-4" /> Investigate this table with AI
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
