"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Shield, Eye, EyeOff, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function CitizenLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = tab === "login" ? "/api/auth/login" : "/api/auth/signup";
      const body = tab === "login" ? { email, password } : { email, password, name };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }
      // Store token in localStorage for client-side use
      if (data.token) localStorage.setItem("resqnet_token", data.token);
      if (data.user) localStorage.setItem("resqnet_user", JSON.stringify(data.user));
      router.push("/citizen");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">ResQNet</h1>
          <p className="text-slate-500 text-sm mt-1">Citizen Emergency Portal</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          {/* Tab */}
          <div className="flex gap-1 bg-slate-100 rounded-lg p-1 mb-6">
            <button onClick={() => setTab("login")} className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${tab === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>Sign In</button>
            <button onClick={() => setTab("signup")} className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${tab === "signup" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>Register</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === "signup" && (
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1.5">Full Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-slate-900 text-sm" />
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-slate-900 text-sm" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-slate-900 text-sm pr-12" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-slate-400">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full bg-red-500 hover:bg-red-600 text-white py-3.5 rounded-xl font-semibold text-sm transition-colors disabled:opacity-60">
              {loading ? "Please wait..." : tab === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <div className="mt-4 p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500 font-medium mb-1">Demo Account</p>
            <p className="text-xs text-slate-600">citizen@resqnet.ai / password123</p>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-4">
          <Link href="/" className="hover:text-slate-700">← Back to Home</Link>
          {" · "}
          <Link href="/operations/login" className="hover:text-slate-700">Operator Login</Link>
        </p>
      </motion.div>
    </div>
  );
}
