"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Settings, User, LogOut, Shield, Bell } from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("resqnet_user");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    localStorage.removeItem("resqnet_token");
    localStorage.removeItem("resqnet_user");
    router.push("/operations/login");
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-slate-400" />
          Settings
        </h1>
        <p className="text-slate-400 text-sm">Account and system configuration</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-blue-400" /> Account
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-slate-400 text-sm">Name</span>
            <span className="text-white text-sm">{user?.name || "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 text-sm">Email</span>
            <span className="text-white text-sm">{user?.email || "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 text-sm">Role</span>
            <span className="text-blue-400 text-sm font-medium">{user?.role || "—"}</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-green-400" /> System
        </h2>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-slate-400 text-sm">Version</span>
            <span className="text-white text-sm">ResQNet AI v1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 text-sm">AI Mode</span>
            <span className="text-purple-400 text-sm">Demo Mode (deterministic)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 text-sm">Database</span>
            <span className="text-green-400 text-sm">PostgreSQL · Connected</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 text-sm">Zones Monitored</span>
            <span className="text-white text-sm">10</span>
          </div>
        </div>
      </div>

      <button onClick={handleLogout}
        className="flex items-center gap-2 text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-4 py-3 rounded-xl transition-colors w-full justify-center font-medium">
        <LogOut className="w-4 h-4" /> Sign Out
      </button>
    </div>
  );
}
