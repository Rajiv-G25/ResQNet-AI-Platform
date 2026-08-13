"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, Flame, Car, Droplets, Shield, Wrench, Wind, HelpCircle,
  MapPin, Navigation, CheckCircle, AlertCircle, ChevronLeft, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

const INCIDENT_TYPES = [
  { type: "MEDICAL", label: "Medical Emergency", icon: Heart, color: "bg-red-50 border-red-200 text-red-600 hover:bg-red-100" },
  { type: "FIRE", label: "Fire", icon: Flame, color: "bg-orange-50 border-orange-200 text-orange-600 hover:bg-orange-100" },
  { type: "ROAD_ACCIDENT", label: "Road Accident", icon: Car, color: "bg-yellow-50 border-yellow-200 text-yellow-600 hover:bg-yellow-100" },
  { type: "FLOOD", label: "Flood", icon: Droplets, color: "bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100" },
  { type: "PUBLIC_SAFETY", label: "Public Safety", icon: Shield, color: "bg-purple-50 border-purple-200 text-purple-600 hover:bg-purple-100" },
  { type: "INFRASTRUCTURE", label: "Infrastructure", icon: Wrench, color: "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100" },
  { type: "GAS_CHEMICAL", label: "Gas/Chemical", icon: Wind, color: "bg-green-50 border-green-200 text-green-600 hover:bg-green-100" },
  { type: "OTHER", label: "Other", icon: HelpCircle, color: "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100" },
];

