"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { LayoutDashboard, Trash2, Pin } from "lucide-react";
import { timeAgo } from "@/lib/utils";

function getToken() {
  if (typeof window !== "undefined") return localStorage.getItem("resqnet_token");
  return null;
}

interface Widget {
  id: number;
  title: string;
  widgetType: string;
  configuration: string;
  createdAt: string;
}

const COLORS = ["#3b82f6", "#ef4444", "#f97316", "#22c55e", "#8b5cf6", "#ec4899"];

function RenderWidget({ widget }: { widget: Widget }) {
  let config: Record<string, unknown> = {};
  try { config = JSON.parse(widget.configuration); } catch {}

  const data = (config.data || []) as Array<Record<string, unknown>>;
  const xKey = String(config.xKey || "name");
  const yKey = String(config.yKey || "value");

  if (widget.widgetType === "PIE") {
    return (
      <ResponsiveContainer width="100%" height={180}>
        <PieChart>
          <Pie data={data} dataKey={yKey} nameKey={xKey} cx="50%" cy="50%" outerRadius={70}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", color: "#fff", borderRadius: "8px" }} />
        </PieChart>
      </ResponsiveContainer>
    );
  }
  if (widget.widgetType === "LINE") {
    return (
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey={xKey} tick={{ fill: "#64748b", fontSize: 10 }} />
          <YAxis tick={{ fill: "#64748b", fontSize: 10 }} />
          <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", color: "#fff", borderRadius: "8px" }} />
          <Line type="monotone" dataKey={yKey} stroke="#3b82f6" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey={xKey} tick={{ fill: "#64748b", fontSize: 10 }} />
        <YAxis tick={{ fill: "#64748b", fontSize: 10 }} />
        <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", color: "#fff", borderRadius: "8px" }} />
        <Bar dataKey={yKey} radius={3}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function DashboardPage() {
  const [widgets, setWidgets] = useState<Widget[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadWidgets(); }, []);

  async function loadWidgets() {
    const token = getToken();
    try {
      const res = await fetch("/api/operations/widgets", {
        headers: { "Authorization": `Bearer ${token || ""}` },
      });
      if (res.ok) {
        const data = await res.json();
        setWidgets(data.widgets || []);
      }
    } catch {}
    setLoading(false);
  }

  async function deleteWidget(id: number) {
    const token = getToken();
    try {
      await fetch(`/api/operations/widgets/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token || ""}` },
      });
      setWidgets(prev => prev.filter(w => w.id !== id));
    } catch {}
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <LayoutDashboard className="w-5 h-5 text-blue-400" />
          Custom Dashboard
        </h1>
        <p className="text-slate-400 text-sm">Charts and metrics pinned from AI investigations</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading widgets...</div>
      ) : widgets.length === 0 ? (
        <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-xl">
          <Pin className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 mb-2">No pinned charts yet</p>
          <p className="text-slate-500 text-sm">Run an AI investigation and pin charts to your dashboard</p>
          <a href="/operations/investigate" className="text-blue-400 text-sm font-medium mt-3 block">
            → Go to AI Investigation
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {widgets.map((widget) => (
            <motion.div key={widget.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold text-sm">{widget.title}</h3>
                <button onClick={() => deleteWidget(widget.id)} className="text-slate-600 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <RenderWidget widget={widget} />
              <p className="text-slate-600 text-xs mt-3">Pinned {timeAgo(widget.createdAt)}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
