"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle, Clock, Activity, Building2, FileText, ArrowRight,
  TrendingUp, TrendingDown, Users, ChevronRight
} from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { incidentTypeLabel, statusLabel, timeAgo, cn } from "@/lib/utils";

function getToken() {
  if (typeof window !== "undefined") return localStorage.getItem("resqnet_token");
  return null;
}

interface DashboardData {
  kpis: {
    activeIncidents: number;
    criticalIncidents: number;
    avgResponseTime: number;
    hospitalOccupancy: number;
    responderAvailable: number;
    responderTotal: number;
  };
  incidentsByZone: Array<{ zone: string; count: number; critical: number; high: number }>;
  incidentTrend: Array<{ month: string; count: number }>;
  reportSummary: Array<{ status: string; count: number }>;
  recentReports: Array<{
    id: number; reportId: string; reportType: string; status: string; zone: string; createdAt: string;
  }>;
}

const ZONE_COLORS: Record<string, string> = {
  "Zone 7": "#ef4444",
  "Zone 8": "#f97316",
  "Zone 4": "#f59e0b",
  "Zone 2": "#3b82f6",
};

function KPICard({ title, value, unit, icon: Icon, color, sub }: {
  title: string; value: string | number; unit?: string; icon: React.ElementType;
  color: string; sub?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900 border border-slate-800 rounded-xl p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{title}</p>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="flex items-end gap-1">
        <span className="text-3xl font-bold text-white">{value}</span>
        {unit && <span className="text-slate-400 text-sm mb-1">{unit}</span>}
      </div>
      {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
    </motion.div>
  );
}

export default function OperationsDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(loadDashboard, 30000);
    return () => clearInterval(interval);
  }, []);

  async function loadDashboard() {
    const token = getToken();
    try {
      const res = await fetch("/api/operations/dashboard", {
        headers: { "Authorization": `Bearer ${token || ""}` },
      });
      if (res.ok) {
        const d = await res.json();
        setData(d);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  const reportCounts = data?.reportSummary?.reduce((acc: Record<string, number>, s) => {
    acc[s.status] = Number(s.count);
    return acc;
  }, {}) || {};

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-28 bg-slate-800 rounded-xl" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Command Overview</h1>
          <p className="text-slate-400 text-sm">Real-time emergency activity across all zones</p>
        </div>
        <Link href="/operations/investigate" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          AI Investigation <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Active Incidents" value={data?.kpis?.activeIncidents ?? "—"} icon={AlertTriangle} color="bg-red-500/10 text-red-400" sub="Currently responding" />
        <KPICard title="Critical Incidents" value={data?.kpis?.criticalIncidents ?? "—"} icon={AlertTriangle} color="bg-orange-500/10 text-orange-400" sub="Requiring immediate action" />
        <KPICard title="Avg Response Time" value={data?.kpis?.avgResponseTime ?? "—"} unit="min" icon={Clock} color="bg-blue-500/10 text-blue-400" sub="Across resolved incidents" />
        <KPICard title="Hospital Occupancy" value={data?.kpis?.hospitalOccupancy ?? "—"} unit="%" icon={Building2} color="bg-purple-500/10 text-purple-400" sub="Average across facilities" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Zone chart */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Risk by Zone</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={(data?.incidentsByZone || []).slice(0, 8).map(z => ({
              zone: (z.zone || "").replace("Zone ", "Z"),
              count: Number(z.count),
              critical: Number(z.critical),
            }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="zone" tick={{ fill: "#64748b", fontSize: 11 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", color: "#fff" }} />
              <Bar dataKey="count" name="Total" radius={4}>
                {(data?.incidentsByZone || []).slice(0, 8).map((entry, idx) => (
                  <Cell key={idx} fill={ZONE_COLORS[entry.zone] || "#3b82f6"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Trend chart */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Incident Trend</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={(data?.incidentTrend || []).map(t => ({ month: t.month, count: Number(t.count) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 10 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", color: "#fff" }} />
              <Line type="monotone" dataKey="count" name="Incidents" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Citizen Reports + Responders */}
      <div className="grid grid-cols-3 gap-4">
        {/* Citizen Report Summary */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" />
              Citizen Reports
            </h2>
            <Link href="/operations/incidents" className="text-blue-400 text-xs hover:text-blue-300 flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-3 mb-4">
            {[
              { label: "New", count: reportCounts["RECEIVED"] || 0, color: "text-blue-400 bg-blue-400/10" },
              { label: "Needs Review", count: reportCounts["VERIFIED"] || 0, color: "text-yellow-400 bg-yellow-400/10" },
              { label: "Active Response", count: (reportCounts["EN_ROUTE"] || 0) + (reportCounts["ON_SCENE"] || 0), color: "text-orange-400 bg-orange-400/10" },
              { label: "Resolved Today", count: reportCounts["RESOLVED"] || 0, color: "text-green-400 bg-green-400/10" },
            ].map(item => (
              <div key={item.label} className={`rounded-lg p-3 ${item.color}`}>
                <div className="text-2xl font-bold">{item.count}</div>
                <div className="text-xs mt-1 opacity-80">{item.label}</div>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            {(data?.recentReports || []).slice(0, 4).map((report) => (
              <Link key={report.id} href={`/operations/reports/${report.reportId}`}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-xs font-mono">{report.reportId}</span>
                    <span className="text-white text-xs font-medium">{incidentTypeLabel(report.reportType)}</span>
                  </div>
                  <div className="text-slate-500 text-xs">{report.zone} · {timeAgo(report.createdAt)}</div>
                </div>
                <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", {
                  "text-blue-400 bg-blue-400/10": report.status === "RECEIVED",
                  "text-yellow-400 bg-yellow-400/10": report.status === "VERIFIED",
                  "text-orange-400 bg-orange-400/10": report.status === "EN_ROUTE" || report.status === "ON_SCENE",
                  "text-green-400 bg-green-400/10": report.status === "RESOLVED",
                })}>
                  {statusLabel(report.status)}
                </span>
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </Link>
            ))}
          </div>
          <Link href="/operations/incidents" className="mt-3 flex items-center justify-center gap-2 text-blue-400 text-sm hover:text-blue-300 pt-2 border-t border-slate-800">
            VIEW ALL REPORTS <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        {/* Responder Status */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-green-400" />
            Responders
          </h2>
          <div className="text-center mb-4">
            <div className="text-3xl font-bold text-white">{data?.kpis?.responderAvailable || 0}</div>
            <div className="text-slate-400 text-xs">of {data?.kpis?.responderTotal || 0} available</div>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 mb-4">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{ width: `${Math.round(100 * (data?.kpis?.responderAvailable || 0) / Math.max(data?.kpis?.responderTotal || 1, 1))}%` }}
            />
          </div>
          <div className="space-y-2 text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Available</span>
              <span className="text-green-400 font-medium">{data?.kpis?.responderAvailable || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Deployed</span>
              <span className="text-orange-400 font-medium">{(data?.kpis?.responderTotal || 0) - (data?.kpis?.responderAvailable || 0)}</span>
            </div>
          </div>
          <div className="mt-4 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-red-400 text-xs font-medium">⚠ Zone 7 Alert</p>
            <p className="text-red-300 text-xs mt-0.5">Low responder availability</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
