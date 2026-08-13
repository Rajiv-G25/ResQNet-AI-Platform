"use client";
import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Send, Sparkles, CheckCircle, Clock, BarChart3, Map as MapIcon,
  Database, FileText, Eye, EyeOff, Save, Pin, ArrowRight, Loader2, AlertCircle
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

const FlowchartViewer = dynamic(() => import("@/components/FlowchartViewer"), { ssr: false });

const CHART_COLORS = ["#3b82f6", "#ef4444", "#f97316", "#22c55e", "#8b5cf6", "#ec4899", "#14b8a6", "#f59e0b"];

const SUGGESTED_QUESTIONS = [
  "Which zones currently have the highest emergency response burden and why?",
  "Which hospitals are nearing capacity?",
  "Show incident trends over the last six months.",
  "Why is Zone 7 high risk?",
  "What is the current responder availability by zone?",
  "Show the relationships between the database tables.",
  "Show how an emergency moves from reporting to resolution.",
];

function getToken() {
  if (typeof window !== "undefined") return localStorage.getItem("resqnet_token");
  return null;
}

interface InvestigationStep {
  name: string;
  status: "pending" | "running" | "complete" | "error";
  detail?: string;
}

interface ChartConfig {
  type: string;
  title: string;
  data: Array<Record<string, unknown>>;
  xKey: string;
  yKey: string;
  description?: string;
}

interface InvestigationResult {
  question: string;
  steps: InvestigationStep[];
  summary: {
    title: string;
    primaryFinding: string;
    risk: string;
    recordsAnalyzed: number;
    tablesUsed: string[];
  };
  metrics: Array<{ label: string; value: string | number; unit?: string }>;
  charts: ChartConfig[];
  riskSummary: Array<{ zone: string; risk: string; incidents: number; responderAvailability?: number }>;
  evidence: Array<{ table: string; rowCount: number; description: string; rows?: Array<Record<string, unknown>> }>;
  explanation: string;
  technicalDetails: {
    sql: string[];
    tablesUsed: string[];
    executionTime: number;
    toolCalls: string[];
  };
  flowchart?: {
    type: string;
    title: string;
    nodes: Array<Record<string, unknown>>;
    edges: Array<Record<string, unknown>>;
  };
  mapData?: Array<{ zone: string; latitude: number; longitude: number; risk: string; incidents: number }>;
}

