"use client";
import Link from "next/link";
import { Phone, Search, MapPin, BookOpen, AlertTriangle, Activity, Shield, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

const EMERGENCY_INFO = [
  { name: "Police", number: "911", color: "bg-blue-50 border-blue-200 text-blue-700" },
  { name: "Ambulance", number: "911", color: "bg-red-50 border-red-200 text-red-700" },
  { name: "Fire Dept", number: "911", color: "bg-orange-50 border-orange-200 text-orange-700" },
  { name: "Disaster Risk", number: "8888", color: "bg-purple-50 border-purple-200 text-purple-700" },
];

const PUBLIC_UPDATES = [
  { zone: "Zone 7", type: "Road Accident", time: "12 min ago", status: "Active Response" },
  { zone: "Zone 3", type: "Flood Warning", time: "45 min ago", status: "Monitoring" },
  { zone: "Zone 8", type: "Medical", time: "1h ago", status: "Resolved" },
];

export default function CitizenHome() {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white text-center"
      >
        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold mb-2">ResQNet</h1>
        <p className="text-red-100 text-sm mb-5">Citizen Emergency Portal</p>
        <p className="text-white/90 text-sm mb-6">
          Report an incident or track a report you've already submitted.
        </p>
        <Link
          href="/citizen/report"
          className="block w-full bg-white text-red-600 font-bold py-4 rounded-xl text-center text-lg mb-3 active:scale-95 transition-transform"
        >
          🚨 REPORT AN EMERGENCY
        </Link>
        <Link
          href="/citizen/my-reports"
          className="block w-full bg-red-700/50 text-white font-medium py-3 rounded-xl text-center"
        >
          Track My Report
        </Link>
      </motion.div>

      {/* Emergency Hotlines */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="text-slate-700 font-semibold mb-3 flex items-center gap-2">
          <Phone className="w-4 h-4 text-red-500" />
          Emergency Hotlines
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {EMERGENCY_INFO.map((info) => (
            <a
              key={info.name}
              href={`tel:${info.number}`}
              className={`flex items-center justify-between p-3 rounded-xl border ${info.color} active:scale-95 transition-transform`}
            >
              <span className="font-medium text-sm">{info.name}</span>
              <span className="font-bold text-lg">{info.number}</span>
            </a>
          ))}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <h2 className="text-slate-700 font-semibold mb-3">Quick Actions</h2>
        <div className="space-y-2">
          {[
            { icon: Search, label: "Track My Report", desc: "Enter your report ID", href: "/citizen/my-reports", color: "text-blue-500" },
            { icon: MapPin, label: "Emergency Map", desc: "View nearby services", href: "/citizen/map", color: "text-green-500" },
            { icon: BookOpen, label: "Safety Information", desc: "Emergency guides", href: "/citizen/safety", color: "text-purple-500" },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex items-center gap-4 bg-white rounded-xl p-4 border border-slate-200 hover:border-slate-300 transition-colors"
            >
              <div className={`w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center ${action.color}`}>
                <action.icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="text-slate-900 font-medium text-sm">{action.label}</div>
                <div className="text-slate-500 text-xs">{action.desc}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Public Updates */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-slate-700 font-semibold mb-3 flex items-center gap-2">
          <Activity className="w-4 h-4 text-orange-500" />
          Public Emergency Updates
        </h2>
        <div className="space-y-2">
          {PUBLIC_UPDATES.map((update, i) => (
            <div key={i} className="bg-white rounded-xl p-4 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded-full font-medium">{update.zone}</span>
                  <span className="text-slate-900 text-sm font-medium">{update.type}</span>
                </div>
                <div className="text-slate-400 text-xs mt-1">{update.time}</div>
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                update.status === "Resolved" ? "bg-green-100 text-green-700" :
                update.status === "Active Response" ? "bg-red-100 text-red-700" :
                "bg-yellow-100 text-yellow-700"
              }`}>
                {update.status}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
