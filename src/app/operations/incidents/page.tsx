"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertTriangle, Search, Filter, ChevronRight, Clock } from "lucide-react";
import { incidentTypeLabel, statusLabel, severityColor, statusColor, timeAgo, cn } from "@/lib/utils";

function getToken() {
  if (typeof window !== "undefined") return localStorage.getItem("resqnet_token");
  return null;
}

interface Incident {
  id: number;
  incidentId: string;
  type: string;
  severity: string;
  status: string;
  description: string;
  reportedAt: string;
  location: { zone: string; district: string; riskLevel: string } | null;
}

const FILTERS = ["ALL", "CRITICAL", "NEW", "ACTIVE", "RESOLVED"];

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const loadIncidents = useCallback(async () => {
    const token = getToken();
    try {
      const res = await fetch(`/api/operations/incidents?filter=${filter}`, {
        headers: { "Authorization": `Bearer ${token || ""}` },
      });
      if (res.ok) {
        const data = await res.json();
        setIncidents(data.incidents || []);
      }
    } catch {}
    setLoading(false);
  }, [filter]);

  useEffect(() => { loadIncidents(); }, [loadIncidents]);

  const filtered = incidents.filter(i =>
    search === "" ||
    i.incidentId.toLowerCase().includes(search.toLowerCase()) ||
    i.type.toLowerCase().includes(search.toLowerCase()) ||
    (i.location?.zone || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Incidents</h1>
          <p className="text-slate-400 text-sm">{filtered.length} incidents</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                filter === f ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-400 hover:text-white")}>
              {f === "ALL" ? "All" : f === "NEW" ? "New" : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <div className="flex-1 relative max-w-xs">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search incidents..."
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="grid grid-cols-[auto_1fr_1fr_auto_auto_auto] gap-4 px-4 py-3 border-b border-slate-800 text-xs font-medium text-slate-500 uppercase tracking-wider">
          <span>ID</span>
          <span>Type</span>
          <span>Zone</span>
          <span>Severity</span>
          <span>Status</span>
          <span>Time</span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-500">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-500">No incidents found</div>
        ) : (
          <div className="divide-y divide-slate-800/50">
            {filtered.map((incident) => (
              <Link key={incident.id} href={`/operations/incidents/${incident.id}`}
                className="grid grid-cols-[auto_1fr_1fr_auto_auto_auto] gap-4 px-4 py-3.5 hover:bg-slate-800/50 transition-colors items-center">
                <span className="text-slate-400 text-xs font-mono">{incident.incidentId}</span>
                <div>
                  <p className="text-white text-sm font-medium">{incidentTypeLabel(incident.type)}</p>
                  <p className="text-slate-500 text-xs truncate max-w-[160px]">{incident.description}</p>
                </div>
                <div>
                  <p className="text-slate-300 text-sm">{incident.location?.zone || "Unknown"}</p>
                  <p className="text-slate-500 text-xs">{incident.location?.district}</p>
                </div>
                <span className={cn("text-xs px-2 py-0.5 rounded-full border font-medium", severityColor(incident.severity))}>
                  {incident.severity}
                </span>
                <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", statusColor(incident.status))}>
                  {statusLabel(incident.status)}
                </span>
                <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                  <Clock className="w-3 h-3" />
                  {timeAgo(incident.reportedAt)}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