function RenderChart({ chart }: { chart: ChartConfig }) {
  if (chart.type === "pie") {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie data={chart.data} dataKey={chart.yKey} nameKey={chart.xKey} cx="50%" cy="50%" outerRadius={80} label={true}>
            {chart.data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
          </Pie>
          <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", color: "#fff" }} />
        </PieChart>
      </ResponsiveContainer>
    );
  }
  if (chart.type === "line") {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chart.data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey={chart.xKey} tick={{ fill: "#64748b", fontSize: 11 }} />
          <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
          <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", color: "#fff" }} />
          <Line type="monotone" dataKey={chart.yKey} stroke="#3b82f6" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    );
  }
  if (chart.type === "scatter") {
    return (
      <ResponsiveContainer width="100%" height={220}>
        <ScatterChart>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey={chart.xKey} tick={{ fill: "#64748b", fontSize: 11 }} />
          <YAxis dataKey={chart.yKey} tick={{ fill: "#64748b", fontSize: 11 }} />
          <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", color: "#fff" }} />
          <Scatter data={chart.data} fill="#3b82f6" />
        </ScatterChart>
      </ResponsiveContainer>
    );
  }
  // Default: bar
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chart.data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey={chart.xKey} tick={{ fill: "#64748b", fontSize: 11 }} />
        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
        <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", color: "#fff" }} />
        <Bar dataKey={chart.yKey} radius={4}>
          {chart.data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function InvestigatePage() {
  const [question, setQuestion] = useState("");
  const [submittedQuestion, setSubmittedQuestion] = useState("");
  const [result, setResult] = useState<InvestigationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showTech, setShowTech] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = useCallback(async (q?: string) => {
    const finalQ = q || question;
    if (!finalQ.trim() || loading) return;
    setSubmittedQuestion(finalQ);
    setQuestion(finalQ);
    setLoading(true);
    setResult(null);
    setError("");
    setShowTech(false);
    setShowEvidence(false);

    const token = getToken();
    try {
      const res = await fetch("/api/operations/investigate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token || ""}`,
        },
        body: JSON.stringify({ question: finalQ }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Investigation failed");
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Investigation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [question, loading]);

  async function saveMission() {
    if (!result) return;
    const token = getToken();
    try {
      const res = await fetch("/api/operations/missions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token || ""}`,
        },
        body: JSON.stringify({
          title: result.summary.title,
          objective: result.summary.primaryFinding,
          question: result.question,
          resultJson: JSON.stringify(result),
          sqlUsed: result.technicalDetails.sql.join("\n\n"),
          tablesUsed: result.technicalDetails.tablesUsed.join(", "),
          executionTime: result.technicalDetails.executionTime,
          stepCount: result.steps.length,
          chartCount: result.charts.length,
        }),
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch {}
  }

  async function pinChart(chart: ChartConfig) {
    const token = getToken();
    try {
      const typeMap: Record<string, string> = { bar: "BAR", line: "LINE", pie: "PIE", scatter: "SCATTER" };
      await fetch("/api/operations/widgets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token || ""}`,
        },
        body: JSON.stringify({
          title: chart.title,
          widgetType: typeMap[chart.type] || "BAR",
          configuration: JSON.stringify(chart),
        }),
      });
    } catch {}
  }

  const riskBadgeColor = (risk: string) => {
    switch (risk) {
      case "CRITICAL": return "bg-red-500/20 text-red-400 border border-red-500/30";
      case "HIGH": return "bg-orange-500/20 text-orange-400 border border-orange-500/30";
      case "MEDIUM": return "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30";
      default: return "bg-green-500/20 text-green-400 border border-green-500/30";
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-400" />
          AI Investigation
        </h1>
        <p className="text-slate-400 text-sm">Ask complex questions about your emergency data.</p>
      </div>

      {/* Input */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex gap-3">
          <textarea
            ref={inputRef}
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
            placeholder="Ask ResQNet about your emergency data..."
            rows={2}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
          />
          <button
            onClick={() => handleSubmit()}
            disabled={!question.trim() || loading}
            className="bg-purple-600 hover:bg-purple-700 text-white px-5 rounded-xl flex items-center gap-2 font-medium disabled:opacity-50 transition-colors self-stretch"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>

        {/* Suggestions */}
        <div className="mt-3">
          <p className="text-xs text-slate-500 mb-2">Suggested questions:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q, i) => (
              <button key={i} onClick={() => { setQuestion(q); handleSubmit(q); }}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg transition-colors text-left">
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* User question display */}
      {submittedQuestion && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-0.5">
              YOU
            </div>
            <div className="bg-slate-800 rounded-xl px-4 py-3 text-white text-sm leading-relaxed">
              "{submittedQuestion}"
            </div>
          </div>
        </motion.div>
      )}

      {/* Loading state */}
      {loading && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Brain className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex-1">
              <div className="flex items-center gap-3 mb-4">
                <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                <span className="text-white font-medium text-sm">ResQNet AI</span>
                <span className="text-slate-400 text-sm">Investigating...</span>
              </div>
              <div className="space-y-2">
                {["Understand", "Discover", "Plan", "Query", "Analyze", "Visualize", "Explain"].map((step, i) => (
                  <div key={step} className={cn("flex items-center gap-2 text-xs transition-all", i === 0 ? "text-purple-400" : "text-slate-600")}>
                    <div className={cn("w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0",
                      i === 0 ? "border-purple-400" : "border-slate-700")}>
                      {i === 0 && <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />}
                    </div>
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Error */}
      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 border border-red-400/20 px-4 py-3 rounded-xl">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </motion.div>
      )}

      {/* Result */}
      {result && !loading && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          {/* AI label + steps trace */}
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Brain className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="flex-1 space-y-4">
              {/* Trace */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span className="text-white font-semibold text-sm">ResQNet AI</span>
                  </div>
                  <span className="text-green-400 text-xs font-medium">INVESTIGATION COMPLETE</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {result.steps.map((step, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs">
                      <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-slate-300">{step.name}</span>
                      {step.detail && <span className="text-slate-500">· {step.detail}</span>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary banner */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-1">PRIMARY FINDING</p>
                  <p className="text-2xl font-bold text-white">{result.summary.primaryFinding}</p>
                  <span className={cn("inline-block mt-2 text-xs px-3 py-1 rounded-full font-semibold", riskBadgeColor(result.summary.risk))}>
                    {result.summary.risk} RESPONSE BURDEN
                  </span>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-2">ANALYSIS SCOPE</p>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Records</span>
                      <span className="text-white font-bold">{result.summary.recordsAnalyzed.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Tables</span>
                      <span className="text-white font-bold">{result.summary.tablesUsed.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Queries</span>
                      <span className="text-white font-bold">{result.technicalDetails.sql.length}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Metrics */}
              {result.metrics.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">KEY METRICS</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {result.metrics.map((m, i) => (
                      <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                        <p className="text-xs text-slate-500 mb-1">{m.label}</p>
                        <div className="flex items-end gap-1">
                          <span className="text-2xl font-bold text-white">{m.value}</span>
                          {m.unit && <span className="text-slate-400 text-sm mb-0.5">{m.unit}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Charts */}
              {result.charts.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">VISUALIZATION</h3>
                  {result.charts.map((chart, i) => (
                    <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="text-white font-semibold text-sm">{chart.title}</h4>
                          {chart.description && <p className="text-slate-500 text-xs mt-0.5">{chart.description}</p>}
                        </div>
                        <button onClick={() => pinChart(chart)}
                          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors">
                          <Pin className="w-3 h-3" /> Pin to Dashboard
                        </button>
                      </div>
                      <RenderChart chart={chart} />
                    </div>
                  ))}
                </div>
              )}

              {/* Flowchart */}
              {result.flowchart && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                    {result.flowchart.type === "er" ? "ER DIAGRAM" : "PROCESS FLOW"}
                  </h3>
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                    <h4 className="text-white font-semibold text-sm mb-4">{result.flowchart.title}</h4>
                    <FlowchartViewer nodes={result.flowchart.nodes as Array<{ id: string; position: { x: number; y: number }; data: { label: string }; style?: Record<string, unknown> }>} edges={result.flowchart.edges as Array<{ id: string; source: string; target: string; label?: string; animated?: boolean }>} />
                  </div>
                </div>
              )}

              {/* Risk Summary */}
              {result.riskSummary.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">ZONE RISK SUMMARY</h3>
                  <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="grid grid-cols-4 gap-4 px-4 py-2.5 border-b border-slate-800 text-xs font-medium text-slate-500 uppercase">
                      <span>Zone</span><span>Risk</span><span>Active Incidents</span><span>Responders</span>
                    </div>
                    {result.riskSummary.map((r, i) => (
                      <div key={i} className="grid grid-cols-4 gap-4 px-4 py-3 border-b border-slate-800/50 last:border-0">
                        <span className="text-white text-sm font-medium">{r.zone}</span>
                        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium w-fit", riskBadgeColor(r.risk))}>{r.risk}</span>
                        <span className="text-slate-300 text-sm">{r.incidents}</span>
                        <span className="text-slate-300 text-sm">{r.responderAvailability !== undefined ? `${r.responderAvailability}%` : "—"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Evidence */}
              <div>
                <button onClick={() => setShowEvidence(!showEvidence)}
                  className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 hover:text-white transition-colors">
                  <Database className="w-3.5 h-3.5" />
                  EVIDENCE ({result.evidence.length} tables)
                  {showEvidence ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                </button>
                {showEvidence && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                    {result.evidence.map((ev, i) => (
                      <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Database className="w-3.5 h-3.5 text-blue-400" />
                            <span className="text-white text-sm font-mono font-semibold">{ev.table}</span>
                          </div>
                          <span className="text-slate-400 text-xs">{ev.rowCount} records</span>
                        </div>
                        <p className="text-slate-400 text-xs">{ev.description}</p>
                        {ev.rows && ev.rows.length > 0 && (
                          <div className="mt-3 overflow-x-auto">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="border-b border-slate-800">
                                  {Object.keys(ev.rows[0]).slice(0, 6).map(k => (
                                    <th key={k} className="text-slate-500 font-medium text-left py-1.5 pr-4">{k}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {ev.rows.slice(0, 3).map((row, j) => (
                                  <tr key={j} className="border-b border-slate-800/50">
                                    {Object.values(row).slice(0, 6).map((v, k) => (
                                      <td key={k} className="text-slate-300 py-1.5 pr-4 truncate max-w-[120px]">{String(v)}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>

              {/* Explanation */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  AI EXPLANATION
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{result.explanation}</p>
              </div>

              {/* Technical Details */}
              <div>
                <button onClick={() => setShowTech(!showTech)}
                  className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 mb-3">
                  {showTech ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {showTech ? "Hide" : "View"} Technical Details
                </button>
                {showTech && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500 mb-2">TOOL CALLS</p>
                      <div className="flex flex-wrap gap-2">
                        {result.technicalDetails.toolCalls.map((t, i) => (
                          <span key={i} className="text-xs bg-purple-500/10 border border-purple-500/20 text-purple-400 px-2 py-1 rounded-lg font-mono">{t}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500 mb-2">TABLES USED</p>
                      <div className="flex flex-wrap gap-2">
                        {result.technicalDetails.tablesUsed.map((t, i) => (
                          <span key={i} className="text-xs bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-1 rounded-lg font-mono">{t}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500 mb-2">GENERATED SQL</p>
                      {result.technicalDetails.sql.map((sql, i) => (
                        <pre key={i} className="text-xs text-green-400 bg-slate-950 p-3 rounded-lg overflow-x-auto mb-2 font-mono leading-relaxed">{sql}</pre>
                      ))}
                    </div>
                    <div className="flex gap-4 text-xs text-slate-400">
                      <span>Execution: {result.technicalDetails.executionTime}ms</span>
                      <span>Queries: {result.technicalDetails.sql.length}</span>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-800">
                <button onClick={saveMission}
                  className={cn("flex items-center gap-2 text-sm px-4 py-2 rounded-lg font-medium transition-colors",
                    saveSuccess ? "bg-green-600 text-white" : "bg-slate-800 hover:bg-slate-700 text-white")}>
                  <Save className="w-4 h-4" />
                  {saveSuccess ? "Mission Saved!" : "Save Mission"}
                </button>
                <a href="/operations/missions" className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg font-medium bg-slate-800 hover:bg-slate-700 text-white transition-colors">
                  <FileText className="w-4 h-4" />
                  View Missions
                </a>
                <a href="/operations/dashboard" className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg font-medium bg-slate-800 hover:bg-slate-700 text-white transition-colors">
                  <BarChart3 className="w-4 h-4" />
                  Dashboard
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
