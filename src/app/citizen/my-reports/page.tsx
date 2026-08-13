"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, FileText, Clock, CheckCircle, AlertCircle, RefreshCw, ChevronRight } from "lucide-react";
import { incidentTypeLabel, statusLabel, timeAgo, cn } from "@/lib/utils";

function getToken() {
  if (typeof window !== "undefined") return localStorage.getItem("resqnet_token");
  return null;
}

const STATUS_STEPS = ["RECEIVED", "VERIFIED", "RESPONSE_ASSIGNED", "EN_ROUTE", "ON_SCENE", "RESOLVED"];

const STATUS_ICONS: Record<string, React.ElementType> = {
  RECEIVED: Clock,
  VERIFIED: CheckCircle,
  RESPONSE_ASSIGNED: FileText,
  EN_ROUTE: RefreshCw,
  ON_SCENE: AlertCircle,
  RESOLVED: CheckCircle,
};

interface Report {
  id: number;
  reportId: string;
  reportType: string;
  status: string;
  zone: string;
  description: string;
  createdAt: string;
}

interface TimelineEntry {
  id: number;
  status: string;
  publicMessage: string;
  createdAt: string;
}

interface DetailedReport extends Report {
  timeline: TimelineEntry[];
}

export default function MyReports() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchId, setSearchId] = useState("");
  const [selectedReport, setSelectedReport] = useState<DetailedReport | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports() {
    const token = getToken();
    if (!token) {
      router.push("/citizen/login");
      return;
    }
    try {
      const res = await fetch("/api/citizen/reports", {
        headers: { "Authorization": `Bearer ${token}` },
      });
      if (res.status === 401) { router.push("/citizen/login"); return; }
      const data = await res.json();
      setReports(data.reports || []);
    } catch {
      setError("Failed to load reports");
    } finally {
      setLoading(false);
    }
  }

  async function trackReport(id: string) {
    const token = getToken();
    if (!token) { router.push("/citizen/login"); return; }
    setTrackLoading(true);
    try {
      const res = await fetch(`/api/citizen/reports/${encodeURIComponent(id)}`, {
        headers: { "Authorization": `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Not found");
      setSelectedReport({ ...data.report, timeline: data.timeline });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Report not found");
    } finally {
      setTrackLoading(false);
    }
  }

  const currentStepIdx = selectedReport
    ? STATUS_STEPS.findIndex(s => s === selectedReport.status)
    : -1;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-slate-900">My Reports</h1>

      {/* Search by ID */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <p className="text-sm font-medium text-slate-700 mb-3">Track a Report by ID</p>
        <div className="flex gap-2">
          <input
            value={searchId}
            onChange={e => { setSearchId(e.target.value); setError(""); }}
            placeholder="RQ-2026-000847"
            className="flex-1 px-3 py-2.5 rounded-lg border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          />
          <button onClick={() => trackReport(searchId)} disabled={!searchId || trackLoading}
            className="bg-red-500 text-white px-4 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50">
            <Search className="w-4 h-4" />
          </button>
        </div>
        {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
      </div>

      {/* Selected Report Detail */}
      {selectedReport && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="bg-slate-900 px-4 py-3 flex justify-between items-center">
            <div>
              <p className="text-white font-bold text-sm">{selectedReport.reportId}</p>
              <p className="text-slate-400 text-xs">{incidentTypeLabel(selectedReport.reportType)}</p>
            </div>
            <button onClick={() => setSelectedReport(null)} className="text-slate-400 hover:text-white text-xs">✕ Close</button>
          </div>

          {/* Current status */}
          <div className="p-4 border-b border-slate-100">
            <p className="text-xs text-slate-500 mb-1">CURRENT STATUS</p>
            <p className="text-lg font-bold text-slate-900">{statusLabel(selectedReport.status)}</p>
          </div>

          {/* Timeline progress */}
          <div className="p-4 border-b border-slate-100">
            <p className="text-xs font-medium text-slate-500 mb-4">RESPONSE TIMELINE</p>
            <div className="space-y-3">
              {STATUS_STEPS.map((step, idx) => {
                const isComplete = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                const Icon = STATUS_ICONS[step];
                return (
                  <div key={step} className="flex items-center gap-3">
                    <div className={cn("w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0",
                      isComplete ? "bg-green-500" : "bg-slate-200")}>
                      {isComplete
                        ? <CheckCircle className="w-3.5 h-3.5 text-white" />
                        : <div className="w-2 h-2 rounded-full bg-slate-400" />}
                    </div>
                    <div className={cn("flex-1", isCurrent ? "text-slate-900 font-semibold" : isComplete ? "text-slate-700" : "text-slate-400")}>
                      <p className="text-sm">{statusLabel(step)}</p>
                    </div>
                    {isCurrent && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Active</span>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Latest update */}
          {selectedReport.timeline.length > 0 && (
            <div className="p-4">
              <p className="text-xs font-medium text-slate-500 mb-2">LATEST UPDATE</p>
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                <p className="text-blue-800 text-sm">
                  {selectedReport.timeline[selectedReport.timeline.length - 1]?.publicMessage}
                </p>
                <p className="text-blue-400 text-xs mt-1">
                  {timeAgo(selectedReport.timeline[selectedReport.timeline.length - 1]?.createdAt)}
                </p>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Reports list */}
      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading your reports...</div>
      ) : reports.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No reports yet</p>
          <a href="/citizen/report" className="text-red-500 text-sm font-medium mt-2 block">Submit your first report</a>
        </div>
      ) : (
        <div>
          <h2 className="text-sm font-medium text-slate-500 mb-3">YOUR RECENT REPORTS</h2>
          <div className="space-y-2">
            {reports.map((report) => (
              <button key={report.id} onClick={() => trackReport(report.reportId)}
                className="w-full bg-white border border-slate-200 rounded-xl p-4 text-left hover:border-slate-300 transition-colors flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-slate-900 font-mono text-xs font-semibold">{report.reportId}</span>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", {
                      "bg-green-100 text-green-700": report.status === "RESOLVED",
                      "bg-yellow-100 text-yellow-700": report.status === "EN_ROUTE",
                      "bg-blue-100 text-blue-700": report.status === "RECEIVED" || report.status === "VERIFIED",
                      "bg-orange-100 text-orange-700": report.status === "ON_SCENE",
                    })}>
                      {statusLabel(report.status)}
                    </span>
                  </div>
                  <p className="text-slate-900 text-sm font-medium">{incidentTypeLabel(report.reportType)}</p>
                  <p className="text-slate-400 text-xs">{report.zone} · {timeAgo(report.createdAt)}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
