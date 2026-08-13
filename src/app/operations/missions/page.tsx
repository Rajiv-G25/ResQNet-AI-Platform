"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Target, Brain, Trash2, ArrowRight, Clock, BarChart3, Database } from "lucide-react";
import { timeAgo, cn } from "@/lib/utils";

function getToken() {
  if (typeof window !== "undefined") return localStorage.getItem("resqnet_token");
  return null;
}

interface Mission {
  id: number;
  title: string;
  objective: string | null;
  question: string;
  status: string;
  stepCount: number;
  chartCount: number;
  tablesUsed: string | null;
  executionTime: number | null;
  createdAt: string;
}

export default function MissionsPage() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadMissions(); }, []);

  async function loadMissions() {
    const token = getToken();
    try {
      const res = await fetch("/api/operations/missions", {
        headers: { "Authorization": `Bearer ${token || ""}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMissions(data.missions || []);
      }
    } catch {}
    setLoading(false);
  }

  async function deleteMission(id: number) {
    const token = getToken();
    try {
      await fetch(`/api/operations/missions/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token || ""}` },
      });
      setMissions(prev => prev.filter(m => m.id !== id));
    } catch {}
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-400" />
            Missions
          </h1>
          <p className="text-slate-400 text-sm">Saved AI investigations</p>
        </div>
        <Link href="/operations/investigate" className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
          <Brain className="w-4 h-4" /> New Investigation
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading missions...</div>
      ) : missions.length === 0 ? (
        <div className="text-center py-16 bg-slate-900 border border-slate-800 rounded-xl">
          <Target className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 mb-2">No saved missions yet</p>
          <p className="text-slate-500 text-sm mb-4">Run an AI investigation and save it as a mission</p>
          <Link href="/operations/investigate" className="text-purple-400 hover:text-purple-300 text-sm font-medium flex items-center gap-1 justify-center">
            Start an Investigation <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {missions.map((mission) => (
            <motion.div key={mission.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="w-8 h-8 bg-purple-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Target className="w-4 h-4 text-purple-400" />
                </div>
                <button onClick={() => deleteMission(mission.id)}
                  className="text-slate-600 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <h2 className="text-white font-semibold mb-1">{mission.title}</h2>
              {mission.objective && <p className="text-slate-400 text-sm mb-2">{mission.objective}</p>}
              <p className="text-slate-500 text-xs mb-4 italic">"{mission.question}"</p>

              <div className="flex flex-wrap gap-3 mb-4">
                {[
                  { icon: Database, value: mission.tablesUsed?.split(",").length || 0, label: "tables" },
                  { icon: BarChart3, value: mission.chartCount, label: "charts" },
                  { icon: Brain, value: mission.stepCount, label: "steps" },
                ].map((stat, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-xs text-slate-400">
                    <stat.icon className="w-3 h-3" />
                    <span className="text-white font-medium">{stat.value}</span>
                    <span>{stat.label}</span>
                  </div>
                ))}
                {mission.executionTime && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock className="w-3 h-3" />
                    <span>{mission.executionTime}ms</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-xs">{timeAgo(mission.createdAt)}</span>
                <Link href={`/operations/investigate?q=${encodeURIComponent(mission.question)}`}
                  className="text-purple-400 hover:text-purple-300 text-xs font-medium flex items-center gap-1">
                  Continue <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
