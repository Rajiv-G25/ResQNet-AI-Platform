"use client";
import Link from "next/link";
import { Shield, Zap, Users, ArrowRight, Phone, AlertTriangle, Activity } from "lucide-react";
import { motion } from "framer-motion";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-red-500 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-lg leading-none">ResQNet AI</div>
              <div className="text-slate-400 text-xs">Emergency Intelligence Platform</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/citizen/login" className="text-slate-300 hover:text-white text-sm px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors">
              Citizen Portal
            </Link>
            <Link href="/operations/login" className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg transition-colors">
              Operations Center
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-6xl mx-auto px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-full px-4 py-1.5 text-red-400 text-sm font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
            System Operational — Live Emergency Monitoring
          </div>
          <h1 className="text-6xl font-bold mb-6 leading-tight">
            From Citizen Report<br />
            <span className="text-blue-400">to Intelligent Response.</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
            ResQNet AI connects citizens with emergency management teams using real-time data, 
            AI-driven investigation, and intelligent dispatch coordination.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/citizen" className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors">
              <Phone className="w-5 h-5" />
              Report Emergency
            </Link>
            <Link href="/operations/login" className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors border border-slate-700">
              <Activity className="w-5 h-5" />
              Operations Center
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-3 gap-6 mb-20"
        >
          {[
            { label: "Active Incidents", value: "Live", icon: AlertTriangle, color: "text-red-400" },
            { label: "Response Teams", value: "55+", icon: Users, color: "text-blue-400" },
            { label: "Zones Monitored", value: "10", icon: Shield, color: "text-green-400" },
          ].map((stat, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
              <stat.icon className={`w-8 h-8 ${stat.color} mx-auto mb-3`} />
              <div className="text-3xl font-bold mb-1">{stat.value}</div>
              <div className="text-slate-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Two portals */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-2 gap-8"
        >
          {/* Citizen Portal */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-slate-600 transition-colors">
            <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center mb-6">
              <Phone className="w-6 h-6 text-red-400" />
            </div>
            <h2 className="text-2xl font-bold mb-3">Citizen Portal</h2>
            <p className="text-slate-400 mb-6">Report emergencies, track your reports, and receive real-time updates on the response status.</p>
            <ul className="space-y-2 mb-8">
              {["Report emergency incidents", "Track report status in real-time", "View emergency map", "Access safety information"].map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-slate-300 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400"></div>
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/citizen" className="flex items-center gap-2 text-red-400 hover:text-red-300 font-medium group">
              Enter Citizen Portal <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Operations Portal */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-slate-600 transition-colors">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-6">
              <Zap className="w-6 h-6 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold mb-3">Operations Center</h2>
            <p className="text-slate-400 mb-6">Monitor emergencies, investigate data with AI, manage responses, and coordinate teams in real-time.</p>
            <ul className="space-y-2 mb-8">
              {["AI-powered incident investigation", "Real-time command dashboard", "Responder & resource management", "Database evidence analysis"].map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-slate-300 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/operations/login" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 font-medium group">
              Enter Operations Center <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </motion.div>

        {/* Core differentiator */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-800/30 rounded-2xl p-8 text-center"
        >
          <div className="text-blue-400 text-sm font-medium uppercase tracking-wider mb-3">Core Differentiator</div>
          <h3 className="text-2xl font-bold mb-3">Don't just get an answer. Investigate the evidence behind it.</h3>
          <p className="text-slate-400 max-w-xl mx-auto">
            Our AI Investigation engine runs real SQL queries on live emergency data, shows you the evidence, 
            generates visualizations, and explains findings in plain language.
          </p>
        </motion.div>
      </main>
    </div>
  );
}
