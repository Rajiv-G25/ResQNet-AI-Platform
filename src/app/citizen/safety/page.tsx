"use client";
import { Heart, Flame, Droplets, Car, Wind, Shield } from "lucide-react";
import { motion } from "framer-motion";

const SAFETY_CARDS = [
  {
    icon: Heart,
    title: "Medical Emergency",
    color: "bg-red-50 border-red-200",
    iconColor: "text-red-500",
    steps: [
      "Call 911 immediately",
      "Keep the person calm and still",
      "Apply pressure to any wounds",
      "Do not move if spinal injury suspected",
      "Begin CPR if person is unresponsive",
    ],
  },
  {
    icon: Flame,
    title: "Fire",
    color: "bg-orange-50 border-orange-200",
    iconColor: "text-orange-500",
    steps: [
      "Alert everyone with \"FIRE!\"",
      "Activate the nearest fire alarm",
      "Call 911 from a safe location",
      "Evacuate using stairs, not elevators",
      "Stay low if there is smoke",
      "Do not go back inside",
    ],
  },
  {
    icon: Droplets,
    title: "Flood",
    color: "bg-blue-50 border-blue-200",
    iconColor: "text-blue-500",
    steps: [
      "Move to higher ground immediately",
      "Do not walk in moving water",
      "Avoid flooded roads",
      "Disconnect electrical appliances",
      "Listen to emergency broadcasts",
    ],
  },
  {
    icon: Car,
    title: "Road Accident",
    color: "bg-yellow-50 border-yellow-200",
    iconColor: "text-yellow-600",
    steps: [
      "Check for safety before approaching",
      "Call 911 with exact location",
      "Do not move injured persons",
      "Set up warning signs if safe",
      "Stay with victims until help arrives",
    ],
  },
  {
    icon: Wind,
    title: "Gas Leak",
    color: "bg-green-50 border-green-200",
    iconColor: "text-green-600",
    steps: [
      "Do not turn on/off any switches",
      "Open windows and doors",
      "Evacuate immediately",
      "Call gas company from outside",
      "Do not re-enter until cleared",
    ],
  },
  {
    icon: Shield,
    title: "Public Safety",
    color: "bg-purple-50 border-purple-200",
    iconColor: "text-purple-600",
    steps: [
      "Move away from the threat",
      "Call 911 when safe to do so",
      "Do not confront the situation",
      "Alert others to evacuate",
      "Follow police instructions",
    ],
  },
];

export default function SafetyPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Safety Information</h1>
        <p className="text-slate-500 text-sm mt-1">Quick reference guides for emergency situations</p>
      </div>

      <div className="space-y-4">
        {SAFETY_CARDS.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`rounded-xl border p-4 ${card.color}`}
          >
            <div className="flex items-center gap-3 mb-3">
              <card.icon className={`w-6 h-6 ${card.iconColor}`} />
              <h2 className="font-bold text-slate-900">{card.title}</h2>
            </div>
            <ol className="space-y-1.5">
              {card.steps.map((step, j) => (
                <li key={j} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className="w-5 h-5 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0 mt-0.5">
                    {j + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </motion.div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-xl p-4 text-center">
        <p className="text-white font-bold text-xl">IN LIFE-THREATENING EMERGENCY</p>
        <p className="text-4xl font-black text-red-400 my-2">CALL 911</p>
        <p className="text-slate-400 text-sm">Available 24/7 · Police · Fire · Medical</p>
      </div>
    </div>
  );
}