const ZONES = ["Zone 1", "Zone 2", "Zone 3", "Zone 4", "Zone 5", "Zone 6", "Zone 7", "Zone 8", "Zone 9", "Zone 10"];
const SEVERITIES = [
  { value: "LOW", label: "Not Sure", color: "bg-gray-50 border-gray-200 text-gray-600" },
  { value: "MODERATE", label: "Moderate", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
  { value: "HIGH", label: "Serious", color: "bg-orange-50 border-orange-200 text-orange-700" },
  { value: "CRITICAL", label: "Critical", color: "bg-red-50 border-red-200 text-red-700" },
];

function getToken() {
  if (typeof window !== "undefined") return localStorage.getItem("resqnet_token");
  return null;
}

export default function ReportPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [reportType, setReportType] = useState("");
  const [zone, setZone] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("LOW");
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [reportId, setReportId] = useState("");
  const [error, setError] = useState("");

  const selectedType = INCIDENT_TYPES.find(t => t.type === reportType);

  async function locateMe() {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setZone("Zone 1");
        setAddress(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        setLocating(false);
      },
      () => {
        setZone("Zone 1");
        setAddress("Location not available");
        setLocating(false);
      }
    );
  }

  async function handleSubmit() {
    const token = getToken();
    if (!token) {
      router.push("/citizen/login");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/citizen/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ reportType, description, citizenSeverity: severity, zone, address }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");
      setReportId(data.reportId);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Report Submitted!</h2>
        <p className="text-slate-500 mb-6">Your emergency report has been received.</p>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
          <p className="text-green-700 text-sm font-medium mb-1">Your Report ID</p>
          <p className="text-green-800 text-2xl font-bold tracking-wide">{reportId}</p>
          <p className="text-green-600 text-xs mt-2">Save this ID to track your report status</p>
        </div>
        <div className="space-y-3">
          <button onClick={() => router.push(`/citizen/my-reports`)} className="w-full bg-red-500 text-white py-3 rounded-xl font-medium">
            Track My Report
          </button>
          <button onClick={() => { setStep(1); setReportType(""); setSubmitted(false); }} className="w-full bg-slate-100 text-slate-700 py-3 rounded-xl font-medium">
            Submit Another Report
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center gap-2">
        {[1,2,3,4].map(s => (
          <div key={s} className={cn("h-1.5 flex-1 rounded-full transition-colors", s <= step ? "bg-red-500" : "bg-slate-200")} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Step 1: Type */}
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-xl font-bold text-slate-900 mb-2">What happened?</h2>
            <p className="text-slate-500 text-sm mb-5">Select the type of emergency</p>
            <div className="grid grid-cols-2 gap-3">
              {INCIDENT_TYPES.map((t) => (
                <button key={t.type} onClick={() => { setReportType(t.type); setStep(2); }}
                  className={cn("flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all", t.color,
                    reportType === t.type ? "ring-2 ring-red-500" : "")}>
                  <t.icon className="w-7 h-7" />
                  <span className="text-xs font-medium text-center leading-tight">{t.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Step 2: Location */}
        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Where did it happen?</h2>
            <p className="text-slate-500 text-sm mb-5">Help us find you</p>

            <div className="space-y-3 mb-5">
              <button onClick={locateMe} disabled={locating}
                className="w-full flex items-center gap-3 bg-blue-50 border border-blue-200 text-blue-700 py-4 px-4 rounded-xl font-medium hover:bg-blue-100 transition-colors">
                <Navigation className="w-5 h-5" />
                {locating ? "Getting your location..." : "Use My Location"}
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1.5">Zone</label>
                <select value={zone} onChange={e => setZone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                  <option value="">Select zone...</option>
                  {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1.5">Address (optional)</label>
                <input type="text" value={address} onChange={e => setAddress(e.target.value)}
                  placeholder="Street address or landmark"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setStep(1)} className="flex items-center gap-1 text-slate-500 py-3 px-4 rounded-xl bg-slate-100">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => setStep(3)} disabled={!zone}
                className="flex-1 flex items-center justify-center gap-1 bg-red-500 text-white py-3 rounded-xl font-medium disabled:opacity-50">
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Details */}
        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Tell us what happened</h2>
            <p className="text-slate-500 text-sm mb-5">Provide details about the incident</p>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1.5">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)}
                  placeholder="Describe what happened, how many people are involved, and any other relevant details..."
                  rows={5}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
                <p className="text-xs text-slate-400 mt-1">{description.length}/2000 characters</p>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1.5">Severity <span className="text-slate-400 font-normal">(optional)</span></label>
                <div className="grid grid-cols-2 gap-2">
                  {SEVERITIES.map(s => (
                    <button key={s.value} onClick={() => setSeverity(s.value)}
                      className={cn("py-2.5 px-3 rounded-xl border-2 text-sm font-medium transition-all", s.color,
                        severity === s.value ? "ring-2 ring-offset-1 ring-red-500" : "")}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setStep(2)} className="flex items-center gap-1 text-slate-500 py-3 px-4 rounded-xl bg-slate-100">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => setStep(4)} disabled={description.length < 10}
                className="flex-1 flex items-center justify-center gap-1 bg-red-500 text-white py-3 rounded-xl font-medium disabled:opacity-50">
                Review <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Report Summary</h2>
            <p className="text-slate-500 text-sm mb-5">Review before submitting</p>

            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 mb-6">
              <div className="p-4 flex justify-between">
                <span className="text-slate-500 text-sm">Incident Type</span>
                <span className="text-slate-900 text-sm font-medium">{selectedType?.label}</span>
              </div>
              <div className="p-4 flex justify-between">
                <span className="text-slate-500 text-sm">Location</span>
                <span className="text-slate-900 text-sm font-medium text-right">{zone}{address ? `, ${address}` : ""}</span>
              </div>
              <div className="p-4">
                <span className="text-slate-500 text-sm block mb-2">Description</span>
                <p className="text-slate-900 text-sm leading-relaxed">{description}</p>
              </div>
              <div className="p-4 flex justify-between">
                <span className="text-slate-500 text-sm">Reported Severity</span>
                <span className={cn("text-sm font-medium px-2 py-0.5 rounded-full", {
                  "bg-gray-100 text-gray-700": severity === "LOW",
                  "bg-yellow-100 text-yellow-700": severity === "MODERATE",
                  "bg-orange-100 text-orange-700": severity === "HIGH",
                  "bg-red-100 text-red-700": severity === "CRITICAL",
                })}>
                  {SEVERITIES.find(s => s.value === severity)?.label}
                </span>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg mb-4">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="flex items-center gap-1 text-slate-500 py-3 px-4 rounded-xl bg-slate-100">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={handleSubmit} disabled={submitting}
                className="flex-1 bg-red-500 text-white py-3.5 rounded-xl font-bold text-sm transition-colors hover:bg-red-600 disabled:opacity-60">
                {submitting ? "Submitting..." : "🚨 SUBMIT REPORT"}
              </button>
            </div>

            <p className="text-xs text-slate-400 text-center mt-3">
              You must be signed in to submit. <a href="/citizen/login" className="text-red-500">Sign in</a>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
