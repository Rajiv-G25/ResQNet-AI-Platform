"use client";
import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertTriangle, MapPin, Clock, CheckCircle, Brain, ChevronLeft, User, Zap } from "lucide-react";
import { incidentTypeLabel, statusLabel, severityColor, statusColor, timeAgo, formatDateTime, cn } from "@/lib/utils";

function getToken() {
  if (typeof window !== "undefined") return localStorage.getItem("resqnet_token");
  return null;
}

interface TriageResult {
  priority: string;
  recommendedResponse: string;
  reason: string;
  confidence: number;
  details: {
    severity: string;
    riskLevel: string;
    availableResponders: number;
    hospitalOccupancy: number;
    zone?: string;
  };
}

export default function IncidentDetail() {
  const params = useParams();
  const router = useRouter();
  const [incident, setIncident] = useState<Record<string, unknown> | null>(null);
  const [deployments, setDeployments] = useState<Array<Record<string, unknown>>>([]);
  const [triage, setTriage] = useState<TriageResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [triageLoading, setTriageLoading] = useState(false);

  const load = useCallback(async () => {
    const token = getToken();
    try {
      const res = await fetch(`/api/operations/incidents/${params.id}`, {
        headers: { "Authorization": `Bearer ${token || ""}` },
      });
      if (res.ok) {
        const data = await res.json();
        setIncident(data.incident);
        setDeployments(data.deployments || []);
      }
    } catch {}
    setLoading(false);
  }, [params.id]);

  useEffect(() => { load(); }, [load]);

  async function runTriage() {
    if (!incident) return;
    setTriageLoading(true);
    const token = getToken();
    try {
      const res = await fetch(`/api/operations/reports/${(incident as Record<string, unknown>).incidentId}/triage`, {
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

  if (loading) return <div className="text-slate-500 py-12 text-center">Loading incident...</div>;
  if (!incident) return <div className="text-slate-500 py-12 text-center">Incident not found</div>;

  const location = incident.location as Record<string, unknown> | null;

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-white">{String(incident.incidentId)}</h1>
          <p className="text-slate-400 text-sm">{incidentTypeLabel(String(incident.type))}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Main incident info */}
        <div className="col-span-2 space-y-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-300 mb-4">Incident Summary</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-slate-500 text-xs">Type</p>
                <p className="text-white font-medium">{incidentTypeLabel(String(incident.type))}</p>
              </div>
              <div>
                <p className="text-slate-500 text-xs">Severity</p>
                <span className={cn("text-sm px-2 py-0.5 rounded-full border font-medium", severityColor(String(incident.severity)))}>
                  {String(incident.severity)}
                </span>
              </div>
              <div>
                <p className="text-slate-500 text-xs">Status</p>
                <span className={cn("text-sm px-2 py-0.5 rounded-full font-medium", statusColor(String(incident.status)))}>
                  {statusLabel(String(incident.status))}
                </span>
              </div>
              <div>
                <p className="text-slate-500 text-xs">Reported</p>
                <p className="text-white text-sm">{timeAgo(String(incident.reportedAt))}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500 text-xs">Description</p>
                <p className="text-slate-300 text-sm mt-1">{String(incident.description)}</p>
              </div>
            </div>
          </motion.div>

          {/* AI Triage */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-400" />
                AI Triage
              </h2>
              {!triage && (
                <button onClick={runTriage} disabled={triageLoading}
                  className="bg-purple-600 hover:bg-purple-700 text-white text-xs px-3 py-1.5 rounded-lg flex items-center gap-2 disabled:opacity-60 transition-colors">
                  <Zap className="w-3 h-3" />
                  {triageLoading ? "Analyzing..." : "Run AI Triage"}
                </button>
              )}
            </div>

            {!triage && !triageLoading && (
              <p className="text-slate-500 text-sm">Click "Run AI Triage" to analyze this incident.</p>
            )}

            {triageLoading && (
              <div className="flex items-center gap-3 text-slate-400 text-sm">
                <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                Analyzing incident data...
              </div>
            )}

            {triage && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className={cn("px-4 py-2 rounded-xl font-bold text-lg", {
                    "bg-red-500/20 text-red-400 border border-red-500/30": triage.priority === "CRITICAL",
                    "bg-orange-500/20 text-orange-400 border border-orange-500/30": triage.priority === "HIGH",
                    "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30": triage.priority === "MEDIUM",
                    "bg-green-500/20 text-green-400 border border-green-500/30": triage.priority === "LOW",
                  })}>
                    {triage.priority}
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs mb-1">AI RECOMMENDATION</p>
                    <p className="text-white font-semibold">{triage.recommendedResponse}</p>
                    <p className="text-slate-400 text-sm mt-1">{triage.reason}</p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: "Severity", value: triage.details.severity },
                    { label: "Zone Risk", value: triage.details.riskLevel },
                    { label: "Responders Available", value: triage.details.availableResponders },
                    { label: "Hospital Occupancy", value: `${triage.details.hospitalOccupancy}%` },
                  ].map((d) => (
                    <div key={d.label} className="bg-slate-800 rounded-lg p-2">
                      <p className="text-slate-500 text-xs">{d.label}</p>
                      <p className="text-white font-medium text-sm">{d.value}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                  Confidence: {triage.confidence}% · AI recommendation only — operator confirmation required
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Deployments */}
          {deployments.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-slate-300 mb-4">Deployed Teams</h2>
              <div className="space-y-3">
                {deployments.map((dep, i) => {
                  const responder = dep.responder as Record<string, unknown> | null;
                  return (
                    <div key={i} className="flex items-center gap-3 p-3 bg-slate-800 rounded-lg">
                      <User className="w-4 h-4 text-blue-400" />
                      <div>
                        <p className="text-white text-sm font-medium">{responder ? String(responder.name) : "Unknown"}</p>
                        <p className="text-slate-400 text-xs">{responder ? String(responder.teamType) : ""} · {String(dep.status)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <h2 className="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-2">
              <MapPin className="w-3 h-3" /> LOCATION
            </h2>
            {location ? (
              <div className="space-y-2">
                <p className="text-white font-medium">{location.zone as string}</p>
                <p className="text-slate-400 text-sm">{location.district as string}</p>
                <p className="text-slate-500 text-xs">{location.address as string}</p>
                <span className={cn("text-xs px-2 py-0.5 rounded-full", {
                  "bg-red-500/10 text-red-400": location.riskLevel === "CRITICAL",
                  "bg-orange-500/10 text-orange-400": location.riskLevel === "HIGH",
                  "bg-yellow-500/10 text-yellow-400": location.riskLevel === "MEDIUM",
                  "bg-green-500/10 text-green-400": location.riskLevel === "LOW",
                })}>
                  {String(location.riskLevel)} RISK
                </span>
              </div>
            ) : <p className="text-slate-500 text-sm">Location not available</p>}
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <h2 className="text-xs font-semibold text-slate-400 mb-3">TIMELINE</h2>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                <p className="text-slate-300 text-xs">Reported {timeAgo(String(incident.reportedAt))}</p>
              </div>
              {!!incident.resolvedAt && (
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                  <p className="text-slate-300 text-xs">Resolved {timeAgo(String(incident.resolvedAt))}</p>
                </div>
              )}
              {!!incident.responseTimeMinutes && (
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  <p className="text-slate-300 text-xs">Response: {String(incident.responseTimeMinutes)} min</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
