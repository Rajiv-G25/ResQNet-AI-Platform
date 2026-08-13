"use client";
import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ChevronLeft, Brain, Zap, CheckCircle, Clock, User, Phone,
  MapPin, AlertTriangle, FileText, ArrowRight
} from "lucide-react";
import {
  incidentTypeLabel, statusLabel, severityColor, statusColor, timeAgo, cn
} from "@/lib/utils";

function getToken() {
  if (typeof window !== "undefined") return localStorage.getItem("resqnet_token");
  return null;
}

const STATUS_OPTIONS = [
  "RECEIVED", "VERIFIED", "RESPONSE_ASSIGNED", "DISPATCHED",
  "EN_ROUTE", "ON_SCENE", "BEING_MANAGED", "RESOLVED"
] as const;

const PUBLIC_MSGS: Record<string, string> = {
  RECEIVED: "Your report has been received. Our team is reviewing it.",
  VERIFIED: "Your incident has been verified by our team. A response is being arranged.",
  RESPONSE_ASSIGNED: "A response team has been assigned to your incident.",
  DISPATCHED: "Emergency responders have been dispatched to your location.",
  EN_ROUTE: "Your emergency response team is currently on the way.",
  ON_SCENE: "Emergency responders are now on scene.",
  BEING_MANAGED: "The situation is being actively managed by our team.",
  RESOLVED: "Your incident has been resolved. Thank you for reporting.",
};

interface TriageResult {
  priority: string;
  recommendedResponse: string;
  reason: string;
  confidence: number;
  details: Record<string, unknown>;
}

