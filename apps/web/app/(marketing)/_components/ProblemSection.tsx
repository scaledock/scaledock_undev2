"use client";

import { BarChart3, Clock, AlertTriangle, ListX } from "lucide-react";
import { motion } from "framer-motion";

export default function ProblemSection() {
  const problems = [
    {
      icon: BarChart3,
      title: "Reports take forever",
      desc: "Spending days pulling data from Facebook, Google, and CRM just to build a client update.",
    },
    {
      icon: Clock,
      title: "Approvals get lost",
      desc: "Feedback buried in WhatsApp threads and email chains. Campaigns stall. Clients get frustrated.",
    },
    {
      icon: AlertTriangle,
      title: "No idea who's profitable",
      desc: "Can't tell if a retainer client is actually making the agency money after team time and tools.",
    },
    {
      icon: ListX,
      title: "Tasks fall through cracks",
      desc: "Missed deadlines because the team doesn't know who is doing what, or when.",
    },
  ];

  return (
    <section className="bg-white py-28 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="inline-block text-red-500 font-black tracking-widest text-xs uppercase mb-4 bg-red-50 border border-red-100 px-4 py-2 rounded-full"
          >
            The Problem
          </motion.span>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 max-w-3xl mx-auto tracking-tight leading-tight">
            Your team is drowning in{" "}
            <span className="text-red-500">scattered tools</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {problems.map((prob, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="bg-gradient-to-b from-red-50 to-white border border-red-100 rounded-2xl p-7 flex flex-col cursor-default shadow-sm hover:shadow-xl hover:shadow-red-100/50 hover:border-red-200 transition-all duration-300 glow-border"
            >
              <motion.div
                whileHover={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.4 }}
                className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center text-red-500 mb-6"
              >
                <prob.icon className="w-6 h-6" />
              </motion.div>
              <h3 className="text-lg font-bold text-red-900 mb-3">{prob.title}</h3>
              <p className="text-red-700/70 font-medium leading-relaxed text-sm">{prob.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
