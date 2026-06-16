"use client";

import { Users, CheckSquare, BarChart, Sparkles, Target, DollarSign, ListTodo, Globe, Shield } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  {
    icon: Users, color: "text-blue-600", bg: "bg-blue-50", border: "border-brand-blue/30",
    title: "Client Management",
    desc: "Centralized client records with goals, budgets, contacts, service packages, and complete history.",
    isCore: true,
    badge: "CORE",
  },
  {
    icon: CheckSquare, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-slate-100",
    title: "Smart Approvals",
    desc: "Clients approve creatives, captions, and reports directly in ScaleDock. Full revision history, zero WhatsApp chaos.",
  },
  {
    icon: BarChart, color: "text-cyan-600", bg: "bg-cyan-50", border: "border-slate-100",
    title: "White-Label Reports",
    desc: "Auto-generate branded PDF reports with KPIs, charts, and performance summaries. Schedule delivery weekly or monthly.",
  },
  {
    icon: Sparkles, color: "text-purple-600", bg: "bg-purple-50", border: "border-slate-100",
    title: "AI Insights",
    desc: "AI analyzes your campaign data, writes plain-language summaries, detects anomalies, and suggests next steps.",
    badge: "AI",
  },
  {
    icon: Target, color: "text-orange-500", bg: "bg-orange-50", border: "border-slate-100",
    title: "Lead Pipeline",
    desc: "Track every lead from first click to closed deal. See which ad campaigns actually generate revenue.",
  },
  {
    icon: DollarSign, color: "text-green-600", bg: "bg-green-50", border: "border-slate-100",
    title: "Profitability Tracking",
    desc: "See revenue, team time cost, and tool costs per client. Know exactly which clients make you money.",
  },
  {
    icon: ListTodo, color: "text-pink-600", bg: "bg-pink-50", border: "border-slate-100",
    title: "Projects & Tasks",
    desc: "Full task management with priorities, deadlines, checklists, and recurring tasks for structured campaign delivery.",
  },
  {
    icon: Globe, color: "text-indigo-600", bg: "bg-indigo-50", border: "border-slate-100",
    title: "Client Portal",
    desc: "Give each client their own branded login to view reports, approve work, and download files.",
  },
  {
    icon: Shield, color: "text-slate-600", bg: "bg-slate-100", border: "border-slate-100",
    title: "Roles & Permissions",
    desc: "Owner, admin, manager, specialist, and client-level access. Everyone sees exactly what they should.",
  },
];

export default function FeaturesGrid() {
  return (
    <section id="features" className="bg-[#F8FAFC] py-28 scroll-mt-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-brand-blue font-black tracking-widest text-xs uppercase mb-4 bg-blue-50 border border-blue-100 px-4 py-2 rounded-full">
            Everything You Need
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
            One platform.{" "}
            <span className="gradient-text">Infinite capability.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6, scale: 1.01 }}
              className={`bg-white rounded-2xl p-8 relative overflow-hidden transition-all duration-300 hover:shadow-2xl cursor-default border ${
                feat.isCore
                  ? "border-brand-blue/30 shadow-lg shadow-brand-blue/5 bg-gradient-to-b from-blue-50/40 to-white"
                  : "border-slate-100 shadow-sm hover:border-slate-200"
              }`}
            >
              {feat.badge && (
                <div className={`absolute top-5 right-5 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                  feat.isCore ? "bg-brand-blue" : "bg-purple-600"
                }`}>
                  {feat.badge}
                </div>
              )}

              <motion.div
                whileHover={{ rotate: 5, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${feat.bg} ${feat.color}`}
              >
                <feat.icon className="w-7 h-7" />
              </motion.div>

              <h3 className="text-xl font-bold text-slate-900 mb-3">{feat.title}</h3>
              <p className="text-slate-500 leading-relaxed font-medium text-sm">{feat.desc}</p>

              {/* Subtle gradient accent bottom */}
              <div className={`absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-brand-blue to-brand-cyan`} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