export default function ReportDetail() {
  const params = useParams();
  const router = useRouter();
  const [report, setReport] = useState<Record<string, unknown> | null>(null);
  const [timeline, setTimeline] = useState<Array<Record<string, unknown>>>([]);
  const [triage, setTriage] = useState<TriageResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [triageLoading, setTriageLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [publicMsg, setPublicMsg] = useState("");
  const [showUpdateForm, setShowUpdateForm] = useState(false);

  const load = useCallback(async () => {
    const token = getToken();
    try {
      const res = await fetch(`/api/operations/reports/${params.id}`, {
        headers: { "Authorization": `Bearer ${token || ""}` },
      });
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setTimeline(data.timeline || []);
        setNewStatus(String(data.report?.status || ""));
      }
    } catch {}
    setLoading(false);
  }, [params.id]);

  useEffect(() => { load(); }, [load]);

  async function runTriage() {
    if (!report) return;
    setTriageLoading(true);
    const token = getToken();
    try {
      const res = await fetch(`/api/operations/reports/${params.id}/triage`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token || ""}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTriage(data.triage);
      }
    } catch {}
    setTriageLoading(false);
  }

  async function updateStatus() {
    setUpdateLoading(true);
    const token = getToken();
    try {
      const res = await fetch(`/api/operations/reports/${params.id}/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token || ""}`,
        },
        body: JSON.stringify({
          status: newStatus,
          publicMessage: publicMsg || PUBLIC_MSGS[newStatus] || "Status updated.",
        }),
      });
      if (res.ok) {
        await load();
        setShowUpdateForm(false);
        setPublicMsg("");
      }
    } catch {}
    setUpdateLoading(false);
  }

  if (loading) return <div className="text-slate-500 py-12 text-center">Loading...</div>;
  if (!report) return <div className="text-slate-500 py-12 text-center">Report not found</div>;

  const citizen = report.citizen as Record<string, unknown> | null;

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-white">{String(report.reportId)}</h1>
          <p className="text-slate-400 text-sm">{incidentTypeLabel(String(report.reportType))} · {String(report.zone || "Unknown Zone")}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className={cn("text-sm px-3 py-1 rounded-full font-medium", statusColor(String(report.status)))}>
            {statusLabel(String(report.status))}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 space-y-4">
          {/* Citizen Report */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" />
              Citizen Report
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-slate-500 text-xs">Incident Type</p>
                <p className="text-white font-medium">{incidentTypeLabel(String(report.reportType))}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs">Citizen Severity</p>
                <span className={cn("text-sm px-2 py-0.5 rounded-full border font-medium", severityColor(String(report.citizenSeverity || "LOW")))}>
                  {String(report.citizenSeverity || "Not specified")}
                </span>
              </div>
              <div>
                <p className="text-slate-500 text-xs">Zone</p>
                <p className="text-white">{String(report.zone || "Unknown")}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs">Reported</p>
                <p className="text-white text-sm">{timeAgo(String(report.createdAt))}</p>
              </div>
            </div>
            <div>
              <p className="text-slate-500 text-xs mb-1">Description</p>
              <p className="text-slate-300 text-sm leading-relaxed">{String(report.description)}</p>
            </div>
          </motion.div>

          {/* AI Triage */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-400" />
                AI Triage Assessment
              </h2>
              {!triage && (
                <button onClick={runTriage} disabled={triageLoading}
                  className="bg-purple-600 hover:bg-purple-700 text-white text-xs px-3 py-1.5 rounded-lg flex items-center gap-2 disabled:opacity-60">
                  <Zap className="w-3 h-3" />
                  {triageLoading ? "Analyzing..." : "Run AI Triage"}
                </button>
              )}
            </div>

            {!triage && !triageLoading && (
              <p className="text-slate-500 text-sm">Click "Run AI Triage" to analyze this incident with AI.</p>
            )}

            {triageLoading && (
              <div className="flex items-center gap-3 text-slate-400 text-sm">
                <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                Analyzing incident data, responder availability, and hospital capacity...
              </div>
            )}

            {triage && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className={cn("px-4 py-3 rounded-xl font-bold text-xl text-center min-w-[80px]", {
                    "bg-red-500/20 text-red-400 border border-red-500/30": triage.priority === "CRITICAL",
                    "bg-orange-500/20 text-orange-400 border border-orange-500/30": triage.priority === "HIGH",
                    "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30": triage.priority === "MEDIUM",
                    "bg-green-500/20 text-green-400 border border-green-500/30": triage.priority === "LOW",
                  })}>
                    <div className="text-xs font-medium opacity-70 mb-1">Priority</div>
                    {triage.priority}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-purple-400 font-medium mb-1">AI RECOMMENDATION</p>
                    <p className="text-white font-semibold text-sm">{triage.recommendedResponse}</p>
                    <p className="text-slate-400 text-sm mt-2">{triage.reason}</p>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(triage.details).map(([k, v]) => (
                    <div key={k} className="bg-slate-800 rounded-lg p-2">
                      <p className="text-slate-500 text-xs capitalize">{k.replace(/([A-Z])/g, ' $1').trim()}</p>
                      <p className="text-white text-sm font-medium">{typeof v === "number" && k.includes("Occupancy") ? `${v}%` : `${v}`}</p>
                    </div>
                  ))}
                </div>
                <div className="text-xs text-slate-500">Confidence: {triage.confidence}% · AI recommendation requires operator confirmation</div>
              </motion.div>
            )}
          </motion.div>

          {/* Status Management */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300">Response Management</h2>
              <button onClick={() => setShowUpdateForm(!showUpdateForm)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded-lg transition-colors">
                Update Status
              </button>
            </div>

            {showUpdateForm && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-3 mb-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">New Status</label>
                  <select value={newStatus} onChange={e => { setNewStatus(e.target.value); setPublicMsg(PUBLIC_MSGS[e.target.value] || ""); }}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500">
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Public Message</label>
                  <textarea value={publicMsg} onChange={e => setPublicMsg(e.target.value)} rows={2}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none" />
                </div>
                <div className="flex gap-2">
                  <button onClick={updateStatus} disabled={updateLoading}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
                    {updateLoading ? "Updating..." : "Confirm Update"}
                  </button>
                  <button onClick={() => setShowUpdateForm(false)} className="text-slate-400 hover:text-white px-4 py-2 text-sm">
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-4 gap-2">
              {["Verify", "Assign", "Dispatch", "En Route", "On Scene", "Resolve"].map((action, i) => {
                const statuses = ["VERIFIED", "RESPONSE_ASSIGNED", "DISPATCHED", "EN_ROUTE", "ON_SCENE", "RESOLVED"];
                return (
                  <button key={action} onClick={() => {
                    setNewStatus(statuses[i]);
                    setPublicMsg(PUBLIC_MSGS[statuses[i]]);
                    setShowUpdateForm(true);
                  }}
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2 py-2 rounded-lg transition-colors text-center">
                    {action}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Citizen */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <h2 className="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-2">
              <User className="w-3 h-3" /> CITIZEN
            </h2>
            <p className="text-white font-medium">{String(citizen?.name || "Unknown")}</p>
            <p className="text-slate-400 text-sm">{String(citizen?.email || "")}</p>
            {!!citizen?.phone && <p className="text-slate-400 text-sm">{String(citizen.phone)}</p>}
          </motion.div>

          {/* Timeline */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <h2 className="text-xs font-semibold text-slate-400 mb-3">TIMELINE</h2>
            <div className="space-y-3">
              {timeline.map((update, i) => (
                <div key={i} className="flex gap-2">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-blue-400 mt-1 flex-shrink-0" />
                    {i < timeline.length - 1 && <div className="w-0.5 flex-1 bg-slate-700 mt-1" />}
                  </div>
                  <div className="flex-1 pb-2">
                    <p className="text-white text-xs font-medium">{statusLabel(String(update.status))}</p>
                    <p className="text-slate-400 text-xs mt-0.5">{String(update.publicMessage)}</p>
                    <p className="text-slate-600 text-xs">{timeAgo(String(update.createdAt))}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
